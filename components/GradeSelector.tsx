
import React, { useState } from 'react';
import { Grade } from '../types';

interface GradeSelectorProps {
  onComplete: (name: string, grade: Grade, avatar: string) => void;
  initialStep?: 'name' | 'avatar' | 'grade';
  existingName?: string;
  existingAvatar?: string;
}

const GradeSelector: React.FC<GradeSelectorProps> = ({ 
  onComplete, 
  initialStep = 'name',
  existingName = '',
  existingAvatar = ''
}) => {
  const [step, setStep] = useState<'name' | 'avatar' | 'grade'>(initialStep);
  const [name, setName] = useState<string>(existingName);
  const [selectedAvatar, setSelectedAvatar] = useState<string>(existingAvatar);

  const avatars = ['🦁', '🦊', '🐨', '🐼', '🐯', '🐸', '🦄', '🐙'];
  const grades: Grade[] = [1, 2, 3, 4, 5];
  const colors = [
    'bg-pink-400',
    'bg-yellow-400',
    'bg-green-400',
    'bg-blue-400',
    'bg-purple-400'
  ];

  if (step === 'name') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 text-center animate-fade-in">
        <div className="text-6xl mb-6">✨</div>
        <h1 className="text-4xl md:text-5xl font-bold text-sky-600 mb-4">
          Benvenuto! Come ti chiami?
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Inserisci il tuo nome per iniziare l'avventura!
        </p>
        
        <div className="w-full max-w-md">
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && name.trim() && setStep('avatar')}
            placeholder="Il tuo nome magico..."
            className="w-full p-6 text-2xl rounded-3xl border-4 border-sky-100 focus:border-sky-400 outline-none text-center shadow-lg transition-all"
          />
          <button
            onClick={() => name.trim() && setStep('avatar')}
            disabled={!name.trim()}
            className="mt-8 w-full bg-sky-500 text-white py-4 rounded-2xl text-xl font-bold shadow-lg hover:bg-sky-600 disabled:opacity-50 transition-all"
          >
            Avanti →
          </button>
        </div>
      </div>
    );
  }

  if (step === 'avatar') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 text-center animate-fade-in">
        <h1 className="text-4xl md:text-5xl font-bold text-sky-600 mb-4">
          Ciao {name}! Scegli il tuo Avatar ✨
        </h1>
        <p className="text-xl text-gray-600 mb-12">
          Chi vuoi essere oggi in questa avventura?
        </p>
        
        <div className="grid grid-cols-4 gap-6 w-full max-w-2xl">
          {avatars.map((avatar) => (
            <button
              key={avatar}
              onClick={() => {
                setSelectedAvatar(avatar);
                setStep('grade');
              }}
              className="bg-white bubbly-button hover:bg-sky-50 text-6xl rounded-3xl p-6 shadow-xl border-4 border-transparent hover:border-sky-300 transition-all"
            >
              {avatar}
            </button>
          ))}
        </div>
        <button 
          onClick={() => setStep('name')}
          className="mt-12 text-sky-500 font-bold hover:underline"
        >
          ← Cambia nome
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 text-center animate-fade-in">
      <div className="text-6xl mb-4 animate-bounce">{selectedAvatar || '👤'}</div>
      <h1 className="text-4xl md:text-5xl font-bold text-sky-600 mb-4">
        {name ? `Ottima scelta, ${name}!` : 'Scegli la tua Classe'}
      </h1>
      <p className="text-xl text-gray-600 mb-12">
        Quale classe frequenti o vuoi esplorare?
      </p>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6 w-full max-w-4xl">
        {grades.map((grade, idx) => (
          <button
            key={grade}
            onClick={() => onComplete(name, grade, selectedAvatar)}
            className={`${colors[idx]} bubbly-button hover:brightness-110 text-white rounded-3xl p-8 flex flex-col items-center shadow-xl transform hover:-translate-y-2 transition-all duration-300`}
          >
            <span className="text-5xl mb-2">🏫</span>
            <span className="text-2xl font-bold">Classe {grade}</span>
          </button>
        ))}
      </div>
      
      {initialStep !== 'grade' && (
        <button 
          onClick={() => setStep('avatar')}
          className="mt-12 text-sky-500 font-bold hover:underline"
        >
          ← Cambia Avatar
        </button>
      )}
    </div>
  );
};

export default GradeSelector;
