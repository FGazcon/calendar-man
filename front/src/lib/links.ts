import type { ResourceLink } from '../types';

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getUrlHostname(url: string): string {
  try {
    return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function getInterestLinks(item: {
  links?: ResourceLink[];
  resourceUrl?: string;
}): ResourceLink[] {
  if (item.links && item.links.length > 0) return item.links;
  if (item.resourceUrl) {
    return [
      {
        id: 'legacy_url',
        label: getUrlHostname(item.resourceUrl),
        url: item.resourceUrl,
      },
    ];
  }
  return [];
}
