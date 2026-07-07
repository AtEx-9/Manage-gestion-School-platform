import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search as SearchIcon, Users, GraduationCap, School, X, BookOpen, User } from 'lucide-react';
import { Student, Teacher, Class } from '../types';

interface GlobalSearchProps {
  students: Student[];
  teachers: Teacher[];
  classes: Class[];
  onSelectStudent: (id: string) => void;
  onSelectTeacher: (id: string) => void;
  onSelectClass: (id: string) => void;
}

type FilterCategory = 'all' | 'students' | 'teachers' | 'classes';

export default function GlobalSearch({
  students,
  teachers,
  classes,
  onSelectStudent,
  onSelectTeacher,
  onSelectClass,
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Map classes for easy student lookup
  const classIdToNameMap = useMemo(() => {
    const map: { [id: string]: string } = {};
    classes.forEach(c => {
      map[c.id] = c.name;
    });
    return map;
  }, [classes]);

  // Map teachers for easy class lookup
  const teacherIdToNameMap = useMemo(() => {
    const map: { [id: string]: string } = {};
    teachers.forEach(t => {
      map[t.id] = `${t.firstName} ${t.lastName}`;
    });
    return map;
  }, [teachers]);

  // Compute Search Results
  const results = useMemo(() => {
    if (!query.trim()) return { students: [], teachers: [], classes: [] };

    const searchStr = query.toLowerCase();

    const filteredStudents = selectedCategory === 'all' || selectedCategory === 'students'
      ? students.filter(s => 
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchStr) ||
          (s.email && s.email.toLowerCase().includes(searchStr)) ||
          (classIdToNameMap[s.classId] && classIdToNameMap[s.classId].toLowerCase().includes(searchStr))
        ).slice(0, 5)
      : [];

    const filteredTeachers = selectedCategory === 'all' || selectedCategory === 'teachers'
      ? teachers.filter(t => 
          `${t.firstName} ${t.lastName}`.toLowerCase().includes(searchStr) ||
          t.email.toLowerCase().includes(searchStr) ||
          t.subjects.some(subj => subj.toLowerCase().includes(searchStr))
        ).slice(0, 5)
      : [];

    const filteredClasses = selectedCategory === 'all' || selectedCategory === 'classes'
      ? classes.filter(c => 
          c.name.toLowerCase().includes(searchStr) ||
          c.room.toLowerCase().includes(searchStr) ||
          c.gradeLevel.toLowerCase().includes(searchStr) ||
          (teacherIdToNameMap[c.mainTeacherId] && teacherIdToNameMap[c.mainTeacherId].toLowerCase().includes(searchStr))
        ).slice(0, 5)
      : [];

    return {
      students: filteredStudents,
      teachers: filteredTeachers,
      classes: filteredClasses,
    };
  }, [query, selectedCategory, students, teachers, classes, classIdToNameMap, teacherIdToNameMap]);

  const hasResults = useMemo(() => {
    return results.students.length > 0 || results.teachers.length > 0 || results.classes.length > 0;
  }, [results]);

  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto z-40" id="global-search-container">
      {/* Search Input Bar */}
      <div className="relative flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xs transition-all duration-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 overflow-hidden">
        <div className="pl-4 text-zinc-400 pointer-events-none shrink-0">
          <SearchIcon className="w-5 h-5 stroke-2" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Rechercher rapidement un élève, un enseignant ou un cours..."
          className="w-full px-3 py-3.5 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden"
        />
        {query && (
          <button
            onClick={handleClear}
            className="p-1.5 mr-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 rounded-full transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Pills (Filters) */}
      <div className="flex flex-wrap items-center gap-1.5 mt-2">
        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mr-1.5">Filtres :</span>
        
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850'
          }`}
        >
          Tout
        </button>

        <button
          onClick={() => setSelectedCategory('students')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
            selectedCategory === 'students'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Élèves
        </button>

        <button
          onClick={() => setSelectedCategory('teachers')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
            selectedCategory === 'teachers'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Enseignants
        </button>

        <button
          onClick={() => setSelectedCategory('classes')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
            selectedCategory === 'classes'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850'
          }`}
        >
          <School className="w-3.5 h-3.5" />
          Cours & Classes
        </button>
      </div>

      {/* Results Dropdown panel */}
      {isOpen && query.trim() && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden max-h-[420px] overflow-y-auto z-50">
          {hasResults ? (
            <div className="p-2 space-y-4">
              {/* Students Section */}
              {results.students.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    Élèves ({results.students.length})
                  </div>
                  <div className="space-y-0.5 mt-1">
                    {results.students.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => {
                          onSelectStudent(st.id);
                          setIsOpen(false);
                          setQuery('');
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-blue-50/50 dark:hover:bg-blue-950/20 text-left transition cursor-pointer"
                      >
                        <img
                          src={st.avatar}
                          alt={`${st.firstName} ${st.lastName}`}
                          className="w-9 h-9 rounded-full object-cover bg-zinc-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                            {st.firstName} {st.lastName}
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            {st.email || 'Pas d\'email'} • Classe : <span className="font-semibold text-zinc-600 dark:text-zinc-300">{classIdToNameMap[st.classId] || 'Inconnue'}</span>
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${st.status === 'actif' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-zinc-100 text-zinc-500'}`}>
                          {st.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Teachers Section */}
              {results.teachers.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Enseignants ({results.teachers.length})
                  </div>
                  <div className="space-y-0.5 mt-1">
                    {results.teachers.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          onSelectTeacher(t.id);
                          setIsOpen(false);
                          setQuery('');
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-teal-50/50 dark:hover:bg-teal-950/20 text-left transition cursor-pointer"
                      >
                        <img
                          src={t.avatar}
                          alt={`${t.firstName} ${t.lastName}`}
                          className="w-9 h-9 rounded-full object-cover bg-zinc-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                            {t.firstName} {t.lastName}
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            {t.email} • Matières : {t.subjects.join(', ')}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${t.status === 'actif' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-zinc-100 text-zinc-500'}`}>
                          {t.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Classes Section */}
              {results.classes.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                    <School className="w-3.5 h-3.5" />
                    Cours & Classes ({results.classes.length})
                  </div>
                  <div className="space-y-0.5 mt-1">
                    {results.classes.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          onSelectClass(c.id);
                          setIsOpen(false);
                          setQuery('');
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-purple-50/50 dark:hover:bg-purple-950/20 text-left transition cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-sm shrink-0">
                          <BookOpen className="w-4.5 h-4.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                            Classe : {c.name}
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            Salle : {c.room} • Prof Principal : {teacherIdToNameMap[c.mainTeacherId] || 'Aucun'}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-[9px] font-bold uppercase">
                          {c.gradeLevel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-zinc-400 text-xs flex flex-col items-center justify-center gap-2">
              <SearchIcon className="w-8 h-8 stroke-1 text-zinc-300" />
              <p>Aucun résultat trouvé pour <span className="font-semibold text-zinc-600 dark:text-zinc-300">"{query}"</span></p>
              <p className="text-[10px] text-zinc-400">Essayez de taper un autre nom, courriel ou matière.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
