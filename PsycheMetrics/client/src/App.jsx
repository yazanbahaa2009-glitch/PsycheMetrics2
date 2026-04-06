import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ChatInterface from './pages/ChatInterface';
import ResultsDashboard from './pages/ResultsDashboard';
import ReportPage from './pages/ReportPage';

function App() {
  const [lang, setLang] = useState('en');
  const [results, setResults] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('preferred_lang');
    if (saved) setLang(saved);
    else if (navigator.language.startsWith('ar')) setLang('ar');
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage lang={lang} setLang={setLang} />} />
        <Route path="/chat" element={<ChatInterface lang={lang} setResults={setResults} />} />
        <Route path="/results" element={results ? <ResultsDashboard results={results} /> : <Navigate to="/" />} />
        <Route path="/report" element={results ? <ReportPage results={results} lang={lang} /> : <Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
