import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage({ lang, setLang }) {
  const navigate = useNavigate();
  const t = lang === 'ar' ? { title: 'اكتشف شخصيتك', start: 'ابدأ التحليل' } : { title: 'Discover Your Personality', start: 'Start Analysis' };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <button onClick={() => { const l = lang === 'en' ? 'ar' : 'en'; setLang(l); localStorage.setItem('preferred_lang', l); }} 
        className="absolute top-4 right-4 px-4 py-2 bg-white rounded shadow hover:bg-gray-50">
        {lang === 'en' ? '🇺🇸 EN' : '🇸🇦 AR'}
      </button>
      <h1 className="text-4xl font-bold mb-8 text-indigo-900">{t.title}</h1>
      <button onClick={() => navigate(`/chat?lang=${lang}`)} 
        className="px-8 py-3 bg-indigo-600 text-white rounded-lg shadow-lg hover:bg-indigo-700 transition">
        {t.start}
      </button>
    </div>
  );
}
