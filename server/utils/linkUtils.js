const URL_REGEX = /https?:\/\/[^\s<>()]+/gi;

const extractLinks = (content = '') => {
  const matches = content.match(URL_REGEX) || [];
  const seen = new Set();
  const links = [];

  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;:!?)]+$/, '');
    if (seen.has(cleaned)) continue;
    seen.add(cleaned);
    try {
      const parsed = new URL(cleaned);
      const hostname = parsed.hostname.toLowerCase();
      const isInternal =
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname.endsWith('.harbor.internal') ||
        hostname.endsWith('.workspace.local');
      links.push({
        url: cleaned,
        domain: hostname,
        protocol: parsed.protocol.replace(':', ''),
        isExternal: !isInternal,
      });
    } catch {
      // Ignore malformed URLs
    }
  }

  return links;
};

module.exports = { extractLinks };
