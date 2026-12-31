export type DomainCategory =
  | 'All'
  | 'Healthcare & Civic AI'
  | 'Systems, Security & DevTools'
  | 'Games, 3D & XR'
  | 'Open Source & Creative';

export interface ArchiveEntry {
  id: string;
  month: string;
  date: string;
  title: string;
  tagline: string;
  domain: Exclude<DomainCategory, 'All'>;
  type: string;
  stack: string[];
  metrics: string;
  repoUrl: string | null;
  liveUrl: string | null;
  lesson: string;
}

export interface TurningPoint {
  id: string;
  date: string;
  title: string;
  summary: string;
}

export interface ArchiveData {
  meta: {
    owner: string;
    githubHandle: string;
    githubProfileUrl: string;
    websiteUrl: string;
    year: number;
    snapshotDate: string;
    stats: {
      publicRepos: number;
      hackathonsShipped: number;
      bilingualSkills: number;
      godotAutomatedTestsPassed: number;
      patentPendingFilings: number;
    };
    languages: { name: string; count: number }[];
  };
  turningPoints: TurningPoint[];
  entries: ArchiveEntry[];
  timeCapsule2027: {
    sealedDate: string;
    openDate: string;
    letter: string;
  };
}

export interface AskResult {
  answer: string;
  citedIds: string[];
  takeaway: string;
}

export interface SynthesizeResult {
  sharedPattern: string;
  riskToAvoid: string;
  next2027Build: string;
  citedIds: string[];
}

export interface CuratorResponse<T> {
  source: 'live-proxy' | 'live-byok' | 'verified-snapshot';
  model: string;
  result: T;
  note?: string;
}
