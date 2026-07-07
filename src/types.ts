/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subjects: string[]; // e.g. ["Mathématiques", "Physique"]
  classes: string[];  // e.g. ["6ème A", "5ème B"]
  avatar: string;
  status: 'actif' | 'inactif';
  hireDate: string;
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  method: 'especes' | 'carte' | 'cheque' | 'virement';
  description: string;
  validatedBy: string; // Cashier who validated the payment
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  classId: string; // references Class.id
  avatar: string;
  status: 'actif' | 'inactif';
  enrollmentDate: string;
  parentName: string;
  parentPhone: string;
  paymentStatus: 'paye' | 'non_paye';
  paymentHistory: Payment[];
}

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'secretaire' | 'rh' | 'receptionniste' | 'caissiere' | 'gardien' | 'autre';
  customRoleName?: string;
  status: 'actif' | 'inactif';
  hireDate: string;
  avatar: string;
}

export interface Class {
  id: string; // e.g. "6a", "5b"
  name: string; // e.g. "6ème A"
  gradeLevel: string; // e.g. "6ème"
  room: string; // e.g. "Salle 102"
  mainTeacherId: string; // references Teacher.id
}

export interface Attendance {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string; // references Student.id
  classId: string; // references Class.id
  status: 'présent' | 'absent' | 'en_retard';
  excuse?: string;
}

export interface Grade {
  id: string;
  studentId: string; // references Student.id
  subject: string; // e.g. "Mathématiques"
  score: number; // out of 20
  maxScore: number; // usually 20
  date: string; // YYYY-MM-DD
  comment?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  avatar: string;
  role: 'directeur' | 'secretariat' | 'professeur';
  subRole?: 'secretaire' | 'rh' | 'receptionniste' | 'caissiere' | 'gardien' | 'autre';
  teacherId?: string; // linked teacher profile if role is 'professeur'
  username?: string;
  passwordHash?: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  category: 'students' | 'teachers' | 'grades' | 'attendance' | 'classes' | 'staff';
}

export type ActiveTab = 'dashboard' | 'teachers' | 'staff' | 'students' | 'classes' | 'attendance' | 'grades';

