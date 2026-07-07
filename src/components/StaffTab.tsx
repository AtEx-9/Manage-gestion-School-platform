import React, { useState } from 'react';
import { 
  Search, 
  UserPlus, 
  Calendar, 
  Trash2, 
  Edit2, 
  Mail, 
  Phone, 
  Shield,
  Briefcase,
  Plus,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Staff } from '../types';

interface StaffTabProps {
  staff: Staff[];
  currentUserRole: string;
  onAddStaff: (newStaff: Staff) => void;
  onUpdateStaff: (updatedStaff: Staff) => void;
  onDeleteStaff: (id: string) => void;
}

const ROLE_LABELS: Record<Staff['role'], string> = {
  secretaire: 'Secrétaire',
  rh: 'Ressources Humaines (RH)',
  receptionniste: 'Réceptionniste',
  caissiere: 'Caissière / Comptable',
  gardien: 'Gardien / Sécurité',
  autre: 'Autre Personnel'
};

const ROLE_COLORS: Record<Staff['role'], string> = {
  secretaire: 'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900',
  rh: 'bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-900',
  receptionniste: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900',
  caissiere: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
  gardien: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900',
  autre: 'bg-slate-50 dark:bg-zinc-850/60 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800'
};

export default function StaffTab({
  staff,
  currentUserRole,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff
}: StaffTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [detailStaff, setDetailStaff] = useState<Staff | null>(null);

  // Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Staff['role']>('secretaire');
  const [customRoleName, setCustomRoleName] = useState('');
  const [status, setStatus] = useState<Staff['status']>('actif');
  const [hireDate, setHireDate] = useState('');

  // Can current user edit staff?
  // "le comptes directeur pouvant voir et modifier les tous les profils sauf les profils eleves"
  // Secretariat can also manage staff files
  const canEdit = currentUserRole === 'directeur' || currentUserRole === 'secretariat';

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setRole('secretaire');
    setCustomRoleName('');
    setStatus('actif');
    setHireDate(new Date().toISOString().split('T')[0]);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (st: Staff, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingStaff(st);
    setFirstName(st.firstName);
    setLastName(st.lastName);
    setEmail(st.email);
    setPhone(st.phone);
    setRole(st.role);
    setCustomRoleName(st.customRoleName || '');
    setStatus(st.status);
    setHireDate(st.hireDate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone) return;

    if (editingStaff) {
      const updated: Staff = {
        ...editingStaff,
        firstName,
        lastName,
        email,
        phone,
        role,
        customRoleName: role === 'autre' ? customRoleName : undefined,
        status,
        hireDate
      };
      onUpdateStaff(updated);
      setEditingStaff(null);
      if (detailStaff?.id === editingStaff.id) {
        setDetailStaff(updated);
      }
    } else {
      const newSt: Staff = {
        id: 'st_' + Math.random().toString(36).substring(2, 9),
        firstName,
        lastName,
        email,
        phone,
        role,
        customRoleName: role === 'autre' ? customRoleName : undefined,
        status,
        hireDate,
        avatar: `https://images.unsplash.com/photo-${['1534528741775-53994a69daeb', '1507003211169-0a1dd7228f2d', '1500648767791-00dcc994a43e'][Math.floor(Math.random() * 3)]}?w=150`
      };
      onAddStaff(newSt);
      setIsCreateOpen(false);
    }
    resetForm();
  };

  const filteredStaff = staff.filter(st => {
    const matchesSearch = 
      `${st.firstName} ${st.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.phone.includes(searchTerm);
    
    const matchesRole = selectedRole ? st.role === selectedRole : true;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6" id="staff-tab">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
            <input
              id="staff-search-input"
              type="text"
              placeholder="Rechercher un membre du personnel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-zinc-100 placeholder-slate-400"
            />
          </div>

          <select
            id="staff-filter-role"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-zinc-300"
          >
            <option value="">Tous les postes</option>
            {Object.entries(ROLE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        {canEdit && (
          <button
            id="add-staff-btn"
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer self-start sm:self-auto shadow-sm"
          >
            <UserPlus className="w-4.5 h-4.5" />
            Ajouter Personnel
          </button>
        )}
      </div>

      {/* Grid List of Staff */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredStaff.map((st) => (
            <motion.div
              key={st.id}
              layoutId={`staff-card-${st.id}`}
              whileHover={{ y: -3 }}
              className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col cursor-pointer"
              onClick={() => setDetailStaff(st)}
              id={`staff-card-${st.id}`}
            >
              {/* Card Header Profile */}
              <div className="p-5 flex items-start gap-4">
                <img
                  src={st.avatar}
                  alt={`${st.firstName} ${st.lastName}`}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-zinc-700"
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-zinc-100 truncate text-sm">
                      {st.firstName} {st.lastName}
                    </h3>
                    <span className={`inline-block w-2 h-2 rounded-full ${st.status === 'actif' ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                  </div>
                  
                  {/* Role Badge */}
                  <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${ROLE_COLORS[st.role]}`}>
                    <Shield className="w-3 h-3" />
                    {st.role === 'autre' && st.customRoleName ? st.customRoleName : ROLE_LABELS[st.role]}
                  </div>
                </div>
              </div>

              {/* Quick Details Section */}
              <div className="px-5 py-3.5 bg-slate-50/40 dark:bg-zinc-950/40 border-t border-slate-100 dark:border-zinc-800/80 space-y-2 text-xs text-slate-600 dark:text-zinc-400">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{st.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{st.phone}</span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px] bg-white dark:bg-zinc-900">
                <span className="text-zinc-400 flex items-center gap-1 font-mono">
                  <Calendar className="w-3.5 h-3.5" />
                  Depuis {st.hireDate}
                </span>

                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleOpenEdit(st, e)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-850 rounded-lg text-slate-500 hover:text-blue-600 dark:text-zinc-400 transition"
                      title="Modifier"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Voulez-vous supprimer le profil de ${st.firstName} ${st.lastName} ?`)) {
                          onDeleteStaff(st.id);
                        }
                      }}
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg text-slate-400 hover:text-rose-600 transition"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredStaff.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-xs">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">Aucun membre du personnel trouvé.</p>
          </div>
        )}
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {(isCreateOpen || editingStaff) && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-2xl max-w-lg w-full overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-950/20">
                <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-blue-500" />
                  {editingStaff ? 'Modifier le profil personnel' : 'Ajouter un membre du personnel'}
                </h2>
                <button
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingStaff(null);
                  }}
                  className="p-1.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prénom</label>
                    <input
                      required
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-900 dark:text-zinc-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nom</label>
                    <input
                      required
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-900 dark:text-zinc-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-900 dark:text-zinc-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Téléphone</label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-900 dark:text-zinc-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rôle / Poste</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Staff['role'])}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-700 dark:text-zinc-300"
                    >
                      {Object.entries(ROLE_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {role === 'autre' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nom du poste personnalisé</label>
                    <input
                      required
                      type="text"
                      placeholder="Ex: Responsable logistique"
                      value={customRoleName}
                      onChange={(e) => setCustomRoleName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-900 dark:text-zinc-100"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date d'embauche</label>
                    <input
                      required
                      type="date"
                      value={hireDate}
                      onChange={(e) => setHireDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-750 dark:text-zinc-300"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Statut</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as Staff['status'])}
                      className="w-full px-3 py-2 bg-slate-50/50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm text-slate-700 dark:text-zinc-300"
                    >
                      <option value="actif">Actif</option>
                      <option value="inactif">Inactif</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-zinc-850 flex items-center justify-end gap-2 bg-slate-50 dark:bg-zinc-950/20 -mx-6 -mb-6 p-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreateOpen(false);
                      setEditingStaff(null);
                    }}
                    className="px-4 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-850 text-slate-700 dark:text-zinc-300 rounded-lg text-sm font-semibold transition cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition cursor-pointer shadow-xs"
                  >
                    Sauvegarder
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Profile Detail Slideover or Dialog */}
      <AnimatePresence>
        {detailStaff && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-end z-50 p-0 sm:p-4">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="bg-white dark:bg-zinc-900 h-full sm:h-[calc(100vh-2rem)] w-full max-w-md border-l sm:border border-slate-200 dark:border-zinc-800 sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-950/20">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-500" />
                  <span className="font-bold text-slate-900 dark:text-zinc-50">Détails du Personnel</span>
                </div>
                <button
                  onClick={() => setDetailStaff(null)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable details */}
              <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                {/* Profile main */}
                <div className="flex flex-col items-center text-center space-y-3">
                  <img
                    src={detailStaff.avatar}
                    alt={`${detailStaff.firstName} ${detailStaff.lastName}`}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-full object-cover border-2 border-blue-500 shadow-md"
                  />
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-zinc-100">
                      {detailStaff.firstName} {detailStaff.lastName}
                    </h3>
                    <p className="text-xs text-zinc-400 font-mono">ID: {detailStaff.id}</p>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase border ${ROLE_COLORS[detailStaff.role]}`}>
                    {detailStaff.role === 'autre' && detailStaff.customRoleName ? detailStaff.customRoleName : ROLE_LABELS[detailStaff.role]}
                  </span>
                </div>

                <hr className="border-slate-100 dark:border-zinc-800" />

                {/* Details Section */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Informations de contact</h4>
                  <div className="bg-slate-50/60 dark:bg-zinc-950/40 p-4 rounded-xl border border-slate-200/50 dark:border-zinc-800 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Email professionnel</span>
                      <a href={`mailto:${detailStaff.email}`} className="font-medium text-blue-600 dark:text-blue-400 hover:underline truncate ml-4">{detailStaff.email}</a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Numéro de téléphone</span>
                      <span className="font-medium text-slate-800 dark:text-zinc-200 font-mono">{detailStaff.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Informations administratives</h4>
                  <div className="bg-slate-50/60 dark:bg-zinc-950/40 p-4 rounded-xl border border-slate-200/50 dark:border-zinc-800 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Date de recrutement</span>
                      <span className="font-medium text-slate-800 dark:text-zinc-200">{detailStaff.hireDate}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Statut du contrat</span>
                      <span className={`font-bold uppercase text-xs ${detailStaff.status === 'actif' ? 'text-emerald-600' : 'text-zinc-400'}`}>
                        {detailStaff.status === 'actif' ? 'Actif' : 'Inactif / Suspendu'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action footer */}
              {canEdit && (
                <div className="p-4 bg-slate-50 dark:bg-zinc-950/20 border-t border-slate-100 dark:border-zinc-800 flex gap-2">
                  <button
                    onClick={(e) => handleOpenEdit(detailStaff, e)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition cursor-pointer shadow-xs"
                  >
                    <Edit2 className="w-4 h-4" />
                    Modifier le Profil
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Voulez-vous supprimer le profil de ${detailStaff.firstName} ${detailStaff.lastName} ?`)) {
                        onDeleteStaff(detailStaff.id);
                        setDetailStaff(null);
                      }
                    }}
                    className="py-2 px-3 border border-rose-200 dark:border-rose-950/50 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-lg transition cursor-pointer"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
