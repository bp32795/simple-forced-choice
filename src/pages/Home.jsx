import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPoll } from '../api';

export default function Home() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function addOptionField() {
    setOptions([...options, '']);
  }

  function updateOption(index, value) {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  }

  function removeOption(index) {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const filtered = options.map(o => o.trim()).filter(Boolean);
    if (!title.trim() || filtered.length < 2) {
      setError('Need a title and at least 2 options.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const poll = await createPoll(title.trim(), filtered);
      navigate(`/poll/${poll.shareCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="home">
      <div className="hero">
        <h1>Forced Choice</h1>
        <p className="subtitle">Create a poll, compare options head-to-head, and find your true ranking.</p>
      </div>

      <form className="create-form" onSubmit={handleSubmit}>
        <label htmlFor="title">Poll Title</label>
        <input
          id="title"
          type="text"
          placeholder="e.g. Best pizza topping"
          value={title}
          onChange={e => setTitle(e.target.value)}
          maxLength={200}
        />

        <label>Options</label>
        <div className="options-list">
          {options.map((opt, i) => (
            <div key={i} className="option-row">
              <input
                type="text"
                placeholder={`Option ${i + 1}`}
                value={opt}
                onChange={e => updateOption(i, e.target.value)}
                maxLength={200}
              />
              {options.length > 2 && (
                <button type="button" className="btn-remove" onClick={() => removeOption(i)} title="Remove">×</button>
              )}
            </div>
          ))}
        </div>

        <button type="button" className="btn-secondary" onClick={addOptionField}>+ Add Option</button>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Poll'}
        </button>
      </form>
    </div>
  );
}
