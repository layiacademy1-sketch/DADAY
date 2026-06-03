import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from 'firebase/auth';
import { Shield, Key, CheckCircle, RefreshCw, UserCheck, Users, HelpCircle, LogOut, ArrowRight, UserPlus, Info } from 'lucide-react';

interface FamilySyncPanelProps {
  currentProfile: string;
  onProfileChange: (profile: string) => void;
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

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        onAuthSuccess(result.user.email || 'user@gmail.com', result.user.uid);
        setSuccessMsg('Connexion réussie avec Google (Firebase) !');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Erreur lors de la connexion Google');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (authMode === 'login') {
        const result = await signInWithEmailAndPassword(auth, email, password);
        if (result.user) {
          onAuthSuccess(result.user.email || email, result.user.uid);
          setSuccessMsg('Connexion réussie avec e-mail (Firebase) !');
        }
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (result.user) {
          onAuthSuccess(result.user.email || email, result.user.uid);
          setSuccessMsg('Création de compte réussie avec e-mail (Firebase) !');
        }
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message || '';
      if (err.code === 'auth/invalid-credential') {
        msg = 'Identifiants invalides ou incorrects.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Le mot de passe dot être d’au moins 6 caractères.';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'Cette adresse e-mail est déjà utilisée.';
      }
      setErrorMsg(msg || 'Erreur d’authentification Firebase');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-6" id="family-sync-panel-root">
      {/* Header Info Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-xl mt-0.5 bg-emerald-50 text-emerald-600">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">Statut de la base de données</h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Base de données Firebase Firestore provisionnée et sécurisée en temps réel pour vos finances, agendas, menus, et projets de famille.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white-75 border">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
          <span className="text-emerald-700">Firebase Live DB</span>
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
            <p>1. <b>Filtres des Profils</b> : Sélectionnez simplement "Papa", "Maman", "Petit frère" ou "Sœur" ci-dessous pour changer la personne de référence de l’application.</p>
            <p>2. <b>Mode Firebase Réel</b> : Lorsque vous vous connectez à l'aide de l'Accès Espace Co-Utilisateurs, toutes vos données (budgets, rendez-vous, repas, projets et sorties) sont automatiquement synchronisées en temps réel vers votre instance cloud privée et sécurisée.</p>
          </div>
        )}

        <p className="text-xs text-gray-500">
          Changer d’utilisateur actif pour visualiser et gérer les rôles :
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
                <p className="text-xs text-gray-400">Session active Firebase</p>
                <p className="text-sm font-bold text-gray-900 truncate max-w-xs">{userEmail}</p>
                <p className="text-[10px] text-emerald-700">Profil : <b>{currentProfile}</b></p>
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
              Connectez-vous pour synchroniser et sauvegarder vos tables familiales de manière sécurisée hébergé sur Firebase Firestore.
            </p>

            <div className="space-y-3">
              {/* Google Fast Authentication Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full bg-white hover:bg-gray-50 text-gray-800 font-bold py-2 border border-gray-300 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 shadow-xs cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>S'identifier avec Google (Recommandé)</span>
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink mx-3 text-gray-400 text-[10px] font-bold uppercase">Ou par e-mail</span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Adresse e-mail de la famille"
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
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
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
                      <span>Créer mon compte DADAY</span>
                      <UserPlus className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
