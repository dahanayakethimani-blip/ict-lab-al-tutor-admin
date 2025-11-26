export interface Student {
  id: string;
  name: string;
  email: string;
  grade: '12' | '13';
  batch: string; // e.g., '2025'
  progress: number;
  lastActive: string;
}

export interface Assignment {
  id: string;
  title: string;
  unit: string;
  description: string;
  dueDate: string;
  status: 'Draft' | 'Published' | 'Closed';
  batch: string; // e.g., '2025'
  submissions: number;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  STUDENTS = 'STUDENTS',
  ASSIGNMENTS = 'ASSIGNMENTS',
  PAST_PAPERS = 'PAST_PAPERS',
}

export interface SyllabusUnit {
  id: number;
  name: string;
  grade: number;
}

export interface Question {
  id: string;
  number: string;
  text: string;
  type: 'MCQ' | 'Structured' | 'Essay';
  options?: string[];
  marks?: number;
}

export interface PastPaper {
  id: string;
  title: string;
  year: string;
  status: 'Processed' | 'Processing' | 'Failed';
  questions: {
    mcq: Question[];
    structured: Question[];
    essay: Question[];
  };
}