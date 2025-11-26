import { SyllabusUnit, Student, Assignment, PastPaper } from './types';

// Based on the provided syllabus PDF
export const SYLLABUS_UNITS: SyllabusUnit[] = [
  { id: 1, name: "Concept of ICT", grade: 12 },
  { id: 2, name: "Introduction to Computer", grade: 12 },
  { id: 3, name: "Data Representation", grade: 12 },
  { id: 4, name: "Digital Circuits & Logic Gates", grade: 12 },
  { id: 5, name: "Operating Systems", grade: 12 },
  { id: 6, name: "Data Communication & Networking", grade: 12 },
  { id: 7, name: "System Analysis and Design", grade: 13 },
  { id: 8, name: "Database Management", grade: 13 },
  { id: 9, name: "Programming (Python)", grade: 13 },
  { id: 10, name: "Web Development", grade: 13 },
  { id: 11, name: "Internet of Things (IoT)", grade: 13 },
  { id: 12, name: "ICT in Business", grade: 13 },
  { id: 13, name: "Future Trends in ICT", grade: 13 },
];

export const MOCK_STUDENTS: Student[] = [
  { id: 'S001', name: 'Kasun Perera', email: 'kasun.p@example.com', grade: '13', batch: '2025', progress: 75, lastActive: '2 mins ago' },
  { id: 'S002', name: 'Amaya Silva', email: 'amaya.s@example.com', grade: '13', batch: '2025', progress: 92, lastActive: '1 hour ago' },
  { id: 'S003', name: 'Nimali Fernando', email: 'nimali.f@example.com', grade: '12', batch: '2026', progress: 45, lastActive: '2 days ago' },
  { id: 'S004', name: 'Ruwan Jayasinghe', email: 'ruwan.j@example.com', grade: '13', batch: '2025', progress: 88, lastActive: '5 hours ago' },
  { id: 'S005', name: 'Dilshan Bandara', email: 'dilshan.b@example.com', grade: '12', batch: '2026', progress: 60, lastActive: '1 day ago' },
];

export const MOCK_ASSIGNMENTS: Assignment[] = [
  { 
    id: 'A001', 
    title: 'Python Control Structures Quiz', 
    unit: 'Programming (Python)', 
    description: 'Solve the 5 algorithmic problems using If/Else and Loops.', 
    dueDate: '2023-11-15', 
    status: 'Published', 
    batch: '2025',
    submissions: 24 
  },
  { 
    id: 'A002', 
    title: 'ER Diagram Design Project', 
    unit: 'Database Management', 
    description: 'Design an ER diagram for a library management system.', 
    dueDate: '2023-11-20', 
    status: 'Draft', 
    batch: '2025',
    submissions: 0 
  },
  { 
    id: 'A003', 
    title: 'Logic Gate Simulation', 
    unit: 'Digital Circuits & Logic Gates', 
    description: 'Create a Half-Adder circuit and submit the truth table.', 
    dueDate: '2024-05-30', 
    status: 'Published', 
    batch: '2026',
    submissions: 45 
  },
  { 
    id: 'A004', 
    title: 'IoT Intro Assignment', 
    unit: 'Internet of Things (IoT)', 
    description: 'List 5 sensors and their applications.', 
    dueDate: '2024-06-15', 
    status: 'Draft', 
    batch: '2026',
    submissions: 0 
  },
];

export const MOCK_PAST_PAPERS: PastPaper[] = [
  {
    id: 'PP001',
    title: '2022 A/L ICT Past Paper',
    year: '2022',
    status: 'Processed',
    questions: {
      mcq: [
        { id: 'q1', number: '1', text: 'Which of the following is NOT a characteristic of valuable information?', type: 'MCQ', options: ['Accuracy', 'Timeliness', 'Cost', 'Relevance'] },
        { id: 'q2', number: '2', text: 'What is the binary equivalent of decimal 25?', type: 'MCQ', options: ['11001', '10011', '11100', '10101'] }
      ],
      structured: [
        { id: 'sq1', number: '1', text: 'Explain the Fetch-Execute cycle.', type: 'Structured', marks: 10 }
      ],
      essay: [
        { id: 'eq1', number: '1', text: 'Discuss the impact of ICT on the education sector in Sri Lanka.', type: 'Essay', marks: 20 }
      ]
    }
  }
];