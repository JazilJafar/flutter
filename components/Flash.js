export default function Flash({ sp }) {
  if (sp?.err) return <p className="flash err" role="alert">{sp.err}</p>;
  if (sp?.ok) return <p className="flash" role="status">{sp.ok}</p>;
  return null;
}
