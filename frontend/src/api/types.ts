export interface User {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface InterviewTurn {
  id: string;
  turnNumber: number;
  question: string;
  answer: string | null;
  feedback: string | null;
  score: number | null;
}

export interface InterviewSession {
  id: string;
  difficulty: Difficulty;
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  createdAt: string;
  completedAt: string | null;
  turns: InterviewTurn[];
  topic: Topic | null;
}

export interface InterviewSessionSummary {
  id: string;
  difficulty: Difficulty;
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  createdAt: string;
  completedAt: string | null;
  topic: Pick<Topic, "name" | "slug"> | null;
  turnCount: number;
  avgScore: number | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedSessions {
  items: InterviewSessionSummary[];
  pagination: Pagination;
}

export interface AnalyticsOverview {
  totalSessions: number;
  completedSessions: number;
  inProgressSessions: number;
  avgScore: number | null;
  scoredAnswers: number;
  currentStreak: number;
}

export interface TopicBreakdownEntry {
  slug: string;
  name: string;
  sessionCount: number;
  completedCount: number;
  avgScore: number | null;
  lastPracticedAt: string | null;
}

export interface TrendPoint {
  sessionId: string;
  completedAt: string;
  avgScore: number;
}
