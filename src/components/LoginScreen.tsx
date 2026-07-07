/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  ShieldAlert, 
  KeyRound, 
  Database, 
  CheckCircle, 
  Sparkles,
  School,
  Eye,
  EyeOff,
  UserPlus,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserAccount, Teacher } from '../types';
import { hashPassword, encrypt } from '../lib/crypto';

interface LoginScreenProps {
  accounts: UserAccount[];
  teachers: Teacher[];
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterSuccess: (newAccount: UserAccount) => void;
}

export default function LoginScreen({
  accounts,
  teachers,
  onLoginSuccess,
  onRegisterSuccess,
}: LoginScreenProps) {
  // Navigation between Login and Register
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Login Form States
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Register Form States
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'directeur' | 'secretariat' | 'professeur'>('professeur');
  const [regSubRole, setRegSubRole] = useState<'secretaire' | 'rh' | 'receptionniste' | 'caissiere' | 'gardien' | 'autre'>('secretaire');
  const [regTeacherId, setRegTeacherId] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccessMsg, setRegSuccessMsg] = useState('');

  // Crypto inspection states (to visualize real-time hashing and encryption for the user!)
  const [cryptInspector, setCryptInspector] = useState({
    input: '',
    hashed: '',
    encrypted: ''
  });

  const handleInspectPasswordChange = (val: string) => {
    setRegPassword(val);
    if (val) {
      setCryptInspector({
        input: val,
        hashed: hashPassword(val),
        encrypted: encrypt(val)
      });
    } else {
      setCryptInspector({ input: '', hashed: '', encrypted: '' });
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginUsername || !loginPassword) {
      setLoginError('Veuillez remplir tous les champs.');
      return;
    }

    const hashedInput = hashPassword(loginPassword);
    
    // Find matching account
    const matchedAccount = accounts.find(
      acc => acc.username?.toLowerCase() === loginUsername.toLowerCase() && acc.passwordHash === hashedInput
    );

    if (matchedAccount) {
      onLoginSuccess(matchedAccount);
    } else {
      setLoginError('Identifiants incorrects. Veuillez réessayer.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccessMsg('');

    if (!regName || !regUsername || !regPassword) {
      setRegError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    // Check if username already exists
    const exists = accounts.some(acc => acc.username?.toLowerCase() === regUsername.toLowerCase());
    if (exists) {
      setRegError('Ce nom d\'utilisateur est déjà pris.');
      return;
    }

    const finalPasswordHash = hashPassword(regPassword);
    
    const newAccount: UserAccount = {
      id: 'acc_' + Date.now(),
      name: regName,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150`,
      role: regRole,
      subRole: regRole === 'secretariat' ? regSubRole : undefined,
      teacherId: regRole === 'professeur' ? regTeacherId || undefined : undefined,
      username: regUsername.toLowerCase(),
      passwordHash: finalPasswordHash
    };

    onRegisterSuccess(newAccount);
    setRegSuccessMsg('Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
    
    // Reset register states
    setLoginUsername(regUsername);
    setLoginPassword('');
    setTimeout(() => {
      setIsRegistering(false);
      setRegSuccessMsg('');
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans transition-colors duration-200">
      
      {/* LEFT SIDE: Decorative & Brand Section */}
      <div className="md:w-5/12 bg-slate-900 dark:bg-zinc-900 text-white flex flex-col justify-between p-8 md:p-12 relative overflow-hidden">
        {/* Ambient background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -ml-20 -mb-20" />
        
        {/* Brand Header */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
            <School className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white block">EduManage</span>
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Espace Académique Sécurisé</span>
          </div>
        </div>

        {/* Dynamic educational motivation / highlights */}
        <div className="my-12 space-y-6 relative z-10">
          <h2 className="text-2xl md:text-3xl font-extrabold leading-tight text-zinc-100">
            Simplifiez la gestion scolaire au quotidien.
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">
            Un système complet intégrant les notes scolaires, le suivi des présences, la gestion du personnel de soutien, et la comptabilité.
          </p>

          <div className="space-y-4 pt-4">
            <div className="flex items-start gap-3">
              <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-md mt-0.5">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-200">Base de données autonome</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">S'installe, s'initialise et se synchronise automatiquement sur le stockage de votre appareil.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1 bg-blue-500/20 text-blue-400 rounded-md mt-0.5">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-200">Cryptographie locale avancée</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Tous les mots de passe sont encodés et hashés en SHA-256 avant stockage.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info showing database indicator */}
        <div className="border-t border-zinc-800 pt-4 flex items-center justify-between text-xs text-zinc-500 relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Base Active (localStorage)</span>
          </div>
          <span>v2.1.0-secure</span>
        </div>
      </div>

      {/* RIGHT SIDE: Interactive Login/Register Form Section */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative">
        <div className="w-full max-w-md space-y-6">
          
          <AnimatePresence mode="wait">
            {!isRegistering ? (
              /* LOGIN FORM */
              <motion.div
                key="login-form-key"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 space-y-6"
              >
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-50">Se connecter</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Entrez vos identifiants scolaires pour accéder à votre espace de travail.
                  </p>
                </div>

                {loginError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                      Nom d'utilisateur
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="text"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder="Ex: admin, lucie, robert"
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-sm text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                        id="login-username"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                        Mot de passe
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[11px] text-blue-600 hover:underline font-semibold"
                      >
                        {showPassword ? 'Masquer' : 'Afficher'}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-sm text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                        id="login-password"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                    id="login-submit-btn"
                  >
                    Se connecter
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="text-center">
                  <button
                    onClick={() => setIsRegistering(true)}
                    className="text-xs text-blue-600 hover:underline font-semibold flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Créer un nouveau compte utilisateur
                  </button>
                </div>

              </motion.div>
            ) : (
              /* REGISTRATION FORM */
              <motion.div
                key="register-form-key"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 space-y-6"
              >
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-emerald-500" />
                    Créer un compte
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Les mots de passe saisis sont chiffrés et hashés localement.
                  </p>
                </div>

                {regError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-600 dark:text-rose-400">
                    {regError}
                  </div>
                )}

                {regSuccessMsg && (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{regSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                      Nom complet
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Ex: M. Luc Besson"
                      className="w-full px-3.5 py-1.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-sm text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Identifiant
                      </label>
                      <input
                        type="text"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="Ex: lucb"
                        className="w-full px-3.5 py-1.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-sm text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Rôle
                      </label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value as any)}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-xs text-slate-800 dark:text-zinc-100 font-semibold focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="directeur">Directeur</option>
                        <option value="secretariat">Secrétariat</option>
                        <option value="professeur">Professeur</option>
                      </select>
                    </div>
                  </div>

                  {regRole === 'secretariat' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Sous-rôle
                      </label>
                      <select
                        value={regSubRole}
                        onChange={(e) => setRegSubRole(e.target.value as any)}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-xs text-slate-800 dark:text-zinc-100 font-semibold"
                      >
                        <option value="secretaire">Secrétaire général</option>
                        <option value="caissiere">Caissière principale</option>
                        <option value="rh">Ressources Humaines (RH)</option>
                        <option value="receptionniste">Réceptionniste</option>
                      </select>
                    </div>
                  )}

                  {regRole === 'professeur' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Lier au profil Enseignant
                      </label>
                      <select
                        value={regTeacherId}
                        onChange={(e) => setRegTeacherId(e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-xs text-slate-800 dark:text-zinc-100 font-semibold"
                      >
                        <option value="">-- Sélectionner un enseignant --</option>
                        {teachers.map(t => (
                          <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => handleInspectPasswordChange(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-1.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-xl text-sm text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  {/* Realtime Crypto Inspector (Visualizer) */}
                  {cryptInspector.input && (
                    <div className="bg-slate-50 dark:bg-zinc-950 p-3 rounded-xl border border-slate-100 dark:border-zinc-850 space-y-2 text-[10px] font-mono">
                      <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Inspecteur Cryptographique de Sécurité</span>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 text-slate-600 dark:text-zinc-400">
                        <div>
                          <span className="font-bold text-slate-700 dark:text-zinc-300 block mb-0.5">1. Saisie Claire :</span>
                          <span className="bg-slate-200/50 dark:bg-zinc-900 px-1.5 py-0.5 rounded text-slate-500">{cryptInspector.input}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-700 dark:text-zinc-300 block mb-0.5">2. Chiffrement local (XOR/Base64) :</span>
                          <span className="bg-amber-100/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded block truncate">{cryptInspector.encrypted}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-700 dark:text-zinc-300 block mb-0.5">3. Hachage à sens unique (SHA-256) :</span>
                          <span className="bg-emerald-100/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded block truncate">{cryptInspector.hashed}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsRegistering(false)}
                      className="flex-1 py-2 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Créer le compte
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>



        </div>
      </div>

    </div>
  );
}
