export default function ResultModal({ open, score, total, isNewHighScore, onPlayAgain, onClose }) {
  return (
    <div className={`modal${open ? ' open' : ''}`} aria-hidden={!open}>
      <div className="box">
        <h2>Quiz Completed 🎉</h2>
        <div className="scoreBig">
          {score} / {total}
        </div>
        <div style={{ fontWeight: 700, opacity: 0.9 }}>
          {isNewHighScore ? 'New High Score 🎉' : 'Good attempt — keep going!'}
        </div>
        <div className="rowBtns">
          <button className="btn" onClick={onPlayAgain}>
            Play Again
          </button>
          <button className="ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
