import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildCanonicalUrl } from '../utils/seo';

interface PageMetaProps {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
}

function upsertSingleMeta(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  const matches = document.querySelectorAll<HTMLMetaElement>(selector);
  let el = matches[0];
  for (let i = 1; i < matches.length; i += 1) {
    matches[i].remove();
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  if (el.getAttribute('content') !== content) {
    el.setAttribute('content', content);
  }
}

function upsertSingleCanonical(href: string) {
  const matches = document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
  let link = matches[0];
  for (let i = 1; i < matches.length; i += 1) {
    matches[i].remove();
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) {
    link.setAttribute('href', href);
  }
}

export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description,
  canonicalPath,
  noIndex = false,
}) => {
  const { pathname } = useLocation();
  const canonicalUrl = buildCanonicalUrl(canonicalPath ?? pathname);

  useEffect(() => {
    const titleEls = document.querySelectorAll('head > title');
    for (let i = 1; i < titleEls.length; i += 1) {
      titleEls[i].remove();
    }
    if (document.title !== title) {
      document.title = title;
    }

    upsertSingleMeta('meta[name="description"]', 'name', 'description', description);
    upsertSingleMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );
    upsertSingleMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertSingleMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertSingleMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertSingleMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertSingleMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertSingleCanonical(canonicalUrl);
  }, [title, description, canonicalUrl, noIndex]);

  return null;
};
