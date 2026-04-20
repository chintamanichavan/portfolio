/**
 * Core domain types for the portfolio application.
 * Centralised here so every component imports from one place —
 * makes refactors and API-shape changes a single-file edit.
 */

export interface NavLink {
  /** Display text shown in the navbar */
  label: string;
  /** Anchor href — can be a hash (#projects) or a route (/blog) */
  href: string;
}

export interface Project {
  /** Unique key used for React lists and potential future routing */
  id: string;
  /** Emoji or icon identifier rendered in the card header */
  icon: string;
  /** Project name */
  title: string;
  /** Attribution / role */
  subtitle: string;
  /** Short description (1-2 sentences) */
  description: string;
  /** Technology tags shown as pills */
  tags: string[];
  /** Route the card navigates to when clicked */
  href?: string;
}

export interface Metric {
  /** Emoji or icon identifier */
  icon: string;
  /** Display value — kept as string to support "5+", "2k+" etc. */
  value: string;
  /** Label beneath the value */
  label: string;
}

export interface Skill {
  /** Skill name */
  name: string;
  /** Optional category for future grouping/filtering */
  category?: "language" | "framework" | "devops" | "ml" | "other";
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

export interface EngineeringProject {
  id: string;
  icon: string;
  title: string;
  /** One-liner role or attribution */
  subtitle: string;
  description: string;
  tags: string[];
  liveUrl?: string;
  sourceUrl?: string;
  category?: "fullstack" | "infrastructure" | "ml" | "open-source" | "other";
  year?: string;
  /** Highlight metrics e.g. "10k users", "99.9% uptime" */
  highlights?: string[];
}

export interface ResearchPaper {
  id: string;
  title: string;
  /** Ordered list — your name should be first if first-author */
  authors: string[];
  /** Conference, journal, or workshop name */
  venue: string;
  year: number;
  /** 2–4 sentence abstract */
  abstract: string;
  pdfUrl?: string;
  doiUrl?: string;
  arxivUrl?: string;
  award?: string;
  status?: "published" | "preprint" | "under-review";
  tags?: string[];
}
