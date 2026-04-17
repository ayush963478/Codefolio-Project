/**
 * Mail Service
 * Centralized nodemailer configuration with environment validation
 * Provides automatic fallback if SMTP is not configured
 */

const nodemailer = require('nodemailer');

// Mail service state
let transporter = null;
let isConfigured = false;
let configError = null;

/**
 * Validate SMTP configuration
 */
function validateSmtpConfig() {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    return {
      valid: false,
      error: `Missing SMTP config: ${missing.join(', ')}`,
      missing
    };
  }

  // Check for placeholder values
  const placeholders = [
    { key: 'SMTP_HOST', value: process.env.SMTP_HOST, placeholder: 'smtp.example.com' },
    { key: 'SMTP_USER', value: process.env.SMTP_USER, placeholder: 'your-user@example.com' },
    { key: 'SMTP_PASS', value: process.env.SMTP_PASS, placeholder: 'your-smtp-password' },
  ];

  const hasPlaceholders = placeholders.filter(p => p.value === p.placeholder);
  if (hasPlaceholders.length > 0) {
    return {
      valid: false,
      error: `SMTP config contains placeholders: ${hasPlaceholders.map(p => p.key).join(', ')}`,
      hasPlaceholders: true
    };
  }

  return { valid: true };
}

/**
 * Initialize mail service
 */
function initializeMailService() {
  const validation = validateSmtpConfig();

  if (!validation.valid) {
    configError = validation.error;
    isConfigured = false;
    console.warn(`⚠️  Email service disabled: ${validation.error}`);
    console.warn('    Emails will not be sent. Configure SMTP to enable email notifications.');
    return;
  }

  try {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true', // Use TLS by default (secure: false with STARTTLS)
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      // For Gmail, you need to use an App Password, not your regular password
      // https://support.google.com/accounts/answer/185833
    });

    isConfigured = true;
    console.log('✅ Email service configured successfully');
  } catch (err) {
    configError = err.message;
    isConfigured = false;
    console.error('❌ Failed to initialize email service:', err.message);
  }
}

/**
 * Send email
 * @param {Object} mailOptions - Email options
 * @param {string} mailOptions.to - Recipient email
 * @param {string} mailOptions.subject - Email subject
 * @param {string} mailOptions.text - Plain text body
 * @param {string} mailOptions.html - HTML body (optional)
 * @param {string} mailOptions.from - Sender email (optional, uses SMTP_FROM env)
 * @param {string} mailOptions.replyTo - Reply-to email (optional)
 * @returns {Promise<Object>} - Result with success status and message
 */
async function sendEmail(mailOptions) {
  // Check if service is configured
  if (!isConfigured) {
    console.warn('📧 Email service not configured. Skipping email send.');
    return {
      success: false,
      sent: false,
      error: configError || 'Email service not configured',
      messageId: null
    };
  }

  // Validate required fields
  if (!mailOptions.to || !mailOptions.subject || (!mailOptions.text && !mailOptions.html)) {
    const err = 'Invalid email options: to, subject, and (text or html) are required';
    console.error('❌', err);
    return {
      success: false,
      sent: false,
      error: err,
      messageId: null
    };
  }

  // Prepare mail options with defaults
  const finalOptions = {
    from: mailOptions.from || process.env.SMTP_FROM || process.env.SMTP_USER,
    to: mailOptions.to,
    subject: mailOptions.subject,
    text: mailOptions.text,
    html: mailOptions.html,
    replyTo: mailOptions.replyTo,
  };

  try {
    const info = await transporter.sendMail(finalOptions);
    console.log('✉️  Email sent successfully:', info.messageId);
    return {
      success: true,
      sent: true,
      messageId: info.messageId,
      response: info.response
    };
  } catch (err) {
    console.error('❌ Failed to send email:', err.message);
    return {
      success: false,
      sent: false,
      error: err.message,
      messageId: null
    };
  }
}

/**
 * Verify email configuration (test connection)
 * @returns {Promise<Object>} - Test result
 */
async function verifyConfiguration() {
  if (!isConfigured) {
    return {
      configured: false,
      verified: false,
      error: configError || 'Email service not configured'
    };
  }

  try {
    await transporter.verify();
    console.log('✅ SMTP connection verified');
    return {
      configured: true,
      verified: true,
      error: null
    };
  } catch (err) {
    console.error('❌ SMTP verification failed:', err.message);
    return {
      configured: true,
      verified: false,
      error: err.message
    };
  }
}

/**
 * Get mail service status
 * @returns {Object} - Service status
 */
function getStatus() {
  return {
    configured: isConfigured,
    error: configError
  };
}

/**
 * Send email with HTML template
 * @param {Object} options - Email options
 * @returns {Promise<Object>} - Result
 */
async function sendEmailWithTemplate(options) {
  const {
    to,
    subject,
    template, // 'contact' | 'feedback' | 'support'
    data = {}
  } = options;

  const templates = {
    contact: {
      subject: data.subject || 'New Contact Message',
      text: `
Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject || 'N/A'}

Message:
${data.message}

---
Sent from CodeFolio Contact Form
      `.trim(),
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px;">
  <h2>${data.subject || 'New Contact Message'}</h2>
  <p><strong>From:</strong> ${data.name} (${data.email})</p>
  <hr />
  <div style="white-space: pre-wrap; line-height: 1.6;">
${data.message}
  </div>
  <hr />
  <p style="color: #666; font-size: 12px;">Sent from CodeFolio Contact Form</p>
</div>
      `.trim()
    },
    feedback: {
      subject: `CodeFolio ${data.category || 'Feedback'} (Rating: ${data.rating || 'N/A'})`,
      text: `
New ${data.category || 'Feedback'} Received

Rating: ${data.rating || 'Not provided'}
User: ${data.username || 'Anonymous'}
Email: ${data.email || 'Not provided'}
Subject: ${data.subject || 'N/A'}

Message:
${data.message}

Feedback ID: ${data.feedbackId}
      `.trim(),
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px;">
  <h2>New ${data.category || 'Feedback'} Received</h2>
  <p><strong>Rating:</strong> ${data.rating || 'Not provided'} / 5</p>
  <p><strong>Category:</strong> ${data.category || 'N/A'}</p>
  <p><strong>User:</strong> ${data.username || 'Anonymous'} (${data.email || 'Not provided'})</p>
  <p><strong>Subject:</strong> ${data.subject || 'N/A'}</p>
  <hr />
  <div style="white-space: pre-wrap; line-height: 1.6;">
${data.message}
  </div>
  <hr />
  <p style="color: #666; font-size: 12px;">Feedback ID: ${data.feedbackId}</p>
</div>
      `.trim()
    }
  };

  const selectedTemplate = templates[template] || templates.contact;

  return sendEmail({
    to,
    subject: selectedTemplate.subject,
    text: selectedTemplate.text,
    html: selectedTemplate.html,
    ...options
  });
}

// Initialize on module load
initializeMailService();

module.exports = {
  sendEmail,
  sendEmailWithTemplate,
  verifyConfiguration,
  getStatus,
  isConfigured: () => isConfigured
};
