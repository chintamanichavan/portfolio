import { useState, useRef, useEffect, useCallback } from "react";
import styles from "./ChatBot.module.css";

interface Message {
  role: "user" | "assistant";
  content: string;
  showEmail?: boolean;
}

const GREETING: Message = {
  role: "assistant",
  content: "Hi! Ask me anything about Chintamani — his work, projects or background.",
};

const FAQ: { keywords: string[]; answer: string }[] = [
  {
    keywords: ["hi", "hello", "hey", "sup", "greet"],
    answer:
      "Hey! I'm a bot that knows all about Chintamani. Ask me about his work, his projects, or how to get in touch.",
  },
  {
    keywords: ["who", "about", "chintamani", "yourself", "background", "experience", "work", "devops", "introduce", "tell me"],
    answer:
      "Chintamani is a senior DevOps engineer at Sunrise Futures in Chicago, with more than 4 years at trading firms. He keeps order-execution systems running through the trading day and builds automation in Python, Java and C++. Outside work he is learning to build low-latency C++ systems. The Experience section on the home page has the details.",
  },
  {
    keywords: ["degree", "university", "education", "school", "college", "master"],
    answer:
      "Chintamani has a master's in Networking and Systems Administration from Rochester Institute of Technology and a bachelor's in Computer Science from the University of Mumbai.",
  },
  {
    keywords: ["project", "built", "build", "portfolio", "system", "demo", "made", "create"],
    answer:
      "He is building two systems in C++23, both public on GitHub and both still in progress: an Order Matching Engine, which runs in your browser on its project page, and a Market Data Feed Handler. Each project page lists what is built and what is not yet. He also finished a study of 212 published trading signals, and is building an 8-ball pool game with its own physics engine, and wrote a Snake game for Android.",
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
    keywords: ["contact", "email", "reach", "hire", "opportunit", "internship", "job", "jobs", "recruit", "connect"],
    answer:
      "Email is best: chintamani.chavan07@gmail.com. GitHub and LinkedIn are linked at the bottom of every page.",
  },
  {
    keywords: ["github", "linkedin", "scholar", "social", "link", "profile", "follow"],
    answer:
      "GitHub and LinkedIn are linked at the bottom of every page.",
  },
  {
    keywords: ["research", "publication", "paper", "publish", "preprint", "arxiv", "journal", "conference"],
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

/** Keywords match from the start of a word; short ones must be the whole word, so "hi" is not found in "machine" or "hire". */
function mentions(input: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const end = keyword.length <= 3 ? "(?![a-z0-9])" : "";
  return new RegExp(`(?<![a-z0-9])${escaped}${end}`, "i").test(input);
}

function match(input: string): Message {
  const hit = FAQ.find((f) => f.keywords.some((k) => mentions(input, k)));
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
