export default function Flash({ sp }) {
  if (sp?.err) return <div className="note err" role="alert">{sp.err}</div>;
  if (sp?.ok) return <div className="note ok" role="status">{sp.ok}</div>;
  return null;
}
