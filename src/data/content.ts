/**
 * All portfolio content lives here.
 *
 * WHY: Separating data from presentation means you can:
 *  - Swap in a CMS or API later without touching components
 *  - Run A/B tests by swapping data objects
 *  - Let non-engineers edit content in one predictable file
 */

import type { NavLink, Project, Metric, SocialLink, EngineeringProject, Job, ResearchPaper } from "../types";

export const SITE_CONFIG = {
  name: "Chintamani Chavan",
  title: "Senior DevOps Engineer · Chicago",
  tagline:
    "Senior DevOps engineer at Sunrise Futures. On my own time, I’m building the parts of an exchange, starting with the matching engine shown here.",
  email: "chintamani.chavan07@gmail.com",
  copyright: `© ${new Date().getFullYear()} Chintamani Chavan. All rights reserved.`,
} as const;

export const NAV_LINKS: NavLink[] = [
  { label: "Projects",   href: "/projects" },
  { label: "Experience", href: "/#experience" },
  { label: "Research",   href: "/research" },
];

/** Work history, newest first. Keep it in step with the resume. */
export const EXPERIENCE: Job[] = [
  {
    role: "Senior DevOps Engineer",
    company: "Sunrise Futures",
    place: "Chicago",
    dates: "Oct 2023 – now",
    points: [
      "Keep order-execution systems running through the trading day: on-call, production management and releases",
      "Trace new production incidents to their cause with trading, development and exchange teams, then ship the fix",
      "Built a Python orchestrator that starts, checks and stops trading systems around each session",
    ],
  },
  {
    role: "Operations Engineer",
    company: "Cardinal Capital",
    place: "Chicago",
    dates: "Apr 2022 – Jun 2023",
    points: [
      "Set up trading infrastructure, and Airflow pipelines that monitor how trade algorithms perform",
      "Built real-time dashboards for trade data and trade errors",
    ],
  },
  {
    role: "Systems Engineer",
    company: "Modis, for Fujifilm",
    place: "Rochester, NY",
    dates: "May 2021 – Mar 2022",
    points: ["Cut server downtime between releases from 15 minutes to 30 seconds"],
  },
];

export const PROJECTS: Project[] = [
  {
    id: "applied-research",
    icon: "🔬",
    title: "Applied Research",
    subtitle: "AI/ML",
    description:
      "Research in AI/ML — from theoretical foundations to production systems that make research tangible and impactful.",
    tags: ["AI/ML", "Deep Learning", "Systems"],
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
  { icon: "👤", value: "5",    label: "Years in Industry" },
  { icon: "🚀", value: "3",    label: "Projects in Progress" },
  { icon: "📄", value: "Soon", label: "Publications" },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { platform: "GitHub", url: "https://github.com/chintamanichavan", icon: "github" },
  { platform: "LinkedIn", url: "https://www.linkedin.com/in/chintamanichavan", icon: "linkedin" },
];

export const ENGINEERING_PROJECTS: EngineeringProject[] = [
  {
    id: "order-matching-engine",
    icon: "⚡",
    title: "Order Matching Engine",
    subtitle: "Systems · Exchange core · In progress",
    description:
      "The core of an exchange: it matches buy and sell orders by price and time. Written in C++23 with limit, market, IOC, FOK and post-only orders, modify, self-match prevention, pre-trade risk checks, auctions, a circuit breaker and an audit log. The same engine is compiled to WebAssembly and runs on the project page.",
    tags: ["C++23", "WebAssembly", "GoogleTest", "Google Benchmark"],
    liveUrl: "/projects/order-matching-engine",
    sourceUrl: "https://github.com/chintamanichavan/order-matching-engine",
    category: "infrastructure",
    year: "2026",
    highlights: [
      "Latency study: the slowest 0.1% of calls went from 7.4 µs to 310 ns, with the cause of each step measured",
      "No heap allocation per call; 80 tests pass; the engine in your browser is the real C++ code",
      "Single-threaded for now",
    ],
  },
  {
    id: "market-data-feed-handler",
    icon: "📡",
    title: "Market Data Feed Handler",
    subtitle: "Systems · Market data · In progress",
    description:
      "Decodes an exchange's live price feed and rebuilds the order book, recovering when packets are lost. Written in C++23 for CME-style feeds: binary SBE messages over UDP multicast on redundant A and B lines, with snapshot and TCP replay recovery.",
    tags: ["C++23", "UDP multicast", "SBE", "GoogleTest"],
    liveUrl: "/projects/market-data-feed-handler",
    sourceUrl: "https://github.com/chintamanichavan/market-data-feed-handler",
    category: "infrastructure",
    year: "2026",
    highlights: [
      "193 tests pass, including malformed packets and every gap shape",
      "Latency study: declaring a gap went from 27 µs to 1.2 µs; the everyday tail is the first read of each packet",
      "A/B line arbitration, gap recovery and a price-level book",
      "Only run against synthetic venues so far",
    ],
  },
  {
    id: "trading-signal-replication",
    icon: "▤",
    title: "Trading Signal Replication",
    subtitle: "Quant research · Statistics · Finished",
    description:
      "Do published trading signals last? I rebuilt the tests for 212 signals from finance journals on daily data through 2024, checked each against the usual t\u00a0=\u00a02 bar and the stricter t\u00a0=\u00a03 multiple-testing bar, and measured what each kept after its paper came out.",
    tags: ["Quant research", "Statistics"],
    liveUrl: "/projects/trading-signal-replication",
    category: "other",
    year: "2026",
    highlights: [
      "Signals keep about 69% of their return before publication and 48% after",
      "The stricter t = 3 bar did not pick the signals that last: a prediction I got wrong",
      "Every prediction written down before the data was opened",
    ],
  },
  {
    id: "quantum-circuit-optimizer",
    icon: "◈",
    title: "Quantum Circuit Optimizer",
    subtitle: "Quantum computing · Planned",
    description:
      "A tool that rewrites a quantum circuit so it does the same job with fewer gates. Today's quantum computers make an error on almost every gate, so a shorter circuit gives a better answer. The scope is fixed on purpose: a small set of rewrite rules, checked against a simulator on standard benchmark circuits.",
    tags: ["Quantum computing", "Compilers"],
    category: "other",
    highlights: [
      "Planned; nothing is built yet",
      "The test: how many gates does it remove, and is the output still correct?",
    ],
  },
  {
    id: "swarm-coordination-software",
    icon: "◉",
    title: "Swarm Coordination Software",
    subtitle: "Swarm intelligence · Planned",
    description:
      "The software layer that lets a group of robots work together with no leader. Each robot only hears its neighbours, yet the group moves together, spreads out, and builds one shared map. It must keep working when any robot is removed.",
    tags: ["Swarm intelligence", "Distributed systems"],
    category: "other",
    highlights: [
      "Planned; design notes exist, the simulator is not written yet",
      "Simulation first, then real robots",
    ],
  },
  {
    id: "eight-ball-pool-game",
    icon: "⬡",
    title: "8-Ball Pool Game",
    subtitle: "Physics simulation · Game AI · In progress",
    description:
      "A pool game that runs in the browser on its own physics engine: balls that roll, spin and collide the way real ones do, and a computer opponent that plans its shots by simulating them first.",
    tags: ["Physics simulation", "Game AI"],
    category: "ml",
    highlights: [
      "Playable: a ladder of five cities against a computer opponent, with six cues to win; 65 engine tests and 87 page tests pass",
      "Measured: a struck ball leaves within 0.01° of where the physics says",
      "The computer plans only straight pots; not public yet",
    ],
  },
  {
    id: "snake-android-game",
    icon: "◫",
    title: "Snake for Android",
    subtitle: "Android · Kotlin · Playable",
    description:
      "The classic game, where you race a ghost of your own best run. A game is saved as its random seed and one letter per move, then replayed step for step beside you. In the daily mode, everyone gets the same board that day.",
    tags: ["Kotlin", "Android", "Deterministic replay"],
    sourceUrl: "https://github.com/chintamanichavan/Snake",
    category: "other",
    year: "2026",
    highlights: [
      "A saved run is replayed on load and refused if it does not reach its own score",
      "The longest possible game, 35,822 moves, fits in a 36 KB file",
      "Measured on an emulator: racing the ghost still misses at most 0.21% of frames, against a budget of 1%",
      "Not on Google Play yet",
    ],
  },
  {
    id: "crop-monitoring-from-satellite-images",
    icon: "◇",
    title: "Crop Monitoring from Satellite Images",
    subtitle: "AI/ML · Remote sensing · Planned",
    description:
      "A model that reads free public satellite photos of farmland and flags fields under stress before the damage is easy to see from the ground. It is scored against what later happened to the same fields.",
    tags: ["Computer vision", "Remote sensing"],
    category: "ml",
    highlights: [
      "Planned; nothing is built yet",
      "The test: how many weeks early does it flag a field, and how often is it wrong?",
    ],
  },
  {
    id: "market-simulator-with-learning-agents",
    icon: "▷",
    title: "Market Simulator with Learning Agents",
    subtitle: "AI/ML · Simulation · Planned",
    description:
      "Trading agents that learn inside the Order Matching Engine, so the market answers back: a large order moves the price, and other agents react to it. A backtest replays old prices that never react. This gives a place to test a strategy before it meets a real market.",
    tags: ["Reinforcement learning", "Simulation"],
    category: "ml",
    highlights: [
      "Planned; the matching engine it runs on is in progress",
      "The test: does the simulated market show the patterns seen in real ones?",
    ],
  },
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: "conformal-censoring",
    title: "Conformal Coverage for Trade Loss Under Triple-Barrier Censoring",
    authors: ["Chintamani Chavan"],
    abstract:
      "A trade that has not yet hit a barrier is unfinished, and the reason it is unfinished is tied to how it will end. Standard conformal methods assume that link away. This paper asks for a loss guarantee that still holds when it is there, tested on all trades in public data.",
    status: "in-design",
    tags: ["Conformal prediction", "Censored labels"],
  },
  {
    id: "simulated-market-realism",
    title: "Do Learning Agents Build a Realistic Market?",
    authors: ["Chintamani Chavan"],
    abstract:
      "Real markets show the same patterns again and again: calm and stormy periods come in clusters, and big moves are more common than a bell curve allows. This paper lets trading agents learn inside the Order Matching Engine, then checks which of those patterns appear on their own and which do not.",
    status: "planned",
    tags: ["Reinforcement learning", "Market simulation"],
  },
  {
    id: "swarm-under-packet-loss",
    title: "How Much Message Loss Can a Leaderless Swarm Take?",
    authors: ["Chintamani Chavan"],
    abstract:
      "Robots in a swarm share what they know by radio, and some messages never arrive. This paper predicts how the time to map an area grows as more messages are lost, then measures it in simulation, and finds the point where the group stops working as one.",
    status: "planned",
    tags: ["Swarm intelligence", "Distributed systems"],
  },
];
