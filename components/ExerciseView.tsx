
import React, { useState } from 'react';
import { Exercise } from '../types';
import { checkAnswerWithAI, speakText } from '../services/geminiService';
import TranslationButton from './TranslationButton';

interface ExerciseViewProps {
  exercise: Exercise;
  onSuccess: () => void;
}

const ExerciseView: React.FC<ExerciseViewProps> = ({ exercise, onSuccess }) => {
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSubmit = async () => {
    if (!userInput.trim()) return;
    setIsChecking(true);
    setFeedback(null);

    const result = await checkAnswerWithAI(exercise.question, userInput, exercise.answer);
    
    if (result.includes("CORRECT")) {
      setFeedback("Ottimo lavoro! 🌟");
      setTimeout(() => {
        onSuccess();
        setUserInput('');
        setFeedback(null);
      }, 1500);
    } else {
      setFeedback(result);
    }
    setIsChecking(false);
  };

  const handleOptionSelect = (opt: string) => {
    setUserInput(opt);
    if (opt === exercise.answer) {
        setFeedback("Corretto! 🎯");
        setTimeout(() => {
            onSuccess();
            setUserInput('');
            setFeedback(null);
        }, 1500);
    } else {
        setFeedback("Ops! Riprova...");
    }
  };

  const handleSpeechTest = async () => {
      setIsSpeaking(true);
      await speakText(exercise.answer);
      setTimeout(() => setIsSpeaking(false), 2000);
  };

  return (
    <div className="bg-sky-50 rounded-2xl p-6 border-2 border-sky-200">
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex justify-between items-start">
          <h4 className="text-xl font-bold text-sky-900 pr-4">{exercise.question}</h4>
          <button 
            onClick={() => speakText(exercise.question)} 
            className="text-2xl hover:scale-110 transition-transform p-1"
            title="Listen"
          >
            🔊
          </button>
        </div>
        <TranslationButton text={exercise.question} />
      </div>

      {exercise.type === 'multiple-choice' && (
        <div className="grid grid-cols-1 gap-3">
          {exercise.options?.map((opt) => (
            <button
              key={opt}
              onClick={() => handleOptionSelect(opt)}
              className={`p-4 rounded-xl border-2 transition-all text-left font-medium ${
                userInput === opt ? 'bg-sky-500 text-white border-sky-600' : 'bg-white border-gray-200 hover:border-sky-300'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {(exercise.type === 'fill-blanks' || exercise.type === 'translation') && (
        <div className="flex flex-col gap-4">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Scrivi qui la risposta..."
            className="p-4 rounded-xl border-2 border-gray-200 focus:border-sky-500 outline-none text-lg"
          />
          <button
            onClick={handleSubmit}
            disabled={isChecking}
            className="bg-sky-500 text-white py-3 rounded-xl font-bold hover:bg-sky-600 transition-colors disabled:opacity-50 shadow-md"
          >
            {isChecking ? 'Controllo...' : 'Controlla'}
          </button>
        </div>
      )}

      {exercise.type === 'speaking' && (
        <div className="flex flex-col items-center gap-6 py-4">
          <div className="text-center italic text-gray-600">
            Ascolta come si pronuncia e ripeti forte!
          </div>
          <button
            onClick={handleSpeechTest}
            className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-lg transition-all border-4 ${
                isSpeaking ? 'bg-red-400 border-red-200 animate-pulse' : 'bg-white border-sky-100 hover:scale-105'
            }`}
          >
            {isSpeaking ? '👂' : '🗣️'}
          </button>
          <div className="text-sm text-gray-500 bg-white/50 px-4 py-1 rounded-full">
             (Ascolta la frase magica e prova a dirla)
          </div>
          <button
            onClick={onSuccess}
            className="mt-4 bg-sky-100 text-sky-700 px-6 py-2 rounded-full font-bold hover:bg-sky-200 transition-colors"
          >
            Ho ripetuto correttamente! Prossimo →
          </button>
        </div>
      )}

      {feedback && (
        <div className={`mt-4 p-4 rounded-xl text-center font-bold shadow-sm animate-fade-in ${feedback.includes('Ottimo') || feedback.includes('Corretto') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {feedback}
        </div>
      )}
    </div>
  );
};

export default ExerciseView;
