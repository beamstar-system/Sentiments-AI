import React, { useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import { ReviewAnalysis, WordFrequency } from '../types';

interface WordCloudProps {
  data: ReviewAnalysis[];
}

const WordCloud: React.FC<WordCloudProps> = ({ data }) => {
  const words = useMemo(() => {
    const freqMap: Record<string, { count: number; sentimentSum: number }> = {};
    
    data.forEach(review => {
      review.keywords.forEach(kw => {
        const lower = kw.toLowerCase().trim();
        if (!lower) return;
        
        if (!freqMap[lower]) {
          freqMap[lower] = { count: 0, sentimentSum: 0 };
        }
        freqMap[lower].count += 1;
        freqMap[lower].sentimentSum += review.sentimentScore;
      });
    });

    const wordList: WordFrequency[] = Object.entries(freqMap)
      .map(([text, { count, sentimentSum }]) => ({
        text,
        value: count,
        sentiment: sentimentSum / count
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 40); // Top 40 words

    return wordList;
  }, [data]);

  const maxCount = Math.max(...words.map(w => w.value), 1);
  const minCount = Math.min(...words.map(w => w.value), 1);

  const fontSizeScale = scaleLinear()
    .domain([minCount, maxCount])
    .range([12, 36]); // Font size range in px

  const getColor = (sentiment: number) => {
    if (sentiment > 0.3) return 'text-emerald-600';
    if (sentiment < -0.3) return 'text-rose-600';
    return 'text-slate-500';
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Key Themes</h3>
      <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center content-center min-h-[200px]">
        {words.length === 0 ? (
          <p className="text-slate-400 italic">No keywords extracted yet.</p>
        ) : (
          words.map((w, i) => (
            <span
              key={i}
              className={`${getColor(w.sentiment)} transition-all duration-300 hover:opacity-80 cursor-default font-medium leading-none`}
              style={{ fontSize: `${fontSizeScale(w.value)}px` }}
              title={`Frequency: ${w.value}, Sentiment: ${w.sentiment.toFixed(2)}`}
            >
              {w.text}
            </span>
          ))
        )}
      </div>
    </div>
  );
};

export default WordCloud;