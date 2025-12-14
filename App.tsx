import React, { useState } from 'react';
import { BarChart3, Upload, Play, RefreshCw, AlertCircle } from 'lucide-react';
import SentimentChart from './components/SentimentChart';
import WordCloud from './components/WordCloud';
import ExecutiveSummary from './components/ExecutiveSummary';
import ChatBot from './components/ChatBot';
import { analyzeReviewsRaw, generateExecutiveSummary } from './services/geminiService';
import { AnalysisStatus, ReviewAnalysis, ExecutiveSummaryData } from './types';

const App: React.FC = () => {
  const [rawText, setRawText] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [reviews, setReviews] = useState<ReviewAnalysis[]>([]);
  const [summary, setSummary] = useState<ExecutiveSummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExampleLoad = () => {
    const example = `
2023-10-01: I absolutely love this product! It has changed my life for the better. The interface is intuitive and clean.
2023-10-02: Support was terrible. I waited 3 hours on hold and nobody picked up. Very frustrating.
2023-10-03: The new update is buggy. My app crashes every time I open the settings. Please fix it.
2023-10-04: Amazing customer service! Sarah helped me resolve my billing issue in minutes. 5 stars!
2023-10-05: Product is okay, but the battery life is atrocious. It barely lasts half a day.
2023-10-06: Why did you change the layout? It's so confusing now. I want the old version back.
2023-10-07: Fast shipping and great packaging. The item arrived in perfect condition.
2023-10-08: Too expensive for what it offers. There are cheaper alternatives that do the same thing.
2023-10-09: I'm impressed with the build quality. Feels premium and sturdy.
2023-10-10: Login issues persist. I've reset my password twice and still can't get in.
    `.trim();
    setRawText(example);
  };

  const handleAnalyze = async () => {
    if (!rawText.trim()) return;

    setStatus(AnalysisStatus.ANALYZING_DATA);
    setError(null);
    setReviews([]);
    setSummary(null);

    try {
      // Step 1: Analyze raw text
      const analysisResults = await analyzeReviewsRaw(rawText);
      setReviews(analysisResults);

      // Step 2: Generate Summary
      setStatus(AnalysisStatus.GENERATING_SUMMARY);
      const summaryResult = await generateExecutiveSummary(analysisResults);
      setSummary(summaryResult);
      
      setStatus(AnalysisStatus.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const isAnalyzing = status === AnalysisStatus.ANALYZING_DATA || status === AnalysisStatus.GENERATING_SUMMARY;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <BarChart3 size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Sentiments AI</h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Customer Intelligence Dashboard
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
             <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
               <Upload size={20} className="text-indigo-600" />
               Raw Review Data
             </h2>
             <button 
               onClick={handleExampleLoad}
               className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
               disabled={isAnalyzing}
             >
               Load Example Data
             </button>
          </div>
          <div className="p-6">
            <textarea
              className="w-full h-40 p-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none text-slate-700 placeholder:text-slate-400 font-mono text-sm"
              placeholder="Paste your raw customer reviews here (e.g., from CSV, emails, or chat logs)..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              disabled={isAnalyzing}
            ></textarea>
            
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm text-slate-500">
                {status === AnalysisStatus.ERROR && (
                   <span className="text-red-600 flex items-center gap-1">
                     <AlertCircle size={16} /> {error}
                   </span>
                )}
                {isAnalyzing && (
                  <span className="text-indigo-600 flex items-center gap-2 animate-pulse font-medium">
                    <RefreshCw size={16} className="animate-spin" />
                    {status === AnalysisStatus.ANALYZING_DATA ? 'Analyzing Sentiment...' : 'Thinking (Executive Summary)...'}
                  </span>
                )}
              </div>
              
              <button
                onClick={handleAnalyze}
                disabled={!rawText.trim() || isAnalyzing}
                className="flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all shadow-md hover:shadow-lg transform active:scale-95"
              >
                <Play size={18} fill="currentColor" />
                <span>Generate Report</span>
              </button>
            </div>
          </div>
        </section>

        {/* Dashboard Grid */}
        {(status === AnalysisStatus.COMPLETE || isAnalyzing || reviews.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* Top Row: Chart & Cloud */}
            <div className="lg:col-span-2">
               {reviews.length > 0 ? (
                 <SentimentChart data={reviews} />
               ) : (
                 <div className="h-[300px] w-full bg-slate-100 rounded-xl animate-pulse"></div>
               )}
            </div>
            <div className="lg:col-span-1">
               {reviews.length > 0 ? (
                 <WordCloud data={reviews} />
               ) : (
                 <div className="h-[300px] w-full bg-slate-100 rounded-xl animate-pulse"></div>
               )}
            </div>

            {/* Bottom Row: Executive Summary */}
            <div className="lg:col-span-3">
              <ExecutiveSummary 
                summary={summary} 
                loading={status === AnalysisStatus.GENERATING_SUMMARY || (status === AnalysisStatus.ANALYZING_DATA && !summary)} 
              />
            </div>
          </div>
        )}
      </main>

      <ChatBot />
    </div>
  );
};

export default App;