function formatCategoryLabel(key) {
  return key
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function SettingsScreen({
  categories,
  category,
  setCategory,
  difficulty,
  setDifficulty,
  qcount,
  setQcount,
  aiTopic,
  setAiTopic,
  soundOn,
  onToggleSound,
  highScore,
  onStart,
  onBack,
}) {
  const handleDifficultyChange = (e) => {
    const value = e.target.value;
    setDifficulty(value);
    setQcount(value === 'easy' ? 10 : value === 'medium' ? 15 : 30);
  };

  return (
    <div id="settingsScreen" className="quiz-screen active">
      <div className="logo">
        <span className="dot"></span> <span>Quiz Settings</span>
      </div>

      <div className="group">
        <label>Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All (Mixed)</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {formatCategoryLabel(c)}
            </option>
          ))}
          <option value="ai">✨ AI-Generated Topic...</option>
        </select>
      </div>

      {category === 'ai' && (
        <div className="group" id="aiTopicGroup" style={{ display: 'block' }}>
          <label>Enter AI Topic / AI vishay daalein</label>
          <input
            type="text"
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="e.g., 80s Movies, Black Holes..."
          />
        </div>
      )}

      <div className="group">
        <label>Difficulty</label>
        <select value={difficulty} onChange={handleDifficultyChange}>
          <option value="easy">Easy (10)</option>
          <option value="medium">Medium (15)</option>
          <option value="hard">Hard (30)</option>
        </select>
      </div>

      <div className="group">
        <label>
          Questions Count (<span>{qcount}</span>)
        </label>
        <input
          type="range"
          min="4"
          max="30"
          value={qcount}
          onChange={(e) => setQcount(parseInt(e.target.value, 10))}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 6, color: 'var(--muted)' }}>
          <small>4</small>
          <small>30</small>
        </div>
      </div>

      <div className="row">
        <button className="btn" onClick={onStart}>
          Start Quiz
        </button>
        <button className="btn mute" onClick={onToggleSound}>
          {soundOn ? '🔊' : '🔇'}
        </button>
      </div>

      <small>
        High Score: <strong>{highScore ?? '-'}</strong>
      </small>
      <button className="back-btn" onClick={onBack}>
        ← Change Profile
      </button>
    </div>
  );
}
