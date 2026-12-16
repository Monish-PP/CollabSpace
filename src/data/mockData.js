export const CATEGORIES = [
  { id: 'all', label: 'All Discussions' },
  { id: 'general', label: 'General' },
  { id: 'ideas', label: 'Product Ideas' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'design', label: 'Design & UX' },
  { id: 'career', label: 'Career & Growth' },
];

export const INITIAL_USERS = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    handle: '@arivera',
    role: 'Member',
    avatarColor: 'bg-indigo-600',
    initials: 'AR',
    bio: 'Frontend developer & design systems enthusiast.',
  },
  {
    id: 'u2',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Moderator',
    avatarColor: 'bg-emerald-600',
    initials: 'ML',
    bio: 'Product designer focused on accessible community tools.',
  },
  {
    id: 'u3',
    name: 'Jordan Lee',
    handle: '@jlee',
    role: 'Admin',
    avatarColor: 'bg-amber-600',
    initials: 'JL',
    bio: 'Platform architect & open-source maintainer.',
  },
  {
    id: 'u4',
    name: 'Priya Nair',
    handle: '@priyanair',
    role: 'Member',
    avatarColor: 'bg-rose-600',
    initials: 'PN',
    bio: 'Full-stack engineer exploring collaborative workflows.',
  },
];

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

export const INITIAL_POSTS = [
  {
    id: 'p1',
    title: 'How should we structure design tokens for multi-theme React apps?',
    content:
      'We are scaling our component library and want to support light, dark, and high-contrast themes without duplicating utility classes everywhere.\n\nHas anyone had success combining CSS custom properties with Tailwind v4 @theme blocks? Curious to hear trade-offs around runtime switching and maintainability.',
    category: 'design',
    tags: ['design-systems', 'tailwind', 'css'],
    authorId: 'u2',
    createdAt: hoursAgo(2),
    likes: ['u1', 'u3', 'u4'],
    bookmarks: ['u1'],
    commentCount: 4,
    pinned: true,
  },
  {
    id: 'p2',
    title: 'Proposal: Weekly async demo threads for side projects',
    content:
      'I would love a dedicated recurring thread every Friday where members can drop a 2-minute Loom or screenshot of something they built this week—even if it is rough or half-finished.\n\nSharing work-in-progress builds momentum and makes it easier to get early feedback before polishing.',
    category: 'ideas',
    tags: ['community', 'feedback', 'showcase'],
    authorId: 'u4',
    createdAt: hoursAgo(6),
    likes: ['u1', 'u2'],
    bookmarks: [],
    commentCount: 7,
    pinned: false,
  },
  {
    id: 'p3',
    title: 'Lessons learned migrating state from Redux to lightweight React Context',
    content:
      'Over the past quarter we simplified our client state by splitting server cache (TanStack Query) from local UI state (small focused Context providers).\n\nBundle size dropped noticeably and onboarding new contributors became much faster. Happy to share our folder structure if helpful!',
    category: 'engineering',
    tags: ['react', 'architecture', 'state-management'],
    authorId: 'u3',
    createdAt: hoursAgo(14),
    likes: ['u2', 'u4'],
    bookmarks: ['u1', 'u2'],
    commentCount: 5,
    pinned: false,
  },
  {
    id: 'p4',
    title: 'Welcome to Collab Space! Introduce yourself here',
    content:
      'Whether you are here to brainstorm product ideas, debug tricky frontend issues, or connect with fellow builders, drop a quick hello below.\n\nShare what you are currently working on and one topic you would love to learn more about this month.',
    category: 'general',
    tags: ['welcome', 'introductions'],
    authorId: 'u1',
    createdAt: hoursAgo(28),
    likes: ['u2', 'u3'],
    bookmarks: [],
    commentCount: 9,
    pinned: false,
  },
];
