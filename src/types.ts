export type Mood = 'happy' | 'neutral' | 'stressed' | 'tired' | 'focused' | 'calm';
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: 'work' | 'health' | 'personal' | 'other';
  priority: Priority;
  dueTime?: string;
  reminder?: boolean;
  createdAt: number;
  points: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  sleepHours: number;
  waterIntake: number;
  productivityScore: number;
  steps: number;
  mood?: Mood;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  color?: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  accentColor: string;
  points: number;
  totalXP: number;
  streak: number;
  level: number;
  rank: string;
  badges: Badge[];
  theme: 'light' | 'dark';
  dailyGoals: {
    sleep: number;
    water: number;
    steps: number;
  };
  notifications: {
    tasks: boolean;
    streaks: boolean;
    motivation: boolean;
  };
}
