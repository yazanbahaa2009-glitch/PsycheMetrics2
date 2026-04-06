import React from 'react';
import { Bar, Radar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function ResultsDashboard({ results }) {
  const navigate = useNavigate();
  const traits = results.traits || {};
  
  const barData = {
    labels: ['Openness', 'Conscientiousness', 'Extraversion', 'Agreeableness', 'Neuroticism'],
    datasets: [{ label: 'Scores', data: Object.values(traits), backgroundColor: '#4f46e5' }]
  };

  const radarData = {
    labels: ['Openness', 'Conscientiousness', 'Extraversion', 'Agreeableness', 'Neuroticism'],
    datasets: [{
      label: 'Personality Traits',
      data: Object.values(traits),
      backgroundColor: 'rgba(79, 70, 229, 0.2)',
      borderColor: '#4f46e5',
      borderWidth: 2
    }]
  };

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-3xl font-bold mb-8">Your Results</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded shadow"><Bar data={barData} /></div>
        <div className="bg-white p-6 rounded shadow"><Radar data={radarData} /></div>
      </div>
      <button onClick={() => navigate('/report')} className="mt-8 px-6 py-2 bg-green-600 text-white rounded">View Full Report</button>
    </div>
  );
}
