export const DEFAULT_GREETING = {
  to: 'Dear Friend',
  from: 'Someone Special',
  msg: 'Wishing you a radiant 2027 filled with wonder, bold new beginnings, and unforgettable moments under golden skies.',
};

const MAX_NAME_LEN = 40;
const MAX_MSG_LEN = 220;

export function sanitizeText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function readGreetingFromUrl(search = window.location.search) {
  const params = new URLSearchParams(search);
  const rawTo = sanitizeText(params.get('to'), MAX_NAME_LEN);
  const rawFrom = sanitizeText(params.get('from'), MAX_NAME_LEN);
  const rawMsg = sanitizeText(params.get('msg'), MAX_MSG_LEN);

  return {
    to: rawTo || DEFAULT_GREETING.to,
    from: rawFrom || DEFAULT_GREETING.from,
    msg: rawMsg || DEFAULT_GREETING.msg,
    hasCustomTo: Boolean(rawTo),
    hasCustomFrom: Boolean(rawFrom),
    hasCustomMsg: Boolean(rawMsg),
  };
}

export function buildShareUrl({ to, from, msg }, baseHref = window.location.href) {
  const url = new URL(baseHref);
  url.search = '';
  url.hash = '';

  const cleanTo = sanitizeText(to, MAX_NAME_LEN);
  const cleanFrom = sanitizeText(from, MAX_NAME_LEN);
  const cleanMsg = sanitizeText(msg, MAX_MSG_LEN);

  if (cleanTo) url.searchParams.set('to', cleanTo);
  if (cleanFrom) url.searchParams.set('from', cleanFrom);
  if (cleanMsg) url.searchParams.set('msg', cleanMsg);

  return url.toString();
}

export function buildWhatsAppCopy({ to, from, msg }, shareUrl) {
  const cleanTo = sanitizeText(to, MAX_NAME_LEN);
  const cleanFrom = sanitizeText(from, MAX_NAME_LEN);
  const cleanMsg = sanitizeText(msg, MAX_MSG_LEN) || DEFAULT_GREETING.msg;

  const lines = [];
  lines.push(cleanTo ? `✨ Happy New Year 2027, ${cleanTo}! ✨` : '✨ Happy New Year 2027! ✨');
  lines.push('');
  lines.push(`"${cleanMsg}"`);
  if (cleanFrom) {
    lines.push(`— ${cleanFrom}`);
  }
  lines.push('');
  lines.push('Step inside your interactive 3D Golden Gala metaverse:');
  lines.push(shareUrl);

  return lines.join('\n');
}

export function buildWhatsAppHref(greeting, shareUrl) {
  const text = buildWhatsAppCopy(greeting, shareUrl);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
