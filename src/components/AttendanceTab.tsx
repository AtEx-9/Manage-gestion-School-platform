/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  Check, 
  AlertCircle, 
  Clock, 
  Save, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  Info,
  FileSpreadsheet,
  BarChart3,
  ArrowRight,
  UserX,
  TrendingUp,
  TrendingDown,
  Award,
  ChevronRight,
  FileText,
  Printer
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Class, Attendance, UserAccount, Teacher } from '../types';

interface AttendanceTabProps {
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
  currentUser: UserAccount;
  teachers: Teacher[];
  onSaveAttendance: (records: Attendance[]) => void;
}

export interface TempAttendanceRecord {
  studentId: string;
  status: 'présent' | 'absent' | 'en_retard';
  excuse: string;
}

export default function AttendanceTab({
  students,
  classes,
  attendance,
  currentUser,
  teachers,
  onSaveAttendance,
}: AttendanceTabProps) {
  // Navigation Subtabs
  const [activeSubTab, setActiveSubTab] = useState<'saisie' | 'rapport'>('saisie');
  const [selectedMonth, setSelectedMonth] = useState('2026-07');
  const [detailClassId, setDetailClassId] = useState<string | null>(null);

  // Find current teacher if user is a teacher
  const currentTeacher = useMemo(() => {
    if (currentUser.role === 'professeur' && currentUser.teacherId) {
      return teachers.find(t => t.id === currentUser.teacherId);
    }
    return null;
  }, [currentUser, teachers]);

  const selectableClasses = useMemo(() => {
    if (currentUser.role === 'professeur' && currentTeacher) {
      return classes.filter(c => currentTeacher.classes.includes(c.name));
    }
    return classes;
  }, [currentUser, currentTeacher, classes]);

  const initialClassId = useMemo(() => {
    return selectableClasses[0]?.id || '';
  }, [selectableClasses]);

  const [selectedClassId, setSelectedClassId] = useState(initialClassId);

  useEffect(() => {
    if (initialClassId && !selectedClassId) {
      setSelectedClassId(initialClassId);
    }
  }, [initialClassId, selectedClassId]);

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tempRecords, setTempRecords] = useState<{ [studentId: string]: TempAttendanceRecord }>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Get active students for the selected class
  const classStudents = useMemo(() => {
    return students.filter(s => s.classId === selectedClassId && s.status === 'actif');
  }, [students, selectedClassId]);

  // Load existing attendance records for the selected class & date, or initialize them as "présent"
  useEffect(() => {
    const existingForDay = attendance.filter(a => a.date === selectedDate && a.classId === selectedClassId);
    
    const recordsMap: { [studentId: string]: TempAttendanceRecord } = {};
    
    classStudents.forEach(st => {
      const match = existingForDay.find(a => a.studentId === st.id);
      if (match) {
        recordsMap[st.id] = {
          studentId: st.id,
          status: match.status,
          excuse: match.excuse || ''
        };
      } else {
        recordsMap[st.id] = {
          studentId: st.id,
          status: 'présent',
          excuse: ''
        };
      }
    });

    setTempRecords(recordsMap);
    setSaveSuccess(false);
  }, [selectedClassId, selectedDate, classStudents, attendance]);

  // Update a single student status in the temp map
  const handleStatusChange = (studentId: string, status: 'présent' | 'absent' | 'en_retard') => {
    setTempRecords(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
        // Reset excuse if present or late
        excuse: status === 'absent' ? prev[studentId]?.excuse || '' : ''
      }
    }));
    setSaveSuccess(false);
  };

  // Update excuse string
  const handleExcuseChange = (studentId: string, excuse: string) => {
    setTempRecords(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        excuse
      }
    }));
    setSaveSuccess(false);
  };

  // Quick action: Mark all as present
  const handleMarkAllPresent = () => {
    const updated = { ...tempRecords };
    classStudents.forEach(st => {
      if (updated[st.id]) {
        updated[st.id].status = 'présent';
        updated[st.id].excuse = '';
      }
    });
    setTempRecords(updated);
    setSaveSuccess(false);
  };

  // Submit and save
  const handleSave = () => {
    const recordsToSave: Attendance[] = classStudents.map(st => {
      const temp = tempRecords[st.id] || { studentId: st.id, status: 'présent', excuse: '' };
      return {
        id: `att_${selectedClassId}_${st.id}_${selectedDate}`,
        date: selectedDate,
        studentId: st.id,
        classId: selectedClassId,
        status: temp.status,
        excuse: temp.status === 'absent' && temp.excuse ? temp.excuse : undefined
      };
    });

    onSaveAttendance(recordsToSave);
    setSaveSuccess(true);
    
    // Auto clear success message after 3 seconds
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  // Live counters
  const currentCounters = useMemo(() => {
    let presents = 0;
    let absents = 0;
    let lates = 0;

    classStudents.forEach(st => {
      const rec = tempRecords[st.id];
      if (rec) {
        if (rec.status === 'présent') presents++;
        else if (rec.status === 'absent') absents++;
        else if (rec.status === 'en_retard') lates++;
      }
    });

    return { presents, absents, lates, total: classStudents.length };
  }, [tempRecords, classStudents]);

  // Compute monthly summary statistics & per-class table data
  const monthlyReportData = useMemo(() => {
    return classes.map(c => {
      const classStudentsList = students.filter(s => s.classId === c.id);
      
      const monthRecords = attendance.filter(a => {
        return a.classId === c.id && a.date.startsWith(selectedMonth);
      });
      
      const totalStudentsCount = classStudentsList.length;
      const totalAbsences = monthRecords.filter(a => a.status === 'absent').length;
      const justifiedAbsences = monthRecords.filter(a => a.status === 'absent' && a.excuse).length;
      const unjustifiedAbsences = totalAbsences - justifiedAbsences;
      
      const totalMarked = monthRecords.length;
      const presentsAndLates = monthRecords.filter(a => a.status === 'présent' || a.status === 'en_retard').length;
      const attendanceRate = totalMarked > 0 ? Math.round((presentsAndLates / totalMarked) * 100) : 100;
      
      return {
        classId: c.id,
        className: c.name,
        room: c.room,
        totalStudents: totalStudentsCount,
        totalAbsences,
        justifiedAbsences,
        unjustifiedAbsences,
        attendanceRate
      };
    });
  }, [classes, students, attendance, selectedMonth]);

  const reportStats = useMemo(() => {
    let totalAbsAll = 0;
    let justifiedAbsAll = 0;
    
    monthlyReportData.forEach(item => {
      totalAbsAll += item.totalAbsences;
      justifiedAbsAll += item.justifiedAbsences;
    });
    
    const justificationRate = totalAbsAll > 0 ? Math.round((justifiedAbsAll / totalAbsAll) * 100) : 100;
    
    let bestClass = 'N/A';
    let maxRate = -1;
    monthlyReportData.forEach(item => {
      if (item.attendanceRate > maxRate && item.totalStudents > 0) {
        maxRate = item.attendanceRate;
        bestClass = item.className;
      }
    });
    
    return {
      totalAbsences: totalAbsAll,
      justificationRate,
      bestClass: maxRate !== -1 ? `${bestClass} (${maxRate}%)` : 'N/A'
    };
  }, [monthlyReportData]);

  const classDetailAbsences = useMemo(() => {
    if (!detailClassId) return [];
    
    const classStudentsList = students.filter(s => s.classId === detailClassId);
    
    return classStudentsList.map(st => {
      const studentMonthAbsences = attendance.filter(a => {
        return a.studentId === st.id && a.date.startsWith(selectedMonth) && a.status === 'absent';
      });
      
      return {
        student: st,
        absencesCount: studentMonthAbsences.length,
        absencesList: studentMonthAbsences
      };
    }).filter(item => item.absencesCount > 0)
      .sort((a, b) => b.absencesCount - a.absencesCount);
  }, [detailClassId, students, attendance, selectedMonth]);

  return (
    <div className="space-y-6" id="attendance-tab">
      
      {/* Tab navigation panel */}
      <div className="flex border-b border-slate-200 dark:border-zinc-800 gap-6">
        <button
          onClick={() => { setActiveSubTab('saisie'); setDetailClassId(null); }}
          className={`pb-3 text-sm font-semibold cursor-pointer relative transition-colors duration-150 ${
            activeSubTab === 'saisie'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Faire l'appel
          </div>
        </button>
        <button
          onClick={() => setActiveSubTab('rapport')}
          className={`pb-3 text-sm font-semibold cursor-pointer relative transition-colors duration-150 ${
            activeSubTab === 'rapport'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-purple-500" />
            Rapport mensuel des absences
          </div>
        </button>
      </div>

      {activeSubTab === 'saisie' ? (
        <>
          {/* Daily Roster Block */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-6 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                Saisie de Présence du Jour
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                Sélectionnez la classe et le jour pour renseigner la présence des élèves.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 w-full space-y-1">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase">Classe</label>
                <select
                  id="attendance-select-class"
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-850 dark:text-zinc-200 font-semibold"
                >
                  {selectableClasses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 w-full space-y-1">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase">Date d'appel</label>
                <input
                  id="attendance-input-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-850 dark:text-zinc-200 font-mono"
                />
              </div>

              <button
                onClick={handleMarkAllPresent}
                disabled={classStudents.length === 0}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 rounded-lg text-xs font-semibold cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto h-10 flex items-center justify-center whitespace-nowrap shadow-xs"
              >
                Tous Présents
              </button>
            </div>
          </div>

          {classStudents.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Main List Column */}
              <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                {/* Header counters line */}
                <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50/40 dark:bg-zinc-950/20 text-xs">
                  <span className="font-semibold text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <Users className="w-4.5 h-4.5 text-zinc-400" />
                    Liste des {classStudents.length} élèves inscrits
                  </span>
                  
                  {/* Counter Pill elements */}
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 font-medium">
                      {currentCounters.presents} présents
                    </span>
                    <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 font-medium">
                      {currentCounters.lates} retards
                    </span>
                    <span className="px-2 py-1 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 font-medium">
                      {currentCounters.absents} absents
                    </span>
                  </div>
                </div>

                {/* Students list for marking */}
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {classStudents.map((st) => {
                    const record = tempRecords[st.id] || { studentId: st.id, status: 'présent', excuse: '' };

                    return (
                      <div key={st.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Student bio */}
                        <div className="flex items-center gap-3">
                          <img
                            src={st.avatar}
                            alt={`${st.firstName} ${st.lastName}`}
                            className="w-10 h-10 rounded-full object-cover bg-zinc-100"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="font-semibold text-sm text-zinc-950 dark:text-zinc-50 font-sans">
                              {st.firstName} {st.lastName}
                            </h4>
                            <p className="text-xs text-zinc-400 font-medium">
                              Tuteur : {st.parentName}
                            </p>
                          </div>
                        </div>

                        {/* Roster marking controls */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="inline-flex rounded-lg bg-slate-50 dark:bg-zinc-950 p-1 border border-slate-200 dark:border-zinc-800 self-start sm:self-auto">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(st.id, 'présent')}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 ${
                                record.status === 'présent' 
                                  ? 'bg-emerald-600 text-white shadow-xs' 
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              Présent
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(st.id, 'en_retard')}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 ${
                                record.status === 'en_retard' 
                                  ? 'bg-amber-500 text-white shadow-xs' 
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              Retard
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(st.id, 'absent')}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 ${
                                record.status === 'absent' 
                                  ? 'bg-rose-600 text-white shadow-xs' 
                                  : 'text-zinc-500 hover:text-rose-600'
                              }`}
                            >
                              <AlertCircle className="w-3.5 h-3.5" />
                              Absent
                            </button>
                          </div>

                          {record.status === 'absent' && (
                            <input
                              type="text"
                              placeholder="Motif de l'absence..."
                              value={record.excuse}
                              onChange={(e) => handleExcuseChange(st.id, e.target.value)}
                              className="px-2.5 py-1.5 bg-rose-50/20 dark:bg-rose-950/10 border border-rose-200 dark:border-rose-900/30 rounded-lg text-xs text-rose-700 dark:text-rose-300 placeholder-rose-300 dark:placeholder-rose-800 w-full sm:w-48 focus:outline-hidden focus:ring-1 focus:ring-rose-500 font-sans"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom save bar */}
                <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/20 dark:bg-zinc-950/20">
                  <div className="flex items-center gap-2">
                    {saveSuccess && (
                      <motion.span 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-650" />
                        Présences enregistrées avec succès !
                      </motion.span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex items-center gap-1.5 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm cursor-pointer transition"
                  >
                    <Save className="w-4.5 h-4.5" />
                    Valider l'Appel
                  </button>
                </div>
              </div>

              {/* Right sidebar */}
              <div className="space-y-6">
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-5 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-blue-500" />
                    Conseils Administratifs
                  </h3>
                  <div className="space-y-3.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                    <p>
                      1. <strong>Cohérence temporelle</strong> : L'appel doit être réalisé quotidiennement. Les retards doivent être convertis en absences si l'élève n'arrive pas avant la mi-cours.
                    </p>
                    <p>
                      2. <strong>Motifs valables</strong> : Tout élève absent doit présenter un justificatif officiel (certificat médical, convocation) sous 48h.
                    </p>
                    <p>
                      3. <strong>Notification</strong> : La validation de l'appel actualise instantanément le panneau d'activité du tableau de bord.
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-5">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">
                    Légende des Couleurs
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-md bg-emerald-600" />
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">Présent</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-md bg-amber-500" />
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">Retard (arrivé après l'heure)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-md bg-rose-600" />
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">Absent (sans motif ou justifié)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-12 text-center text-zinc-400 max-w-lg mx-auto">
              <Users className="w-12 h-12 stroke-1 text-zinc-300 mx-auto mb-3" />
              <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-50 mb-1">Aucun élève actif rattaché</h3>
              <p className="text-xs leading-relaxed">
                Cette classe ne compte aucun élève pour le moment, ou les élèves de cette classe sont inactifs. Veuillez d'abord ajouter ou affecter des élèves dans l'onglet des Élèves.
              </p>
            </div>
          )}
        </>
      ) : (
        /* MONTHLY ABSENCE SYNTHETIC REPORT */
        <div className="space-y-6" id="attendance-monthly-report">
          
          {/* Month selector and top bar */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-purple-500" />
                Rapport Mensuel Synthétique des Absences
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                Visualisez la synthèse des taux de présence et la volumétrie d'absences par classe.
              </p>
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <label className="text-xs font-bold text-zinc-400 uppercase shrink-0">Mois d'analyse :</label>
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setDetailClassId(null);
                }}
                className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer min-w-44 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              >
                <option value="2026-07">Juillet 2026</option>
                <option value="2026-06">Juin 2026</option>
                <option value="2026-05">Mai 2026</option>
                <option value="2026-04">Avril 2026</option>
                <option value="2026-03">Mars 2026</option>
              </select>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-lg">
                <UserX className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Total Absences</span>
                <span className="text-xl font-bold text-slate-900 dark:text-zinc-50">{reportStats.totalAbsences} absences</span>
                <span className="text-[10px] text-zinc-400 block mt-0.5">Sur l'ensemble de l'école</span>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 rounded-lg">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Taux de Justification</span>
                <span className="text-xl font-bold text-slate-900 dark:text-zinc-50">{reportStats.justificationRate}%</span>
                <span className="text-[10px] text-green-600 dark:text-green-400 block mt-0.5">Absences justifiées par tuteur</span>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Classe Plus Assidue</span>
                <span className="text-md font-bold text-slate-900 dark:text-zinc-50 block truncate">{reportStats.bestClass}</span>
                <span className="text-[10px] text-green-600 dark:text-green-400 block mt-0.5">Taux de présence optimal</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Table section */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-950/20">
                <h3 className="text-xs font-bold text-slate-900 dark:text-zinc-50 uppercase tracking-wider">
                  Tableau récapitulatif des absences par classe
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-[10px] uppercase font-bold text-zinc-400 bg-slate-50/50 dark:bg-zinc-950/40 border-b border-slate-100 dark:border-zinc-800">
                    <tr>
                      <th className="px-6 py-3.5">Classe</th>
                      <th className="px-4 py-3.5 text-center">Effectif</th>
                      <th className="px-4 py-3.5 text-center">Absences Totales</th>
                      <th className="px-4 py-3.5 text-center">Excuses fournies</th>
                      <th className="px-4 py-3.5 text-center">Non justifiées</th>
                      <th className="px-4 py-3.5 text-center">Présence Moyenne</th>
                      <th className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                    {monthlyReportData.map((row) => {
                      let rateColor = 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400';
                      if (row.attendanceRate >= 95) {
                        rateColor = 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400';
                      } else if (row.attendanceRate >= 90) {
                        rateColor = 'text-amber-700 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400';
                      }

                      return (
                        <tr 
                          key={row.classId} 
                          className={`hover:bg-slate-50/40 dark:hover:bg-zinc-950/10 transition duration-150 ${
                            detailClassId === row.classId ? 'bg-blue-50/20 dark:bg-blue-950/10' : ''
                          }`}
                        >
                          <td className="px-6 py-4 font-semibold text-slate-900 dark:text-zinc-50">
                            <div>
                              <span>{row.className}</span>
                              <span className="text-[10px] text-zinc-400 block font-normal">Salle {row.room}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center text-zinc-600 dark:text-zinc-300 font-mono">
                            {row.totalStudents}
                          </td>
                          <td className="px-4 py-4 text-center font-bold text-rose-600 dark:text-rose-450 font-mono">
                            {row.totalAbsences}
                          </td>
                          <td className="px-4 py-4 text-center text-emerald-600 dark:text-emerald-450 font-mono">
                            {row.justifiedAbsences}
                          </td>
                          <td className="px-4 py-4 text-center text-amber-600 dark:text-amber-450 font-mono">
                            {row.unjustifiedAbsences}
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold font-mono ${rateColor}`}>
                              {row.attendanceRate}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => setDetailClassId(row.classId)}
                              className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                            >
                              Détails
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Drilldown Details Inspector */}
            <div className="space-y-6">
              {detailClassId ? (
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-50">
                        Absents : {classes.find(c => c.id === detailClassId)?.name}
                      </h4>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Détail nominatif des absences pour ce mois.
                      </p>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300 transition cursor-pointer"
                      title="Imprimer"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>

                  {classDetailAbsences.length > 0 ? (
                    <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                      {classDetailAbsences.map(({ student, absencesCount, absencesList }) => (
                        <div key={student.id} className="p-3 border border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-950/20 rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-50">
                              {student.firstName} {student.lastName}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 rounded-md font-bold font-mono">
                              {absencesCount} abs.
                            </span>
                          </div>
                          
                          <div className="space-y-1.5 pl-2 border-l border-rose-100 dark:border-rose-900/30">
                            {absencesList.map(item => (
                              <div key={item.id} className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                <span className="font-semibold font-mono text-rose-600 dark:text-rose-450">{item.date}</span> : {item.excuse ? (
                                  <span className="italic">"{item.excuse}"</span>
                                ) : (
                                  <span className="text-amber-600 font-medium">Non justifié</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 text-zinc-400">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 stroke-1" />
                      <p className="text-xs">Zéro absence pour cette classe ce mois-ci !</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-6 text-center text-zinc-400 h-[280px] flex flex-col items-center justify-center">
                  <FileSpreadsheet className="w-10 h-10 text-purple-200 dark:text-zinc-700 mb-2 stroke-1" />
                  <p className="text-xs max-w-xs leading-normal">
                    Sélectionnez une classe dans le tableau pour inspecter le détail nominatif des élèves absents ainsi que les motifs fournis.
                  </p>
                </div>
              )}

              {/* Administrative report guide */}
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-5 space-y-3">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                  Exportation des statistiques
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                  Les données mensuelles de présences servent de base de calcul pour la validation des bourses et l'édition des bulletins de fin de trimestre. Assurez-vous que tous les motifs d'absences ont été transmis au secrétariat académique.
                </p>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
