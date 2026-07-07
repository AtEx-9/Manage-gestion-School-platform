/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  Calendar, 
  BookOpen, 
  GraduationCap, 
  Edit2, 
  Trash2, 
  UserPlus, 
  X, 
  Eye, 
  CheckCircle2, 
  XCircle 
} from 'lucide-react';
import { motion } from 'motion/react';
import { Teacher } from '../types';
import { ALL_SUBJECTS } from '../data/mockData';

interface TeachersTabProps {
  teachers: Teacher[];
  onAddTeacher: (teacher: Teacher) => void;
  onUpdateTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
  // For quick actions from parent
  showAddFormByDefault?: boolean;
  initialDetailTeacherId?: string | null;
  onClearSelection?: () => void;
}

export default function TeachersTab({
  teachers,
  onAddTeacher,
  onUpdateTeacher,
  onDeleteTeacher,
  showAddFormByDefault = false,
  initialDetailTeacherId = null,
  onClearSelection,
}: TeachersTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'tous' | 'actif' | 'inactif'>('tous');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(showAddFormByDefault);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [detailTeacher, setDetailTeacher] = useState<Teacher | null>(null);

  React.useEffect(() => {
    if (initialDetailTeacherId) {
      const found = teachers.find(t => t.id === initialDetailTeacherId);
      if (found) {
        setDetailTeacher(found);
      }
    }
  }, [initialDetailTeacherId, teachers]);

  // Form states
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStatus, setFormStatus] = useState<'actif' | 'inactif'>('actif');
  const [formSubjects, setFormSubjects] = useState<string[]>([]);
  const [formClasses, setFormClasses] = useState<string[]>([]);
  const [formHireDate, setFormHireDate] = useState('');
  const [formAvatar, setFormAvatar] = useState('');

  // Search/Filter logic
  const filteredTeachers = useMemo(() => {
    return teachers.filter(teacher => {
      const matchesSearch = `${teacher.firstName} ${teacher.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            teacher.phone.includes(searchTerm);
      const matchesSubject = selectedSubject === '' || teacher.subjects.includes(selectedSubject);
      const matchesStatus = selectedStatus === 'tous' || teacher.status === selectedStatus;
      
      return matchesSearch && matchesSubject && matchesStatus;
    });
  }, [teachers, searchTerm, selectedSubject, selectedStatus]);

  // Open form for creation
  const handleOpenCreate = () => {
    setEditingTeacher(null);
    setFormFirstName('');
    setFormLastName('');
    setFormEmail('');
    setFormPhone('');
    setFormStatus('actif');
    setFormSubjects([]);
    setFormClasses([]);
    setFormHireDate(new Date().toISOString().split('T')[0]);
    // Random beautiful user face avatar from Unsplash as default
    const randomId = Math.floor(Math.random() * 100);
    setFormAvatar(`https://images.unsplash.com/photo-${1500000000000 + randomId}?w=150`);
    setIsFormOpen(true);
  };

  // Open form for editing
  const handleOpenEdit = (teacher: Teacher, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening details
    setEditingTeacher(teacher);
    setFormFirstName(teacher.firstName);
    setFormLastName(teacher.lastName);
    setFormEmail(teacher.email);
    setFormPhone(teacher.phone);
    setFormStatus(teacher.status);
    setFormSubjects(teacher.subjects);
    setFormClasses(teacher.classes);
    setFormHireDate(teacher.hireDate);
    setFormAvatar(teacher.avatar);
    setIsFormOpen(true);
  };

  // Toggle subject selection
  const handleToggleSubject = (subject: string) => {
    if (formSubjects.includes(subject)) {
      setFormSubjects(formSubjects.filter(s => s !== subject));
    } else {
      setFormSubjects([...formSubjects, subject]);
    }
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFirstName || !formLastName || !formEmail) {
      alert('Veuillez remplir les champs obligatoires.');
      return;
    }

    const teacherData: Teacher = {
      id: editingTeacher ? editingTeacher.id : 't_' + Date.now(),
      firstName: formFirstName,
      lastName: formLastName,
      email: formEmail,
      phone: formPhone || 'Non renseigné',
      subjects: formSubjects.length > 0 ? formSubjects : ['Généraliste'],
      classes: formClasses,
      avatar: formAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      status: formStatus,
      hireDate: formHireDate || new Date().toISOString().split('T')[0]
    };

    if (editingTeacher) {
      onUpdateTeacher(teacherData);
    } else {
      onAddTeacher(teacherData);
    }
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6" id="teachers-tab">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
            <input
              id="teacher-search-input"
              type="text"
              placeholder="Rechercher un enseignant (nom, email)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-zinc-100 placeholder-slate-400"
            />
          </div>

          {/* Filter by subject */}
          <select
            id="teacher-filter-subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-zinc-300"
          >
            <option value="">Toutes les matières</option>
            {ALL_SUBJECTS.map(subject => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>

          {/* Filter by status */}
          <select
            id="teacher-filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-zinc-300"
          >
            <option value="tous">Tous les statuts</option>
            <option value="actif">Actifs</option>
            <option value="inactif">Inactifs</option>
          </select>
        </div>

        <button
          id="add-teacher-btn"
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer self-start sm:self-auto shadow-sm"
        >
          <UserPlus className="w-4.5 h-4.5" />
          Ajouter Enseignant
        </button>
      </div>

      {/* Teachers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeachers.map((teacher) => (
          <motion.div
            key={teacher.id}
            layoutId={`teacher-card-${teacher.id}`}
            whileHover={{ y: -3 }}
            className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col cursor-pointer"
            onClick={() => setDetailTeacher(teacher)}
            id={`teacher-card-${teacher.id}`}
          >
            {/* Header / Avatar info */}
            <div className="p-5 flex items-start gap-4 flex-1">
              <img
                src={teacher.avatar}
                alt={`${teacher.firstName} ${teacher.lastName}`}
                className="w-16 h-16 rounded-full object-cover border-2 border-zinc-100 dark:border-zinc-800 bg-zinc-100"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-block w-2 h-2 rounded-full ${teacher.status === 'actif' ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                  <span className={`text-[10px] uppercase font-bold tracking-wider ${teacher.status === 'actif' ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'}`}>
                    {teacher.status}
                  </span>
                </div>
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-50 truncate">
                  {teacher.firstName} {teacher.lastName}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate flex items-center gap-1">
                  <Mail className="w-3 h-3 flex-shrink-0" />
                  {teacher.email}
                </p>
                <p className="text-xs text-zinc-400 truncate flex items-center gap-1">
                  <Phone className="w-3 h-3 flex-shrink-0" />
                  {teacher.phone}
                </p>
              </div>
            </div>

            {/* Subjects and Classes listing */}
            <div className="px-5 py-3.5 bg-slate-50/40 dark:bg-zinc-950/40 border-t border-slate-100 dark:border-zinc-800/80 space-y-2">
              <div className="flex flex-wrap gap-1">
                {teacher.subjects.slice(0, 2).map((subject, idx) => (
                  <span key={idx} className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-[10px] font-medium">
                    <BookOpen className="w-2.5 h-2.5" />
                    {subject}
                  </span>
                ))}
                {teacher.subjects.length > 2 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-medium">
                    +{teacher.subjects.length - 2}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {teacher.classes && teacher.classes.length > 0 ? (
                  teacher.classes.map((cls, idx) => (
                    <span key={idx} className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 text-[10px] font-medium">
                      <GraduationCap className="w-2.5 h-2.5" />
                      {cls}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-zinc-400 italic">Aucune classe assignée</span>
                )}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs bg-white dark:bg-zinc-900">
              <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                Depuis {teacher.hireDate}
              </span>
              <div className="flex items-center gap-1">
                <button
                  id={`edit-teacher-${teacher.id}`}
                  onClick={(e) => handleOpenEdit(teacher, e)}
                  className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg transition"
                  title="Modifier"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  id={`delete-teacher-${teacher.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Êtes-vous sûr de vouloir supprimer l'enseignant ${teacher.firstName} ${teacher.lastName} ?`)) {
                      onDeleteTeacher(teacher.id);
                    }
                  }}
                  className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 rounded-lg transition"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}

        {filteredTeachers.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-zinc-400 bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
            <BookOpen className="w-12 h-12 stroke-1 mb-3 text-zinc-300" />
            <p className="text-sm font-medium">Aucun enseignant ne correspond à vos filtres.</p>
            <button 
              onClick={handleOpenCreate} 
              className="mt-3 text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition cursor-pointer"
            >
              Ajouter un enseignant
            </button>
          </div>
        )}
      </div>

      {/* CREATE/EDIT TEACHER MODAL */}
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
                {editingTeacher ? "Modifier l'Enseignant" : "Ajouter un Enseignant"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Scrollable Area */}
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

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Adresse Email *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Téléphone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="06 XX XX XX XX"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Date d'embauche</label>
                  <input
                    type="date"
                    value={formHireDate}
                    onChange={(e) => setFormHireDate(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Statut</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="status"
                      checked={formStatus === 'actif'}
                      onChange={() => setFormStatus('actif')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-zinc-800 dark:text-zinc-200">Actif</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="status"
                      checked={formStatus === 'inactif'}
                      onChange={() => setFormStatus('inactif')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-zinc-800 dark:text-zinc-200">Inactif</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Matières Enseignées</label>
                <div className="grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-950/40 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 max-h-40 overflow-y-auto">
                  {ALL_SUBJECTS.map(subject => (
                    <label key={subject} className="flex items-center gap-2 text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer py-1">
                      <input
                        type="checkbox"
                        checked={formSubjects.includes(subject)}
                        onChange={() => handleToggleSubject(subject)}
                        className="rounded-xs text-blue-600 border-zinc-300 focus:ring-blue-500"
                      />
                      <span>{subject}</span>
                    </label>
                  ))}
                </div>
              </div>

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

              {/* Submit Buttons */}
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
                  {editingTeacher ? "Enregistrer" : "Créer l'enseignant"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* TEACHER DETAILS MODAL */}
      {detailTeacher && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md border border-zinc-100 dark:border-zinc-800 shadow-2xl overflow-hidden"
          >
            {/* Colored background header based on status */}
            <div className={`h-24 relative ${detailTeacher.status === 'actif' ? 'bg-emerald-600' : 'bg-zinc-500'}`}>
              <button
                onClick={() => {
                  setDetailTeacher(null);
                  onClearSelection?.();
                }}
                className="absolute right-4 top-4 p-1.5 bg-black/25 hover:bg-black/40 rounded-full transition text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile body */}
            <div className="px-6 pb-6 pt-0 relative flex flex-col items-center">
              {/* Profile Avatar overflowing header */}
              <img
                src={detailTeacher.avatar}
                alt={`${detailTeacher.firstName} ${detailTeacher.lastName}`}
                className="w-24 h-24 rounded-full border-4 border-white dark:border-zinc-900 object-cover -mt-12 bg-zinc-100"
                referrerPolicy="no-referrer"
              />

              <h3 className="font-semibold text-lg text-zinc-950 dark:text-zinc-50 mt-3 text-center">
                {detailTeacher.firstName} {detailTeacher.lastName}
              </h3>
              
              <div className="flex items-center gap-1.5 mt-1">
                {detailTeacher.status === 'actif' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <XCircle className="w-4 h-4 text-zinc-400" />
                )}
                <span className={`text-xs font-semibold ${detailTeacher.status === 'actif' ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-500'}`}>
                  Enseignant {detailTeacher.status}
                </span>
              </div>

              {/* Detailed specs */}
              <div className="w-full mt-6 space-y-4 border-t border-zinc-100 dark:border-zinc-800/80 pt-4 text-sm text-zinc-700 dark:text-zinc-300">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 font-medium">Adresse mail :</span>
                  <span className="font-semibold truncate max-w-[200px] text-zinc-950 dark:text-zinc-50">{detailTeacher.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 font-medium">Téléphone :</span>
                  <span className="font-semibold text-zinc-950 dark:text-zinc-50">{detailTeacher.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 font-medium">Date d'embauche :</span>
                  <span className="font-mono text-zinc-950 dark:text-zinc-50">{detailTeacher.hireDate}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-zinc-400 font-medium block">Matières dispensées :</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {detailTeacher.subjects.map((subj, idx) => (
                      <span key={idx} className="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 text-xs font-medium">
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-zinc-400 font-medium block">Classes rattachées :</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {detailTeacher.classes && detailTeacher.classes.length > 0 ? (
                      detailTeacher.classes.map((cls, idx) => (
                        <span key={idx} className="px-2 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 text-xs font-medium">
                          {cls}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-400 italic">Aucune classe assignée</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="w-full mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
                <button
                  onClick={() => {
                    const teacherToEdit = detailTeacher;
                    setDetailTeacher(null);
                    onClearSelection?.();
                    // trigger edit flow
                    handleOpenEdit(teacherToEdit, { stopPropagation: () => {} } as any);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl text-sm font-semibold transition cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                  Modifier la fiche
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
