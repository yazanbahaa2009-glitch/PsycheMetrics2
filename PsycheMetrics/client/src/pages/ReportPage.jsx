import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReportPage({ results, lang }) {
  const navigate = useNavigate();
  const isAr = lang === 'ar';
  
  return (
    <div className={`min-h-screen p-8 bg-white ${isAr ? 'rtl' : 'ltr'}`} dir={isAr ? 'rtl' : 'ltr'}>
      <h1 className="text-3xl font-bold mb-6">{isAr ? 'التقرير الكامل' : 'Full Report'}</h1>
      <div className="prose max-w-none">
        <h3>Summary</h3><p>{results.summary}</p>
        <h3>Strengths</h3><ul>{results.strengths?.map(s => <li key={s}>{s}</li>)}</ul>
        <h3>Weaknesses</h3><ul>{results.weaknesses?.map(w => <li key={w}>{w}</li>)}</ul>
      </div>
      <button onClick={() => navigate('/')} className="mt-8 px-6 py-2 bg-gray-600 text-white rounded">Back to Home</button>
    </div>
  );
}
