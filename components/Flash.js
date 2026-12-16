import { flashSig, same } from '@/lib/secure';

// Shows a message only if this site made the link (see back() in app/actions.js).
export default function Flash({ sp }) {
  for (const kind of ['err', 'ok']) {
    const msg = typeof sp?.[kind] === 'string' ? sp[kind] : null;
    if (msg && typeof sp.s === 'string' && same(sp.s, flashSig(kind, msg)))
      return kind === 'err' ? <p className="flash err" role="alert">{msg}</p> : <p className="flash" role="status">{msg}</p>;
  }
  return null;
}
