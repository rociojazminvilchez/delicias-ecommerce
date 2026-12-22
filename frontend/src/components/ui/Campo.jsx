export default function Campo({ id, label, ayuda, error, children }) {
  return (
    <div className={`campo${error ? " campo--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <span id={`${id}-error`} className="campo__error" role="alert">
          {error}
        </span>
      ) : (
        ayuda && <span className="campo__ayuda">{ayuda}</span>
      )}
    </div>
  );
}
