/**
 * Utility Routes
 * Test endpoints for development and debugging
 */

const express = require('express');
const auth = require('../middleware/auth');
const mailService = require('../lib/mailService');

const router = express.Router();

/**
 * GET /api/utils/email-status
 * Check email service status
 */
router.get('/email-status', (req, res) => {
  const status = mailService.getStatus();
  res.json({
    configured: status.configured,
    error: status.error || null,
    message: status.configured ? 'Email service is configured' : 'Email service is not configured'
  });
});

/**
 * POST /api/utils/verify-email
 * Verify SMTP connection (requires authentication)
 */
router.post('/verify-email', auth, async (req, res) => {
  try {
    const result = await mailService.verifyConfiguration();
    
    if (result.verified) {
      res.json({
        success: true,
        message: 'SMTP connection verified successfully',
        ...result
      });
    } else {
      res.status(503).json({
        success: false,
        message: 'SMTP connection verification failed',
        ...result
      });
    }
  } catch (err) {
    console.error('Email verification error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Email verification error',
      error: err.message
    });
  }
});

/**
 * POST /api/utils/test-email
 * Send test email (requires authentication)
 */
router.post('/test-email', auth, async (req, res) => {
  try {
    const { to } = req.body;

    if (!to) {
      return res.status(400).json({
        success: false,
        error: 'Recipient email (to) is required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(to).toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }

    const result = await mailService.sendEmail({
      to,
      subject: '🧪 CodeFolio Test Email',
      text: `This is a test email from CodeFolio to verify your SMTP configuration.

Test sent at: ${new Date().toISOString()}
Sent by: ${req.user.username || 'User'}

If you received this, your email service is configured correctly!`,
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 5px 5px 0 0;">
    <h2 style="margin: 0;">🧪 CodeFolio Test Email</h2>
  </div>
  <div style="padding: 20px; background: #f5f5f5; border-radius: 0 0 5px 5px;">
    <p>This is a test email from <strong>CodeFolio</strong> to verify your SMTP configuration.</p>
    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
    <p style="color: #666; font-size: 12px;">
      <strong>Test Details:</strong><br>
      Sent at: ${new Date().toISOString()}<br>
      Sent by: ${req.user.username || 'User'}
    </p>
    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
    <p style="color: #28a745; font-size: 14px; font-weight: bold;">
      ✅ If you received this, your email service is configured correctly!
    </p>
  </div>
</div>
      `.trim()
    });

    if (result.success) {
      res.json({
        success: true,
        message: 'Test email sent successfully',
        messageId: result.messageId
      });
    } else {
      res.status(503).json({
        success: false,
        message: 'Failed to send test email',
        error: result.error
      });
    }
  } catch (err) {
    console.error('Test email error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Test email error',
      error: err.message
    });
  }
});

module.exports = router;
