const express = require('express');
const rateLimit = require('express-rate-limit');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const nodemailer = require('nodemailer');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

const router = express.Router();

// Rate limiting for chat endpoint (30 requests per hour per authenticated user)
const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  message: 'Too many chat requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !req.user || !req.user.id, // Skip rate limiting if not authenticated
});

// Rate limiting for feedback endpoint (10 requests per hour per IP)
const feedbackLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: 'Too many feedback submissions. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .slice(-12)
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, 2000),
    }));
}

function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) return null;
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

function buildFallbackReply(message, context) {
  const lower = String(message || '').toLowerCase();
  const name = context?.name || 'there';

  if (lower.includes('bio')) {
    return (
      `Sure ${name}, try this bio draft:\n\n` +
      `"I build user-focused web apps with React, Node.js, and MongoDB. ` +
      `I enjoy turning product ideas into fast, reliable experiences and shipping clean, maintainable code."`
    );
  }

  if (lower.includes('project')) {
    return (
      'Use this project structure: 1) problem, 2) your solution, 3) tech stack, 4) impact. ' +
      'Example impact line: "Reduced response time by 40% after optimizing API queries and caching."'
    );
  }

  if (lower.includes('skill')) {
    return (
      'Group skills by category and keep only your strongest tools. ' +
      'Good format: Frontend (React, TypeScript), Backend (Node.js, Express), DevOps (Docker, CI/CD).'
    );
  }

  return (
    'I can still help even without Gemini key. Ask me to rewrite your bio, improve a project description, ' +
    'or suggest stronger skills formatting.'
  );
}

function extractGeminiErrorMessage(err) {
  const raw =
    err?.message ||
    err?.response?.data?.error?.message ||
    'Gemini is currently unavailable.';
  if (String(raw).toLowerCase().includes('quota')) {
    return 'Gemini quota exceeded for this API project. Please enable billing or wait for quota reset.';
  }
  if (String(raw).toLowerCase().includes('api key')) {
    return 'Gemini API key is invalid or restricted. Please check API key settings.';
  }
  if (String(raw).toLowerCase().includes('not found')) {
    return 'Configured Gemini model is unavailable. Please update GEMINI_MODEL.';
  }
  return 'Gemini is currently unavailable. Using fallback assistant.';
}

router.post('/chat', auth, chatLimiter, async (req, res) => {
  try {
    const { message, context, history } = req.body || {};
    if (!message) {
      return res.status(400).json({ message: 'Message is required.' });
    }
    const genAI = getGeminiClient();
    if (!genAI) {
      return res.json({
        reply: buildFallbackReply(message, context),
        mode: 'fallback',
      });
    }

    const cleanHistory = sanitizeHistory(history);
    const user = await User.findById(req.user.id).select('username email name').lean();

    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    });

    const systemPrompt =
      'You are a portfolio-building assistant for CodeFolio. ' +
      'Be highly responsive to the exact user question. ' +
      'If the user asks for rewriting text, provide rewritten text ready to paste. ' +
      'If they ask for improvement ideas, give clear bullet points and concrete examples. ' +
      'Use the provided portfolio context and recent chat history. ' +
      'Keep tone friendly and practical. Keep responses concise.';

    const promptParts = [systemPrompt];
    if (user) {
      promptParts.push(
        `Authenticated user:\n${JSON.stringify(
          {
            username: user.username,
            email: user.email,
            name: user.name,
          },
          null,
          2
        )}`
      );
    }
    if (context) {
      promptParts.push(
        `Here is some context about the current portfolio form values:\n${JSON.stringify(
          context,
          null,
          2,
        )}`,
      );
    }
    if (cleanHistory.length > 0) {
      promptParts.push(
        `Recent chat history:\n${JSON.stringify(cleanHistory, null, 2)}`
      );
    }
    promptParts.push(`User question: ${message}`);

    const result = await model.generateContent(promptParts.join('\n\n'));
    const text = result.response.text();

    res.json({ reply: text, mode: 'gemini' });
  } catch (err) {
    console.error('Gemini chat error', err);
    const { message, context } = req.body || {};
    res.json({
      reply:
        `${extractGeminiErrorMessage(err)}\n\n` +
        buildFallbackReply(message, context),
      mode: 'fallback',
    });
  }
});

// Email validation helper
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return email && emailRegex.test(String(email).toLowerCase());
}

// Sanitize input to prevent header injection
function sanitizeForEmail(str) {
  return str.replace(/[\r\n]/g, ' ').replace(/\0/g, '').trim();
}

router.post('/feedback', feedbackLimiter, async (req, res) => {
  try {
    const { rating, comment, category, subject, message, context } = req.body || {};
    const normalizedCategory = category === 'support' ? 'support' : 'feedback';
    const normalizedMessage = (message || comment || '').trim();

    if (!normalizedMessage) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    // Validate rating if provided
    if (rating !== undefined && rating !== null) {
      const ratingNum = Number(rating);
      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
      }
    }

    // Validate message length
    if (normalizedMessage.length > 5000) {
      return res.status(400).json({ message: 'Message is too long (max 5000 characters).' });
    }

    let currentUser = null;
    if (req.user) {
      currentUser = await User.findById(req.user.id)
        .select('username email')
        .lean();
    }

    const feedback = await Feedback.create({
      userId: req.user?.id || null,
      username: currentUser?.username || null,
      email: currentUser?.email || null,
      category: normalizedCategory,
      subject: subject || '',
      message: normalizedMessage,
      rating: rating ? Number(rating) : null,
      comment: normalizedMessage,
      context: context || null,
    });

    const toAddress = process.env.FEEDBACK_TO_EMAIL || 'oglocreal@gmail.com';
    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;
    let emailSent = false;

    if (fromAddress) {
      try {
        // Sanitize feedback fields for email
        const sanitizedSubject = sanitizeForEmail(feedback.subject);
        const sanitizedUsername = sanitizeForEmail(feedback.username || 'Unknown');
        const sanitizedEmail = sanitizeForEmail(feedback.email || 'Unknown');
        const sanitizedMessage = feedback.message.replace(/\0/g, '').trim();

        await transporter.sendMail({
          from: `"CodeFolio Feedback" <${fromAddress}>`,
          to: toAddress,
          subject: `New CodeFolio ${feedback.category} (${feedback.rating || 'No rating'})`,
          text:
            `New feedback received.\n\n` +
            `Category: ${feedback.category}\n` +
            `Subject: ${sanitizedSubject || 'No subject'}\n` +
            `User: ${sanitizedUsername}\n` +
            `Email: ${sanitizedEmail}\n` +
            `Rating: ${feedback.rating || 'Not provided'}\n` +
            `Message:\n${sanitizedMessage || '(No message)'}\n\n` +
            `Feedback ID: ${feedback._id}\n` +
            `Created At: ${feedback.createdAt.toISOString()}`,
          replyTo: feedback.email || undefined,
        });
        emailSent = true;
      } catch (mailErr) {
        console.error('Feedback email send failed', mailErr.message);
      }
    } else {
      console.warn('Feedback email skipped: SMTP_FROM/SMTP_USER missing');
    }

    const responseMessage =
      feedback.category === 'support'
        ? "We are working on your query. We'll get back to you soon."
        : 'Thank you for your feedback';

    res.json({
      message: responseMessage,
      saved: true,
      emailSent
    });
  } catch (err) {
    console.error('Feedback error', err);
    res.status(500).json({ message: 'Failed to submit feedback.' });
  }
});

module.exports = router;

