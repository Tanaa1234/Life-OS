
export type Profile = {
  dailyLife: string;
  work: string;
  family: string;
  health: string;
  goals: string;
  preferences: string;
  summary?: string;
};

export type Task = {
  id: string;
  text: string;
  completed: boolean;
  category: 'exercise' | 'work' | 'family' | 'hygiene' | 'other';
};

// This type is used for the localStorage-based auth
export type User = {
  id: string;
  email: string;
};
