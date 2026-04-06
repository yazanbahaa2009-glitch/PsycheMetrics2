import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { analyzeAnswers } from '../config/api';
import enQ from '../assets/questions/questions.json';
import arQ from '../assets/questions/questions-ar.json';

export default function ChatInterface({ lang, setResults }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const questions = lang === 'ar' ? arQ : enQ;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newAnswers = [...answers, { questionId: questions[idx].id, answer: input }];
    if (idx < questions.length - 1) {
      setAnswers(newAnswers);
      setIdx(idx + 1);
      setInput('');
    } else {
      setLoading(true);
      try {
        const res = await analyzeAnswers(newAnswers);
        setResults(res.data);
        navigate('/results');
      } catch (err) {
        setError(err.message || 'Failed to analyze');
        setLoading(false);
      }
    }
  };

  if (loading) return <div className="p-10 text-center">Analyzing...</div>;
  if (error) return <div className="p-10 text-red-500">{error} <button onClick={() => window.location.reload()}>Retry</button></div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-6">
        <div className="mb-4 text-sm text-gray-500">Question {idx + 1} of {questions.length}</div>
        <h2 className="text-2xl font-bold mb-6">{questions[idx].text}</h2>
        <form onSubmit={handleSubmit}>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} 
            className="w-full p-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" rows="4" placeholder="Type your answer..." required />
          <button type="submit" className="mt-4 w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            {idx === questions.length - 1 ? 'Finish' : 'Next'}
          </button>
        </form>
      </div>
    </div>
  );
}
