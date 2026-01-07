
import React from 'react';
import { Grade } from '../types';

interface HeaderProps {
  grade: Grade | null;
  points: number;
  avatar?: string;
  name?: string;
  onReset: () => void;
  onSwitchUser: () => void;
}

const Header: React.FC<HeaderProps> = ({ grade, points, avatar, name, onReset, onSwitchUser }) => {
  return (
    <header className="bg-white shadow-md p-4 sticky top-0 z-50 flex items-center justify-between">
      <div className="flex items-center gap-3 cursor-pointer" onClick={onReset}>
        <div className="bg-sky-500 p-2 rounded-lg text-white font-bold text-xl">
          ME
        </div>
        <h1 className="text-2xl font-bold text-sky-800 hidden sm:block">Magic English</h1>
      </div>

      {grade && (
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-3 bg-gray-50 pl-4 pr-2 py-1.5 rounded-2xl border border-gray-100">
            <div className="flex flex-col items-end leading-none">
              <span className="text-[10px] font-black text-gray-400 uppercase">Studente</span>
              <span className="text-base font-bold text-sky-900">{name || 'Amico'}</span>
            </div>
            <button 
              onClick={onSwitchUser}
              className="bg-white p-2 rounded-xl shadow-sm hover:bg-sky-50 text-sky-500 transition-colors border border-sky-100"
              title="Cambia Giocatore"
            >
              <span className="text-lg">⇄</span>
            </button>
          </div>
          
          <div className="hidden sm:flex bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full font-bold items-center gap-2 text-sm shadow-sm">
            <span>⭐</span> {points}
          </div>
          
          <div className="text-3xl sm:text-4xl bg-white border-2 border-sky-100 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full shadow-inner overflow-hidden">
            {avatar || '👤'}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
