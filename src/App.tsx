/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  School, 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  ClipboardCheck, 
  Award, 
  CalendarDays,
  Menu,
  X,
  Database,
  RefreshCw,
  Sun,
  Moon,
  Info,
  Briefcase,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Import Types
import { Teacher, Student, Class, Attendance, Grade, ActiveTab, UserAccount, Staff, Payment, SystemLog } from './types';

// Import Mock Data
import { 
  initialTeachers, 
  initialClasses, 
  initialStudents, 
  initialAttendance, 
  initialGrades,
  initialAccounts,
  initialStaff,
  initialLogs
} from './data/mockData';

// Import Subcomponents
import DashboardOverview from './components/DashboardOverview';
import TeachersTab from './components/TeachersTab';
import StudentsTab from './components/StudentsTab';
import ClassesTab from './components/ClassesTab';
import AttendanceTab from './components/AttendanceTab';
import GradesTab from './components/GradesTab';
import StaffTab from './components/StaffTab';
import LoginScreen from './components/LoginScreen';
import GlobalSearch from './components/GlobalSearch';

export default function App() {
  // Navigation states
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Core Data States
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // Extra triggers for opening forms directly from dashboard
  const [teachersFormTrigger, setTeachersFormTrigger] = useState(false);
  const [studentsFormTrigger, setStudentsFormTrigger] = useState(false);

  // Global search deep link states
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    setActiveTab('students');
  };

  const handleSelectTeacher = (id: string) => {
    setSelectedTeacherId(id);
    setActiveTab('teachers');
  };

  const handleSelectClass = (id: string) => {
    setSelectedClassId(id);
    setActiveTab('classes');
  };

  // Load initial data from localStorage or mockData
  useEffect(() => {
    // Determine default theme
    const storedTheme = localStorage.getItem('school_manager_theme') as 'light' | 'dark';
    if (storedTheme) {
      setTheme(storedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }

    // Load data from LocalStorage
    const storedTeachers = localStorage.getItem('school_teachers');
    const storedStudents = localStorage.getItem('school_students');
    const storedClasses = localStorage.getItem('school_classes');
    const storedAttendance = localStorage.getItem('school_attendance');
    const storedGrades = localStorage.getItem('school_grades');
    const storedStaff = localStorage.getItem('school_staff');
    const storedAccounts = localStorage.getItem('school_accounts');
    const storedCurrentUser = localStorage.getItem('school_current_user');
    const storedLogs = localStorage.getItem('school_logs');

    if (storedTeachers && storedStudents && storedClasses) {
      setTeachers(JSON.parse(storedTeachers));
      setStudents(JSON.parse(storedStudents));
      setClasses(JSON.parse(storedClasses));
      setAttendance(storedAttendance ? JSON.parse(storedAttendance) : []);
      setGrades(storedGrades ? JSON.parse(storedGrades) : []);
    } else {
      // Fallback and seed database with beautiful mockData
      setTeachers(initialTeachers);
      setStudents(initialStudents);
      setClasses(initialClasses);
      setAttendance(initialAttendance);
      setGrades(initialGrades);

      // Save initial
      localStorage.setItem('school_teachers', JSON.stringify(initialTeachers));
      localStorage.setItem('school_students', JSON.stringify(initialStudents));
      localStorage.setItem('school_classes', JSON.stringify(initialClasses));
      localStorage.setItem('school_attendance', JSON.stringify(initialAttendance));
      localStorage.setItem('school_grades', JSON.stringify(initialGrades));
    }

    if (storedStaff) {
      setStaff(JSON.parse(storedStaff));
    } else {
      setStaff(initialStaff);
      localStorage.setItem('school_staff', JSON.stringify(initialStaff));
    }

    let loadedAccounts = initialAccounts;
    if (storedAccounts) {
      loadedAccounts = JSON.parse(storedAccounts);
      setAccounts(loadedAccounts);
    } else {
      setAccounts(initialAccounts);
      localStorage.setItem('school_accounts', JSON.stringify(initialAccounts));
    }

    if (storedCurrentUser) {
      setCurrentUser(JSON.parse(storedCurrentUser));
    } else {
      setCurrentUser(null);
    }

    if (storedLogs) {
      setLogs(JSON.parse(storedLogs));
    } else {
      setLogs(initialLogs);
      localStorage.setItem('school_logs', JSON.stringify(initialLogs));
    }
  }, []);

  // Sync theme changes with document class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('school_manager_theme', theme);
  }, [theme]);

  // General persistent save utility
  const saveState = (
    updatedTeachers: Teacher[],
    updatedStudents: Student[],
    updatedClasses: Class[],
    updatedAttendance: Attendance[],
    updatedGrades: Grade[]
  ) => {
    setTeachers(updatedTeachers);
    setStudents(updatedStudents);
    setClasses(updatedClasses);
    setAttendance(updatedAttendance);
    setGrades(updatedGrades);

    localStorage.setItem('school_teachers', JSON.stringify(updatedTeachers));
    localStorage.setItem('school_students', JSON.stringify(updatedStudents));
    localStorage.setItem('school_classes', JSON.stringify(updatedClasses));
    localStorage.setItem('school_attendance', JSON.stringify(updatedAttendance));
    localStorage.setItem('school_grades', JSON.stringify(updatedGrades));
  };

  const saveStaffState = (updatedStaff: Staff[]) => {
    setStaff(updatedStaff);
    localStorage.setItem('school_staff', JSON.stringify(updatedStaff));
  };

  const saveAccountsState = (updatedAccounts: UserAccount[]) => {
    setAccounts(updatedAccounts);
    localStorage.setItem('school_accounts', JSON.stringify(updatedAccounts));
  };

  const saveCurrentUserState = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem('school_current_user', JSON.stringify(user));
  };

  const addLog = (action: string, category: SystemLog['category']) => {
    const freshUser = localStorage.getItem('school_current_user');
    const parsedUser = freshUser ? JSON.parse(freshUser) : null;
    const userName = parsedUser ? parsedUser.name : (currentUser ? currentUser.name : 'Système');
    
    setLogs(prev => {
      const newLog: SystemLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toISOString(),
        user: userName,
        action,
        category
      };
      const updated = [newLog, ...prev].slice(0, 50);
      localStorage.setItem('school_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('school_current_user');
  };

  // Reset database back to default
  const handleResetDatabase = () => {
    if (confirm("Voulez-vous réinitialiser toutes les données de l'école ? Vos modifications seront perdues.")) {
      saveState(
        initialTeachers,
        initialStudents,
        initialClasses,
        initialAttendance,
        initialGrades
      );
      saveStaffState(initialStaff);
      saveAccountsState(initialAccounts);
      handleLogout();
      setActiveTab('dashboard');
    }
  };

  // CRUD for Teachers
  const handleAddTeacher = (teacher: Teacher) => {
    const updated = [teacher, ...teachers];
    saveState(updated, students, classes, attendance, grades);
    addLog(`Enseignant ${teacher.firstName} ${teacher.lastName} ajouté au système.`, 'teachers');
  };

  const handleUpdateTeacher = (updatedTeacher: Teacher) => {
    const updated = teachers.map(t => t.id === updatedTeacher.id ? updatedTeacher : t);
    saveState(updated, students, classes, attendance, grades);
    addLog(`Fiche de l'enseignant ${updatedTeacher.firstName} ${updatedTeacher.lastName} mise à jour.`, 'teachers');
  };

  const handleDeleteTeacher = (id: string) => {
    const name = teachers.find(t => t.id === id);
    const updated = teachers.filter(t => t.id !== id);
    saveState(updated, students, classes, attendance, grades);
    addLog(`Enseignant ${name ? `${name.firstName} ${name.lastName}` : id} supprimé du système.`, 'teachers');
  };

  // CRUD for Students
  const handleAddStudent = (student: Student) => {
    const updated = [student, ...students];
    saveState(teachers, updated, classes, attendance, grades);
    addLog(`Nouvel élève inscrit : ${student.firstName} ${student.lastName}.`, 'students');
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    const updated = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
    saveState(teachers, updated, classes, attendance, grades);
    addLog(`Dossier de l'élève ${updatedStudent.firstName} ${updatedStudent.lastName} mis à jour.`, 'students');
  };

  const handleDeleteStudent = (id: string) => {
    const student = students.find(s => s.id === id);
    const updated = students.filter(s => s.id !== id);
    // Also cleanup his attendance and grades
    const cleanAttendance = attendance.filter(a => a.studentId !== id);
    const cleanGrades = grades.filter(g => g.studentId !== id);
    saveState(teachers, updated, classes, cleanAttendance, cleanGrades);
    addLog(`Élève ${student ? `${student.firstName} ${student.lastName}` : id} supprimé, ainsi que ses notes et présences.`, 'students');
  };

  // CRUD for Classes
  const handleAddClass = (newClass: Class) => {
    const updated = [...classes, newClass];
    saveState(teachers, students, updated, attendance, grades);
    addLog(`Nouvelle classe créée : ${newClass.name} (Salle: ${newClass.room}).`, 'classes');
  };

  const handleUpdateClass = (updatedClass: Class) => {
    const updated = classes.map(c => c.id === updatedClass.id ? updatedClass : c);
    saveState(teachers, students, updated, attendance, grades);
    addLog(`Classe ${updatedClass.name} mise à jour (Salle: ${updatedClass.room}).`, 'classes');
  };

  const handleDeleteClass = (id: string) => {
    const cls = classes.find(c => c.id === id);
    const updated = classes.filter(c => c.id !== id);
    saveState(teachers, students, updated, attendance, grades);
    addLog(`Classe ${cls ? cls.name : id} supprimée.`, 'classes');
  };

  // Attendance Save Action
  const handleSaveAttendance = (newRecords: Attendance[]) => {
    // Filter out old records for the same students, date, and class
    const keysToReplace = new Set(newRecords.map(r => `${r.date}_${r.studentId}`));
    const restOfRecords = attendance.filter(a => !keysToReplace.has(`${a.date}_${a.studentId}`));
    const updated = [...restOfRecords, ...newRecords];
    saveState(teachers, students, classes, updated, grades);

    const firstClsId = newRecords[0]?.classId;
    const cls = classes.find(c => c.id === firstClsId);
    const dateStr = newRecords[0]?.date || '';
    addLog(`Fiche d'appel enregistrée pour la classe ${cls ? cls.name : 'inconnue'} le ${dateStr}.`, 'attendance');
  };

  // Grades Save Actions
  const handleAddGrade = (grade: Grade) => {
    const updated = [grade, ...grades];
    saveState(teachers, students, classes, attendance, updated);

    const student = students.find(s => s.id === grade.studentId);
    const sName = student ? `${student.firstName} ${student.lastName}` : 'Inconnu';
    addLog(`Note de ${grade.score}/${grade.maxScore} ajoutée pour l'élève ${sName} en ${grade.subject}.`, 'grades');
  };

  const handleDeleteGrade = (id: string) => {
    const gObj = grades.find(g => g.id === id);
    const student = gObj ? students.find(s => s.id === gObj.studentId) : null;
    const updated = grades.filter(g => g.id !== id);
    saveState(teachers, students, classes, attendance, updated);

    const sName = student ? `${student.firstName} ${student.lastName}` : 'Inconnu';
    addLog(`Note de ${gObj ? gObj.score : 'N/A'} pour ${sName} supprimée du système.`, 'grades');
  };

  // CRUD for Staff
  const handleAddStaff = (newStaff: Staff) => {
    const updated = [newStaff, ...staff];
    saveStaffState(updated);
    addLog(`Nouveau personnel de soutien ajouté : ${newStaff.firstName} ${newStaff.lastName} (${newStaff.role}).`, 'staff');
  };

  const handleUpdateStaff = (updatedStaff: Staff) => {
    const updated = staff.map(s => s.id === updatedStaff.id ? updatedStaff : s);
    saveStaffState(updated);
    addLog(`Fiche de personnel de soutien ${updatedStaff.firstName} ${updatedStaff.lastName} mise à jour.`, 'staff');
  };

  const handleDeleteStaff = (id: string) => {
    const stObj = staff.find(s => s.id === id);
    const updated = staff.filter(s => s.id !== id);
    saveStaffState(updated);
    addLog(`Membre du personnel de soutien ${stObj ? `${stObj.firstName} ${stObj.lastName}` : id} supprimé.`, 'staff');
  };

  // Add validated student payment
  const handleAddPayment = (studentId: string, amount: number, method: Payment['method'], description: string) => {
    const updatedStudents = students.map(s => {
      if (s.id === studentId) {
        const newPayment: Payment = {
          id: `pay_${Date.now()}`,
          amount,
          date: new Date().toISOString().split('T')[0],
          method,
          description,
          validatedBy: currentUser?.name || 'Caissière'
        };
        return {
          ...s,
          paymentStatus: 'paye' as const, // Automatically update to paye upon validated payment
          paymentHistory: [newPayment, ...(s.paymentHistory || [])]
        };
      }
      return s;
    });
    saveState(teachers, updatedStudents, classes, attendance, grades);

    const student = students.find(s => s.id === studentId);
    const sName = student ? `${student.firstName} ${student.lastName}` : 'Inconnu';
    addLog(`Paiement de ${amount} € enregistré pour l'élève ${sName} (${description}).`, 'students');
  };

  // Quick Action navigation shortcuts from Home dashboard
  const triggerQuickStudent = () => {
    setStudentsFormTrigger(true);
    setActiveTab('students');
    setTimeout(() => setStudentsFormTrigger(false), 200);
  };

  const triggerQuickTeacher = () => {
    setTeachersFormTrigger(true);
    setActiveTab('teachers');
    setTimeout(() => setTeachersFormTrigger(false), 200);
  };

  const triggerQuickGrade = () => {
    setActiveTab('grades');
  };

  // Navigation tabs configuration helper
  const navigationItems = useMemo(() => {
    return [
      { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
      ...(currentUser?.role !== 'professeur' ? [{ id: 'teachers', label: 'Enseignants', icon: Users } as const] : []),
      ...(currentUser?.role !== 'professeur' ? [{ id: 'staff', label: 'Personnel & RH', icon: Briefcase } as const] : []),
      { id: 'students', label: 'Élèves', icon: GraduationCap },
      { id: 'classes', label: 'Classes & Salles', icon: School },
      { id: 'attendance', label: 'Appel / Présences', icon: ClipboardCheck },
      { id: 'grades', label: 'Notes & Bulletins', icon: Award },
    ] as const;
  }, [currentUser]);

  // Safety redirect when switching roles
  useEffect(() => {
    if (currentUser?.role === 'professeur') {
      if (activeTab === 'teachers' || activeTab === 'staff') {
        setActiveTab('dashboard');
      }
    }
  }, [currentUser, activeTab]);

  const handleLoginSuccess = (user: UserAccount) => {
    saveCurrentUserState(user);
  };

  const handleRegisterSuccess = (newAccount: UserAccount) => {
    const updatedAccounts = [...accounts, newAccount];
    saveAccountsState(updatedAccounts);
  };

  if (!currentUser) {
    return (
      <LoginScreen
        accounts={accounts}
        teachers={teachers}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-200 font-sans antialiased transition-colors duration-200">
      
      {/* 1. SIDEBAR Navigation Panel (Desktop version) */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 dark:bg-zinc-900 text-white border-r border-slate-800 dark:border-zinc-800/80 z-20 h-screen sticky top-0">
        {/* Sidebar Header Brand */}
        <div className="p-6 border-b border-slate-800 dark:border-zinc-800/80 flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white flex items-center justify-center font-bold">
            <School className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white">EduManage</h1>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Gestion Scolaire</span>
          </div>
        </div>

        {/* Active Account Switcher */}
        {currentUser && (
          <div className="px-5 py-4 border-b border-slate-800 dark:border-zinc-800/80 bg-slate-950/20">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Compte Connecté
            </label>
            <div className="flex items-center gap-2.5 mb-2.5">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-700 bg-slate-800"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mt-0.5">
                  {currentUser.role === 'directeur' ? 'Directeur' : currentUser.role === 'secretariat' ? `Secrétaire (${currentUser.subRole || 'rh'})` : 'Professeur'}
                </p>
              </div>
            </div>
            <select
              value={currentUser.id}
              onChange={(e) => {
                const target = accounts.find(acc => acc.id === e.target.value);
                if (target) {
                  saveCurrentUserState(target);
                }
              }}
              className="w-full px-2.5 py-1.5 bg-slate-850 dark:bg-zinc-950 border border-slate-750 dark:border-zinc-850 rounded-lg text-[11px] text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-medium cursor-pointer"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.role === 'directeur' ? 'Directeur' : acc.role === 'secretariat' ? `Secrétariat: ${acc.subRole || 'Général'}` : `Prof: ${teachers.find(t => t.id === acc.teacherId)?.firstName || 'Prof'}`}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Navigation lists */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all relative cursor-pointer ${
                  isActive 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-300 dark:text-zinc-400 hover:text-white dark:hover:text-zinc-100 hover:bg-slate-800 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with user info & theme/reset actions */}
        <div className="p-4 border-t border-slate-800 dark:border-zinc-800 space-y-2">
          {/* Theme switcher */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {theme === 'light' ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-blue-400" />}
              Thème {theme === 'light' ? 'Clair' : 'Sombre'}
            </span>
          </button>

          {/* Database state trigger */}
          <button
            onClick={handleResetDatabase}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 cursor-pointer"
            title="Réinitialiser la base de données"
          >
            <RefreshCw className="w-4.5 h-4.5" />
            Réinitialiser l'école
          </button>

          {/* Se déconnecter button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-amber-400 hover:bg-amber-950/20 cursor-pointer"
            title="Se déconnecter"
          >
            <LogOut className="w-4.5 h-4.5 text-amber-500" />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* 2. MOBILE TOP NAVIGATION BAR */}
      <header className="md:hidden bg-white dark:bg-zinc-900 border-b border-zinc-150 dark:border-zinc-800/80 p-4 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-600 text-white rounded-lg">
            <School className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm text-zinc-950 dark:text-zinc-50">Gestion Scolaire</h1>
            <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mt-0.5">Admin</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-850 text-zinc-500 cursor-pointer"
          >
            {theme === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-850 text-zinc-500 cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* 3. MOBILE DROP-DOWN MENU DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden fixed inset-x-0 top-[57px] bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shadow-xl z-30 p-4 flex flex-col space-y-1.5 max-h-[80vh] overflow-y-auto"
          >
            {currentUser && (
              <div className="p-3.5 bg-slate-50 dark:bg-zinc-950/40 rounded-xl border border-slate-200/60 dark:border-zinc-800 mb-3 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-zinc-800"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-zinc-50">{currentUser.name}</p>
                    <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider mt-0.5">
                      {currentUser.role === 'directeur' ? 'Directeur' : currentUser.role === 'secretariat' ? `Secrétaire (${currentUser.subRole || 'rh'})` : 'Professeur'}
                    </p>
                  </div>
                </div>
                <select
                  value={currentUser.id}
                  onChange={(e) => {
                    const target = accounts.find(acc => acc.id === e.target.value);
                    if (target) {
                      saveCurrentUserState(target);
                    }
                  }}
                  className="w-full px-2.5 py-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.role === 'directeur' ? 'Directeur' : acc.role === 'secretariat' ? `Secrétariat: ${acc.subRole || 'Général'}` : `Prof: ${teachers.find(t => t.id === acc.teacherId)?.firstName || 'Prof'}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {navigationItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold cursor-pointer ${
                    isActive 
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' 
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 text-zinc-400" />
                  {item.label}
                </button>
              );
            })}

            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 mt-2 flex flex-col gap-1.5">
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 cursor-pointer"
              >
                <LogOut className="w-4.5 h-4.5 text-amber-500" />
                Se déconnecter
              </button>

              <button
                onClick={() => {
                  handleResetDatabase();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
              >
                <RefreshCw className="w-4.5 h-4.5 text-rose-500" />
                Réinitialiser la base de données
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. MAIN CENTRAL CONTENT STAGE */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-7xl mx-auto space-y-6">
        
        {/* Barre de Recherche Globale */}
        <GlobalSearch
          students={students}
          teachers={teachers}
          classes={classes}
          onSelectStudent={handleSelectStudent}
          onSelectTeacher={handleSelectTeacher}
          onSelectClass={handleSelectClass}
        />

        {/* Quick Database offline indicator */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400 bg-white dark:bg-zinc-900 px-4 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/80">
          <span className="flex items-center gap-1.5 font-medium">
            <Database className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            Stockage Local Actif (Données sécurisées localement sur ce navigateur)
          </span>
          <span className="hidden sm:inline font-mono">
            Mise à jour : {new Date().toLocaleDateString('fr-FR')}
          </span>
        </div>

        {/* Tab content router block */}
        <div className="min-h-[500px]">
          {activeTab === 'dashboard' && (
            <DashboardOverview 
              teachers={teachers} 
              students={students} 
              classes={classes} 
              attendance={attendance} 
              grades={grades} 
              logs={logs}
              setActiveTab={setActiveTab}
              onQuickAddStudent={triggerQuickStudent}
              onQuickAddTeacher={triggerQuickTeacher}
              onQuickAddGrade={triggerQuickGrade}
            />
          )}

          {activeTab === 'teachers' && (
            <TeachersTab
              teachers={teachers}
              onAddTeacher={handleAddTeacher}
              onUpdateTeacher={handleUpdateTeacher}
              onDeleteTeacher={handleDeleteTeacher}
              showAddFormByDefault={teachersFormTrigger}
              initialDetailTeacherId={selectedTeacherId}
              onClearSelection={() => setSelectedTeacherId(null)}
            />
          )}

          {activeTab === 'students' && currentUser && (
            <StudentsTab
              students={students}
              classes={classes}
              attendance={attendance}
              grades={grades}
              currentUser={currentUser}
              teachers={teachers}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onAddGrade={handleAddGrade}
              onAddPayment={handleAddPayment}
              showAddFormByDefault={studentsFormTrigger}
              initialDetailStudentId={selectedStudentId}
              onClearSelection={() => setSelectedStudentId(null)}
            />
          )}

          {activeTab === 'classes' && (
            <ClassesTab
              classes={classes}
              teachers={teachers}
              students={students}
              grades={grades}
              onAddClass={handleAddClass}
              onUpdateClass={handleUpdateClass}
              onDeleteClass={handleDeleteClass}
              initialSelectedClassId={selectedClassId}
              onClearSelection={() => setSelectedClassId(null)}
            />
          )}

          {activeTab === 'attendance' && currentUser && (
            <AttendanceTab
              students={students}
              classes={classes}
              attendance={attendance}
              currentUser={currentUser}
              teachers={teachers}
              onSaveAttendance={handleSaveAttendance}
            />
          )}

          {activeTab === 'grades' && currentUser && (
            <GradesTab
              grades={grades}
              students={students}
              classes={classes}
              currentUser={currentUser}
              teachers={teachers}
              attendance={attendance}
              onAddGrade={handleAddGrade}
              onDeleteGrade={handleDeleteGrade}
            />
          )}

          {activeTab === 'staff' && currentUser && (
            <StaffTab
              staff={staff}
              currentUserRole={currentUser.role}
              onAddStaff={handleAddStaff}
              onUpdateStaff={handleUpdateStaff}
              onDeleteStaff={handleDeleteStaff}
            />
          )}
        </div>
      </main>
    </div>
  );
}
