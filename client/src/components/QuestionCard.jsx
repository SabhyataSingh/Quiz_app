export default function QuestionCard({ en, hi }) {
  return (
    <div className="question">
      <span className="en-q">{en}</span>
      <span className="hi-q">{hi}</span>
    </div>
  );
}
