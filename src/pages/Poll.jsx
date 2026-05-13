import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getPoll, getMatchup, submitResult, addOption, getRankings } from '../api';
import MatchupCard from '../components/MatchupCard';
import RankingList from '../components/RankingList';

export default function Poll() {
  const { shareCode } = useParams();
  const [poll, setPoll] = useState(null);
  const [matchup, setMatchup] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [tab, setTab] = useState('vote');
  const [newOption, setNewOption] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [matchupCount, setMatchupCount] = useState(0);

  const loadPoll = useCallback(async () => {
    try {
      const data = await getPoll(shareCode);
      setPoll(data);
    } catch (err) {
      setError(err.message);
    }
  }, [shareCode]);

  const loadMatchup = useCallback(async () => {
    try {
      const data = await getMatchup(shareCode);
      setMatchup(data);
    } catch (err) {
      if (err.message.includes('Not enough options')) {
        setMatchup(null);
      } else {
        setError(err.message);
      }
    }
  }, [shareCode]);

  const loadRankings = useCallback(async () => {
    try {
      const data = await getRankings(shareCode);
      setRankings(data);
    } catch (err) {
      setError(err.message);
    }
  }, [shareCode]);

  useEffect(() => {
    async function init() {
      setLoading(true);
      await loadPoll();
      await loadMatchup();
      await loadRankings();
      setLoading(false);
    }
    init();
  }, [loadPoll, loadMatchup, loadRankings]);

  async function handleVote(winnerId) {
    if (!matchup) return;
    try {
      await submitResult(shareCode, matchup.id, winnerId);
      setMatchupCount(c => c + 1);
      await loadMatchup();
      await loadRankings();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddOption(e) {
    e.preventDefault();
    if (!newOption.trim()) return;
    try {
      await addOption(shareCode, newOption.trim());
      setNewOption('');
      await loadPoll();
      await loadRankings();
      await loadMatchup();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleShare() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return <div className="loading">Loading poll...</div>;
  if (error && !poll) return <div className="error-page">Error: {error}</div>;

  return (
    <div className="poll-page">
      <div className="poll-header">
        <h1>{poll?.title}</h1>
        <div className="poll-meta">
          <span>{poll?.optionCount} options</span>
          <span>•</span>
          <span>{matchupCount} votes this session</span>
          <button className="btn-share" onClick={handleShare}>
            {copied ? '✓ Copied!' : '🔗 Share'}
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === 'vote' ? 'tab active' : 'tab'} onClick={() => setTab('vote')}>Vote</button>
        <button className={tab === 'rankings' ? 'tab active' : 'tab'} onClick={() => setTab('rankings')}>Rankings</button>
        <button className={tab === 'manage' ? 'tab active' : 'tab'} onClick={() => setTab('manage')}>Add Options</button>
      </div>

      {error && <p className="error">{error}</p>}

      {tab === 'vote' && (
        <div className="vote-section">
          {matchup ? (
            <MatchupCard matchup={matchup} onVote={handleVote} />
          ) : (
            <p className="empty-state">Need at least 2 options to start voting. Add more in the "Add Options" tab.</p>
          )}
        </div>
      )}

      {tab === 'rankings' && (
        <RankingList rankings={rankings} />
      )}

      {tab === 'manage' && (
        <div className="manage-section">
          <p className="info">New options start with a neutral rating (1500) and won't affect existing rankings.</p>
          <form className="add-option-form" onSubmit={handleAddOption}>
            <input
              type="text"
              placeholder="New option..."
              value={newOption}
              onChange={e => setNewOption(e.target.value)}
              maxLength={200}
            />
            <button type="submit" className="btn-primary">Add</button>
          </form>
          <div className="current-options">
            <h3>Current Options ({rankings.length})</h3>
            <ul>
              {rankings.map((r, i) => (
                <li key={r.id}>{r.label}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
