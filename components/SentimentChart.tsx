import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { ReviewAnalysis } from '../types';

interface SentimentChartProps {
  data: ReviewAnalysis[];
}

const SentimentChart: React.FC<SentimentChartProps> = ({ data }) => {
  // Aggregate data by date
  const chartData = React.useMemo(() => {
    // Sort by date
    const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Group by date and average
    const grouped = sorted.reduce((acc, curr) => {
      if (!acc[curr.date]) {
        acc[curr.date] = { sum: 0, count: 0, date: curr.date };
      }
      acc[curr.date].sum += curr.sentimentScore;
      acc[curr.date].count += 1;
      return acc;
    }, {} as Record<string, { sum: number; count: number; date: string }>);

    return Object.values(grouped).map((item: { sum: number; count: number; date: string }) => ({
      date: item.date,
      sentiment: parseFloat((item.sum / item.count).toFixed(2))
    }));
  }, [data]);

  return (
    <div className="h-[300px] w-full bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Sentiment Trend</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12, fill: '#64748b' }} 
            axisLine={false}
            tickLine={false}
            minTickGap={30}
          />
          <YAxis 
            domain={[-1, 1]} 
            tick={{ fontSize: 12, fill: '#64748b' }} 
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="3 3" />
          <Line 
            type="monotone" 
            dataKey="sentiment" 
            stroke="#6366f1" 
            strokeWidth={3}
            dot={{ r: 3, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SentimentChart;