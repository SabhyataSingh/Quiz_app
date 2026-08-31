export default function Loader({ open, text }) {
  return (
    <div id="loader" className={`modal${open ? ' open' : ''}`}>
      <div className="spinner"></div>
      <p>{text}</p>
    </div>
  );
}
