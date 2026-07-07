/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Mail, 
  Phone, 
  Calendar, 
  GraduationCap, 
  Edit2, 
  Trash2, 
  UserPlus, 
  X, 
  CheckCircle2, 
  XCircle,
  FileText,
  AlertTriangle,
  User,
  Activity,
  Award,
  PlusCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { Student, Class, Attendance, Grade, UserAccount, Payment, Teacher } from '../types';

interface StudentsTabProps {
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
  grades: Grade[];
  currentUser: UserAccount;
  teachers: Teacher[];
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onAddGrade: (grade: Grade) => void;
  onAddPayment: (studentId: string, amount: number, method: Payment['method'], description: string) => void;
  showAddFormByDefault?: boolean;
  initialDetailStudentId?: string | null;
  onClearSelection?: () => void;
}

export default function StudentsTab({
  students,
  classes,
  attendance,
  grades,
  currentUser,
  teachers,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onAddGrade,
  onAddPayment,
  showAddFormByDefault = false,
  initialDetailStudentId = null,
  onClearSelection,
}: StudentsTabProps) {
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

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'tous' | 'actif' | 'inactif'>('tous');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(showAddFormByDefault);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [detailStudent, setDetailStudent] = useState<Student | null>(null);

  React.useEffect(() => {
    if (initialDetailStudentId) {
      const found = students.find(s => s.id === initialDetailStudentId);
      if (found) {
        setDetailStudent(found);
      }
    }
  }, [initialDetailStudentId, students]);
  
  // Grade shortcut modal within student details
  const [isQuickGradeOpen, setIsQuickGradeOpen] = useState(false);
  const [quickGradeSubject, setQuickGradeSubject] = useState(
    currentTeacher && currentTeacher.subjects.length > 0 ? currentTeacher.subjects[0] : 'Mathématiques'
  );
  const [quickGradeScore, setQuickGradeScore] = useState(15);
  const [quickGradeComment, setQuickGradeComment] = useState('');

  // Form states
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formClassId, setFormClassId] = useState('');
  const [formParentName, setFormParentName] = useState('');
  const [formParentPhone, setFormParentPhone] = useState('');
  const [formStatus, setFormStatus] = useState<'actif' | 'inactif'>('actif');
  const [formEnrollmentDate, setFormEnrollmentDate] = useState('');
  const [formAvatar, setFormAvatar] = useState('');

  // Class mapping for quick lookup
  const classMap = useMemo(() => {
    const map: { [id: string]: string } = {};
    classes.forEach(c => {
      map[c.id] = c.name;
    });
    return map;
  }, [classes]);

  // Filters logic
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Role check for teachers
      if (currentUser.role === 'professeur' && currentTeacher) {
        if (!teacherClassIds.includes(student.classId)) return false;
      }

      const fullname = `${student.firstName} ${student.lastName}`.toLowerCase();
      const parent = student.parentName.toLowerCase();
      const matchesSearch = fullname.includes(searchTerm.toLowerCase()) || 
                            parent.includes(searchTerm.toLowerCase()) ||
                            (student.email && student.email.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesClass = selectedClassId === '' || student.classId === selectedClassId;
      const matchesStatus = selectedStatus === 'tous' || student.status === selectedStatus;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [students, searchTerm, selectedClassId, selectedStatus, currentUser, currentTeacher, teacherClassIds]);

  // Open Form for Creation
  const handleOpenCreate = () => {
    setEditingStudent(null);
    setFormFirstName('');
    setFormLastName('');
    setFormEmail('');
    setFormPhone('');
    setFormClassId(classes[0]?.id || '');
    setFormParentName('');
    setFormParentPhone('');
    setFormStatus('actif');
    setFormEnrollmentDate(new Date().toISOString().split('T')[0]);
    // Random avatar
    const randomId = Math.floor(Math.random() * 100);
    setFormAvatar(`https://images.unsplash.com/photo-${1510000000000 + randomId * 10000}?w=150`);
    setIsFormOpen(true);
  };

  // Open Form for Editing
  const handleOpenEdit = (student: Student, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingStudent(student);
    setFormFirstName(student.firstName);
    setFormLastName(student.lastName);
    setFormEmail(student.email || '');
    setFormPhone(student.phone || '');
    setFormClassId(student.classId);
    setFormParentName(student.parentName);
    setFormParentPhone(student.parentPhone);
    setFormStatus(student.status);
    setFormEnrollmentDate(student.enrollmentDate);
    setFormAvatar(student.avatar);
    setIsFormOpen(true);
  };

  // Form submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFirstName || !formLastName || !formClassId || !formParentName || !formParentPhone) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const studentData: Student = {
      id: editingStudent ? editingStudent.id : 's_' + Date.now(),
      firstName: formFirstName,
      lastName: formLastName,
      email: formEmail || undefined,
      phone: formPhone || undefined,
      classId: formClassId,
      avatar: formAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      status: formStatus,
      enrollmentDate: formEnrollmentDate || new Date().toISOString().split('T')[0],
      parentName: formParentName,
      parentPhone: formParentPhone,
      paymentStatus: editingStudent ? editingStudent.paymentStatus : 'non_paye',
      paymentHistory: editingStudent ? (editingStudent.paymentHistory || []) : []
    };

    if (editingStudent) {
      onUpdateStudent(studentData);
    } else {
      onAddStudent(studentData);
    }
    setIsFormOpen(false);
  };

  // Compute specific student analytics for detail view
  const studentStats = useMemo(() => {
    if (!detailStudent) return null;

    // Grades and GPA
    const studentGrades = grades.filter(g => g.studentId === detailStudent.id);
    let gpa = 0;
    if (studentGrades.length > 0) {
      const total = studentGrades.reduce((sum, g) => sum + g.score, 0);
      gpa = Math.round((total / studentGrades.length) * 100) / 100;
    }

    // Attendance stats
    const studentAttendance = attendance.filter(a => a.studentId === detailStudent.id);
    const presents = studentAttendance.filter(a => a.status === 'présent').length;
    const absents = studentAttendance.filter(a => a.status === 'absent').length;
    const lates = studentAttendance.filter(a => a.status === 'en_retard').length;
    
    let attendanceRate = 100;
    if (studentAttendance.length > 0) {
      attendanceRate = Math.round(((presents + lates) / studentAttendance.length) * 100);
    }

    return {
      gradesList: studentGrades,
      gpa,
      attendanceList: studentAttendance,
      presents,
      absents,
      lates,
      attendanceRate
    };
  }, [detailStudent, grades, attendance]);

  // Handle Quick Grade submission
  const handleQuickGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailStudent) return;

    const newGrade: Grade = {
      id: 'g_' + Date.now(),
      studentId: detailStudent.id,
      subject: quickGradeSubject,
      score: Number(quickGradeScore),
      maxScore: 20,
      date: new Date().toISOString().split('T')[0],
      comment: quickGradeComment || undefined
    };

    onAddGrade(newGrade);
    setIsQuickGradeOpen(false);
    setQuickGradeComment('');
    // Simply updating parent grades will trigger the re-rendering of stats!
  };

  return (
    <div className="space-y-6" id="students-tab">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
            <input
              id="student-search-input"
              type="text"
              placeholder="Rechercher élève, parent, mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-zinc-100 placeholder-slate-400"
            />
          </div>

          {/* Filter by class */}
          <select
            id="student-filter-class"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-zinc-300"
          >
            <option value="">{currentUser.role === 'professeur' ? 'Mes classes' : 'Toutes les classes'}</option>
            {classes
              .filter(c => currentUser.role === 'professeur' && currentTeacher ? currentTeacher.classes.includes(c.name) : true)
              .map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
          </select>

          {/* Filter by status */}
          <select
            id="student-filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-zinc-300"
          >
            <option value="tous">Tous les statuts</option>
            <option value="actif">Actifs</option>
            <option value="inactif">Inactifs</option>
          </select>
        </div>

        {currentUser.role === 'secretariat' && (
          <button
            id="add-student-btn"
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer self-start sm:self-auto shadow-sm"
          >
            <UserPlus className="w-4.5 h-4.5" />
            Ajouter Élève
          </button>
        )}
      </div>

      {/* Students Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map((student) => (
          <motion.div
            key={student.id}
            layoutId={`student-card-${student.id}`}
            whileHover={{ y: -3 }}
            className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col cursor-pointer"
            onClick={() => setDetailStudent(student)}
            id={`student-card-${student.id}`}
          >
            {/* Header info */}
            <div className="p-5 flex items-start gap-4 flex-1">
              <img
                src={student.avatar}
                alt={`${student.firstName} ${student.lastName}`}
                className="w-14 h-14 rounded-full object-cover border border-zinc-100 dark:border-zinc-800 bg-zinc-100"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${student.status === 'actif' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-zinc-100 text-zinc-500'}`}>
                    {student.status.toUpperCase()}
                  </span>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                    {classMap[student.classId] || 'Sans classe'}
                  </span>
                </div>
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-50 truncate">
                  {student.firstName} {student.lastName}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate">
                  Parent : {student.parentName}
                </p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-mono">
                  Tel : {student.parentPhone}
                </p>
              </div>
            </div>

            {/* Quick school metrics footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/40 dark:bg-zinc-950/20 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                Inscrit le {student.enrollmentDate}
              </span>
              {currentUser.role === 'secretariat' && (
                <div className="flex items-center gap-1">
                  <button
                    id={`edit-student-${student.id}`}
                    onClick={(e) => handleOpenEdit(student, e)}
                    className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg transition cursor-pointer"
                    title="Modifier"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id={`delete-student-${student.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Êtes-vous sûr de supprimer l'élève ${student.firstName} ${student.lastName} ? Cette action est irréversible.`)) {
                        onDeleteStudent(student.id);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 rounded-lg transition cursor-pointer"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {filteredStudents.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-zinc-400 bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
            <GraduationCap className="w-12 h-12 stroke-1 mb-3 text-zinc-300" />
            <p className="text-sm font-medium">Aucun élève trouvé.</p>
            {currentUser.role === 'secretariat' && (
              <button 
                onClick={handleOpenCreate} 
                className="mt-3 text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition cursor-pointer"
              >
                Ajouter un élève
              </button>
            )}
          </div>
        )}
      </div>

      {/* CREATE/EDIT STUDENT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-lg border border-zinc-100 dark:border-zinc-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
                {editingStudent ? "Modifier l'Élève" : "Inscrire un Élève"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    value={formFirstName}
                    onChange={(e) => setFormFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Nom de famille *</label>
                  <input
                    type="text"
                    required
                    value={formLastName}
                    onChange={(e) => setFormLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Classe *</label>
                  <select
                    required
                    value={formClassId}
                    onChange={(e) => setFormClassId(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-750 dark:text-zinc-200 focus:ring-2 focus:ring-blue-500"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Date d'inscription</label>
                  <input
                    type="date"
                    value={formEnrollmentDate}
                    onChange={(e) => setFormEnrollmentDate(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Email Élève (optionnel)</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="nom@ecole.fr"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Téléphone Élève (optionnel)</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="06 XX XX"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div className="bg-zinc-50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-200 dark:border-zinc-850 space-y-3">
                <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">Contact Parent ou Tuteur</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">Nom Complet du Parent *</label>
                    <input
                      type="text"
                      required
                      value={formParentName}
                      onChange={(e) => setFormParentName(e.target.value)}
                      placeholder="M. ou Mme..."
                      className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">Téléphone du Parent *</label>
                    <input
                      type="text"
                      required
                      value={formParentPhone}
                      onChange={(e) => setFormParentPhone(e.target.value)}
                      placeholder="06 XX XX"
                      className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Photo de l'avatar (URL)</label>
                  <input
                    type="text"
                    value={formAvatar}
                    onChange={(e) => setFormAvatar(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Statut d'activité</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-1.5 cursor-pointer text-sm">
                      <input
                        type="radio"
                        checked={formStatus === 'actif'}
                        onChange={() => setFormStatus('actif')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-zinc-800 dark:text-zinc-200">Actif</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-sm">
                      <input
                        type="radio"
                        checked={formStatus === 'inactif'}
                        onChange={() => setFormStatus('inactif')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-zinc-800 dark:text-zinc-200">Inactif</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Action panel footer */}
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
                  {editingStudent ? "Enregistrer les modifications" : "Inscrire l'élève"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* STUDENT DETAILED FILE MODAL (Including grades average and attendance details) */}
      {detailStudent && studentStats && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-2xl border border-zinc-100 dark:border-zinc-800 shadow-2xl overflow-hidden my-8"
          >
            {/* Header info */}
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-4 bg-zinc-50 dark:bg-zinc-950/40">
              <img
                src={detailStudent.avatar}
                alt={`${detailStudent.firstName} ${detailStudent.lastName}`}
                className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-zinc-900 bg-zinc-100 shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div className="text-center sm:text-left flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
                    {detailStudent.firstName} {detailStudent.lastName}
                  </h3>
                  <span className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-xs font-bold">
                    Classe : {classMap[detailStudent.classId] || 'Inconnue'}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Inscrit le {detailStudent.enrollmentDate} ({detailStudent.status === 'actif' ? 'Inscrit actif' : 'Désinscrit/Inactif'})
                </p>
              </div>
              <button
                onClick={() => {
                  setDetailStudent(null);
                  onClearSelection?.();
                }}
                className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition text-zinc-400 self-start sm:self-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Tabs (Grid) */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto">
              {/* Left Column: Parents, Contact and Attendance Stats */}
              <div className="space-y-6">
                {/* Contact information */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-4 h-4 text-zinc-400" />
                    Informations Générales
                  </h4>
                  <div className="bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Email :</span>
                      <span className="font-medium text-zinc-950 dark:text-zinc-50">{detailStudent.email || 'Non renseigné'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Téléphone élève :</span>
                      <span className="font-medium text-zinc-950 dark:text-zinc-50">{detailStudent.phone || 'Non renseigné'}</span>
                    </div>
                    <div className="border-t border-zinc-100 dark:border-zinc-800/80 my-2 pt-2" />
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Parent / Tuteur :</span>
                      <span className="font-semibold text-zinc-950 dark:text-zinc-50">{detailStudent.parentName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Téléphone Parent :</span>
                      <span className="font-mono font-semibold text-zinc-950 dark:text-zinc-50">{detailStudent.parentPhone}</span>
                    </div>
                  </div>
                </div>

                {/* Payment status & history - Visibles par tous comme demandé, mais modification réservée */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="text-sm">💳</span>
                      Suivi Financier (Scolarité)
                    </h4>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      detailStudent.paymentStatus === 'paye'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 animate-pulse border border-rose-200 dark:border-rose-900/40'
                    }`}>
                      {detailStudent.paymentStatus === 'paye' ? 'Payé' : 'Pas encore payé'}
                    </span>
                  </div>

                  <div className="bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800 space-y-3 text-xs">
                    {/* Payment History List */}
                    <div>
                      <span className="text-zinc-500 font-semibold block mb-1.5">Historique de paiement :</span>
                      <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                        {detailStudent.paymentHistory && detailStudent.paymentHistory.length > 0 ? (
                          detailStudent.paymentHistory.map((p) => (
                            <div key={p.id} className="p-2 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-lg flex items-center justify-between text-[11px]">
                              <div>
                                <p className="font-semibold text-zinc-800 dark:text-zinc-200">{p.description}</p>
                                <p className="text-zinc-400 text-[9px] font-mono">Le {p.date} • {p.method.toUpperCase()}</p>
                              </div>
                              <div className="text-right ml-2 shrink-0">
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">+{p.amount} €</span>
                                <p className="text-zinc-400 text-[8px]">Validé par : {p.validatedBy}</p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-zinc-400 italic text-[11px] py-1 text-center">Aucun versement enregistré.</p>
                        )}
                      </div>
                    </div>

                    {/* Payment Validation Form (Receptionists/Cashiers only) */}
                    {currentUser.role === 'secretariat' && (currentUser.subRole === 'caissiere' || currentUser.subRole === 'receptionniste') ? (
                      <div className="border-t border-zinc-150 dark:border-zinc-800/80 pt-2.5">
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1.5 font-sans">Valider un règlement</span>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const form = e.currentTarget;
                            const amount = Number((form.elements.namedItem('payAmount') as HTMLInputElement).value);
                            const method = (form.elements.namedItem('payMethod') as HTMLSelectElement).value as Payment['method'];
                            const desc = (form.elements.namedItem('payDesc') as HTMLInputElement).value;
                            if (!amount || !desc) return;
                            onAddPayment(detailStudent.id, amount, method, desc);
                            
                            // Optimistically update view state
                            const added: Payment = {
                              id: 'p_temp_' + Date.now(),
                              amount,
                              date: new Date().toISOString().split('T')[0],
                              method,
                              description: desc,
                              validatedBy: currentUser.name.split(' (')[0]
                            };
                            setDetailStudent({
                              ...detailStudent,
                              paymentStatus: 'paye',
                              paymentHistory: [added, ...(detailStudent.paymentHistory || [])]
                            });
                            form.reset();
                          }}
                          className="space-y-2"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              required
                              name="payAmount"
                              type="number"
                              min="1"
                              placeholder="Montant (€)"
                              className="w-full px-2 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs"
                            />
                            <select
                              name="payMethod"
                              className="w-full px-2 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs"
                            >
                              <option value="especes">Espèces</option>
                              <option value="carte">Carte</option>
                              <option value="cheque">Chèque</option>
                              <option value="virement">Virement</option>
                            </select>
                          </div>
                          <div className="flex gap-2">
                            <input
                              required
                              name="payDesc"
                              type="text"
                              placeholder="Libellé (ex: Trimestre 3)"
                              className="flex-1 px-2 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shrink-0 cursor-pointer"
                            >
                              Valider
                            </button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <div className="border-t border-zinc-150 dark:border-zinc-800/80 pt-2 text-[10px] text-zinc-400 italic">
                        🔒 Les règlements peuvent uniquement être validés par la Réceptionniste / Caissière.
                      </div>
                    )}
                  </div>
                </div>

                {/* Attendance details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-500" />
                    Suivi des Présences
                  </h4>
                  <div className="bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl p-4 border border-zinc-100 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{studentStats.attendanceRate}%</p>
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold mt-0.5">Taux de présence</p>
                      </div>
                      <div className="text-right text-xs space-y-1 text-zinc-600 dark:text-zinc-400 font-medium">
                        <p className="flex justify-between gap-4">
                          <span>Présent(e) :</span> 
                          <span className="text-emerald-600 font-bold">{studentStats.presents}</span>
                        </p>
                        <p className="flex justify-between gap-4">
                          <span>En retard :</span> 
                          <span className="text-amber-500 font-bold">{studentStats.lates}</span>
                        </p>
                        <p className="flex justify-between gap-4">
                          <span>Absent(e) :</span> 
                          <span className="text-rose-600 font-bold">{studentStats.absents}</span>
                        </p>
                      </div>
                    </div>

                    {/* Detailed Attendance List */}
                    <div className="border-t border-zinc-200 dark:border-zinc-800/60 pt-3">
                      <span className="text-zinc-500 font-semibold text-[11px] block mb-1.5">Historique complet des présences :</span>
                      <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                        {studentStats.attendanceList && studentStats.attendanceList.length > 0 ? (
                          [...studentStats.attendanceList]
                            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                            .map((att) => (
                              <div key={att.id} className="p-1.5 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-lg flex items-center justify-between text-[11px]">
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${
                                    att.status === 'présent' ? 'bg-emerald-500' : att.status === 'en_retard' ? 'bg-amber-500' : 'bg-rose-500'
                                  }`} />
                                  <span className="font-semibold capitalize text-zinc-800 dark:text-zinc-200">{att.status}</span>
                                  {att.excuse && (
                                    <span className="text-zinc-400 dark:text-zinc-500 italic text-[10px]">({att.excuse})</span>
                                  )}
                                </div>
                                <span className="text-zinc-400 text-[10px] font-mono">{att.date}</span>
                              </div>
                            ))
                        ) : (
                          <p className="text-zinc-400 italic text-[11px] text-center py-2">Aucun enregistrement d'appel pour cet élève.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Academic Grades and performance */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-500" />
                      Résultats Scolaires
                    </h4>
                    {/* Add grade shortcut */}
                    <button
                      onClick={() => setIsQuickGradeOpen(true)}
                      className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Ajouter une note
                    </button>
                  </div>

                  {/* GPA Summary */}
                  <div className="bg-amber-50/30 dark:bg-amber-950/10 rounded-xl p-4 border border-amber-100/50 dark:border-amber-950/30 flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                        {studentStats.gradesList.length > 0 ? `${studentStats.gpa} / 20` : 'N/A'}
                      </p>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold mt-0.5">Moyenne Générale</p>
                    </div>
                    <div className="text-right text-xs">
                      <span className="text-zinc-500 font-medium">Evaluations :</span>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">{studentStats.gradesList.length}</p>
                    </div>
                  </div>

                  {/* Grades List inside scroll */}
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {studentStats.gradesList.length > 0 ? (
                      studentStats.gradesList.map((grade) => (
                        <div key={grade.id} className="p-2.5 bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-xs space-y-1">
                          <div className="flex justify-between font-semibold">
                            <span className="text-zinc-800 dark:text-zinc-200">{grade.subject}</span>
                            <span className={`px-2 py-0.5 rounded-sm ${grade.score >= 14 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' : grade.score >= 10 ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'}`}>
                              {grade.score}/20
                            </span>
                          </div>
                          {grade.comment && (
                            <p className="text-zinc-500 italic text-[11px] font-medium">« {grade.comment} »</p>
                          )}
                          <span className="text-[10px] text-zinc-400 font-mono block mt-0.5">{grade.date}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-zinc-400 italic text-center py-4">Aucune note enregistrée.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick action: Add grade Form sheet */}
            {isQuickGradeOpen && (
              <div className="p-6 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60">
                <form onSubmit={handleQuickGradeSubmit} className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-blue-500" />
                      Saisie d'une Nouvelle Évaluation
                    </h5>
                    <button
                      type="button"
                      onClick={() => setIsQuickGradeOpen(false)}
                      className="text-zinc-400 hover:text-zinc-600 text-xs font-medium cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Matière *</label>
                      <select
                        value={quickGradeSubject}
                        onChange={(e) => setQuickGradeSubject(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs text-zinc-800 dark:text-zinc-100"
                      >
                        {currentUser.role === 'professeur' && currentTeacher ? (
                          currentTeacher.subjects.map(sub => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))
                        ) : (
                          <>
                            <option value="Mathématiques">Mathématiques</option>
                            <option value="Français">Français</option>
                            <option value="Physique-Chimie">Physique-Chimie</option>
                            <option value="Sciences de la Vie">Sciences de la Vie</option>
                            <option value="Histoire-Géographie">Histoire-Géographie</option>
                            <option value="Informatique">Informatique</option>
                            <option value="Philosophie">Philosophie</option>
                            <option value="Anglais">Anglais</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Note (sur 20) *</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        required
                        value={quickGradeScore}
                        onChange={(e) => setQuickGradeScore(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs text-zinc-800 dark:text-zinc-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Appréciation / Commentaire</label>
                    <input
                      type="text"
                      placeholder="Commentaire de l'enseignant..."
                      value={quickGradeComment}
                      onChange={(e) => setQuickGradeComment(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs text-zinc-800 dark:text-zinc-100"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition"
                    >
                      Enregistrer la note
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Actions footer */}
            <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between bg-white dark:bg-zinc-900">
              {currentUser.role === 'secretariat' ? (
                <button
                  type="button"
                  onClick={() => {
                    const s = detailStudent;
                    setDetailStudent(null);
                    handleOpenEdit(s, { stopPropagation: () => {} } as any);
                  }}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Modifier le dossier élève
                </button>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={() => setDetailStudent(null)}
                className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-xl text-xs font-medium hover:opacity-90 cursor-pointer"
              >
                Fermer la fiche
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
