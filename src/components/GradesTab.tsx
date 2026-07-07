/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Award, 
  Calendar, 
  Search, 
  SlidersHorizontal,
  ChevronDown,
  Info,
  TrendingUp,
  GraduationCap,
  X,
  Printer,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Class, Grade, UserAccount, Teacher, Attendance } from '../types';
import { ALL_SUBJECTS } from '../data/mockData';

interface GradesTabProps {
  grades: Grade[];
  students: Student[];
  classes: Class[];
  currentUser: UserAccount;
  teachers: Teacher[];
  attendance?: Attendance[];
  onAddGrade: (grade: Grade) => void;
  onDeleteGrade: (id: string) => void;
}

export default function GradesTab({
  grades,
  students,
  classes,
  currentUser,
  teachers,
  attendance = [],
  onAddGrade,
  onDeleteGrade,
}: GradesTabProps) {
  // Navigation tabs
  const [activeSubTab, setActiveSubTab] = useState<'liste' | 'bulletins'>('liste');
  const [selectedBulletinStudentId, setSelectedBulletinStudentId] = useState<string | null>(null);
  const [bulletinClassId, setBulletinClassId] = useState(classes[0]?.id || '');

  // Find current teacher if user is a teacher
  const currentTeacher = useMemo(() => {
    if (currentUser.role === 'professeur' && currentUser.teacherId) {
      return teachers.find(t => t.id === currentUser.teacherId);
    }
    return null;
  }, [currentUser, teachers]);

  const teacherClassIds = useMemo(() => {
    if (!currentTeacher) return [];
    return classes.filter(c => currentTeacher.classes.includes(c.name)).map(c => c.id);
  }, [currentTeacher, classes]);

  const selectableClasses = useMemo(() => {
    if (currentUser.role === 'professeur' && currentTeacher) {
      return classes.filter(c => currentTeacher.classes.includes(c.name));
    }
    return classes;
  }, [currentUser, currentTeacher, classes]);

  const selectableSubjects = useMemo(() => {
    if (currentUser.role === 'professeur' && currentTeacher) {
      return currentTeacher.subjects;
    }
    return ALL_SUBJECTS;
  }, [currentUser, currentTeacher]);

  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add grade modal/form trigger
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formStudentId, setFormStudentId] = useState('');
  const [formSubject, setFormSubject] = useState('Mathématiques');
  const [formScore, setFormScore] = useState<string>('15');
  const [formComment, setFormComment] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);

  // Student list mapping
  const studentMap = useMemo(() => {
    const map: { [id: string]: Student } = {};
    students.forEach(s => {
      map[s.id] = s;
    });
    return map;
  }, [students]);

  // Class mapping
  const classMap = useMemo(() => {
    const map: { [id: string]: string } = {};
    classes.forEach(c => {
      map[c.id] = c.name;
    });
    return map;
  }, [classes]);

  // Filtered grades calculation
  const filteredGrades = useMemo(() => {
    return grades.filter(g => {
      const student = studentMap[g.studentId];
      if (!student) return false;

      // Role check for teachers
      if (currentUser.role === 'professeur' && currentTeacher) {
        // Must belong to one of the teacher's classes
        if (!teacherClassIds.includes(student.classId)) return false;
        // Must belong to teacher's subjects
        if (!currentTeacher.subjects.includes(g.subject)) return false;
      }

      const fullname = `${student.firstName} ${student.lastName}`.toLowerCase();
      const matchesSearch = fullname.includes(searchTerm.toLowerCase()) || g.subject.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesClass = selectedClassId === '' || student.classId === selectedClassId;
      const matchesSubject = selectedSubject === '' || g.subject === selectedSubject;

      return matchesSearch && matchesClass && matchesSubject;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [grades, studentMap, searchTerm, selectedClassId, selectedSubject, currentUser, currentTeacher, teacherClassIds]);

  // Calculate stats on filtered subset
  const gradesStats = useMemo(() => {
    if (filteredGrades.length === 0) return { avg: 0, highest: 0, lowest: 0 };
    
    let sum = 0;
    let highest = 0;
    let lowest = 20;

    filteredGrades.forEach(g => {
      sum += g.score;
      if (g.score > highest) highest = g.score;
      if (g.score < lowest) lowest = g.score;
    });

    return {
      avg: Math.round((sum / filteredGrades.length) * 10) / 10,
      highest,
      lowest
    };
  }, [filteredGrades]);

  // Get active students for the selected bulletin class
  const classStudents = useMemo(() => {
    if (!bulletinClassId) return [];
    return students.filter(s => s.classId === bulletinClassId && s.status === 'actif');
  }, [students, bulletinClassId]);

  // Compute student bulletins averages and ranks in their class
  const studentBulletinsOverview = useMemo(() => {
    if (!bulletinClassId) return [];
    
    // Calculate everyone's average in the class to compute the rank
    const studentsWithAverages = classStudents.map(st => {
      const stGrades = grades.filter(g => g.studentId === st.id);
      const avg = stGrades.length > 0 
        ? Math.round((stGrades.reduce((sum, g) => sum + g.score, 0) / stGrades.length) * 100) / 100
        : null;
      return {
        studentId: st.id,
        average: avg,
        gradesCount: stGrades.length
      };
    });
    
    // Sort descending by average to determine rank
    const rankedStudents = [...studentsWithAverages]
      .filter(x => x.average !== null)
      .sort((a, b) => (b.average || 0) - (a.average || 0));
      
    return classStudents.map(st => {
      const overview = studentsWithAverages.find(x => x.studentId === st.id);
      const rankIdx = rankedStudents.findIndex(x => x.studentId === st.id);
      const rank = rankIdx !== -1 ? rankIdx + 1 : null;
      
      return {
        student: st,
        average: overview?.average || null,
        gradesCount: overview?.gradesCount || 0,
        rank,
        totalRanked: rankedStudents.length
      };
    });
  }, [classStudents, grades, bulletinClassId]);

  // Detailed data compiling for printable bulletin modal
  const selectedStudentBulletin = useMemo(() => {
    if (!selectedBulletinStudentId) return null;
    
    const student = students.find(s => s.id === selectedBulletinStudentId);
    if (!student) return null;
    
    const classObj = classes.find(c => c.id === student.classId);
    const classStudentIds = students.filter(s => s.classId === student.classId).map(s => s.id);
    
    // Student's grades
    const studentGrades = grades.filter(g => g.studentId === student.id);
    
    // Find all subjects evaluated in the class
    const classEvaluatedSubjects = Array.from(new Set(
      grades.filter(g => classStudentIds.includes(g.studentId)).map(g => g.subject)
    ));
    
    const subjectsDetails = classEvaluatedSubjects.map(subject => {
      const stSubGrades = studentGrades.filter(g => g.subject === subject);
      const studentAvg = stSubGrades.length > 0
        ? Math.round((stSubGrades.reduce((sum, g) => sum + g.score, 0) / stSubGrades.length) * 10) / 10
        : null;
        
      const classSubGrades = grades.filter(g => classStudentIds.includes(g.studentId) && g.subject === subject);
      const classAvg = classSubGrades.length > 0
        ? Math.round((classSubGrades.reduce((sum, g) => sum + g.score, 0) / classSubGrades.length) * 10) / 10
        : 12.0;
        
      const highestScore = classSubGrades.length > 0
        ? Math.max(...classSubGrades.map(g => g.score))
        : 17.5;
        
      const lowestScore = classSubGrades.length > 0
        ? Math.min(...classSubGrades.map(g => g.score))
        : 7.0;
        
      const latestComment = stSubGrades.find(g => g.comment)?.comment || "Ensemble convenable, poursuivez vos efforts.";
      
      return {
        subject,
        studentAvg,
        classAvg,
        highestScore,
        lowestScore,
        comment: latestComment,
        gradesCount: stSubGrades.length
      };
    }).filter(detail => detail.gradesCount > 0);

    const validSubjectAvgs = subjectsDetails.filter(d => d.studentAvg !== null);
    const overallAverage = validSubjectAvgs.length > 0
      ? Math.round((validSubjectAvgs.reduce((sum, d) => sum + (d.studentAvg || 0), 0) / validSubjectAvgs.length) * 100) / 100
      : null;
      
    // Class general average
    const allClassGrades = grades.filter(g => classStudentIds.includes(g.studentId));
    const classOverallAverage = allClassGrades.length > 0
      ? Math.round((allClassGrades.reduce((sum, g) => sum + g.score, 0) / allClassGrades.length) * 10) / 10
      : 12.2;

    const overview = studentBulletinsOverview.find(x => x.student.id === student.id);
    
    // Real attendance data
    const studentAbsences = attendance.filter(a => a.studentId === student.id && a.status === 'absent');
    const studentLates = attendance.filter(a => a.studentId === student.id && a.status === 'en_retard');
    
    return {
      student,
      className: classObj?.name || 'Inconnue',
      tutorName: classObj ? (teachers.find(t => t.id === classObj.mainTeacherId)?.firstName + ' ' + teachers.find(t => t.id === classObj.mainTeacherId)?.lastName) : 'Principal',
      subjectsDetails,
      overallAverage,
      classOverallAverage,
      rank: overview?.rank || null,
      totalRanked: overview?.totalRanked || 1,
      absencesCount: studentAbsences.length,
      unjustifiedAbsences: studentAbsences.filter(a => !a.excuse).length,
      latesCount: studentLates.length
    };
  }, [selectedBulletinStudentId, students, classes, grades, teachers, attendance, studentBulletinsOverview]);

  // Handle opening of single add grade
  const handleOpenCreate = () => {
    let eligibleStudents = students.filter(s => s.status === 'actif');
    if (currentUser.role === 'professeur' && currentTeacher) {
      eligibleStudents = eligibleStudents.filter(s => teacherClassIds.includes(s.classId));
    }
    const defaultStudent = eligibleStudents[0]?.id || '';
    setFormStudentId(defaultStudent);
    setFormSubject(currentTeacher && currentTeacher.subjects.length > 0 ? currentTeacher.subjects[0] : 'Mathématiques');
    setFormScore('15');
    setFormComment('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setIsFormOpen(true);
  };

  // Form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStudentId || !formSubject || formScore === '') {
      alert('Veuillez renseigner tous les champs obligatoires.');
      return;
    }

    const scoreNum = Number(formScore);
    if (scoreNum < 0 || scoreNum > 20) {
      alert('La note doit être comprise entre 0 et 20.');
      return;
    }

    const newGrade: Grade = {
      id: 'g_' + Date.now(),
      studentId: formStudentId,
      subject: formSubject,
      score: scoreNum,
      maxScore: 20,
      date: formDate,
      comment: formComment || undefined
    };

    onAddGrade(newGrade);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6" id="grades-tab">
      
      {/* Subtab Navigator */}
      <div className="flex border-b border-slate-200 dark:border-zinc-800 gap-6">
        <button
          onClick={() => { setActiveSubTab('liste'); setSelectedBulletinStudentId(null); }}
          className={`pb-3 text-sm font-semibold cursor-pointer relative transition-colors duration-150 ${
            activeSubTab === 'liste'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Notes & Évaluations
          </div>
        </button>
        <button
          onClick={() => {
            setActiveSubTab('bulletins');
            if (classes.length > 0 && !bulletinClassId) {
              setBulletinClassId(classes[0].id);
            }
          }}
          className={`pb-3 text-sm font-semibold cursor-pointer relative transition-colors duration-150 ${
            activeSubTab === 'bulletins'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-purple-500 animate-pulse" />
            Bulletins Scolaires (Impression PDF)
          </div>
        </button>
      </div>

      {activeSubTab === 'liste' ? (
        <>
          {/* Top action header bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search bar */}
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  id="grade-search-input"
                  type="text"
                  placeholder="Chercher élève, matière..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100 placeholder-slate-400"
                />
              </div>

              {/* Filter by class */}
              <select
                id="grade-filter-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-750 dark:text-zinc-300"
              >
                <option value="">{currentUser.role === 'professeur' ? 'Mes classes' : 'Toutes les classes'}</option>
                {selectableClasses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              {/* Filter by subject */}
              <select
                id="grade-filter-subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-750 dark:text-zinc-300"
              >
                <option value="">{currentUser.role === 'professeur' ? 'Mes matières' : 'Toutes les matières'}</option>
                {selectableSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>

            <button
              id="add-grade-btn"
              onClick={handleOpenCreate}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer self-start sm:self-auto shadow-sm"
            >
              <Plus className="w-4.5 h-4.5" />
              Saisir une Note
            </button>
          </div>

          {/* Analytics widgets for the filtered subset */}
          {filteredGrades.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Moyenne filtrée</span>
                  <span className="text-xl font-black text-slate-900 dark:text-zinc-50">{gradesStats.avg} <span className="text-xs font-normal text-zinc-400">/20</span></span>
                </div>
                <TrendingUp className="w-8 h-8 text-amber-500 opacity-60" />
              </div>

              <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Meilleure note</span>
                  <span className="text-xl font-black text-emerald-600">{gradesStats.highest} <span className="text-xs font-normal text-zinc-400">/20</span></span>
                </div>
                <Award className="w-8 h-8 text-emerald-500 opacity-60" />
              </div>

              <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Note la plus basse</span>
                  <span className="text-xl font-black text-rose-600">{gradesStats.lowest} <span className="text-xs font-normal text-zinc-400">/20</span></span>
                </div>
                <Info className="w-8 h-8 text-rose-500 opacity-60" />
              </div>
            </div>
          )}

          {/* Grades Table List */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            {filteredGrades.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-zinc-950 border-b border-slate-100 dark:border-zinc-850 text-xs text-slate-400 font-bold uppercase tracking-wider">
                      <th className="p-4 pl-6">Élève</th>
                      <th className="p-4">Classe</th>
                      <th className="p-4">Matière</th>
                      <th className="p-4">Évaluation / Note</th>
                      <th className="p-4">Appréciation</th>
                      <th className="p-4">Date</th>
                      <th className="p-4 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                    {filteredGrades.map((grade) => {
                      const student = studentMap[grade.studentId];
                      if (!student) return null;

                      return (
                        <tr key={grade.id} className="hover:bg-zinc-50/45 dark:hover:bg-zinc-950/20">
                          <td className="p-4 pl-6 font-semibold flex items-center gap-2.5">
                            <img
                              src={student.avatar}
                              alt={`${student.firstName} ${student.lastName}`}
                              className="w-7 h-7 rounded-full object-cover bg-zinc-100"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-zinc-950 dark:text-zinc-50 font-sans">
                              {student.firstName} {student.lastName}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 font-semibold text-[10px]">
                              {classMap[student.classId] || 'Inconnue'}
                            </span>
                          </td>
                          <td className="p-4 font-medium">{grade.subject}</td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                              grade.score >= 14 
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30' 
                                : grade.score >= 10 
                                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30' 
                                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30'
                            }`}>
                              {grade.score} / {grade.maxScore}
                            </span>
                          </td>
                          <td className="p-4 italic max-w-xs truncate text-zinc-500 dark:text-zinc-400">
                            {grade.comment ? `« ${grade.comment} »` : <span className="text-zinc-400">Sans appréciation</span>}
                          </td>
                          <td className="p-4 font-mono text-zinc-400">{grade.date}</td>
                          <td className="p-4 pr-6 text-right">
                            <button
                              id={`delete-grade-${grade.id}`}
                              onClick={() => {
                                if (confirm(`Voulez-vous supprimer cette évaluation de ${student.firstName} ${student.lastName} ?`)) {
                                  onDeleteGrade(grade.id);
                                }
                              }}
                              className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition"
                              title="Supprimer la note"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-zinc-400">
                <Award className="w-12 h-12 stroke-1 mb-2 text-zinc-300" />
                <p className="text-sm font-medium">Aucune note enregistrée ne correspond à vos critères.</p>
                <button 
                  onClick={handleOpenCreate} 
                  className="mt-3 text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition cursor-pointer"
                >
                  Enregistrer une note
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        /* STUDENTS BULLETINS SECTION */
        <div className="space-y-6" id="bulletins-subtab-section">
          
          {/* Class selection block */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-500" />
                Impression de Bulletins de Notes Scolaires
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-sans">
                Générez, prévisualisez et exportez au format PDF imprimable les bulletins trimestriels pour chaque élève.
              </p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="text-xs font-bold text-zinc-400 uppercase shrink-0">Classe :</label>
              <select
                value={bulletinClassId}
                onChange={(e) => {
                  setBulletinClassId(e.target.value);
                  setSelectedBulletinStudentId(null);
                }}
                className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer min-w-44 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Student Roster list with averages and print triggers */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-950/20">
              <h3 className="text-xs font-bold text-slate-900 dark:text-zinc-50 uppercase tracking-wider">
                Élèves de la classe : {classMap[bulletinClassId] || 'Classe'}
              </h3>
            </div>

            {studentBulletinsOverview.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-[10px] uppercase font-bold text-zinc-400 bg-slate-50/50 dark:bg-zinc-950/40 border-b border-slate-100 dark:border-zinc-800">
                    <tr>
                      <th className="px-6 py-3.5">Élève</th>
                      <th className="px-4 py-3.5 text-center">Évaluations</th>
                      <th className="px-4 py-3.5 text-center">Moyenne Générale</th>
                      <th className="px-4 py-3.5 text-center">Rang Classe</th>
                      <th className="px-4 py-3.5 text-center">Statut</th>
                      <th className="px-6 py-3.5 text-right">Bulletin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                    {studentBulletinsOverview.map(({ student, average, gradesCount, rank, totalRanked }) => {
                      let avgColor = 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400';
                      if (average !== null) {
                        if (average >= 14) {
                          avgColor = 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400';
                        } else if (average >= 10) {
                          avgColor = 'text-amber-700 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400';
                        }
                      }

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/30 dark:hover:bg-zinc-950/10 transition">
                          <td className="px-6 py-4 font-semibold text-slate-900 dark:text-zinc-50 flex items-center gap-3">
                            <img
                              src={student.avatar}
                              alt={`${student.firstName} ${student.lastName}`}
                              className="w-9 h-9 rounded-full object-cover bg-zinc-100"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <span className="block font-sans">{student.firstName} {student.lastName}</span>
                              <span className="text-[10px] text-zinc-400 font-normal">Tuteur : {student.parentName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center text-zinc-500 font-mono">
                            {gradesCount} evalué(s)
                          </td>
                          <td className="px-4 py-4 text-center">
                            {average !== null ? (
                              <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold font-mono ${avgColor}`}>
                                {average} / 20
                              </span>
                            ) : (
                              <span className="text-zinc-400 text-xs italic">Aucune note</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-center font-semibold font-mono text-xs text-zinc-700 dark:text-zinc-300">
                            {rank !== null ? `${rank} / ${totalRanked}` : <span className="text-zinc-400">-</span>}
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span className="px-2 py-0.5 text-[9px] bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 rounded-md font-bold font-sans">
                              ACTIF
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              disabled={gradesCount === 0}
                              onClick={() => setSelectedBulletinStudentId(student.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Générer Bulletin
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center text-zinc-400">
                <Users className="w-12 h-12 stroke-1 mx-auto mb-2 text-zinc-350" />
                <p className="text-xs">Aucun élève actif trouvé dans cette classe.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* PRINTABLE BULLETIN MODAL OVERLAY */}
      <AnimatePresence>
        {selectedStudentBulletin && (
          <div 
            id="printable-bulletin-container"
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex justify-center p-4 md:p-8 z-50 overflow-y-auto no-print"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-4xl border border-zinc-150 dark:border-zinc-800 shadow-2xl flex flex-col h-fit overflow-hidden"
            >
              {/* Modal controls - Hidden in Print */}
              <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-950/40 no-print">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-500 animate-pulse" />
                  <span className="font-bold text-sm text-zinc-900 dark:text-zinc-50 font-sans">
                    Aperçu avant impression du Bulletin
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-4.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Imprimer / PDF
                  </button>
                  <button
                    onClick={() => setSelectedBulletinStudentId(null)}
                    className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition text-zinc-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Area - Rendered natively in print */}
              <div 
                id="printable-bulletin" 
                className="p-8 md:p-12 bg-white text-zinc-900 flex flex-col space-y-8 font-sans dark:text-zinc-900 dark:bg-white"
              >
                
                {/* Print Stylesheet Hook */}
                <style dangerouslySetInnerHTML={{__html: `
                  @media print {
                    body { background: white !important; color: black !important; }
                    #root > *:not(#printable-bulletin-container) {
                      display: none !important;
                    }
                    #printable-bulletin-container {
                      position: absolute;
                      left: 0;
                      top: 0;
                      width: 100%;
                      background: white !important;
                      padding: 0 !important;
                      margin: 0 !important;
                      box-shadow: none !important;
                    }
                    #printable-bulletin {
                      padding: 1.5cm !important;
                      width: 100% !important;
                      color: black !important;
                      background: white !important;
                    }
                    .no-print {
                      display: none !important;
                    }
                  }
                `}} />

                {/* Bulletin Header Section */}
                <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-5">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm uppercase tracking-wider text-zinc-950 font-sans">
                      Groupe Scolaire Saint-Exupéry
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-medium font-mono">
                      12 Rue de la République, 75001 Paris
                    </p>
                    <p className="text-[10px] text-zinc-500 font-medium">
                      Tél : +33 1 42 68 53 00 | contact@st-exupery.edu
                    </p>
                  </div>
                  
                  <div className="text-right space-y-1">
                    <h4 className="font-bold text-xs uppercase text-zinc-400 tracking-widest">
                      Bulletin Scolaire
                    </h4>
                    <p className="text-xs font-extrabold text-zinc-800">
                      Trimestre 1 (Année 2025 - 2026)
                    </p>
                    <p className="text-[10px] text-zinc-500 font-medium">
                      Date d'édition : {new Date().toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                {/* Student and Class Summary Grid */}
                <div className="grid grid-cols-2 gap-6 bg-slate-50 border border-zinc-200 p-5 rounded-xl text-xs text-zinc-850">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[9px] w-24">Nom de l'élève :</span>
                      <span className="font-extrabold text-zinc-900 text-sm">
                        {selectedStudentBulletin.student.lastName.toUpperCase()} {selectedStudentBulletin.student.firstName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[9px] w-24">Né(e) le :</span>
                      <span className="font-semibold text-zinc-800">14 Juin 2012 (13 ans)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[9px] w-24">Tuteur légal :</span>
                      <span className="font-semibold text-zinc-800">{selectedStudentBulletin.student.parentName}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[9px] w-32">Classe :</span>
                      <span className="font-extrabold text-zinc-900 text-sm">{selectedStudentBulletin.className}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[9px] w-32">Prof principal :</span>
                      <span className="font-semibold text-zinc-800">{selectedStudentBulletin.tutorName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[9px] w-32">Effectif classe :</span>
                      <span className="font-semibold text-zinc-800">{selectedStudentBulletin.totalRanked} élèves</span>
                    </div>
                  </div>
                </div>

                {/* Comprehensive Subject Grades Table */}
                <div className="border border-zinc-300 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-zinc-300 font-extrabold text-[10px] text-zinc-500 uppercase tracking-wider">
                        <th className="p-3 pl-4">Enseignement (Matières)</th>
                        <th className="p-3 text-center w-28">Moyenne Élève</th>
                        <th className="p-3 text-center w-28">Moyenne Classe</th>
                        <th className="p-3 text-center w-36">Min / Max Classe</th>
                        <th className="p-3 pl-5">Appréciations & Observations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 text-zinc-800">
                      {selectedStudentBulletin.subjectsDetails.map((sub, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition">
                          <td className="p-3 pl-4 font-bold text-zinc-950 font-sans">
                            {sub.subject}
                          </td>
                          <td className="p-3 text-center font-extrabold text-sm text-zinc-950 font-mono">
                            {sub.studentAvg !== null ? `${sub.studentAvg} / 20` : '-'}
                          </td>
                          <td className="p-3 text-center font-semibold text-zinc-500 font-mono">
                            {sub.classAvg} / 20
                          </td>
                          <td className="p-3 text-center text-[10px] text-zinc-400 font-mono">
                            {sub.lowestScore} / {sub.highestScore}
                          </td>
                          <td className="p-3 pl-5 italic text-zinc-600 leading-relaxed text-[11px]">
                            {sub.comment}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Synthesis and Absences block */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  
                  {/* General Results Summary */}
                  <div className="md:col-span-2 border border-zinc-200 rounded-xl p-4.5 space-y-3.5 bg-slate-50/60">
                    <h4 className="font-bold text-[10px] uppercase text-zinc-400 tracking-wider">
                      Synthèse des résultats trimestriels
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3.5 bg-white border border-zinc-200 rounded-lg flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">Moyenne Générale</span>
                          <span className="text-lg font-black text-zinc-950 font-mono mt-0.5 block">
                            {selectedStudentBulletin.overallAverage !== null ? `${selectedStudentBulletin.overallAverage} / 20` : '-'}
                          </span>
                        </div>
                        <Award className="w-6 h-6 text-yellow-500 opacity-60" />
                      </div>

                      <div className="p-3.5 bg-white border border-zinc-200 rounded-lg flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">Rang de l'Élève</span>
                          <span className="text-lg font-black text-zinc-950 font-mono mt-0.5 block">
                            {selectedStudentBulletin.rank !== null ? `${selectedStudentBulletin.rank}ème / ${selectedStudentBulletin.totalRanked}` : '-'}
                          </span>
                        </div>
                        <GraduationCap className="w-6 h-6 text-blue-500 opacity-60" />
                      </div>
                    </div>

                    <div className="text-[11px] text-zinc-650 leading-relaxed">
                      <strong>Avis du conseil des professeurs : </strong> 
                      {selectedStudentBulletin.overallAverage !== null ? (
                        selectedStudentBulletin.overallAverage >= 14 ? (
                          <span className="text-emerald-700 font-semibold">Félicitations du conseil de classe pour ce trimestre exemplaire. Continuez ainsi.</span>
                        ) : selectedStudentBulletin.overallAverage >= 10 ? (
                          <span className="text-zinc-700 font-medium">Travail sérieux et assidu, l'ensemble est convenable. Encourageant.</span>
                        ) : (
                          <span className="text-rose-600 font-semibold">Résultats insuffisants. Un sursaut de travail et plus de rigueur sont attendus au trimestre 2.</span>
                        )
                      ) : (
                        <span>Non déterminé.</span>
                      )}
                    </div>
                  </div>

                  {/* Attendance block */}
                  <div className="border border-zinc-200 rounded-xl p-4.5 space-y-3 bg-slate-50/60">
                    <h4 className="font-bold text-[10px] uppercase text-zinc-400 tracking-wider">
                      Assiduité & Comportement
                    </h4>
                    
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 font-medium">Absences totales :</span>
                        <span className="font-extrabold text-zinc-900 font-mono">{selectedStudentBulletin.absencesCount} demi-journées</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 font-medium">Absences non justifiées :</span>
                        <span className="font-extrabold text-rose-600 font-mono">{selectedStudentBulletin.unjustifiedAbsences}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 font-medium">Retards constatés :</span>
                        <span className="font-extrabold text-amber-600 font-mono">{selectedStudentBulletin.latesCount} retards</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-zinc-400 italic pt-2 border-t border-zinc-200">
                      Toute absence doit faire l'objet d'un justificatif écrit sous 48h.
                    </div>
                  </div>

                </div>

                {/* Signatures Section */}
                <div className="grid grid-cols-2 gap-12 pt-10 text-xs">
                  <div className="border border-dashed border-zinc-200 rounded-xl p-4 text-center space-y-10">
                    <span className="font-bold uppercase tracking-widest text-[9px] text-zinc-400">
                      Signature du Professeur Principal
                    </span>
                    <div className="h-6"></div>
                  </div>

                  <div className="border border-dashed border-zinc-200 rounded-xl p-4 text-center space-y-10">
                    <span className="font-bold uppercase tracking-widest text-[9px] text-zinc-400">
                      Visa du Chef d'Établissement
                    </span>
                    <div className="h-6"></div>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SINGLE GRADE DIALOG MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md border border-zinc-100 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
                Saisie d'une Nouvelle Évaluation
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Élève évalué *</label>
                <select
                  required
                  value={formStudentId}
                  onChange={(e) => setFormStudentId(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-850 dark:text-zinc-200"
                >
                  <option value="">Sélectionnez un élève</option>
                  {students
                    .filter(s => s.status === 'actif')
                    .filter(s => {
                      if (currentUser.role === 'professeur' && currentTeacher) {
                        return teacherClassIds.includes(s.classId);
                      }
                      return true;
                    })
                    .map(student => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({classMap[student.classId]})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Matière *</label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-850 dark:text-zinc-200"
                  >
                    {selectableSubjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Note (sur 20) *</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.25"
                    required
                    value={formScore}
                    onChange={(e) => setFormScore(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Date d'évaluation</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Commentaire de l'appréciation</label>
                <input
                  type="text"
                  placeholder="Ex : Bon travail d'analyse, travail soigné..."
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-700 dark:text-zinc-300 transition cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition cursor-pointer"
                >
                  Enregistrer la note
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
