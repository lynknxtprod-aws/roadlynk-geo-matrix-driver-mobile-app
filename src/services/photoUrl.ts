const isPhotoUrl = (value: string) => /^(https?:\/\/|\/)\S+$/.test(value);

/**
 * The first photo link in an upload response, made absolute with `origin` when the server
 * sends a path ("/uploads/a.jpg"). Looks through the whole body, so `{ urls: [...] }`,
 * `{ data: [{ url }] }` and similar shapes all work. Null when there is no link.
 */
export const findPhotoUrl = (body: unknown, origin: string): string | null => {
  const queue: unknown[] = [body];
  while (queue.length) {
    const value = queue.shift();
    if (typeof value === 'string') {
      if (isPhotoUrl(value)) return value.startsWith('/') ? `${origin}${value}` : value;
    } else if (Array.isArray(value)) {
      queue.push(...value);
    } else if (value !== null && typeof value === 'object') {
      const entries = Object.entries(value);
      // Prefer fields named like a link over other strings (ids, names).
      entries.sort(([a], [b]) => Number(/url|link|location/i.test(b)) - Number(/url|link|location/i.test(a)));
      queue.push(...entries.map(([, item]) => item));
    }
  }
  return null;
};
