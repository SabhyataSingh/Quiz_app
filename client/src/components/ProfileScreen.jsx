const PROFILES = [
  { id: 'kids', icon: '👶', label: 'Kids' },
  { id: 'student', icon: '🎓', label: 'Student' },
  { id: 'adult', icon: '🧔', label: 'Adult' },
];

export default function ProfileScreen({ onSelectProfile, onBack }) {
  return (
    <div id="profileScreen" className="quiz-screen active">
      <h2>Who is playing? / Kaun khel raha hai?</h2>
      <div className="profile-options">
        {PROFILES.map((p) => (
          <div key={p.id} className="profile-btn" onClick={() => onSelectProfile(p.id)}>
            <span className="icon">{p.icon}</span>
            <span className="label">{p.label}</span>
          </div>
        ))}
      </div>
      <button className="back-btn" onClick={onBack}>
        ← Go Back
      </button>
    </div>
  );
}
