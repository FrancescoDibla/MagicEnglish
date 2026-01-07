
export type Grade = 1 | 2 | 3 | 4 | 5;

export interface Topic {
  id: string;
  title: string;
  icon: string;
  grade: Grade;
  difficulty: 'A0' | 'A1' | 'A2';
}

export interface LessonContent {
  story: string;
  vocabulary: string[];
  exercises: Exercise[];
}

export type ExerciseType = 'multiple-choice' | 'fill-blanks' | 'translation' | 'speaking';

export interface Exercise {
  id: string;
  type: ExerciseType;
  question: string;
  options?: string[];
  answer: string;
  hint?: string;
}

export interface ProgressHistoryItem {
  topicId: string;
  topicTitle: string;
  timestamp: number;
  pointsEarned: number;
}

export interface UserProgress {
  name: string;
  grade: Grade;
  completedTopicIds: string[];
  points: number;
  avatar?: string;
  history: ProgressHistoryItem[];
}
