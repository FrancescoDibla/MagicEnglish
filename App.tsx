
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GradeSelector from './components/GradeSelector';
import LessonCard from './components/LessonCard';
import ExerciseView from './components/ExerciseView';
import Timeline from './components/Timeline';
import TranslationButton from './components/TranslationButton';
import UserSwitcher from './components/UserSwitcher';
import { Grade, Topic, LessonContent, UserProgress } from './types';
import { CURRICULUM_TOPICS } from './constants';
import { generateLessonContent, speakText } from './services/geminiService';

const App: React.FC = () => {
  // Gestione di più utenti nella stessa sessione locale
  const [users, setUsers] = useState<UserProgress[]>(() => {
    const saved = localStorage.getItem('magic-english-multi-users');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeUserIndex, setActiveUserIndex] = useState<number | null>(null);
  const [view, setView] = useState<'user-selection' | 'creation' | 'dashboard' | 'lesson' | 'grade-change'>('user-selection');
  
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [lessonContent, setLessonContent] = useState<LessonContent | null>(null);
  const [exerciseIndex, setExerciseIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);

  // Deriviamo il progresso dell'utente attivo
  const progress = activeUserIndex !== null ? users[activeUserIndex] : null;

  useEffect(() => {
    localStorage.setItem('magic-english-multi-users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (users.length === 0) {
      setView('creation');
    } else if (activeUserIndex === null && view !== 'creation') {
      setView('user-selection');
    }
  }, [users.length, activeUserIndex, view]);

  const handleSetupComplete = (name: string, grade: Grade, avatar: string) => {
    if (view === 'grade-change' && activeUserIndex !== null) {
      updateActiveUser(user => ({ ...user, grade }));
      setView('dashboard');
      return;
    }

    const newUser: UserProgress = {
      name,
      grade,
      avatar,
      completedTopicIds: [],
      points: 0,
      history: []
    };
    const newUsers = [...users, newUser];
    setUsers(newUsers);
    setActiveUserIndex(newUsers.length - 1);
    setView('dashboard');
  };

  const handleDeleteUser = (index: number) => {
    const newUsers = users.filter((_, i) => i !== index);
    setUsers(newUsers);
    if (activeUserIndex === index) {
      setActiveUserIndex(null);
      setView('user-selection');
    } else if (activeUserIndex !== null && activeUserIndex > index) {
      setActiveUserIndex(activeUserIndex - 1);
    }
  };

  const handleResetAll = () => {
    localStorage.removeItem('magic-english-multi-users');
    setUsers([]);
    setActiveUserIndex(null);
    setView('creation');
  };

  const handleSelectUser = (index: number) => {
    setActiveUserIndex(index);
    setView('dashboard');
    setShowTimeline(false);
  };

  const handleStartTopic = async (topic: Topic) => {
    setIsLoading(true);
    setActiveTopic(topic);
    try {
      const content = await generateLessonContent(topic.title, topic.grade, topic.difficulty);
      setLessonContent(content);
      setExerciseIndex(-1); // Intro/Story
      setView('lesson');
      if (content.story) speakText(content.story);
    } catch (err) {
      alert("Errore magico! Riprova tra un secondo.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateActiveUser = (updater: (user: UserProgress) => UserProgress) => {
    if (activeUserIndex === null) return;
    setUsers(prev => {
      const next = [...prev];
      next[activeUserIndex] = updater(next[activeUserIndex]);
      return next;
    });
  };

  const handleExerciseSuccess = () => {
    if (!lessonContent || activeUserIndex === null) return;
    
    if (exerciseIndex < lessonContent.exercises.length - 1) {
      setExerciseIndex(prev => prev + 1);
      updateActiveUser(user => ({ ...user, points: user.points + 10 }));
    } else {
      // Finished topic
      const pointsFromThisLesson = 50;
      updateActiveUser(user => ({
        ...user,
        points: user.points + pointsFromThisLesson,
        completedTopicIds: [...new Set([...user.completedTopicIds, activeTopic!.id])],
        history: [
          ...user.history,
          { 
            topicId: activeTopic!.id, 
            topicTitle: activeTopic!.title, 
            timestamp: Date.now(),
            pointsEarned: pointsFromThisLesson
          }
        ]
      }));
      setView('dashboard');
      setLessonContent(null);
      setActiveTopic(null);
    }
  };

  const filteredTopics = progress 
    ? CURRICULUM_TOPICS.filter(t => t.grade === progress.grade)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#f0f9ff]">
      <Header 
        grade={progress?.grade || null} 
        points={progress?.points || 0} 
        avatar={progress?.avatar}
        name={progress?.name}
        onReset={() => progress ? setView('dashboard') : setView('user-selection')}
        onSwitchUser={() => {
          setActiveUserIndex(null);
          setView('user-selection');
        }}
      />

      <main className="flex-grow max-w-7xl mx-auto w-full p-4 md:p-8">
        {view === 'user-selection' && (
          <UserSwitcher 
            users={users} 
            onSelectUser={handleSelectUser} 
            onAddNew={() => setView('creation')} 
            onDeleteUser={handleDeleteUser}
            onResetAll={handleResetAll}
          />
        )}

        {view === 'creation' && <GradeSelector onComplete={handleSetupComplete} />}

        {view === 'grade-change' && progress && (
          <GradeSelector 
            initialStep="grade" 
            existingName={progress.name}
            existingAvatar={progress.avatar}
            onComplete={handleSetupComplete} 
          />
        )}

        {view === 'dashboard' && progress && (
          <div className="animate-fade-in space-y-12 pb-20">
            <section>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-sky-900 mb-2">
                    Ciao {progress.name}! 🎒
                  </h2>
                  <div className="flex items-center gap-3">
                    <p className="text-gray-500 italic">Le tue lezioni per la Classe {progress.grade}</p>
                    <button 
                      onClick={() => setView('grade-change')}
                      className="text-xs bg-sky-100 text-sky-600 px-3 py-1 rounded-full font-bold hover:bg-sky-200 transition-colors border border-sky-200"
                    >
                      Cambia Classe 🏫
                    </button>
                  </div>
                </div>
                <div className="flex gap-3">
                    <button 
                      onClick={() => setShowTimeline(!showTimeline)}
                      className="bg-white border-2 border-sky-200 px-6 py-2 rounded-2xl font-bold text-sky-600 hover:bg-sky-50 transition-colors shadow-sm flex items-center gap-2"
                    >
                      {showTimeline ? '📚 Torna alle Lezioni' : '🛤️ Guarda i tuoi Successi'}
                    </button>
                </div>
              </div>

              {showTimeline ? (
                <div className="mb-12 animate-fade-in">
                  <Timeline history={progress.history} />
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredTopics.map(topic => (
                    <div key={topic.id} className="relative">
                      <LessonCard
                        lesson={{ ...topic, description: `Impariamo: ${topic.title}` } as any}
                        isCompleted={progress.completedTopicIds.includes(topic.id)}
                        onClick={() => !isLoading && handleStartTopic(topic)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {view === 'lesson' && lessonContent && progress && (
          <div className="max-w-2xl mx-auto animate-fade-in pb-20">
            <div className="flex items-center justify-between mb-8">
              <button 
                onClick={() => setView('dashboard')}
                className="text-sky-600 font-bold hover:underline flex items-center gap-2"
              >
                ← Torna alla Mappa
              </button>
              <div className="bg-white px-4 py-1 rounded-full shadow-sm text-gray-500 font-medium">
                Passo {exerciseIndex + 2} / {lessonContent.exercises.length + 1}
              </div>
            </div>

            <div className="mb-6 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div 
                    className="h-full bg-gradient-to-r from-sky-400 to-sky-600 transition-all duration-500"
                    style={{ width: `${((exerciseIndex + 2) / (lessonContent.exercises.length + 1)) * 100}%` }}
                />
            </div>

            {exerciseIndex === -1 ? (
              <div className="bg-white rounded-3xl p-8 shadow-xl border-b-8 border-sky-100">
                <div className="text-7xl mb-6 transform hover:rotate-12 transition-transform inline-block">
                  {activeTopic?.icon}
                </div>
                <h3 className="text-3xl font-bold text-sky-900 mb-4">{activeTopic?.title}</h3>
                
                <div className="bg-sky-50 p-6 rounded-2xl mb-8 border-2 border-sky-100 relative group">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sky-600 font-bold flex items-center gap-2">
                      <span>📖</span> Leggi e Ascolta:
                    </p>
                    <button 
                        onClick={() => speakText(lessonContent.story)}
                        className="flex items-center gap-2 bg-white px-3 py-1 rounded-full shadow-sm text-sky-600 text-sm font-bold hover:shadow-md transition-all"
                    >
                        <span>🔊</span> Ascolta
                    </button>
                  </div>
                  <p className="text-2xl text-gray-800 font-medium leading-relaxed mb-4">{lessonContent.story}</p>
                  
                  <TranslationButton text={lessonContent.story} className="w-full" />
                </div>

                <div className="mb-8">
                  <h4 className="font-bold text-gray-400 mb-3 uppercase text-xs tracking-widest">Parole Magiche</h4>
                  <div className="flex flex-wrap gap-3">
                    {lessonContent.vocabulary.map(word => (
                      <span key={word} className="bg-amber-100 text-amber-800 px-4 py-2 rounded-2xl font-bold border-b-2 border-amber-200">
                        {word}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setExerciseIndex(0)}
                  className="w-full bg-sky-500 text-white py-5 rounded-2xl text-2xl font-bold shadow-[0_6px_0_0_#0369a1] active:translate-y-1 active:shadow-none transition-all"
                >
                  Inizia l'Avventura! ✨
                </button>
              </div>
            ) : (
              <ExerciseView 
                exercise={lessonContent.exercises[exerciseIndex]} 
                onSuccess={handleExerciseSuccess}
              />
            )}
          </div>
        )}
      </main>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-sky-500/90 backdrop-blur-sm z-[100] flex flex-col items-center justify-center text-white">
          <div className="text-8xl animate-bounce mb-8">🪄</div>
          <h2 className="text-3xl font-bold mb-2">Preparazione Magica...</h2>
          <p className="text-sky-100 animate-pulse text-xl">L'AI sta scrivendo la tua lezione speciale!</p>
        </div>
      )}

      <footer className="p-8 text-center bg-white/50 mt-10">
        <div className="max-w-xl mx-auto space-y-2">
          <p className="text-gray-400 text-xs">
            Magic English Academy &copy; 2024 - Centinaia di lezioni uniche grazie all'AI 🤖
          </p>
          <div className="p-3 rounded-lg border border-amber-100 bg-amber-50 text-[10px] text-amber-700 leading-tight">
            <strong>⚠️ Disclaimer Sperimentale:</strong> Questa app è un esperimento didattico creato da <strong>Diblasio</strong>. 
            Essendo basata su Intelligenza Artificiale, i contenuti potrebbero occasionalmente contenere errori o imprecisioni. 
            Si consiglia la supervisione di un insegnante o genitore.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
