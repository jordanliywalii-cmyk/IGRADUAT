
export type ThemeColor = 
  | 'TechZ Violet' 
  | 'Ocean Blue' 
  | 'Sunset Orange' 
  | 'Forest Green' 
  | 'Neon Glow' 
  | 'Royal Purple' 
  | 'Rose Gold' 
  | 'Minimal Gray' 
  | 'Cyberpunk Violet' 
  | 'Pastel Mint' 
  | 'Gold & Black';

export interface Theme {
  name: ThemeColor;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  text: string;
}

export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  universityId?: string;
  programId?: string;
  year?: number;
  isPremium?: boolean;
  profileImage?: string;
  stats: UserStats;
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  lastLogin: string; // ISO Date
  studyTimeToday: number; // Minutes
  history: { date: string; xp: number; minutes: number }[];
}

export interface University {
  id: string;
  name: string;
  logo?: string;
}

export interface Program {
  id: string;
  universityId: string;
  name: string;
  school: string;
}

export interface Course {
  id: string;
  programId: string;
  code: string;
  name: string;
  year: number;
}

export type MaterialType = 'NOTE' | 'BOOK' | 'VIDEO' | 'RECORDING' | 'PAPER' | 'QUIZ' | 'ASSIGNMENT';

export interface Material {
  id: string;
  courseId: string;
  title: string;
  type: MaterialType;
  url?: string;
  content?: string;
  dueDate?: string;
  isCompleted: boolean;
}

export interface DailyTask {
  id: string;
  title: string;
  type: 'VIDEO' | 'QUIZ' | 'READING';
  subtitle: string;
  timeLabel: string;
  isCompleted: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface TutorResponse {
  text: string;
  smartReplies: string[];
}

export interface AdminFileItem {
  id: string;
  name: string;
  type: 'FOLDER' | 'FILE';
  parentId: string | null; // null is root
  date: string;
  size?: string;
  tag?: string; // e.g., 'PDF', 'VIDEO'
}

export type LibraryItemStatus = 'APPROVED' | 'PENDING';

export interface LibraryItem {
  id: string;
  name: string;
  type: 'FOLDER' | 'FILE';
  parentId: string | null;
  date?: string;
  size?: string;
  url?: string;
  status: LibraryItemStatus;
  uploaderId?: string; // ID of user who uploaded
  uploaderName?: string;
}
