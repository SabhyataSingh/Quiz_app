export default function OptionButton({ text, index, status, onChoose }) {
  // status: 'idle' | 'correct' | 'wrong' | 'disabled'
  const classNames = ['opt'];
  if (status === 'correct') classNames.push('correct');
  if (status === 'wrong') classNames.push('wrong');
  if (status === 'disabled' || status === 'correct' || status === 'wrong') classNames.push('disabled');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') onChoose(index);
  };

  return (
    <div
      className={classNames.join(' ')}
      tabIndex={0}
      onClick={() => onChoose(index)}
      onKeyDown={handleKeyDown}
    >
      {text}
    </div>
  );
}
