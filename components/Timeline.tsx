
import React from 'react';
import { ProgressHistoryItem } from '../types';

interface TimelineProps {
  history: ProgressHistoryItem[];
}

const Timeline: React.FC<TimelineProps> = ({ history }) => {
  if (history.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-sky-100">
        <div className="text-5xl mb-4">🚀</div>
        <p className="text-gray-400 font-medium italic">Ancora nessun passo nella tua timeline. Inizia subito la tua prima lezione!</p>
      </div>
    );
  }

  // Sort history by most recent
  const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="bg-white rounded-3xl p-8 shadow-inner border border-gray-100 animate-fade-in">
      <h3 className="text-xl font-bold text-sky-900 mb-6 flex items-center gap-2">
        <span>🛤️</span> I tuoi Successi Magici
      </h3>
      <div className="relative pl-8 border-l-4 border-sky-100 space-y-10">
        {sortedHistory.map((item, index) => (
          <div key={item.timestamp} className="relative group">
            <div className="absolute -left-[42px] top-1 w-6 h-6 bg-sky-500 rounded-full border-4 border-white shadow-sm group-hover:scale-125 transition-transform" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-white bg-sky-400 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                    Completata
                  </span>
                  <span className="text-xs text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                    +{item.pointsEarned || 50} punti ⭐
                  </span>
                </div>
                <span className="text-xl font-bold text-gray-800 mt-1">
                  {item.topicTitle}
                </span>
              </div>
              <span className="text-xs text-gray-400 font-semibold bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                {new Date(item.timestamp).toLocaleDateString('it-IT', { 
                  day: 'numeric', 
                  month: 'long', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
