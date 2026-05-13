export default function RankingList({ rankings }) {
  if (!rankings.length) {
    return <p className="empty-state">No rankings yet. Start voting to see results!</p>;
  }

  const maxRating = Math.max(...rankings.map(r => r.eloRating));
  const minRating = Math.min(...rankings.map(r => r.eloRating));
  const range = maxRating - minRating || 1;

  return (
    <div className="ranking-list">
      <div className="ranking-header">
        <span>#</span>
        <span>Option</span>
        <span>Rating</span>
        <span>Matches</span>
      </div>
      {rankings.map((item, index) => (
        <div key={item.id} className="ranking-row">
          <span className="rank">{index + 1}</span>
          <span className="rank-label">{item.label}</span>
          <span className="rank-rating">
            <span
              className="rating-bar"
              style={{ width: `${((item.eloRating - minRating) / range) * 100}%` }}
            />
            {item.eloRating}
          </span>
          <span className="rank-matches">{item.matchesPlayed}</span>
        </div>
      ))}
    </div>
  );
}
