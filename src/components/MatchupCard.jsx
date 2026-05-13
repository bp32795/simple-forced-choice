export default function MatchupCard({ matchup, onVote }) {
  const { option1, option2 } = matchup;

  return (
    <div className="matchup-card">
      <p className="matchup-prompt">Which do you prefer?</p>
      <div className="matchup-options">
        <button className="choice-btn" onClick={() => onVote(option1.id)}>
          <span className="choice-label">{option1.label}</span>
        </button>
        <div className="vs">VS</div>
        <button className="choice-btn" onClick={() => onVote(option2.id)}>
          <span className="choice-label">{option2.label}</span>
        </button>
      </div>
    </div>
  );
}
