import { useState, useRef, useEffect } from 'react';
import api from '../lib/api.js';

const starEmojis = ['😞', '😐', '🙂', '😃', '🤩'];

function AssistantPanel({ context }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      from: 'assistant',
      text: 'Need help writing your portfolio? Ask me anything about your bio, projects, or skills.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState('');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [feedbackStatusMessage, setFeedbackStatusMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      from: 'user',
      text: input.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);
    setFeedbackStatus('');

    try {
      const history = messages
        .filter((m) => m.from === 'user' || m.from === 'assistant')
        .slice(-10)
        .map((m) => ({
          role: m.from,
          text: m.text,
        }));

      const res = await api.post('/assist/chat', {
        message: userMsg.text,
        context,
        history,
      });
      const reply = res.data?.reply || 'Sorry, I could not generate a response.';
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          from: 'assistant',
          text: reply,
        },
      ]);
    } catch (err) {
      const serverMessage =
        err?.response?.data?.message ||
        err?.message ||
        'Something went wrong talking to the helper. Please try again in a moment.';
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          from: 'assistant',
          text: serverMessage,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackRating && !feedbackComment.trim()) return;

    setFeedbackStatus('sending');
    setFeedbackStatusMessage('');
    try {
      const res = await api.post('/assist/feedback', {
        rating: feedbackRating ? Number(feedbackRating) : null,
        comment: feedbackComment.trim() || '',
      });
      setFeedbackStatus('sent');
      setFeedbackStatusMessage(res.data?.message || 'Thanks for your feedback!');
      setFeedbackComment('');
    } catch (err) {
      setFeedbackStatus('error');
      setFeedbackStatusMessage(
        err?.response?.data?.message || 'Could not send feedback.',
      );
    }
  };

  return (
    <div className="card-surface assistant-panel">
      <div className="assistant-header">
        <div>
          <h2 className="section-title">✨ AI Helper</h2>
          <p className="section-subtitle">
            Ask for suggestions to polish your CodeFolio.
          </p>
        </div>
        <span className="badge ai">AI assist</span>
      </div>

      <div className="assistant-chat">
        <div className="assistant-messages">
          {messages.map((m) => (
            <div
              key={m.id}
              className={
                m.from === 'user'
                  ? 'assistant-message user'
                  : 'assistant-message assistant'
              }
            >
              <p>{m.text}</p>
            </div>
          ))}
          {sending && (
            <div className="assistant-message assistant">
              <div className="typing-indicator">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSend} className="assistant-input-row">
          <input
            type="text"
            placeholder="How can I improve my projects section?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="primary-btn"
            disabled={sending || !input.trim()}
          >
            {sending ? '...' : '→'}
          </button>
        </form>
      </div>

      <div className="assistant-feedback">
        <p className="field-label">How helpful is CodeFolio?</p>
        <div className="assistant-rating-row">
          {['1', '2', '3', '4', '5'].map((value, idx) => (
            <button
              key={value}
              type="button"
              className={`pill rating-pill${
                feedbackRating === value ? ' active' : ''
              }`}
              onClick={() => setFeedbackRating(value)}
              title={`Rate ${value}/5`}
            >
              {starEmojis[idx]}
            </button>
          ))}
        </div>
        <form onSubmit={handleFeedbackSubmit} className="assistant-feedback-form">
          <textarea
            rows={2}
            placeholder="Share any quick feedback or ideas…"
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
          />
          <div className="assistant-feedback-footer">
            <button
              type="submit"
              className="secondary-btn"
              disabled={feedbackStatus === 'sending'}
            >
              {feedbackStatus === 'sending' ? 'Sending…' : 'Send feedback'}
            </button>
            {feedbackStatus === 'sent' && <span className="field-success">{feedbackStatusMessage}</span>}
            {feedbackStatus === 'error' && <span className="field-error">{feedbackStatusMessage}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssistantPanel;
