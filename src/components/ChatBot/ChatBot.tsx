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
      "Hey! I'm a bot that knows all about Chintamani. Ask me about his research, projects, or how to get in touch.",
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
      "He is building two systems in C++23, both public on GitHub and both still in progress: an Order Matching Engine, which runs in your browser on its project page, and a Market Data Feed Handler. Each project page lists what is built and what is not yet. An 8-ball pool game with its own physics engine is also in progress. Four more are planned: a quantum circuit optimizer, swarm coordination software, crop monitoring from satellite images, and a market simulator with learning agents.",
  },
  {
    keywords: ["trade", "trading", "matching", "order", "c++", "cpp", "rust", "engine", "latency", "lob", "orderbook"],
    answer:
      "The Order Matching Engine is the core of an exchange, written in C++23: a price-time priority order book with limit, market, IOC, FOK and post-only orders, risk checks, auctions, a circuit breaker and an audit log. 80 tests pass. It is single-threaded for now. A latency study on its project site found what made its slowest calls slow (trimming its logs, then searching a price level to cancel) and fixed it: on two million orders, p99.9 went from 7.4 µs to 310 ns.",
  },
  {
    keywords: ["feed", "handler", "market data", "multicast", "udp", "sbe", "packet", "cme"],
    answer:
      "The Market Data Feed Handler decodes an exchange's live price feed and rebuilds the order book, recovering when packets are lost. It handles redundant A and B lines, gap recovery and replay. 193 tests pass, but it has only run against synthetic venues so far. The same latency study measured it: a datagram takes 20 ns at the median and 430 ns at p99.9, and the slowest calls are recoveries after a lost packet; declaring a gap went from 27 µs to 1.2 µs after one fix.",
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
      "Nothing is published yet. He is working toward three papers: a conformal loss guarantee for trades, whether learning agents build a realistic market, and how much message loss a leaderless swarm can take. The Research page has the details.",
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
          <p className={styles.headerTitle}>$ ask --about chintamani</p>
          <button className={styles.closeBtn} onClick={() => setIsOpen(false)} aria-label="Close">close</button>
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
          <span className={styles.caret} aria-hidden="true">&gt;</span>
          <input
            ref={inputRef}
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a question…"
            disabled={typing}
          />
          <button className={styles.sendBtn} onClick={send} disabled={typing || !input.trim()}>send ↵</button>
        </div>
      </div>

      {/* FAB */}
      <button
        className={`${styles.fab} ${isOpen ? styles.fabOpen : ""}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? "Close" : "Ask me"}
      </button>
    </div>
  );
}
