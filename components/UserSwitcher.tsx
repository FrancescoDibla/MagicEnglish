
import React, { useState } from 'react';
import { UserProgress, Grade } from '../types';

interface UserSwitcherProps {
  users: UserProgress[];
  onSelectUser: (index: number) => void;
  onAddNew: () => void;
  onDeleteUser: (index: number) => void;
  onResetAll: () => void;
}

const UserSwitcher: React.FC<UserSwitcherProps> = ({ users, onSelectUser, onAddNew, onDeleteUser, onResetAll }) => {
  const [filter, setFilter] = useState<Grade | 'all'>('all');
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [showGlobalResetConfirm, setShowGlobalResetConfirm] = useState(false);
  
  const filteredUsers = filter === 'all' 
    ? users 
    : users.filter(u => u.grade === filter);

  const gradeButtons: (Grade | 'all')[] = ['all', 1, 2, 3, 4, 5];

  return (
    <div className="flex flex-col items-center min-h-[80vh] p-4 text-center animate-fade-in relative">
      <h1 className="text-4xl md:text-5xl font-bold text-sky-600 mb-4 mt-8">
        Chi sta giocando oggi? 🎒
      </h1>
      <p className="text-xl text-gray-600 mb-8">
        Scegli il tuo profilo o aggiungine uno nuovo!
      </p>

      {/* Filtro Classi */}
      <div className="flex flex-wrap justify-center gap-2 mb-12 bg-white p-2 rounded-2xl shadow-sm border border-sky-100">
        {gradeButtons.map((g) => (
          <button
            key={g}
            onClick={() => setFilter(g)}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${
              filter === g 
                ? 'bg-sky-500 text-white shadow-md scale-105' 
                : 'bg-transparent text-sky-400 hover:bg-sky-50'
            }`}
          >
            {g === 'all' ? 'Tutti' : `${g}ª`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-5xl mb-16">
        {filteredUsers.map((user) => {
          const originalIndex = users.findIndex(u => u.name === user.name && u.avatar === user.avatar);
          return (
            <div key={originalIndex} className="relative group">
              <button
                onClick={() => onSelectUser(originalIndex)}
                className="w-full bg-white bubbly-button rounded-3xl p-6 shadow-xl border-4 border-transparent hover:border-sky-400 transition-all flex flex-col items-center group min-h-[220px]"
              >
                <div className="text-7xl mb-4 group-hover:scale-110 transition-transform">
                  {user.avatar || '👤'}
                </div>
                <div className="text-2xl font-bold text-sky-900 mb-1">{user.name}</div>
                <div className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full font-black">
                  ⭐ {user.points} PUNTI
                </div>
                <div className="mt-3 text-sky-400 text-xs font-bold uppercase tracking-widest">
                  Classe {user.grade}
                </div>
              </button>

              {/* Tasto Cancella Singolo Profilo */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDelete(originalIndex);
                }}
                className="absolute -top-2 -right-2 bg-red-100 text-red-500 w-10 h-10 rounded-full flex items-center justify-center shadow-md hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10"
                title="Elimina questo profilo"
              >
                🗑️
              </button>
            </div>
          );
        })}

        <button
          onClick={onAddNew}
          className="bg-sky-50 rounded-3xl p-6 shadow-md border-4 border-dashed border-sky-200 hover:bg-sky-100 hover:border-sky-400 transition-all flex flex-col items-center justify-center text-sky-500 group min-h-[220px]"
        >
          <div className="text-6xl mb-2 group-hover:rotate-90 transition-transform">➕</div>
          <div className="text-xl font-bold">Nuovo<br/>Giocatore</div>
        </button>
      </div>

      {/* Footer con opzioni di sistema */}
      <div className="mt-auto py-8 border-t border-sky-100 w-full max-w-5xl flex flex-col items-center gap-4">
        <p className="text-gray-400 text-sm">Hai bisogno di ricominciare da zero?</p>
        <button 
          onClick={() => setShowGlobalResetConfirm(true)}
          className="text-red-400 text-xs font-bold hover:text-red-600 underline uppercase tracking-widest"
        >
          Cancella Tutti i Dati dell'Accademia
        </button>
      </div>

      {/* Modal Conferma Eliminazione Singola */}
      {confirmDelete !== null && (
        <div className="fixed inset-0 bg-sky-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-pop-in">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Sei sicuro?</h3>
            <p className="text-gray-600 mb-8">
              Il profilo di <strong>{users[confirmDelete].name}</strong> e tutti i suoi <strong>{users[confirmDelete].points} punti</strong> andranno persi per sempre!
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-3 rounded-xl font-bold bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
              >
                Annulla
              </button>
              <button 
                onClick={() => {
                  onDeleteUser(confirmDelete);
                  setConfirmDelete(null);
                }}
                className="flex-1 py-3 rounded-xl font-bold bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-200 transition-colors"
              >
                Sì, Elimina
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Conferma Reset Globale */}
      {showGlobalResetConfirm && (
        <div className="fixed inset-0 bg-red-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-pop-in">
            <div className="text-5xl mb-4">🚨</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">PULIZIA TOTALE?</h3>
            <p className="text-gray-600 mb-8">
              Stai per cancellare <strong>TUTTI</strong> i profili e i progressi salvati su questo dispositivo. Questa azione non si può annullare.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => onResetAll()}
                className="w-full py-4 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 shadow-xl transition-colors"
              >
                CANCELLA TUTTO ORA
              </button>
              <button 
                onClick={() => setShowGlobalResetConfirm(false)}
                className="w-full py-3 rounded-xl font-bold bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
              >
                No, ho sbagliato!
              </button>
            </div>
          </div>
        </div>
      )}
      
      {filteredUsers.length === 0 && filter !== 'all' && (
        <div className="absolute top-1/2 text-gray-400 italic">
          Nessun giocatore registrato in Classe {filter}.
        </div>
      )}
    </div>
  );
};

export default UserSwitcher;
