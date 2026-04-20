import { useState, useRef, useEffect, useCallback } from "react";
import styles from "./ChatBot.module.css";

interface Message {
  role: "user" | "assistant";
  content: string;
  showEmail?: boolean;
}

const GREETING: Message = {
  role: "assistant",
  content: "Hi! Ask me anything about Chintamani — his research, projects, or background.",
};

const FAQ: { keywords: string[]; answer: string }[] = [
  {
    keywords: ["hi", "hello", "hey", "sup", "greet"],
    answer:
      "Hey! I'm a bot that knows all about Chintamani. Ask me about his research, projects, skills, or how to get in touch.",
  },
  {
    keywords: ["who", "about", "chintamani", "yourself", "background", "experience", "introduce", "tell me"],
    answer:
      "Chintamani Chavan is a PhD Researcher and Applied Scientist working on AI/ML — from theory to production systems. He also has 5 years of industry experience building high-performance engineering systems.",
  },
  {
    keywords: ["phd", "research", "studying", "degree", "university", "academia", "academic"],
    answer:
      "Chintamani is currently pursuing a PhD focused on AI/ML. He's interested in quantum computing as a longer-term research frontier.",
  },
  {
    keywords: ["project", "built", "build", "work", "portfolio", "system", "demo", "made", "create"],
    answer:
      "He's built three major projects: an Autonomous Agentic RAG system with guardrails, a Trustworthy Fraud Detection pipeline, and Resilient-Trade — a high-throughput matching engine in Rust. All three have live demos on this site.",
  },
  {
    keywords: ["rag", "agentic", "retrieval", "agent", "langgraph", "llm", "hallucin"],
    answer:
      "The Agentic RAG system is a three-agent pipeline — Retriever, Reasoner, and Verifier — that retrieves documents, reasons across them, and verifies answers for hallucinations before responding. Built with LangGraph and Claude.",
  },
  {
    keywords: ["fraud", "detection", "fintech", "transaction", "risk", "xgboost", "shap", "kafka"],
    answer:
      "The Fraud Detection pipeline ingests transactions in real-time, engineers features (velocity, geo-delta, behavioural baseline), scores them with XGBoost + SHAP, and writes an immutable audit trail for every decision.",
  },
  {
    keywords: ["trade", "trading", "matching", "order", "rust", "engine", "latency", "lob", "orderbook"],
    answer:
      "Resilient-Trade is a lock-free Limit Order Book written in Rust, benchmarked at P99 < 1ms at 50k orders/s. It includes a circuit breaker modelled on NYSE Rule 80B and a Monte Carlo flash-crash analysis.",
  },
  {
    keywords: ["quantum", "qiskit", "nisq", "qubit", "vqe", "qaoa", "cirq"],
    answer:
      "Quantum computing is a longer-term frontier for Chintamani. He's exploring variational algorithms, error mitigation on NISQ devices, and the intersection of quantum computation with ML.",
  },
  {
    keywords: ["contact", "email", "reach", "hire", "opportunit", "internship", "job", "recruit", "connect"],
    answer:
      "You can reach Chintamani via the 'Send an Email' button in the Find Me section, or connect on GitHub, LinkedIn, or Google Scholar.",
  },
  {
    keywords: ["github", "linkedin", "scholar", "social", "link", "profile", "follow"],
    answer:
      "You can find Chintamani on GitHub, LinkedIn, and Google Scholar — links are in the 'Find Me' section at the bottom of the page.",
  },
  {
    keywords: ["publication", "paper", "publish", "paper", "preprint", "arxiv", "journal", "conference"],
    answer:
      "Chintamani's publications are coming soon — he's actively working on research papers as part of his PhD. Check the Research page for updates.",
  },
];

const FALLBACK: Message = {
  role: "assistant",
  content:
    "That's a bit beyond what I can answer here. For something this specific, it's best to reach out directly.",
  showEmail: true,
};

function match(input: string): Message {
  const lower = input.toLowerCase();
  const hit = FAQ.find((f) => f.keywords.some((k) => lower.includes(k)));
  if (hit) return { role: "assistant", content: hit.answer };
  return FALLBACK;
}

export function ChatBot() {
  const [isOpen, setIsOpen]     = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput]       = useState("");
  const [typing, setTyping]     = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 120);
  }, [isOpen]);

  const send = useCallback(() => {
    const text = input.trim();
    if (!text || typing) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    // simulate a short thinking delay
    setTimeout(() => {
      setMessages((prev) => [...prev, match(text)]);
      setTyping(false);
    }, 600 + Math.random() * 400);
  }, [input, typing]);

  return (
    <div className={styles.root}>
      {/* Chat window */}
      <div className={`${styles.window} ${isOpen ? styles.windowOpen : ""}`} aria-hidden={!isOpen}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerDot} />
            <div>
              <p className={styles.headerTitle}>Ask me anything</p>
              <p className={styles.headerSub}>About Chintamani</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={() => setIsOpen(false)} aria-label="Close">✕</button>
        </div>

        <div className={styles.messages}>
          {messages.map((msg, i) => (
            <div key={i} className={`${styles.bubble} ${msg.role === "user" ? styles.bubbleUser : styles.bubbleAssistant}`}>
              {msg.content}
              {msg.showEmail && (
                <a
                  href="mailto:chintamani.chavan07@gmail.com"
                  className={styles.emailBtn}
                >
                  Send an Email →
                </a>
              )}
            </div>
          ))}

          {typing && (
            <div className={`${styles.bubble} ${styles.bubbleAssistant}`}>
              <span className={styles.typing}><span /><span /><span /></span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className={styles.inputRow}>
          <input
            ref={inputRef}
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a question…"
            disabled={typing}
          />
          <button className={styles.sendBtn} onClick={send} disabled={typing || !input.trim()}>↑</button>
        </div>
      </div>

      {/* FAB */}
      <button
        className={`${styles.fab} ${isOpen ? styles.fabOpen : ""}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        <span className={styles.fabIcon}>{isOpen ? "✕" : "💬"}</span>
      </button>
    </div>
  );
}
