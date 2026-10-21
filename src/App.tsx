/**
 * App.tsx — Root layout + route declarations.
 *
 * Navbar and Footer are persistent across all routes.
 * Each page is a self-contained component imported from src/pages/.
 */

import { Routes, Route } from "react-router-dom";
import { Navbar, Footer, ChatBot, Rail } from "./components";
import { LandingPage, ProjectsPage, ResearchPage, FeedHandlerPage, QuantumPage, MatchingEnginePage, MatchingEngineDesignDoc, BlogPage, SignalReplicationPage, LatencyStudyPage } from "./pages";
import styles from "./App.module.css";

export default function App() {
  return (
    <>
      <Rail />
      <div className={styles.shell}>
        <Navbar />
        <Routes>
          <Route path="/"         element={<LandingPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/quantum"                      element={<QuantumPage />} />
          <Route path="/projects/order-matching-engine"        element={<MatchingEnginePage />} />
          <Route path="/projects/market-data-feed-handler"    element={<FeedHandlerPage />} />
          <Route path="/projects/trading-signal-replication"   element={<SignalReplicationPage />} />
          <Route path="/projects/order-matching-engine/design" element={<MatchingEngineDesignDoc />} />
          <Route path="/projects/order-matching-engine/latency" element={<LatencyStudyPage />} />
          <Route path="/blog"                       element={<BlogPage />} />
        </Routes>
        <Footer />
      </div>
      <ChatBot />
    </>
  );
}
