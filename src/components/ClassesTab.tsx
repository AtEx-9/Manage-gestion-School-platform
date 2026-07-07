/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  User, 
  MapPin, 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Eye, 
  ArrowRight,
  School,
  FileSpreadsheet,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';
import { Class, Teacher, Student, Grade } from '../types';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine,
  Cell
} from 'recharts';

interface ClassesTabProps {
  classes: Class[];
  teachers: Teacher[];
  students: Student[];
  grades: Grade[];
  onAddClass: (newClass: Class) => void;
  onUpdateClass: (updatedClass: Class) => void;
  onDeleteClass: (id: string) => void;
  initialSelectedClassId?: string | null;
  onClearSelection?: () => void;
}

export default function ClassesTab({
  classes,
  teachers,
  students,
  grades,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  initialSelectedClassId = null,
  onClearSelection,
}: ClassesTabProps) {
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [selectedClassRoster, setSelectedClassRoster] = useState<Class | null>(null);

  React.useEffect(() => {
    if (initialSelectedClassId) {
      const found = classes.find(c => c.id === initialSelectedClassId);
      if (found) {
        setSelectedClassRoster(found);
      }
    }
  }, [initialSelectedClassId, classes]);

  // Form states
  const [formName, setFormName] = useState('');
  const [formGradeLevel, setFormGradeLevel] = useState('6ème');
  const [formRoom, setFormRoom] = useState('');
  const [formMainTeacherId, setFormMainTeacherId] = useState('');

  // Map teachers for quick lookup
  const teacherMap = useMemo(() => {
    const map: { [id: string]: Teacher } = {};
    teachers.forEach(t => {
      map[t.id] = t;
    });
    return map;
  }, [teachers]);

  // Compute number of students per class
  const classStudentCounts = useMemo(() => {
    const counts: { [classId: string]: number } = {};
    students.forEach(s => {
      counts[s.classId] = (counts[s.classId] || 0) + 1;
    });
    return counts;
  }, [students]);

  // Compute overall academic average per class
  const classAverages = useMemo(() => {
    return classes.map(cls => {
      const classStudents = students.filter(s => s.classId === cls.id);
      const studentIds = classStudents.map(s => s.id);
      const classGrades = grades.filter(g => studentIds.includes(g.studentId));
      
      let average = 0;
      if (classGrades.length > 0) {
        const sum = classGrades.reduce((acc, g) => acc + g.score, 0);
        average = Number((sum / classGrades.length).toFixed(1));
      }
      
      return {
        id: cls.id,
        name: cls.name,
        average: average || 0,
        studentCount: classStudents.length
      };
    });
  }, [classes, students, grades]);

  // Get student list for the roster modal
  const rosterStudents = useMemo(() => {
    if (!selectedClassRoster) return [];
    return students.filter(s => s.classId === selectedClassRoster.id);
  }, [selectedClassRoster, students]);

  // Handle open create form
  const handleOpenCreate = () => {
    setEditingClass(null);
    setFormName('');
    setFormGradeLevel('6ème');
    setFormRoom('');
    setFormMainTeacherId(teachers[0]?.id || '');
    setIsFormOpen(true);
  };

  // Handle open edit form
  const handleOpenEdit = (cls: Class, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingClass(cls);
    setFormName(cls.name);
    setFormGradeLevel(cls.gradeLevel);
    setFormRoom(cls.room);
    setFormMainTeacherId(cls.mainTeacherId);
    setIsFormOpen(true);
  };

  // Form submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formRoom || !formMainTeacherId) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const classData: Class = {
      id: editingClass ? editingClass.id : 'c_' + Date.now(),
      name: formName,
      gradeLevel: formGradeLevel,
      room: formRoom,
      mainTeacherId: formMainTeacherId
    };

    if (editingClass) {
      onUpdateClass(classData);
    } else {
      onAddClass(classData);
    }
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6" id="classes-tab">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-2">
            <School className="w-5 h-5 text-blue-500" />
            Salles de Classes et Divisions
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Organisation des classes, professeurs principaux et salles de cours.
          </p>
        </div>
        
        <button
          id="add-class-btn"
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4.5 h-4.5" />
          Ajouter une Classe
        </button>
      </div>

      {/* Success distribution chart */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-1.5">
            <Award className="w-4.5 h-4.5 text-amber-500" />
            Répartition de la Réussite Scolaire par Classe
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Comparatif des moyennes générales de chaque classe (calculé en temps réel sur les notes enregistrées).
          </p>
        </div>

        <div className="h-64 w-full" id="class-performance-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={classAverages}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-zinc-800" />
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#71717a', fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                domain={[0, 20]} 
                tickCount={6}
                tick={{ fill: '#71717a', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3 rounded-lg shadow-md text-xs space-y-1">
                        <p className="font-bold text-slate-900 dark:text-zinc-50">{data.name}</p>
                        <p className="text-slate-600 dark:text-zinc-400">
                          Moyenne Générale : <span className="font-bold text-blue-600 dark:text-blue-400">{data.average ? `${data.average}/20` : 'Aucune note'}</span>
                        </p>
                        <p className="text-slate-500 dark:text-zinc-400">
                          Effectif : <span className="font-semibold">{data.studentCount} élèves</span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine 
                y={10} 
                stroke="#ef4444" 
                strokeDasharray="4 4" 
                label={{ value: 'Seuil de réussite (10/20)', fill: '#ef4444', position: 'top', fontSize: 10, fontWeight: 600 }} 
              />
              <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={45}>
                {classAverages.map((entry, index) => {
                  const val = entry.average || 0;
                  const fill = val >= 14 ? '#10b981' : val >= 10 ? '#3b82f6' : val > 0 ? '#ef4444' : '#a1a1aa';
                  return <Cell key={`cell-${index}`} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend / Info indicators */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 border-t border-slate-100 dark:border-zinc-800/60 text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Excellent / Très Bien (≥ 14/20)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Satisfaisant (10 à 14/20)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>En difficulté (&lt; 10/20)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
            <span>Pas de données</span>
          </div>
        </div>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((cls) => {
          const mainTeacher = teacherMap[cls.mainTeacherId];
          const studentCount = classStudentCounts[cls.id] || 0;

          return (
            <motion.div
              key={cls.id}
              whileHover={{ y: -3 }}
              className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm p-5 space-y-4 relative flex flex-col justify-between overflow-hidden"
              id={`class-card-${cls.id}`}
            >
              {/* Top Banner accent */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500" />

              <div className="space-y-3">
                {/* Title & Room */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                      {cls.name}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                      Niveau : {cls.gradeLevel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 dark:bg-zinc-950/60 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-zinc-850">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-medium">{cls.room}</span>
                  </div>
                </div>

                {/* Primary stats */}
                <div className="flex items-center gap-2 py-1 text-sm text-zinc-700 dark:text-zinc-300">
                  <Users className="w-4 h-4 text-zinc-400" />
                  <span className="font-semibold text-zinc-950 dark:text-zinc-50">{studentCount} élèves</span>
                  <span className="text-zinc-300 dark:text-zinc-700">|</span>
                  <span className="text-zinc-500 dark:text-zinc-400">Section générale</span>
                </div>

                {/* Professor assigned */}
                <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold block mb-1.5">
                    Professeur Principal
                  </span>
                  {mainTeacher ? (
                    <div className="flex items-center gap-2.5">
                      <img
                        src={mainTeacher.avatar}
                        alt={`${mainTeacher.firstName} ${mainTeacher.lastName}`}
                        className="w-8 h-8 rounded-full object-cover border border-zinc-150 dark:border-zinc-800"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                          {mainTeacher.firstName} {mainTeacher.lastName}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate">
                          {mainTeacher.subjects.join(', ')}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-rose-500 italic">Aucun enseignant rattaché</p>
                  )}
                </div>
              </div>

              {/* Roster list trigger & actions footer */}
              <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-3.5 mt-4 flex items-center justify-between text-xs">
                <button
                  id={`view-roster-${cls.id}`}
                  onClick={() => setSelectedClassRoster(cls)}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700 hover:underline font-semibold cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  Voir la liste d'élèves
                  <ArrowRight className="w-3 h-3" />
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    id={`edit-class-${cls.id}`}
                    onClick={(e) => handleOpenEdit(cls, e)}
                    className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg transition"
                    title="Modifier"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id={`delete-class-${cls.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Voulez-vous vraiment supprimer la classe ${cls.name} ? Cela n'affectera pas les fiches élèves.`)) {
                        onDeleteClass(cls.id);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 rounded-lg transition"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {classes.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-zinc-400 bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
            <School className="w-12 h-12 stroke-1 mb-3 text-zinc-300" />
            <p className="text-sm font-medium">Aucune salle de classe enregistrée.</p>
            <button 
              onClick={handleOpenCreate} 
              className="mt-3 text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition cursor-pointer"
            >
              Créer une classe
            </button>
          </div>
        )}
      </div>

      {/* CREATE/EDIT CLASS FORM MODAL */}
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
                {editingClass ? "Modifier la Classe" : "Ajouter une Classe"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Nom de la classe *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex : 6ème A, 3ème D"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Niveau scolaire</label>
                  <select
                    value={formGradeLevel}
                    onChange={(e) => setFormGradeLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-850 dark:text-zinc-200"
                  >
                    <option value="6ème">6ème</option>
                    <option value="5ème">5ème</option>
                    <option value="4ème">4ème</option>
                    <option value="3ème">3ème</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Salle *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex : Salle 101"
                    value={formRoom}
                    onChange={(e) => setFormRoom(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">Professeur Référent / Principal *</label>
                <select
                  required
                  value={formMainTeacherId}
                  onChange={(e) => setFormMainTeacherId(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-850 dark:text-zinc-200"
                >
                  <option value="">Sélectionnez un enseignant</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName} ({teacher.subjects.slice(0, 1).join('')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-855 text-zinc-700 dark:text-zinc-300 transition cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition cursor-pointer"
                >
                  {editingClass ? "Enregistrer" : "Créer la classe"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* CLASS ROSTER MODAL */}
      {selectedClassRoster && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-xl border border-zinc-100 dark:border-zinc-800 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-950/40">
              <div>
                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">
                  Roster de la Classe : {selectedClassRoster.name}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {rosterStudents.length} élève(s) inscrit(s) dans cette division.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedClassRoster(null);
                  onClearSelection?.();
                }}
                className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List block */}
            <div className="p-6 overflow-y-auto flex-1">
              {rosterStudents.length > 0 ? (
                <div className="space-y-3.5">
                  {rosterStudents.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-150 dark:border-zinc-850 rounded-xl text-xs"
                    >
                      <img
                        src={st.avatar}
                        alt={`${st.firstName} ${st.lastName}`}
                        className="w-10 h-10 rounded-full object-cover bg-zinc-100"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm">
                          {st.firstName} {st.lastName}
                        </p>
                        <p className="text-zinc-400 mt-0.5 font-medium">
                          Inscrit le : {st.enrollmentDate}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${st.status === 'actif' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30' : 'bg-zinc-100 text-zinc-500'}`}>
                          {st.status.toUpperCase()}
                        </span>
                        <p className="text-[10px] text-zinc-400 mt-1 font-mono">{st.parentPhone}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-zinc-400">
                  <FileSpreadsheet className="w-10 h-10 mx-auto stroke-1 text-zinc-300 mb-2" />
                  <p className="text-xs">Aucun élève n'a été encore affecté à cette classe.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
              <button
                onClick={() => {
                  setSelectedClassRoster(null);
                  onClearSelection?.();
                }}
                className="px-5 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-xl text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Fermer la liste
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
