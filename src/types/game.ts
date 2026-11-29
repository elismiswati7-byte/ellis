export type ScreenState = 'title' | 'dashboard' | 'gameplay' | 'result';

export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit';

export interface Question {
  id: string;
  level: DifficultyLevel;
  topic: string;
  stemTag: 'Science' | 'Technology' | 'Engineering' | 'Mathematics' | 'Sejarah & Geografi';
  prompt: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  feedbackCorrect: string;
  feedbackWrong: string;
  explanation: string;
  points: number;
}

export interface AnsweredRecord {
  question: Question;
  actor: 'player' | 'pirate';
  selectedOption: 'A' | 'B' | 'C' | 'D';
  isCorrect: boolean;
  timestampSec: number;
}

export interface GameResult {
  won: boolean;
  loseReason?: 'caught' | 'timeout';
  playerName: string;
  level: DifficultyLevel;
  finalScore: number;
  baseQuestionScore: number;
  finishBonus: number;
  escapeBonus: number;
  speedBonus: number;
  correctCount: number;
  wrongCount: number;
  totalAnswered: number;
  accuracyPercent: number;
  elapsedSeconds: number;
  coralsCleared: number;
  pirateEncounters: number;
  records: AnsweredRecord[];
}

export interface LevelConfig {
  id: DifficultyLevel;
  label: string;
  title: string;
  questionCount: number;
  timeLimitSeconds: number;
  trackDistanceMeters: number;
  playerBaseSpeed: number;
  playerMinSpeed: number;
  playerMaxSpeed: number;
  pirateBaseSpeed: number;
  pirateAccelFactor: number;
  initialGapMeters: number;
  coralRadius: number;
  obstacleCount: number;
  description: string;
  stemChallengeNote: string;
}

export interface SoundSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface DeveloperProfile {
  developerName: string;
  institution: string;
  subject: string;
  gradeLevel: string;
  notes: string;
}

export interface ReflectionAnswers {
  [questionId: string]: string;
}
