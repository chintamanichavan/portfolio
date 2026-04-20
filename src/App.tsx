/**
 * App.tsx — Root layout + route declarations.
 *
 * Navbar and Footer are persistent across all routes.
 * Each page is a self-contained component imported from src/pages/.
 */

import { Routes, Route } from "react-router-dom";
import { Navbar, Footer, ChatBot } from "./components";
import { HomePage, ProjectsPage, ResearchPage, AgenticRagPage, FraudDetectionPage, QuantumPage, ResilientTradePage, BlogPage } from "./pages";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"         element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/projects/agentic-rag"       element={<AgenticRagPage />} />
        <Route path="/projects/fraud-detection"   element={<FraudDetectionPage />} />
        <Route path="/quantum"                      element={<QuantumPage />} />
        <Route path="/projects/resilient-trade"   element={<ResilientTradePage />} />
        <Route path="/blog"                       element={<BlogPage />} />
      </Routes>
      <Footer />
      <ChatBot />
    </>
  );
}
