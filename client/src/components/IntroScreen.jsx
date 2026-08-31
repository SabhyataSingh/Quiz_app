export default function IntroScreen({ onGetStarted }) {
  return (
    <div id="introScreen" className="quiz-screen active">
      <div className="logo">
        <span className="dot"></span> <span>Ultimate Quiz</span>
      </div>
      <h1>Welcome to the Ultimate Quiz!</h1>
      <p>
        Test your knowledge on a wide variety of topics. Customize your challenge or dive right in. Are you
        ready?
      </p>
      <button className="btn" onClick={onGetStarted}>
        Get Started
      </button>
    </div>
  );
}
