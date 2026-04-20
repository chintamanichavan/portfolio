/**
 * All portfolio content lives here.
 *
 * WHY: Separating data from presentation means you can:
 *  - Swap in a CMS or API later without touching components
 *  - Run A/B tests by swapping data objects
 *  - Let non-engineers edit content in one predictable file
 */

import type { NavLink, Project, Metric, Skill, SocialLink, EngineeringProject, ResearchPaper } from "../types";

export const SITE_CONFIG = {
  name: "Chintamani Chavan",
  title: "PhD Researcher · Applied Scientist",
  tagline:
    "Pursuing a PhD in AI/ML and building production systems that put research into practice.",
  email: "hello@chintamani.dev",
  copyright: `© ${new Date().getFullYear()} Chintamani Chavan. All rights reserved.`,
} as const;

export const NAV_LINKS: NavLink[] = [
  { label: "Home",             href: "/" },
  { label: "Projects",         href: "/projects" },
  { label: "Applied Research", href: "/research" },
  { label: "Blog",             href: "/blog" },
];

export const PROJECTS: Project[] = [
  {
    id: "applied-research",
    icon: "🔬",
    title: "Applied Research",
    subtitle: "PhD · AI/ML",
    description:
      "Pursuing a PhD in AI/ML — from theoretical foundations to production systems that make research tangible and impactful.",
    tags: ["AI/ML", "PhD", "Deep Learning", "Systems"],
    href: "/research",
  },
  {
    id: "engineering-projects",
    icon: "⚙️",
    title: "Engineering Projects",
    subtitle: "Systems · FinTech · AI/ML",
    description:
      "Production systems spanning low-latency FinTech infrastructure, Kubernetes-orchestrated platforms, and AI-powered pipelines — built for reliability at scale.",
    tags: ["Python", "Go", "C++", "Kubernetes", "AWS"],
    href: "/projects",
  },
  {
    id: "blog",
    icon: "✍️",
    title: "Blog",
    subtitle: "Writing · Ideas · Research Notes",
    description:
      "Thinking out loud — notes on AI/ML research, systems engineering, and ideas worth sharing.",
    tags: ["AI/ML", "Research", "Systems", "Ideas"],
    href: "/blog",
  },
];

export const METRICS: Metric[] = [
  { icon: "🎓", value: "PhD",  label: "Researcher in Progress" },
  { icon: "👤", value: "5",    label: "Years in Industry" },
  { icon: "🚀", value: "3",    label: "Projects in Progress" },
  { icon: "📄", value: "Soon", label: "Publications" },
];

export const SKILLS: Skill[] = [
  { name: "Python",          category: "language" },
  { name: "Go",              category: "language" },
  { name: "C++",             category: "language" },
  { name: "Java",            category: "language" },
  { name: "Bash",            category: "language" },
  { name: "Docker",          category: "devops"   },
  { name: "Kubernetes",      category: "devops"   },
  { name: "AWS",             category: "devops"   },
  { name: "Terraform",       category: "devops"   },
  { name: "GitHub Actions",  category: "devops"   },
  { name: "Prometheus",      category: "devops"   },
  { name: "Grafana",         category: "devops"   },
  { name: "Helm",            category: "devops"   },
  { name: "Linux",           category: "devops"   },
  { name: "PostgreSQL",      category: "other"    },
  { name: "PyTorch",         category: "ml"       },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { platform: "GitHub", url: "https://github.com/chintamani", icon: "github" },
  { platform: "LinkedIn", url: "https://linkedin.com/in/chintamani", icon: "linkedin" },
  { platform: "Twitter", url: "https://twitter.com/chintamani", icon: "twitter" },
];

export const ENGINEERING_PROJECTS: EngineeringProject[] = [
  {
    id: "agentic-rag",
    icon: "🤖",
    title: "Autonomous Agentic RAG",
    subtitle: "AI Systems · Multi-Agent · Guardrails",
    description:
      "A three-agent pipeline — Retriever, Reasoner, Verifier — that retrieves domain documents, reasons across them with chain-of-thought, then verifies grounding and consistency before surfacing a cited answer. Loops back if verification fails.",
    tags: ["LangGraph", "Claude 3.5", "Qdrant", "FastAPI", "Python", "RAGAS"],
    liveUrl: "/projects/agentic-rag",
    category: "ml",
    year: "2025",
    highlights: [
      "3-agent verification loop with auto-retry",
      "Hybrid BM25 + vector retrieval with re-ranking",
      "Hallucination rejection before output",
    ],
  },
  {
    id: "fraud-detection",
    icon: "🛡️",
    title: "Trustworthy Fraud Detection",
    subtitle: "FinTech · ML Systems · Real-Time",
    description:
      "A resilient transaction pipeline covering ingestion, real-time feature engineering, gradient-boosted risk scoring, and an immutable audit trail with SHAP explainability at every stage.",
    tags: ["Kafka", "XGBoost", "SHAP", "Redis", "FastAPI", "Python"],
    liveUrl: "/projects/fraud-detection",
    category: "ml",
    year: "2025",
    highlights: [
      "Sub-5ms feature computation via Redis feature store",
      "Immutable audit log with SHAP contributions per decision",
      "3-outcome demo: APPROVED · FLAGGED · REJECTED",
    ],
  },
  {
    id: "resilient-trade",
    icon: "⚡",
    title: "Resilient-Trade Engine",
    subtitle: "Systems · FinTech · Research",
    description:
      "A high-throughput matching engine with a lock-free Limit Order Book, automated circuit breakers, and a formal flash-crash performance analysis. Built in Rust, benchmarked at P99 < 1ms.",
    tags: ["Rust", "Aeron", "TimescaleDB", "Grafana", "Monte Carlo"],
    liveUrl: "/projects/resilient-trade",
    category: "infrastructure",
    year: "2025",
    highlights: [
      "P99 latency < 1ms at 50k orders/s",
      "Circuit breaker modelled on NYSE Rule 80B",
      "Monte Carlo flash-crash white paper",
    ],
  },
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: "paper-1",
    title: "Your Paper Title Here",
    authors: ["Chintamani Chavan", "Co-Author One", "Co-Author Two"],
    venue: "NeurIPS 2024",
    year: 2024,
    abstract:
      "A brief abstract describing the research contribution, methodology, and key findings of this work. Replace with your actual abstract.",
    pdfUrl: "https://arxiv.org/pdf/your-paper-id",
    arxivUrl: "https://arxiv.org/abs/your-paper-id",
    status: "published",
    tags: ["Machine Learning", "NLP"],
  },
  {
    id: "paper-2",
    title: "Another Research Paper Title",
    authors: ["Chintamani Chavan", "Co-Author Three"],
    venue: "ICML 2024",
    year: 2024,
    abstract:
      "A brief abstract describing the research contribution, methodology, and key findings of this work. Replace with your actual abstract.",
    pdfUrl: "https://arxiv.org/pdf/your-paper-id-2",
    arxivUrl: "https://arxiv.org/abs/your-paper-id-2",
    award: "Best Paper Award",
    status: "published",
    tags: ["Deep Learning", "Computer Vision"],
  },
  {
    id: "paper-3",
    title: "Third Paper Title",
    authors: ["Chintamani Chavan", "Co-Author Four", "Co-Author Five"],
    venue: "ICLR 2023",
    year: 2023,
    abstract:
      "A brief abstract describing the research contribution, methodology, and key findings of this work. Replace with your actual abstract.",
    doiUrl: "https://doi.org/your-doi",
    status: "published",
    tags: ["Reinforcement Learning"],
  },
];
