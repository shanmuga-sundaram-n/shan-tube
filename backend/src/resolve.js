export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const ID_RE = /^UC[\w-]{22}$/;

/** Classify user input as {type:'id'|'handle'|'legacy', value}. Throws InputError if unusable. */
export function parseChannelInput(raw) {
  const input = String(raw || '').trim();
  if (!input) throw new InputError('Enter a channel URL, @handle or channel id');
  if (ID_RE.test(input)) return { type: 'id', value: input };
  if (/^@[\w.\-]+$/.test(input)) return { type: 'handle', value: input };

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    throw new InputError('Could not understand that channel input');
  }
  if (!/(^|\.)youtube\.com$/i.test(url.hostname)) {
    if (/^[\w.\-]+$/.test(input)) return { type: 'handle', value: `@${input}` };
    throw new InputError('Not a YouTube channel URL');
  }
  const parts = url.pathname.split('/').filter(Boolean);
  const [first, second] = parts;
  if (first === 'channel' && ID_RE.test(second || '')) return { type: 'id', value: second };
  if (first?.startsWith('@')) return { type: 'handle', value: decodeURIComponent(first) };
  if ((first === 'c' || first === 'user') && second) return { type: 'legacy', value: decodeURIComponent(second) };
  throw new InputError('Not a channel URL (use a /channel/, /@handle, /c/ or /user/ link)');
}

export async function resolveChannel(yt, raw) {
  const parsed = parseChannelInput(raw);
  let channel = null;
  if (parsed.type === 'id') channel = await yt.channelById(parsed.value);
  else if (parsed.type === 'handle') channel = await yt.channelByHandle(parsed.value);
  else {
    const results = await yt.searchChannels(parsed.value);
    const want = parsed.value.toLowerCase();
    channel = results.find((c) => c.title?.toLowerCase() === want) || null;
    if (!channel && results.length) {
      throw new InputError('Ambiguous legacy channel URL. Use the channel\'s @handle or /channel/ URL instead.', 422);
    }
  }
  if (!channel) throw new InputError('No channel found for that input', 404);
  return channel;
}
