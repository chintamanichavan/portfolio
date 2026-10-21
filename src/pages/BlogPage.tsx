import { useState } from "react";
import { Contact } from "../components";
import styles from "./BlogPage.module.css";

interface Post {
  id: string;
  title: string;
  excerpt: string;
  tag: string;
  date: string;
  readTime: string;
}

const POSTS: Post[] = [
  {
    id: "1",
    title: "Why RAG Systems Fail in Production (And How to Fix Them)",
    excerpt: "Retrieval-Augmented Generation sounds straightforward until you deploy it. Here's what actually breaks and the guardrails that help.",
    tag: "AI/ML",
    date: "Apr 2025",
    readTime: "6 min read",
  },
  {
    id: "2",
    title: "Lock-Free Data Structures: What the Benchmarks Don't Tell You",
    excerpt: "P99 < 1ms looks great on paper. But lock-free isn't magic — here's the nuance behind building the matching engine's order book in C++23.",
    tag: "Systems",
    date: "Mar 2025",
    readTime: "8 min read",
  },
  {
    id: "3",
    title: "SHAP Isn't Explainability — It's a Starting Point",
    excerpt: "SHAP values are everywhere in ML pipelines. Here's why they're necessary but not sufficient for truly trustworthy fraud detection.",
    tag: "AI/ML",
    date: "Mar 2025",
    readTime: "5 min read",
  },
  {
    id: "4",
    title: "From Grad Student to Engineer: What Academia Gets Wrong About Systems",
    excerpt: "Two years into a PhD after 5 years in industry. The gap between research code and production code is wider than most papers admit.",
    tag: "Research",
    date: "Feb 2025",
    readTime: "7 min read",
  },
  {
    id: "5",
    title: "Variational Quantum Algorithms on NISQ Hardware: Honest Notes",
    excerpt: "VQE and QAOA look elegant on a whiteboard. On actual NISQ devices, noise changes everything. Here's what the literature undersells.",
    tag: "Quantum",
    date: "Jan 2025",
    readTime: "9 min read",
  },
  {
    id: "6",
    title: "Kafka for ML Pipelines: Lessons from a Real-Time Feature Store",
    excerpt: "Using Kafka to power a sub-5ms feature computation layer taught me more about distributed systems than any textbook.",
    tag: "Systems",
    date: "Jan 2025",
    readTime: "6 min read",
  },
];

const TAGS = ["All", "AI/ML", "Systems", "Research", "Quantum"];

export function BlogPage() {
  const [activeTag, setActiveTag] = useState("All");

  const filtered = activeTag === "All" ? POSTS : POSTS.filter((p) => p.tag === activeTag);

  return (
    <>
      <div className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.breadcrumb}>
              <a href="/">Home</a>
              <span>/</span>
              <span>Blog</span>
            </div>
            <h1 className={styles.title}>Writing</h1>
            <p className={styles.subtitle}>
              Notes on AI/ML research, systems engineering, and ideas worth sharing.
            </p>
          </div>
        </header>

        <section className={styles.section}>
          {/* Tag filter */}
          <div className={styles.filters}>
            {TAGS.map((tag) => (
              <button
                key={tag}
                className={`${styles.filterBtn} ${activeTag === tag ? styles.filterActive : ""}`}
                onClick={() => setActiveTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Cards grid */}
          <div className={styles.grid}>
            {filtered.map((post) => (
              <article key={post.id} className={styles.card}>
                <div className={styles.cardMeta}>
                  <span className={styles.tag}>{post.tag}</span>
                  <span className={styles.date}>{post.date} · {post.readTime}</span>
                </div>
                <h2 className={styles.cardTitle}>{post.title}</h2>
                <p className={styles.cardExcerpt}>{post.excerpt}</p>
                <div className={styles.cardFooter}>
                  <span className={styles.comingSoon}>Coming soon</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <Contact />
    </>
  );
}
