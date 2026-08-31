import QuestionCard from './QuestionCard.jsx';
import OptionButton from './OptionButton.jsx';
import ProgressBar from './ProgressBar.jsx';

export default function QuizScreen({
  categoryLabel,
  timeLeft,
  question,
  options,
  correctIndex,
  selectedIndex,
  answered,
  onChoose,
  onNext,
  onQuit,
  progressPercent,
}) {
  const getStatus = (index) => {
    if (!answered) return 'idle';
    if (index === selectedIndex) return index === correctIndex ? 'correct' : 'wrong';
    if (index === correctIndex) return 'correct';
    return 'disabled';
  };

  return (
    <div id="quizScreen" className="quiz-screen active">
      <div>
        <div className="meta">
          <div>
            Category: <strong>{categoryLabel}</strong>
          </div>
          <div>
            Time: <strong>{timeLeft}</strong>s
          </div>
        </div>

        <QuestionCard en={question.en} hi={question.hi} />

        <div className="options">
          {options.map((optText, i) => (
            <OptionButton
              key={`${i}-${optText}`}
              text={optText}
              index={i}
              status={getStatus(i)}
              onChoose={onChoose}
            />
          ))}
        </div>
      </div>

      <div className="footer">
        <ProgressBar percent={progressPercent} />
        <div className="controls">
          <button className="quit" onClick={onQuit}>
            Quit
          </button>
          <button className="next" disabled={!answered} onClick={onNext}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
