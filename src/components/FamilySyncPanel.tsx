import React, { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Shield, Key, CheckCircle, RefreshCw, UserCheck, Users, HelpCircle, LogOut, ArrowRight, UserPlus, Info } from 'lucide-react';

interface FamilySyncPanelProps {
  currentProfile: string;
  onProfileChange: (profile: string) => void;
  // Supabase auth interaction helpers
  userId: string | null;
  userEmail: string | null;
  onAuthSuccess: (email: string, id: string) => void;
  onSignOut: () => void;
}

export default function FamilySyncPanel({
  currentProfile,
  onProfileChange,
  userId,
  userEmail,
  onAuthSuccess,
  onSignOut
}: FamilySyncPanelProps) {
  const isSyncReady = isSupabaseConfigured();
  
  // Tab within Auth
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Simulated Profiles for sandbox mode testing
  const sandboxProfiles = [
    { name: 'Papa', role: 'Administrateur', bg: 'bg-blue-600', text: 'text-white' },
    { name: 'Maman', role: 'Planificateur', bg: 'bg-emerald-600', text: 'text-white' },
    { name: 'Petit frère', role: 'Membre', bg: 'bg-amber-500', text: 'text-white' },
    { name: 'Sœur', role: 'Membre', bg: 'bg-indigo-600', text: 'text-white' },
  ];

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    if (isSyncReady && supabase) {
      // Real Supabase Actions
      try {
        if (authMode === 'login') {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (error) throw error;
          if (data.user) {
            onAuthSuccess(data.user.email || email, data.user.id);
            setSuccessMsg('Connexion réussie via Supabase !');
          }
        } else {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
          });
          if (error) throw error;
          if (data.user) {
            setSuccessMsg('Inscription réussie ! Veuillez vérifier vos e-mails de confirmation.');
          }
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.message || "Erreur d'authentification Supabase");
      } finally {
        setLoading(false);
      }
    } else {
      // Sandboxed Local Auth Simulation
      setTimeout(() => {
        if (authMode === 'login') {
          onAuthSuccess(email, 'local-user-' + email.split('@')[0]);
          setSuccessMsg('Connecté en mode Sandbox local DADAY !');
        } else {
          setSuccessMsg('Simulation d\'inscription réussie ! Vous pouvez vous connecter maintenant.');
          setAuthMode('login');
        }
        setLoading(false);
      }, 700);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-6" id="family-sync-panel-root">
      {/* Header Info Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
        <div className="flex items-start space-x-3">
          <div className={`p-2 rounded-xl mt-0.5 ${isSyncReady ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">Statut de la base de données</h4>
            <p className="text-xs text-gray-500 mt-0.5">
              {isSyncReady 
                ? 'Connecté en temps réel avec votre instance Supabase cloud.' 
                : 'Mode local intelligent (aucune clé configurée). Activé et fonctionnel.'}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white-75 border">
          {isSyncReady ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span className="text-emerald-700">Supabase Cloud Sync</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
              <span className="text-blue-700">Simulateur Local DADAY</span>
            </>
          )}
        </div>
      </div>

      {/* Select active profile / simulate family */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm font-bold text-gray-900">Profils de la Famille</h4>
          </div>
          <button 
            onClick={() => setShowHelp(!showHelp)} 
            className="text-xs text-gray-400 hover:text-blue-600 flex items-center space-x-1 font-medium"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Comment ça marche ?</span>
          </button>
        </div>

        {showHelp && (
          <div className="text-xs text-gray-600 bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 space-y-2 leading-relaxed">
            <p><strong>Partage Familial DADAY :</strong></p>
            <p>1. <b>Mode local DADAY</b> : Vous permet de tester instantanément l'application multi-comptes sans configurer de base de données. Sélectionnez simplement un membre ci-dessous de "Papa", "Maman" ou "Petit frère" pour voir comment les rendez-vous, budgets, repas et sorties s'alternent de manière fluide !</p>
            <p>2. <b>Mode Supabase Réel</b> : En injectant vos variables <code className="bg-gray-100 px-1 py-0.5 rounded text-rose-600">VITE_SUPABASE_URL</code> et <code className="bg-gray-100 px-1 py-0.5 rounded text-rose-600">VITE_SUPABASE_ANON_KEY</code> dans votre environnement, l'authentification et la synchronisation en temps réel s'activeront automatiquement avec votre cloud de production commercialisable !</p>
          </div>
        )}

        <p className="text-xs text-gray-500">
          Changer d'utilisateur pour filtrer instantanément, participer ou gérer les rôles :
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {sandboxProfiles.map((p) => {
            const isSelected = currentProfile === p.name;
            return (
              <button
                key={p.name}
                onClick={() => onProfileChange(p.name)}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between h-20 ${
                  isSelected 
                    ? 'border-blue-600 ring-2 ring-blue-600/10 bg-blue-50/20' 
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg ${p.bg} ${p.text} flex items-center justify-center text-[10px] font-bold`}>
                  {p.name.charAt(0)}
                </span>
                <div>
                  <p className="text-xs font-bold text-gray-900 leading-tight">{p.name}</p>
                  <p className="text-[10px] text-gray-400 font-medium">{p.role}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Account view / Signin signup panel */}
      <div className="border-t border-gray-150 pt-5">
        {userId ? (
          /* Logged In State */
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-emerald-50/35 p-4 rounded-2xl border border-emerald-100/60">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-500 text-white rounded-xl">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Session active</p>
                <p className="text-sm font-bold text-gray-900 truncate max-w-xs">{userEmail}</p>
                <p className="text-[10px] text-emerald-700">Profil synchronisé : <b>{currentProfile}</b></p>
              </div>
            </div>

            <button
              onClick={onSignOut}
              className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-red-600 transition-all flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Se déconnecter</span>
            </button>
          </div>
        ) : (
          /* Sign In Form */
          <div className="space-y-4 max-w-md">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-gray-900 flex items-center space-x-1.5">
                <Key className="w-4 h-4 text-blue-600" />
                <span>Accès Espace Co-Utilisateurs ({authMode === 'login' ? 'Connexion' : 'Créer un Compte'})</span>
              </h4>
              
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                className="text-xs text-blue-600 hover:text-blue-700 font-bold"
              >
                {authMode === 'login' ? 'Créer un compte' : 'Se connecter'}
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-normal">
              Connectez-vous pour isoler vos tables du reste du monde et garantir votre sécurité.
            </p>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Adresse e-mail familiale"
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mot de passe"
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg font-medium">
                  {errorMsg}
                </p>
              )}

              {successMsg && (
                <p className="text-xs text-emerald-600 bg-emerald-50 p-2 rounded-lg font-medium">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : authMode === 'login' ? (
                  <>
                    <span>Se connecter à DADAY</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>S'enregistrer sur le Cloud</span>
                    <UserPlus className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
