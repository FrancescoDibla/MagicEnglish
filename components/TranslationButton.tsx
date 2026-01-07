
import React, { useState } from 'react';
import { translateText } from '../services/geminiService';

interface TranslationButtonProps {
  text: string;
  className?: string;
}

const TranslationButton: React.FC<TranslationButtonProps> = ({ text, className = "" }) => {
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const handleTranslate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (translation) {
      setTranslation(null);
      return;
    }
    
    setIsTranslating(true);
    try {
      const result = await translateText(text);
      setTranslation(result);
    } catch (err) {
      console.error("Translation error", err);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className={`inline-block ${className}`}>
      <button
        onClick={handleTranslate}
        disabled={isTranslating}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border shadow-sm
          ${translation 
            ? 'bg-amber-100 border-amber-300 text-amber-700' 
            : 'bg-white border-gray-200 text-gray-500 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-600'
          }
          ${isTranslating ? 'animate-pulse cursor-wait' : 'cursor-pointer'}
        `}
        title={translation ? "Nascondi traduzione" : "Traduci in Italiano"}
      >
        <span>🇮🇹</span>
        {isTranslating ? 'Traduco...' : translation ? 'Nascondi' : 'Traduci'}
      </button>
      
      {translation && (
        <div className="mt-2 p-3 bg-amber-50 border-l-4 border-amber-300 rounded-r-xl text-sm text-amber-900 animate-fade-in italic">
          {translation}
        </div>
      )}
    </div>
  );
};

export default TranslationButton;
