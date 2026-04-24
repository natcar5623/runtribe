import type { PaceLevel } from './fakeAuth';

export type MockUser = {
  id: string;
  handle: string;
  displayName: string;
  avatarUrl?: string;
  city?: string;
  paceLevel?: PaceLevel;
  bio?: string;
  streakDays: number;
  totalMiles: number;
  tribesCount: number;
  eventsAttendedCount: number;
};

export type MockTribe = {
  id: string;
  slug: string;
  name: string;
  description: string;
  city: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  memberCount: number;
  isMember: boolean;
};

export type MockEvent = {
  id: string;
  tribeId?: string;
  tribeName?: string;
  title: string;
  startsAt: string; // ISO
  locationName: string;
  distanceMiles?: number;
  paceLevel?: PaceLevel | 'any';
  attendeeCount: number;
  isGoing: boolean;
  coverImageUrl?: string;
};

export type MockPost = {
  id: string;
  author: MockUser;
  tribeName?: string;
  postType: 'run_recap' | 'photo' | 'milestone' | 'event_announcement';
  body?: string;
  mediaUrls?: string[];
  runRecap?: { distanceMiles: number; durationSeconds: number; paceSecondsPerMile: number };
  createdAt: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
};

export const mockUsers: MockUser[] = [
  {
    id: 'u1', handle: 'alex_miles', displayName: 'Alex Chen',
    avatarUrl: 'https://i.pravatar.cc/150?img=12',
    city: 'Brooklyn, NY', paceLevel: 'moderate',
    bio: 'Sub-4 marathon goal. Coffee after, always.',
    streakDays: 14, totalMiles: 412.3, tribesCount: 3, eventsAttendedCount: 18,
  },
  {
    id: 'u2', handle: 'maya_runs', displayName: 'Maya Patel',
    avatarUrl: 'https://i.pravatar.cc/150?img=47',
    city: 'Brooklyn, NY', paceLevel: 'fast',
    bio: 'Track coach. Mile repeats > life.',
    streakDays: 42, totalMiles: 1245.0, tribesCount: 2, eventsAttendedCount: 56,
  },
  {
    id: 'u3', handle: 'theo_slow', displayName: 'Theo Jordan',
    avatarUrl: 'https://i.pravatar.cc/150?img=68',
    city: 'Brooklyn, NY', paceLevel: 'casual',
    bio: 'New to running. Taking it slow.',
    streakDays: 6, totalMiles: 23.5, tribesCount: 1, eventsAttendedCount: 2,
  },
  {
    id: 'u4', handle: 'priya_p', displayName: 'Priya Shah',
    avatarUrl: 'https://i.pravatar.cc/150?img=32',
    city: 'Queens, NY', paceLevel: 'elite',
    bio: 'Qualified Boston 2026.',
    streakDays: 89, totalMiles: 2810.5, tribesCount: 4, eventsAttendedCount: 112,
  },
];

export const mockTribes: MockTribe[] = [
  {
    id: 't1', slug: 'brooklyn-bridge-runners', name: 'Brooklyn Bridge Runners',
    description: 'Weekly bridge loops. All paces welcome.',
    city: 'Brooklyn, NY',
    avatarUrl: 'https://picsum.photos/seed/bbrunners/200',
    coverImageUrl: 'https://picsum.photos/seed/bbcover/600/300',
    memberCount: 247, isMember: true,
  },
  {
    id: 't2', slug: 'prospect-park-pace', name: 'Prospect Park Pace Club',
    description: 'Tempo Tuesdays, long runs Saturdays.',
    city: 'Brooklyn, NY',
    avatarUrl: 'https://picsum.photos/seed/pppc/200',
    coverImageUrl: 'https://picsum.photos/seed/pppcover/600/300',
    memberCount: 89, isMember: true,
  },
  {
    id: 't3', slug: 'sunrise-striders', name: 'Sunrise Striders',
    description: '6am runs before work. Coffee after.',
    city: 'Queens, NY',
    avatarUrl: 'https://picsum.photos/seed/sunrise/200',
    coverImageUrl: 'https://picsum.photos/seed/sunrisecover/600/300',
    memberCount: 134, isMember: false,
  },
  {
    id: 't4', slug: 'manhattan-marathon-collective', name: 'Manhattan Marathon Collective',
    description: 'Training for 26.2 together since 2018.',
    city: 'Manhattan, NY',
    avatarUrl: 'https://picsum.photos/seed/mmc/200',
    coverImageUrl: 'https://picsum.photos/seed/mmccover/600/300',
    memberCount: 412, isMember: false,
  },
];

const dateFromNow = (daysFromNow: number, hour = 7): string => {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromNow);
  dt.setHours(hour, 0, 0, 0);
  return dt.toISOString();
};

export const mockEvents: MockEvent[] = [
  {
    id: 'e1', tribeId: 't1', tribeName: 'Brooklyn Bridge Runners',
    title: 'Saturday Bridge Loop', startsAt: dateFromNow(2),
    locationName: 'DUMBO Archway', distanceMiles: 6.2, paceLevel: 'any',
    attendeeCount: 34, isGoing: true,
    coverImageUrl: 'https://picsum.photos/seed/bridge/600/300',
  },
  {
    id: 'e2', tribeId: 't2', tribeName: 'Prospect Park Pace Club',
    title: 'Tempo Tuesday', startsAt: dateFromNow(4, 18),
    locationName: 'Grand Army Plaza', distanceMiles: 5.0, paceLevel: 'fast',
    attendeeCount: 12, isGoing: false,
  },
  {
    id: 'e3', tribeId: 't3', tribeName: 'Sunrise Striders',
    title: '6AM Queens Boulevard', startsAt: dateFromNow(1, 6),
    locationName: '71st Ave / Austin St', distanceMiles: 4.0, paceLevel: 'casual',
    attendeeCount: 8, isGoing: false,
  },
  {
    id: 'e4',
    title: 'Prospect Park Half Marathon', startsAt: dateFromNow(21, 8),
    locationName: 'Prospect Park Bandshell', distanceMiles: 13.1, paceLevel: 'any',
    attendeeCount: 289, isGoing: false,
    coverImageUrl: 'https://picsum.photos/seed/halfmara/600/300',
  },
  {
    id: 'e5', tribeId: 't1', tribeName: 'Brooklyn Bridge Runners',
    title: 'Easy Sunday Shakeout', startsAt: dateFromNow(3, 9),
    locationName: 'Pier 2, Brooklyn Bridge Park', distanceMiles: 3.0, paceLevel: 'casual',
    attendeeCount: 18, isGoing: false,
  },
];

const hoursAgo = (h: number): string => {
  const dt = new Date();
  dt.setHours(dt.getHours() - h);
  return dt.toISOString();
};

export const mockPosts: MockPost[] = [
  {
    id: 'p1', author: mockUsers[1], tribeName: 'Prospect Park Pace Club',
    postType: 'run_recap',
    body: 'Mile repeats at the track. Legs heavy but hit target splits. On to the long run Saturday.',
    runRecap: { distanceMiles: 6.2, durationSeconds: 6.2 * 450, paceSecondsPerMile: 450 },
    createdAt: hoursAgo(2), likeCount: 24, commentCount: 5, likedByMe: false,
    mediaUrls: ['https://picsum.photos/seed/post1/600/600'],
  },
  {
    id: 'p2', author: mockUsers[0], tribeName: 'Brooklyn Bridge Runners',
    postType: 'photo',
    body: 'Sunrise over the Manhattan Bridge. Worth the 5:30 alarm.',
    createdAt: hoursAgo(5), likeCount: 47, commentCount: 12, likedByMe: true,
    mediaUrls: ['https://picsum.photos/seed/post2/600/600'],
  },
  {
    id: 'p3', author: mockUsers[2],
    postType: 'milestone',
    body: 'FIRST 5K DONE. Thank you to everyone who said "just start."',
    createdAt: hoursAgo(8), likeCount: 89, commentCount: 23, likedByMe: true,
  },
  {
    id: 'p4', author: mockUsers[3], tribeName: 'Manhattan Marathon Collective',
    postType: 'run_recap',
    body: '20-miler in the bag. Boston training is wild.',
    runRecap: { distanceMiles: 20.0, durationSeconds: 20 * 435, paceSecondsPerMile: 435 },
    createdAt: hoursAgo(14), likeCount: 156, commentCount: 31, likedByMe: false,
  },
  {
    id: 'p5', author: mockUsers[0], tribeName: 'Brooklyn Bridge Runners',
    postType: 'event_announcement',
    body: 'Saturday bridge loop is ON — weather looks perfect. See you at the archway at 7.',
    createdAt: hoursAgo(22), likeCount: 18, commentCount: 4, likedByMe: false,
  },
  {
    id: 'p6', author: mockUsers[1], tribeName: 'Prospect Park Pace Club',
    postType: 'photo',
    body: 'Coffee debrief after tempo Tuesday.',
    createdAt: hoursAgo(30), likeCount: 62, commentCount: 8, likedByMe: false,
    mediaUrls: ['https://picsum.photos/seed/post6/600/600'],
  },
];

export const mockCurrentUserStats = {
  streakDays: 9,
  totalMiles: 87.4,
  tribesCount: 2,
  eventsAttendedCount: 4,
};
