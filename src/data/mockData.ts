/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Teacher, Student, Class, Attendance, Grade, Staff, UserAccount, SystemLog } from '../types';

export const initialTeachers: Teacher[] = [
  {
    id: 't1',
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'j.dupont@ecole.fr',
    phone: '06 12 34 56 78',
    subjects: ['Mathématiques', 'Physique'],
    classes: ['6ème A', '5ème B'],
    avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150',
    status: 'actif',
    hireDate: '2021-09-01'
  },
  {
    id: 't2',
    firstName: 'Marie',
    lastName: 'Curie',
    email: 'm.curie@ecole.fr',
    phone: '06 23 45 67 89',
    subjects: ['Sciences de la Vie', 'Physique-Chimie'],
    classes: ['5ème B', '3ème D'],
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    status: 'actif',
    hireDate: '2019-09-01'
  },
  {
    id: 't3',
    firstName: 'Pierre',
    lastName: 'Ronsard',
    email: 'p.ronsard@ecole.fr',
    phone: '06 34 56 78 90',
    subjects: ['Français', 'Histoire-Géographie'],
    classes: ['6ème A', '4ème C'],
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
    status: 'actif',
    hireDate: '2020-09-01'
  },
  {
    id: 't4',
    firstName: 'Sophie',
    lastName: 'Germain',
    email: 's.germain@ecole.fr',
    phone: '06 45 67 89 01',
    subjects: ['Mathématiques', 'Informatique'],
    classes: ['4ème C', '3ème D'],
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    status: 'actif',
    hireDate: '2022-09-01'
  },
  {
    id: 't5',
    firstName: 'Albert',
    lastName: 'Camus',
    email: 'a.camus@ecole.fr',
    phone: '06 56 78 90 12',
    subjects: ['Français', 'Philosophie'],
    classes: ['3ème D'],
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    status: 'inactif',
    hireDate: '2018-09-01'
  }
];

export const initialClasses: Class[] = [
  { id: 'c1', name: '6ème A', gradeLevel: '6ème', room: 'Salle 101', mainTeacherId: 't1' },
  { id: 'c2', name: '5ème B', gradeLevel: '5ème', room: 'Salle 102', mainTeacherId: 't2' },
  { id: 'c3', name: '4ème C', gradeLevel: '4ème', room: 'Salle 203', mainTeacherId: 't3' },
  { id: 'c4', name: '3ème D', gradeLevel: '3ème', room: 'Salle 204', mainTeacherId: 't4' }
];

export const initialStudents: Student[] = [
  {
    id: 's1',
    firstName: 'Lucas',
    lastName: 'Martin',
    email: 'lucas.martin@ecole.fr',
    phone: '06 99 88 77 66',
    classId: 'c1',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    status: 'actif',
    enrollmentDate: '2023-09-01',
    parentName: 'Hélène Martin',
    parentPhone: '06 11 22 33 44',
    paymentStatus: 'paye',
    paymentHistory: [
      { id: 'p1', amount: 500, date: '2026-05-01', method: 'especes', description: 'Frais de scolarité Trimestre 3', validatedBy: 'Marie Martin' }
    ]
  },
  {
    id: 's2',
    firstName: 'Emma',
    lastName: 'Bernard',
    email: 'emma.bernard@ecole.fr',
    classId: 'c1',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    status: 'actif',
    enrollmentDate: '2023-09-01',
    parentName: 'Thomas Bernard',
    parentPhone: '06 22 33 44 55',
    paymentStatus: 'non_paye',
    paymentHistory: []
  },
  {
    id: 's3',
    firstName: 'Louis',
    lastName: 'Thomas',
    classId: 'c1',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    status: 'actif',
    enrollmentDate: '2023-09-01',
    parentName: 'Sophie Thomas',
    parentPhone: '06 33 44 55 66',
    paymentStatus: 'paye',
    paymentHistory: [
      { id: 'p2', amount: 500, date: '2026-05-05', method: 'carte', description: 'Frais d\'inscription', validatedBy: 'Marie Martin' }
    ]
  },
  {
    id: 's4',
    firstName: 'Chloé',
    lastName: 'Petit',
    classId: 'c2',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    status: 'actif',
    enrollmentDate: '2022-09-01',
    parentName: 'Marc Petit',
    parentPhone: '06 44 55 66 77',
    paymentStatus: 'non_paye',
    paymentHistory: []
  },
  {
    id: 's5',
    firstName: 'Hugo',
    lastName: 'Dubois',
    classId: 'c2',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    status: 'actif',
    enrollmentDate: '2022-09-01',
    parentName: 'Isabelle Dubois',
    parentPhone: '06 55 66 77 88',
    paymentStatus: 'paye',
    paymentHistory: [
      { id: 'p3', amount: 500, date: '2026-05-10', method: 'virement', description: 'Mensualité Mai', validatedBy: 'Marie Martin' }
    ]
  },
  {
    id: 's6',
    firstName: 'Manon',
    lastName: 'Richard',
    classId: 'c2',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    status: 'actif',
    enrollmentDate: '2022-09-01',
    parentName: 'Paul Richard',
    parentPhone: '06 66 77 88 99',
    paymentStatus: 'non_paye',
    paymentHistory: []
  },
  {
    id: 's7',
    firstName: 'Arthur',
    lastName: 'Michel',
    classId: 'c3',
    avatar: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?w=150',
    status: 'actif',
    enrollmentDate: '2021-09-01',
    parentName: 'Julie Michel',
    parentPhone: '06 77 88 99 00',
    paymentStatus: 'paye',
    paymentHistory: [
      { id: 'p4', amount: 500, date: '2026-05-12', method: 'cheque', description: 'Trimestre 3 complet', validatedBy: 'Marie Martin' }
    ]
  },
  {
    id: 's8',
    firstName: 'Sarah',
    lastName: 'Garcia',
    classId: 'c3',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150',
    status: 'actif',
    enrollmentDate: '2021-09-01',
    parentName: 'Luis Garcia',
    parentPhone: '06 88 99 00 11',
    paymentStatus: 'non_paye',
    paymentHistory: []
  },
  {
    id: 's9',
    firstName: 'Nathan',
    lastName: 'Laurent',
    classId: 'c3',
    avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150',
    status: 'actif',
    enrollmentDate: '2021-09-01',
    parentName: 'Claire Laurent',
    parentPhone: '06 99 00 11 22',
    paymentStatus: 'paye',
    paymentHistory: [
      { id: 'p5', amount: 450, date: '2026-05-15', method: 'especes', description: 'Frais récurrents', validatedBy: 'Marie Martin' }
    ]
  },
  {
    id: 's10',
    firstName: 'Léa',
    lastName: 'Lefebvre',
    classId: 'c4',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    status: 'actif',
    enrollmentDate: '2020-09-01',
    parentName: 'Jean Lefebvre',
    parentPhone: '06 12 98 76 54',
    paymentStatus: 'non_paye',
    paymentHistory: []
  },
  {
    id: 's11',
    firstName: 'Enzo',
    lastName: 'Moreau',
    classId: 'c4',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    status: 'actif',
    enrollmentDate: '2020-09-01',
    parentName: 'Sandrine Moreau',
    parentPhone: '06 23 87 65 43',
    paymentStatus: 'paye',
    paymentHistory: [
      { id: 'p6', amount: 500, date: '2026-05-20', method: 'carte', description: 'Scolarité Juin', validatedBy: 'Marie Martin' }
    ]
  },
  {
    id: 's12',
    firstName: 'Camille',
    lastName: 'Roux',
    classId: 'c4',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    status: 'actif',
    enrollmentDate: '2020-09-01',
    parentName: 'Gérard Roux',
    parentPhone: '06 34 76 54 32',
    paymentStatus: 'non_paye',
    paymentHistory: []
  }
];

export const initialStaff: Staff[] = [
  {
    id: 'st1',
    firstName: 'Lucie',
    lastName: 'Bertrand',
    email: 'l.bertrand@ecole.fr',
    phone: '06 12 34 56 11',
    role: 'secretaire',
    status: 'actif',
    hireDate: '2020-05-12',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'
  },
  {
    id: 'st2',
    firstName: 'Marie',
    lastName: 'Martin',
    email: 'm.martin@ecole.fr',
    phone: '06 12 34 56 22',
    role: 'caissiere',
    status: 'actif',
    hireDate: '2021-02-18',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
  },
  {
    id: 'st3',
    firstName: 'Ali',
    lastName: 'Koffi',
    email: 'a.koffi@ecole.fr',
    phone: '06 12 34 56 33',
    role: 'gardien',
    status: 'actif',
    hireDate: '2018-10-01',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
  }
];

export const initialAccounts: UserAccount[] = [
  {
    id: 'acc1',
    name: 'M. Jean Dupont (Directeur)',
    avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150',
    role: 'directeur',
    username: 'admin',
    passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918' // 'admin' hashed
  },
  {
    id: 'acc2',
    name: 'Mme. Lucie Bertrand (Secrétaire)',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    role: 'secretariat',
    subRole: 'secretaire',
    username: 'lucie',
    passwordHash: '44d673f8e5306653df3203f5dbbc9d5c8fa440a3f9e85358c27932c02cfeb985' // 'lucie' hashed
  },
  {
    id: 'acc3',
    name: 'Mme. Marie Martin (Caissière / Réceptionniste)',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    role: 'secretariat',
    subRole: 'caissiere',
    username: 'marie',
    passwordHash: '5f82229b4e5485f7eb06efdf94e7769cf3614138a4d467ef22ec0f5b1129f109' // 'marie' hashed
  },
  {
    id: 'acc4',
    name: 'M. Robert Martin (Professeur de Mathématiques - 6ème A)',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
    role: 'professeur',
    teacherId: 't1', // Math teacher
    username: 'robert',
    passwordHash: 'cd2d61d15bf6d649d233e7bdf51a70c3f5963a7593c83783a54b9d0728c773a4' // 'robert' hashed
  },
  {
    id: 'acc5',
    name: 'M. Pierre Ronsard (Professeur de Français)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    role: 'professeur',
    teacherId: 't3', // French teacher
    username: 'pierre',
    passwordHash: 'b1cfb6a98782bb90f40d7c0410efbf2ef39be867db3dfeb996be26ee41a13ea4' // 'pierre' hashed
  }
];

export const initialAttendance: Attendance[] = [
  // Session today (hypothetical date: 2026-07-06)
  { id: 'a1', date: '2026-07-06', studentId: 's1', classId: 'c1', status: 'présent' },
  { id: 'a2', date: '2026-07-06', studentId: 's2', classId: 'c1', status: 'présent' },
  { id: 'a3', date: '2026-07-06', studentId: 's3', classId: 'c1', status: 'absent', excuse: 'Rendez-vous médical' },
  { id: 'a4', date: '2026-07-06', studentId: 's4', classId: 'c2', status: 'présent' },
  { id: 'a5', date: '2026-07-06', studentId: 's5', classId: 'c2', status: 'en_retard' },
  { id: 'a6', date: '2026-07-06', studentId: 's6', classId: 'c2', status: 'présent' },
  { id: 'a7', date: '2026-07-06', studentId: 's7', classId: 'c3', status: 'présent' },
  { id: 'a8', date: '2026-07-06', studentId: 's8', classId: 'c3', status: 'présent' },
  { id: 'a9', date: '2026-07-06', studentId: 's9', classId: 'c3', status: 'absent' },
  { id: 'a10', date: '2026-07-06', studentId: 's10', classId: 'c4', status: 'présent' },
  { id: 'a11', date: '2026-07-06', studentId: 's11', classId: 'c4', status: 'présent' },
  { id: 'a12', date: '2026-07-06', studentId: 's12', classId: 'c4', status: 'présent' },

  // Session yesterday (2026-07-05)
  { id: 'a13', date: '2026-07-05', studentId: 's1', classId: 'c1', status: 'présent' },
  { id: 'a14', date: '2026-07-05', studentId: 's2', classId: 'c1', status: 'présent' },
  { id: 'a15', date: '2026-07-05', studentId: 's3', classId: 'c1', status: 'présent' },
  { id: 'a16', date: '2026-07-05', studentId: 's4', classId: 'c2', status: 'présent' },
  { id: 'a17', date: '2026-07-05', studentId: 's5', classId: 'c2', status: 'présent' },
  { id: 'a18', date: '2026-07-05', studentId: 's6', classId: 'c2', status: 'absent' },
  { id: 'a19', date: '2026-07-05', studentId: 's7', classId: 'c3', status: 'présent' },
  { id: 'a20', date: '2026-07-05', studentId: 's8', classId: 'c3', status: 'présent' },
  { id: 'a21', date: '2026-07-05', studentId: 's9', classId: 'c3', status: 'présent' },
  { id: 'a22', date: '2026-07-05', studentId: 's10', classId: 'c4', status: 'présent' },
  { id: 'a23', date: '2026-07-05', studentId: 's11', classId: 'c4', status: 'en_retard' },
  { id: 'a24', date: '2026-07-05', studentId: 's12', classId: 'c4', status: 'présent' }
];

export const initialGrades: Grade[] = [
  // Math grades
  { id: 'g1', studentId: 's1', subject: 'Mathématiques', score: 14.5, maxScore: 20, date: '2026-06-15', comment: 'Bon travail, continue ainsi.' },
  { id: 'g2', studentId: 's2', subject: 'Mathématiques', score: 18, maxScore: 20, date: '2026-06-15', comment: 'Excellent ! Très rigoureux.' },
  { id: 'g3', studentId: 's3', subject: 'Mathématiques', score: 11, maxScore: 20, date: '2026-06-15', comment: 'Des efforts, mais les bases restent fragiles.' },
  { id: 'g4', studentId: 's4', subject: 'Mathématiques', score: 12.5, maxScore: 20, date: '2026-06-18', comment: 'Résultats corrects.' },
  { id: 'g5', studentId: 's5', subject: 'Mathématiques', score: 15, maxScore: 20, date: '2026-06-18', comment: 'Très bon esprit logique.' },
  { id: 'g6', studentId: 's6', subject: 'Mathématiques', score: 9.5, maxScore: 20, date: '2026-06-18', comment: 'Doit approfondir les révisions.' },
  { id: 'g7', studentId: 's7', subject: 'Mathématiques', score: 16, maxScore: 20, date: '2026-06-20', comment: 'Excellents résultats.' },
  { id: 'g8', studentId: 's8', subject: 'Mathématiques', score: 13, maxScore: 20, date: '2026-06-20', comment: 'Ensemble satisfaisant.' },
  { id: 'g9', studentId: 's9', subject: 'Mathématiques', score: 10, maxScore: 20, date: '2026-06-20', comment: 'Juste la moyenne, attention aux étourderies.' },
  { id: 'g10', studentId: 's10', subject: 'Mathématiques', score: 15.5, maxScore: 20, date: '2026-06-22', comment: 'Travail sérieux et régulier.' },
  { id: 'g11', studentId: 's11', subject: 'Mathématiques', score: 12, maxScore: 20, date: '2026-06-22', comment: 'Assez bien.' },
  { id: 'g12', studentId: 's12', subject: 'Mathématiques', score: 17.5, maxScore: 20, date: '2026-06-22', comment: 'Félicitations, excellent travail.' },

  // Français grades
  { id: 'g13', studentId: 's1', subject: 'Français', score: 13, maxScore: 20, date: '2026-06-10', comment: 'Bonne participation.' },
  { id: 'g14', studentId: 's2', subject: 'Français', score: 15.5, maxScore: 20, date: '2026-06-10', comment: 'Bonne rédaction.' },
  { id: 'g15', studentId: 's3', subject: 'Français', score: 14, maxScore: 20, date: '2026-06-10', comment: 'De l\'intérêt pour la matière.' },
  { id: 'g16', studentId: 's4', subject: 'Français', score: 16, maxScore: 20, date: '2026-06-12', comment: 'Très bon style rédactionnel.' },
  { id: 'g17', studentId: 's5', subject: 'Français', score: 11, maxScore: 20, date: '2026-06-12', comment: 'L\'écrit est perfectible.' },
  { id: 'g18', studentId: 's6', subject: 'Français', score: 12.5, maxScore: 20, date: '2026-06-12', comment: 'Bon travail d\'ensemble.' }
];

export const ALL_SUBJECTS = [
  'Mathématiques',
  'Français',
  'Physique-Chimie',
  'Sciences de la Vie',
  'Histoire-Géographie',
  'Informatique',
  'Philosophie',
  'Anglais',
  'Arts Plastiques',
  'Éducation Physique'
];

export const initialLogs: SystemLog[] = [
  {
    id: 'log1',
    timestamp: '2026-07-06T14:32:00.000Z',
    user: 'M. Robert (Maths)',
    action: "Note de 14.5/20 ajoutée pour l'élève Sophie Martin en Mathématiques.",
    category: 'grades'
  },
  {
    id: 'log2',
    timestamp: '2026-07-06T11:15:00.000Z',
    user: 'Lucie (Secrétariat)',
    action: "Fiche de présence du 2026-07-06 enregistrée pour la classe 6ème A.",
    category: 'attendance'
  },
  {
    id: 'log3',
    timestamp: '2026-07-06T09:40:00.000Z',
    user: 'M. Jean Dupont (Directeur)',
    action: "Nouvel élève inscrit : Lucas Bernard dans la classe 6ème A.",
    category: 'students'
  },
  {
    id: 'log4',
    timestamp: '2026-07-05T16:10:00.000Z',
    user: 'Lucie (Secrétariat)',
    action: "Modification des informations du professeur Marie Curie.",
    category: 'teachers'
  },
  {
    id: 'log5',
    timestamp: '2026-07-05T10:05:00.000Z',
    user: 'M. Jean Dupont (Directeur)',
    action: "Nouvelle classe créée : 4ème A.",
    category: 'classes'
  }
];

