const express = require('express');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const router = express.Router();

// Rate limiting for contact form (5 requests per hour per IP)
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: 'Too many contact form submissions. Please try again later.',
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

// Email validation helper
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return email && emailRegex.test(String(email).toLowerCase());
}

// Sanitize input to prevent email header injection (remove newlines/control chars)
function sanitizeForEmail(str) {
  return str.replace(/[\r\n]/g, ' ').replace(/\0/g, '').trim();
}

router.post('/:username', contactLimiter, async (req, res) => {
  try {
    let { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Trim and sanitize inputs
    name = String(name).trim();
    email = String(email).trim();
    message = String(message).trim();

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Fields cannot be empty' });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Validate name and message length
    if (name.length > 100) {
      return res.status(400).json({ message: 'Name is too long (max 100 characters)' });
    }
    if (message.length > 5000) {
      return res.status(400).json({ message: 'Message is too long (max 5000 characters)' });
    }

    const user = await User.findOne({ username: req.params.username }).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Sanitize fields to prevent email header injection
    const sanitizedName = sanitizeForEmail(name);
    const sanitizedEmail = sanitizeForEmail(email);
    const sanitizedMessage = message.replace(/\0/g, '').trim();

    const mailOptions = {
      from: `"CodeFolio Contact" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: user.email,
      subject: `New contact from ${sanitizedName} via your CodeFolio`,
      text: `Name: ${sanitizedName}\nEmail: ${sanitizedEmail}\n\n${sanitizedMessage}`,
      replyTo: sanitizedEmail,
    };

    try {
      await transporter.sendMail(mailOptions);
      res.json({ message: 'Message sent successfully' });
    } catch (mailErr) {
      console.error('Contact email send failed:', mailErr.message);
      if (mailErr.message.includes('SMTP')) {
        res.status(503).json({ message: 'Email service temporarily unavailable. Please try again later.' });
      } else {
        res.status(500).json({ message: 'Failed to send message. Please try again.' });
      }
    }
  } catch (err) {
    console.error('Contact form error:', err.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

