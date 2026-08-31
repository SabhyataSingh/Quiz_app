export default function ProgressBar({ percent }) {
  return (
    <div className="progress">
      <i style={{ width: `${percent}%` }}></i>
    </div>
  );
}
