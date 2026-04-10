import { useState, useEffect } from 'react';
import api from '../lib/api.js';

function FeedbackSupportPanel({ context }) {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState('feedback');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState('');
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('success');

  // Auto-close modal after 4 seconds
  useEffect(() => {
    if (showModal && status === 'sent') {
      const timer = setTimeout(() => {
        setShowModal(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [showModal, status]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setStatus('sending');
    setStatusMessage('');
    try {
      const res = await api.post('/assist/feedback', {
        category,
        subject: subject.trim(),
        message: message.trim(),
        rating: category === 'feedback' && rating ? Number(rating) : null,
        context,
      });
      setStatus('sent');
      setModalType('success');
      setStatusMessage(
        category === 'feedback'
          ? 'Thank you for your feedback'
          : "We are working on your query. We'll get back to you soon.",
      );
      setShowModal(true);
      setSubject('');
      setMessage('');
      setRating('');
    } catch (err) {
      setStatus('error');
      setModalType('error');
      setStatusMessage(
        err?.response?.data?.message || 'Could not send your message.',
      );
      setShowModal(true);
    }
  };

  return (
    <div className="feedback-support-panel">
      <button
        type="button"
        className="collapsible-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <span className="section-title" style={{ marginBottom: 0, fontSize: '1rem' }}>
          💬 Feedback & support
        </span>
        <span className={`collapsible-chevron${isOpen ? ' open' : ''}`}>▼</span>
      </button>

      <div className={`collapsible-body ${isOpen ? 'expanded' : 'collapsed'}`}>
        <p className="section-subtitle" style={{ marginTop: '0.75rem' }}>
          Share feedback or ask for support at the end of your setup.
        </p>

        <form onSubmit={handleSubmit} className="form-vertical">
          <div className="input-row">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="feedback">Feedback</option>
              <option value="support">Support</option>
            </select>
            <input
              type="text"
              placeholder="Subject (optional)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          {category === 'feedback' && (
            <div>
              <p className="muted">Rate your experience (optional)</p>
              <div className="assistant-rating-row">
                {['1', '2', '3', '4', '5'].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`pill rating-pill${rating === value ? ' active' : ''}`}
                    onClick={() => setRating(value)}
                  >
                    {'⭐'.repeat(Number(value))}
                  </button>
                ))}
              </div>
            </div>
          )}

          <textarea
            rows={3}
            placeholder="Write your feedback or support request..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="assistant-feedback-footer">
            <button
              type="submit"
              className="secondary-btn"
              disabled={status === 'sending' || !message.trim()}
            >
              {status === 'sending' ? 'Sending…' : '📤 Send message'}
            </button>
          </div>
        </form>
      </div>

      {/* Modal Popup */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className={`modal-icon ${modalType}`}>
              {modalType === 'success' ? '✓' : '⚠'}
            </div>
            <h3 className="modal-title">
              {modalType === 'success' ? 'Message Sent!' : 'Oops!'}
            </h3>
            <p className="modal-message">{statusMessage}</p>
            <button
              className="modal-close-btn"
              onClick={() => setShowModal(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default FeedbackSupportPanel;
