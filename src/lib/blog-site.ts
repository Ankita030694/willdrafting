import type { BlogSite } from './blog-site-types';

// WillDrafting's settings for the shared blog system (post page, admin form, infographic).
export const BLOG_SITE: BlogSite = {
  name: 'WillDrafting.in',
  domain: 'willdrafting.in',
  blogPath: '/blogs',
  outsideRel: 'nofollow noopener noreferrer',
  disclaimer: 'This article is general information on Indian succession law, not legal advice for your family. Rules and dates can change, so check the current position before you act.',
  cta: {
    label: 'Make your will',
    title: 'Ready to put your wishes in writing?',
    sideTitle: 'Make your will online',
    text: 'Answer simple questions about your family and property, and get a will drafted for you.',
    button: 'Start your will',
    href: '/start',
    second: { label: 'See plans and pricing', href: '/pricing' },
  },
  theme: { page: '#FAF7F0', dark: '#172228', accent: '#C65378', accentDark: '#A53C5F', accentText: '#FFFFFF', tint: '#FBF3F4', line: '#EBD3DA' },
  infographic: { page: '#FAF7F0', header: '#172228', headerText: '#FFFFFF', accent: '#C65378', accentText: '#FFFFFF', accentDark: '#A53C5F', ink: '#172228', body: '#49585F', card: '#FFFFFF', line: '#E6DCC9' },
  coverSize: { width: 1536, height: 864 },
  authors: ['Advocate Anuj Anand Malik'],
  topicHint: "Optional: WillDrafting's view, notes, or a link to the news story",
};
