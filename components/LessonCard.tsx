
import React from 'react';

interface LessonCardProps {
  lesson: {
    icon: string;
    title: string;
    description: string;
    difficulty: string;
  };
  isCompleted: boolean;
  onClick: () => void;
}

const LessonCard: React.FC<LessonCardProps> = ({ lesson, isCompleted, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`relative group cursor-pointer bg-white rounded-3xl p-6 shadow-md border-b-4 border-gray-100 hover:border-sky-400 hover:shadow-xl transition-all transform hover:-translate-y-2 h-full flex flex-col items-center text-center ${isCompleted ? 'bg-green-50' : ''}`}
    >
      <div className="text-5xl mb-4 group-hover:scale-125 transition-transform duration-300">
        {lesson.icon}
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-1 leading-tight">{lesson.title}</h3>
      <div className="mt-auto pt-4 flex flex-col items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-sky-500 bg-sky-50 px-2 py-0.5 rounded-full">
          {lesson.difficulty}
        </span>
        {isCompleted && (
          <span className="text-green-500 text-xs font-bold flex items-center gap-1">
            🌟 Fatto!
          </span>
        )}
      </div>
    </div>
  );
};

export default LessonCard;
