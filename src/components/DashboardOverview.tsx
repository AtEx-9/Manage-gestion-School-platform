/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  GraduationCap, 
  Percent, 
  TrendingUp, 
  BookOpen, 
  Calendar,
  AlertCircle,
  FileCheck2,
  PlusCircle,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { Teacher, Student, Class, Attendance, Grade, ActiveTab, SystemLog } from '../types';

interface DashboardOverviewProps {
  teachers: Teacher[];
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
  grades: Grade[];
  logs: SystemLog[];
  setActiveTab: (tab: ActiveTab) => void;
  onQuickAddStudent: () => void;
  onQuickAddTeacher: () => void;
  onQuickAddGrade: () => void;
}

export default function DashboardOverview({
  teachers,
  students,
  classes,
  attendance,
  grades,
  logs,
  setActiveTab,
  onQuickAddStudent,
  onQuickAddTeacher,
  onQuickAddGrade,
}: DashboardOverviewProps) {
  // Compute analytics
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'actif').length;
    const totalTeachers = teachers.length;
    const activeTeachers = teachers.filter(t => t.status === 'actif').length;

    // Calculate today's date in string format matching attendance dates
    // For mock, we'll use '2026-07-06' which has mock data
    const targetDate = '2026-07-06';
    const todayAttendance = attendance.filter(a => a.date === targetDate);
    
    let attendanceRate = 100;
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;

    if (todayAttendance.length > 0) {
      presentCount = todayAttendance.filter(a => a.status === 'présent').length;
      absentCount = todayAttendance.filter(a => a.status === 'absent').length;
      lateCount = todayAttendance.filter(a => a.status === 'en_retard').length;
      const totalMarked = todayAttendance.length;
      attendanceRate = Math.round(((presentCount + lateCount) / totalMarked) * 100);
    } else {
      // fallback to overall average if no records today
      const totalMarked = attendance.length;
      if (totalMarked > 0) {
        const attended = attendance.filter(a => a.status === 'présent' || a.status === 'en_retard').length;
        attendanceRate = Math.round((attended / totalMarked) * 100);
      }
    }

    // Average school grade (out of 20)
    let averageGrade = 0;
    if (grades.length > 0) {
      const sum = grades.reduce((acc, g) => acc + g.score, 0);
      averageGrade = Math.round((sum / grades.length) * 10) / 10;
    }

    return {
      totalStudents,
      activeStudents,
      totalTeachers,
      activeTeachers,
      attendanceRate,
      presentCount,
      absentCount,
      lateCount,
      averageGrade,
    };
  }, [teachers, students, attendance, grades]);

  // Chart 1: Students per Class
  const studentsPerClassData = useMemo(() => {
    return classes.map(c => {
      const count = students.filter(s => s.classId === c.id).length;
      return {
        name: c.name,
        Élèves: count
      };
    });
  }, [classes, students]);

  // Chart 2: Average grade by subject
  const averageGradeBySubject = useMemo(() => {
    const subjectsMap: { [key: string]: { sum: number; count: number } } = {};
    grades.forEach(g => {
      if (!subjectsMap[g.subject]) {
        subjectsMap[g.subject] = { sum: 0, count: 0 };
      }
      subjectsMap[g.subject].sum += g.score;
      subjectsMap[g.subject].count += 1;
    });

    return Object.entries(subjectsMap).map(([subject, info]) => ({
      Matière: subject,
      Moyenne: Math.round((info.sum / info.count) * 10) / 10
    })).slice(0, 5); // top 5 subjects
  }, [grades]);

  // Chart 3: Attendance Pie Chart today (2026-07-06)
  const attendancePieData = useMemo(() => {
    return [
      { name: 'Présent', value: stats.presentCount, color: '#10B981' },
      { name: 'En retard', value: stats.lateCount, color: '#F59E0B' },
      { name: 'Absent', value: stats.absentCount, color: '#EF4444' }
    ].filter(item => item.value > 0);
  }, [stats]);

  // Recent events log
  const recentEvents = useMemo(() => {
    const list = [];
    
    // Sort grades by date descending
    const sortedGrades = [...grades].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    sortedGrades.forEach(g => {
      const student = students.find(s => s.id === g.studentId);
      if (student) {
        list.push({
          type: 'grade',
          title: `Note ajoutée : ${student.firstName} ${student.lastName}`,
          desc: `${g.subject} : ${g.score}/20 (${g.comment || 'Sans commentaire'})`,
          time: g.date,
          color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
        });
      }
    });

    // Absences
    const absents = attendance.filter(a => a.status === 'absent').slice(0, 2);
    absents.forEach(a => {
      const student = students.find(s => s.id === a.studentId);
      if (student) {
        list.push({
          type: 'attendance',
          title: `Absence signalée : ${student.firstName} ${student.lastName}`,
          desc: `Motif : ${a.excuse || 'Non justifié'}`,
          time: a.date,
          color: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
        });
      }
    });

    return list.slice(0, 4);
  }, [grades, students, attendance]);

  return (
    <div className="space-y-6" id="dashboard-tab">
      {/* Header section with school welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-50 font-sans tracking-tight">
            Tableau de Bord Académique
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
            Gestion globale des effectifs, de la présence et des performances en temps réel.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            id="quick-add-student-btn"
            onClick={onQuickAddStudent}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition duration-200 cursor-pointer shadow-sm"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Nouvel Élève
          </button>
          <button 
            id="quick-add-teacher-btn"
            onClick={onQuickAddTeacher}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 rounded-lg text-sm font-medium transition duration-200 cursor-pointer shadow-sm"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Nouvel Enseignant
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Students */}
        <motion.div 
          id="kpi-students-card"
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-4"
        >
          <div className="p-3 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-lg">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 uppercase font-semibold tracking-wider">Élèves Inscrits</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50 mt-1">{stats.totalStudents}</h3>
            <p className="text-xs text-green-600 mt-1 flex items-center gap-0.5 font-medium">
              <span>{stats.activeStudents} actifs</span>
              <span className="text-slate-300 dark:text-zinc-700 mx-1">|</span>
              <span className="text-slate-400 font-normal">{(stats.totalStudents - stats.activeStudents)} inactifs</span>
            </p>
          </div>
        </motion.div>

        {/* Card 2: Teachers */}
        <motion.div 
          id="kpi-teachers-card"
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-4"
        >
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 uppercase font-semibold tracking-wider">Enseignants</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50 mt-1">{stats.totalTeachers}</h3>
            <p className="text-xs text-indigo-600 mt-1 flex items-center gap-0.5 font-medium">
              <span>{stats.activeTeachers} actifs</span>
              <span className="text-slate-300 dark:text-zinc-700 mx-1">|</span>
              <span className="text-slate-400 font-normal">{(stats.totalTeachers - stats.activeTeachers)} inactifs</span>
            </p>
          </div>
        </motion.div>

        {/* Card 3: Attendance */}
        <motion.div 
          id="kpi-attendance-card"
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-4"
        >
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 uppercase font-semibold tracking-wider">Présence Aujourd'hui</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50 mt-1">{stats.attendanceRate}%</h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-medium">
              {stats.absentCount > 0 ? (
                <span className="text-rose-600">{stats.absentCount} absent(s) aujourd'hui</span>
              ) : (
                <span className="text-emerald-600">Tout le monde est présent</span>
              )}
            </p>
          </div>
        </motion.div>

        {/* Card 4: Academic Performance */}
        <motion.div 
          id="kpi-performance-card"
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-4"
        >
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 uppercase font-semibold tracking-wider">Moyenne Générale</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50 mt-1">{stats.averageGrade} <span className="text-sm font-medium text-slate-400">/20</span></h3>
            <p className="text-xs mt-1 font-medium">
              {stats.averageGrade >= 14 ? (
                <span className="text-emerald-600">Excellent niveau général</span>
              ) : stats.averageGrade >= 10 ? (
                <span className="text-amber-600">Niveau général satisfaisant</span>
              ) : (
                <span className="text-rose-600">Niveau faible, soutien nécessaire</span>
              )}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Main Charts and Side Info Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: 2 main charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart 1: Students per Class */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-500" />
                Effectifs par Classe
              </h3>
              <button 
                onClick={() => setActiveTab('classes')}
                className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-medium cursor-pointer"
              >
                Gérer les classes
              </button>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentsPerClassData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" className="dark:stroke-zinc-800" />
                  <XAxis dataKey="name" tick={{ fill: '#71717A', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717A', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E4E4E7', backgroundColor: '#FFF' }}
                    labelStyle={{ fontWeight: 'bold' }}
                  />
                  <Bar dataKey="Élèves" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Average grades by subject */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Moyenne par Matière (Top 5)
              </h3>
              <button 
                onClick={() => setActiveTab('grades')}
                className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-medium cursor-pointer"
              >
                Détail des notes
              </button>
            </div>
            {averageGradeBySubject.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={averageGradeBySubject} margin={{ top: 10, right: 20, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" className="dark:stroke-zinc-800" />
                    <XAxis dataKey="Matière" tick={{ fill: '#71717A', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#71717A', fontSize: 12 }} domain={[0, 20]} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: '1px solid #E4E4E7', backgroundColor: '#FFF' }}
                    />
                    <Line type="monotone" dataKey="Moyenne" stroke="#D97706" strokeWidth={3} dot={{ r: 6, fill: '#F59E0B' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600">
                <AlertCircle className="w-10 h-10 mb-2 stroke-1" />
                <p className="text-sm">Aucune note enregistrée</p>
                <button 
                  onClick={onQuickAddGrade}
                  className="mt-2 text-xs text-blue-600 font-medium hover:underline cursor-pointer"
                >
                  Ajouter une note maintenant
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Presence Pie Chart and Recent Log */}
        <div className="space-y-6">
          {/* Attendance Pie Chart Today */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2 mb-4">
              <FileCheck2 className="w-4 h-4 text-emerald-500" />
              Statut de Présence (Aujourd'hui)
            </h3>
            {attendancePieData.length > 0 ? (
              <div className="flex flex-col items-center justify-center">
                <div className="h-44 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={attendancePieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {attendancePieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute text-center">
                    <p className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">{stats.attendanceRate}%</p>
                    <p className="text-[10px] text-zinc-400 font-medium uppercase">Présence</p>
                  </div>
                </div>
                {/* Legend list */}
                <div className="grid grid-cols-3 gap-2 w-full mt-4 border-t border-zinc-100 dark:border-zinc-800 pt-4 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      Présents
                    </div>
                    <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">{stats.presentCount}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Retards
                    </div>
                    <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">{stats.lateCount}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      Absents
                    </div>
                    <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">{stats.absentCount}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-44 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 text-center">
                <Clock className="w-10 h-10 mb-2 stroke-1" />
                <p className="text-sm px-4">Aucun appel fait aujourd'hui.</p>
                <button 
                  onClick={() => setActiveTab('attendance')}
                  className="mt-2 text-xs text-blue-600 font-medium hover:underline cursor-pointer"
                >
                  Faire l'appel
                </button>
              </div>
            )}
          </div>

          {/* Real Audit logs */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800 flex flex-col h-[340px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-500 animate-pulse" />
                Dernières Modifications (Logs)
              </h3>
              <span className="text-[10px] bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full font-semibold font-mono">
                {logs.length} Total
              </span>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-850">
              {logs.length > 0 ? (
                logs.map((log) => {
                  let IconComponent = Clock;
                  let colorClasses = 'text-slate-600 bg-slate-50 dark:bg-slate-900/30 dark:text-slate-400 border-slate-200 dark:border-zinc-800';
                  
                  if (log.category === 'grades') {
                    IconComponent = TrendingUp;
                    colorClasses = 'text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-900/40';
                  } else if (log.category === 'attendance') {
                    IconComponent = FileCheck2;
                    colorClasses = 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40';
                  } else if (log.category === 'students') {
                    IconComponent = GraduationCap;
                    colorClasses = 'text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/40';
                  } else if (log.category === 'teachers') {
                    IconComponent = Users;
                    colorClasses = 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/40';
                  } else if (log.category === 'classes') {
                    IconComponent = BookOpen;
                    colorClasses = 'text-purple-600 bg-purple-50 dark:bg-purple-950/30 dark:text-purple-400 border-purple-200 dark:border-purple-900/40';
                  }
                  
                  const formatLogTime = (isoString: string) => {
                    try {
                      const d = new Date(isoString);
                      return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
                    } catch (e) {
                      return isoString;
                    }
                  };

                  return (
                    <div key={log.id} className="p-2.5 rounded-lg border border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-950/30 flex items-start gap-3 hover:bg-slate-100/50 dark:hover:bg-zinc-900/50 transition duration-150">
                      <div className={`p-1.5 rounded-lg h-fit border shrink-0 ${colorClasses}`}>
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs truncate">
                            {log.user}
                          </span>
                          <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-mono shrink-0">
                            {formatLogTime(log.timestamp)}
                          </span>
                        </div>
                        <p className="text-zinc-600 dark:text-zinc-300 text-[11px] mt-1 leading-normal break-words">
                          {log.action}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 py-8">
                  <Clock className="w-8 h-8 mb-2 stroke-1" />
                  <p className="text-xs">Aucune modification enregistrée.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
