import React from 'react';
import { ExecutiveSummaryData } from '../types';
import { ClipboardList, Target, Lightbulb, TrendingUp } from 'lucide-react';

interface ExecutiveSummaryProps {
  summary: ExecutiveSummaryData | null;
  loading: boolean;
}

const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ summary, loading }) => {
  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-pulse">
        <div className="h-6 w-1/3 bg-slate-200 rounded mb-6"></div>
        <div className="space-y-4">
          <div className="h-4 w-full bg-slate-100 rounded"></div>
          <div className="h-4 w-5/6 bg-slate-100 rounded"></div>
          <div className="h-4 w-4/6 bg-slate-100 rounded"></div>
        </div>
        <div className="mt-8 grid gap-4 grid-cols-1 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-slate-50 rounded-lg border border-slate-100 p-4">
               <div className="h-4 w-1/2 bg-slate-200 rounded mb-2"></div>
               <div className="h-20 w-full bg-slate-100 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center flex flex-col items-center justify-center min-h-[300px] text-slate-400">
        <ClipboardList size={48} className="mb-4 opacity-50" />
        <p className="text-lg">Paste reviews and analyze to generate an Executive Summary.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div className="flex items-center space-x-2 mb-6">
        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
          <TrendingUp size={20} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Executive Summary</h2>
      </div>

      <div className="prose prose-slate max-w-none mb-8">
        <p className="text-slate-600 leading-relaxed text-lg">{summary.overview}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {summary.topAreas.map((area, index) => (
          <div key={index} className="relative group">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-50 to-white rounded-xl transform transition-transform group-hover:-translate-y-1 duration-300"></div>
            <div className="relative p-6 border border-indigo-100 rounded-xl h-full flex flex-col">
              <div className="flex items-center space-x-2 mb-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm">
                  {index + 1}
                </span>
                <h3 className="font-bold text-slate-800 line-clamp-1">{area.title}</h3>
              </div>
              
              <p className="text-sm text-slate-600 mb-4 flex-grow">
                {area.description}
              </p>
              
              <div className="mt-auto pt-4 border-t border-indigo-50">
                <div className="flex items-start space-x-2 text-indigo-700">
                  <Lightbulb size={16} className="mt-1 flex-shrink-0" />
                  <span className="text-sm font-semibold">{area.actionItem}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExecutiveSummary;