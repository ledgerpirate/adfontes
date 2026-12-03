export const SITE = {
  name: 'AdFontes',
  wordmark: 'ADFONTES',
  tagline: 'Back to the sources.',
  description:
    'AdFontes is a review of ideas. Every essay begins with one book — read closely, quoted honestly, and argued with.',
  publisher: 'AdFontes', // e.g. "Published by the … Foundation" — set when decided
  // Until launch the whole site asks search engines not to index it.
  launched: false,
  // Paste a real newsletter form endpoint here (Buttondown, Beehiiv, Substack…).
  // While empty, the site never shows a fake form — it links to /newsletter instead.
  newsletterAction: '',
  social: [] as { label: string; href: string }[],
  // Editorial team shown on /about. Leave empty to hide the masthead list.
  masthead: [] as { role: string; name: string }[],
};

export const CURRENT_ISSUE = 'issue-01';

export type TopicKey = 'philosophy' | 'history' | 'politics' | 'economics' | 'literature' | 'religion';

export const TOPICS: Record<TopicKey, { name: string; glyph: string; blurb: string }> = {
  philosophy: { name: 'Philosophy', glyph: '∴', blurb: 'Arguments about how to live, what to know and what to want.' },
  history: { name: 'History', glyph: '¶', blurb: 'How we got here, told by the people who wrote it down.' },
  politics: { name: 'Politics', glyph: '§', blurb: 'Power, the state and the citizen — from the treatises themselves.' },
  economics: { name: 'Economics', glyph: '%', blurb: 'Markets, money and work, read from the first principles up.' },
  literature: { name: 'Literature', glyph: 'Aa', blurb: 'Novels, poems and the questions only fiction can ask.' },
  religion: { name: 'Religion', glyph: '✦', blurb: 'Scripture, belief and the traditions that carried them.' },
};

export const NAV_SECONDARY = [
  { label: 'Books', href: '/books/' },
  { label: 'Issues', href: '/issues/' },
  { label: 'Archive', href: '/archive/' },
  { label: 'About', href: '/about/' },
];
