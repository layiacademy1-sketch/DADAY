import React, { useState, useEffect } from 'react';
import { 
  BudgetItem, 
  RendezVousItem, 
  MealItem, 
  ProjectItem, 
  OutingItem 
} from './types';
import { localDb } from './lib/supabase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  setDoc, 
  doc, 
  deleteDoc 
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from './lib/firebase';

// Icons
import { 
  Building2, 
  Sparkles, 
  Calendar, 
  Utensils, 
  Briefcase, 
  Ticket, 
  Home, 
  TrendingUp, 
  ShieldCheck, 
  Users, 
  Menu, 
  X, 
  Plus, 
  ClipboardCheck, 
  Compass,
  ArrowUpRight,
  Calculator,
  UserCheck
} from 'lucide-react';

// Components
import BudgetTab from './components/BudgetTab';
import RendezVousTab from './components/RendezVousTab';
import RepasTab from './components/RepasTab';
import ProjetTab from './components/ProjetTab';
import SortiesTab from './components/SortiesTab';
import FamilySyncPanel from './components/FamilySyncPanel';

// Default preloaded mock data to populate if first execution or empty state
const initialBudgets: BudgetItem[] = [
  { id: 'b1', category: 'prelevement', name: 'Loyer Mensuel', amount: 950.00, date: '2026-06-05', description: 'Prélèvement automatique de la Banque Populaire', paid: true },
  { id: 'b2', category: 'facture', name: 'Facture Électricité', amount: 134.20, date: '2026-06-12', description: 'Régularisation EDF annuelle', paid: false },
  { id: 'b3', category: 'dette', name: 'Remboursement Maman', amount: 60.00, date: '2026-06-25', description: 'Achat cadeau commun anniversaire Lucas', paid: false },
];

const initialRendezVous: RendezVousItem[] = [
  { id: 'r1', title: 'RDV Dentiste Lucas', date: '2026-06-15', hour: '14:30', location: 'Cabinet Médical Centre Ville', description: 'Visite de contrôle pour le petit frère.', person: 'Petit frère', reminder: '1 heure avant', status: 'upcoming' },
  { id: 'r2', title: 'Réunion Parents d’Élèves', date: '2026-06-08', hour: '19:00', location: 'Réfectoire de l’école primaire', description: 'Préparation de la fête de fin d’année avec les professeurs.', person: 'Maman', reminder: '1 jour avant', status: 'upcoming' },
  { id: 'r3', title: 'Contrôle Technique Voiture', date: '2026-06-04', hour: '08:15', location: 'Garage Peugeot Autoroute', description: 'Apporter la carte grise et la trousse de secours.', person: 'Papa', reminder: '30 minutes avant', status: 'upcoming' },
];

const initialMeals: MealItem[] = [
  { id: 'm1', day: 'Lundi', mealType: 'dinner', name: 'Lasagnes Maison Bolognese', ingredients: 'Feuilles de lasagnes, Bœuf haché, Purée de tomates, Fromage râpé', note: 'Préchauffer à 180°C pendant 35 min' },
  { id: 'm2', day: 'Mardi', mealType: 'dinner', name: 'Salade César au Poulet', ingredients: 'Salade romaine, Poulet rôti, Parmesan, Sauce césar, Pain grillé', note: 'Repas léger de milieu de semaine' },
  { id: 'm3', day: 'Mercredi', mealType: 'lunch', name: 'Galettes de blé noir jambon/œuf', ingredients: 'Farine de sarrasin, Jambon blanc, Œufs bio, Beurre salé', note: 'C’est le rendez-vous breton du mercredi' },
  { id: 'm4', day: 'Jeudi', mealType: 'dinner', name: 'Pavé de Saumon Teriyaki & Riz', ingredients: 'Filets de saumon, Sauce teriyaki, Riz blanc basmati, Graines de sésame', note: 'Prêt en 15 minutes à la poêle' },
];

const initialProjects: ProjectItem[] = [
  { 
    id: 'p1', 
    name: 'Rénovation de la terrasse en bois', 
    description: 'Poncer les lames restantes, installer les éclairages solaires et lasurer pour la saison d’été.', 
    startDate: '2026-06-01', 
    endDate: '2026-06-20', 
    priority: 'high', 
    status: 'inprogress', 
    tasks: [
      { id: 't1', title: 'Acheter les vis inox et la lasure', completed: true },
      { id: 't2', title: 'Nettoyage haute pression', completed: true },
      { id: 't3', title: 'Remplacer les 3 lames abîmées', completed: false },
      { id: 't4', title: 'Passer les deux couches de vernis / finitions', completed: false },
    ]
  },
  {
    id: 'p2',
    name: 'Organisation vacances Corse',
    description: 'Comparer les traversées de ferries, réserver la villa à Porto-Vecchio et rédiger la liste des activités.',
    startDate: '2026-05-15',
    endDate: '2026-06-30',
    priority: 'medium',
    status: 'inprogress',
    tasks: [
      { id: 't5', title: 'Vérifier la validité des pièces d\'identité', completed: true },
      { id: 't6', title: 'Réserver les billets de bateau aller-retour', completed: false },
    ]
  }
];

const initialOutings: OutingItem[] = [
  { id: 'o1', name: 'Pique-nique & Vélo en Forêt', date: '2026-06-07', hour: '11:00', location: 'Forêt de Fontainebleau', budget: 25.00, participants: 'Toute la famille', note: 'Chacun prend son vélo, maman s’occupe des sandwichs poulet et petites tartelettes.', status: 'planned' },
  { id: 'o2', name: 'Après-midi au Parc de trampoline', date: '2026-06-14', hour: '14:00', location: 'Trampoline Park Arena', budget: 45.00, participants: 'Maman, Petit frère', note: 'Chaussettes antidérapantes obligatoires pour les sauts !', status: 'planned' },
  { id: 'o3', name: 'Cinéma - Sortie du grand film d’animation', date: '2026-06-01', hour: '17:30', location: 'Pathé multiplexe national', budget: 40.00, participants: 'Papa, Sœur', note: 'Réservé en ligne via carte d’abonnement.', status: 'done' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentProfile, setCurrentProfile] = useState<string>('Papa');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication State (Sandbox & Real Supabase check)
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Main entity states
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [rendezVous, setRendezVous] = useState<RendezVousItem[]>([]);
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [outings, setOutings] = useState<OutingItem[]>([]);

  // Toast / Status System
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 1. Initial Listen to Firebase Auth and Restore session if any
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        setUserEmail(user.email);
        localStorage.setItem('daday_user_id', user.uid);
        localStorage.setItem('daday_user_email', user.email || '');
      } else {
        setUserId(null);
        setUserEmail(null);
        localStorage.removeItem('daday_user_id');
        localStorage.removeItem('daday_user_email');
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Update local storage helper on modifications
  const persist = (key: string, data: any) => {
    localDb.set(key, data);
  };

  const triggerToast = (text: string) => {
    setToastMessage(text);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // 2. Live Sync for Budgets (Firebase Firestore snapshot listener)
  useEffect(() => {
    if (!userId) {
      const loaded = localDb.get<BudgetItem[]>('budgets', initialBudgets);
      setBudgets(loaded);
      return;
    }

    const q = query(collection(db, 'budgets'), where('user_id', '==', userId));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: BudgetItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as BudgetItem);
        });
        setBudgets(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'budgets');
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // 3. Live Sync for Rendez-Vous
  useEffect(() => {
    if (!userId) {
      const loaded = localDb.get<RendezVousItem[]>('rendezvous', initialRendezVous);
      setRendezVous(loaded);
      return;
    }

    const q = query(collection(db, 'rendezvous'), where('user_id', '==', userId));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: RendezVousItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as RendezVousItem);
        });
        setRendezVous(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'rendezvous');
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // 4. Live Sync for Meals
  useEffect(() => {
    if (!userId) {
      const loaded = localDb.get<MealItem[]>('meals', initialMeals);
      setMeals(loaded);
      return;
    }

    const q = query(collection(db, 'meals'), where('user_id', '==', userId));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: MealItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as MealItem);
        });
        setMeals(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'meals');
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // 5. Live Sync for Projects
  useEffect(() => {
    if (!userId) {
      const loaded = localDb.get<ProjectItem[]>('projects', initialProjects);
      setProjects(loaded);
      return;
    }

    const q = query(collection(db, 'projects'), where('user_id', '==', userId));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: ProjectItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as ProjectItem);
        });
        setProjects(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'projects');
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // 6. Live Sync for Outings
  useEffect(() => {
    if (!userId) {
      const loaded = localDb.get<OutingItem[]>('outings', initialOutings);
      setOutings(loaded);
      return;
    }

    const q = query(collection(db, 'outings'), where('user_id', '==', userId));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: OutingItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as OutingItem);
        });
        setOutings(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'outings');
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // --- ACTIONS: BUDGET ---
  const handleAddBudget = async (itemData: Omit<BudgetItem, 'id'>) => {
    const newId = 'b-' + Math.random().toString(36).substring(2, 9);
    const newItem: BudgetItem = {
      ...itemData,
      id: newId,
      user_id: userId || undefined
    };

    if (userId) {
      try {
        await setDoc(doc(db, 'budgets', newId), newItem);
        triggerToast('Option de budget enregistrée sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `budgets/${newId}`);
      }
    } else {
      const updated = [...budgets, newItem];
      setBudgets(updated);
      persist('budgets', updated);
      triggerToast('Option de budget enregistrée localement !');
    }
  };

  const handleUpdateBudget = async (updatedItem: BudgetItem) => {
    if (userId) {
      try {
        await setDoc(doc(db, 'budgets', updatedItem.id), updatedItem);
        triggerToast('Budget mis à jour sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `budgets/${updatedItem.id}`);
      }
    } else {
      const updated = budgets.map(item => item.id === updatedItem.id ? updatedItem : item);
      setBudgets(updated);
      persist('budgets', updated);
      triggerToast('Budget mis à jour localement !');
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (userId) {
      try {
        await deleteDoc(doc(db, 'budgets', id));
        triggerToast('Budget supprimé du Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `budgets/${id}`);
      }
    } else {
      const updated = budgets.filter(item => item.id !== id);
      setBudgets(updated);
      persist('budgets', updated);
      triggerToast('Budget supprimé localement !');
    }
  };

  // --- ACTIONS: RENDEZ-VOUS ---
  const handleAddRendezVous = async (itemData: Omit<RendezVousItem, 'id'>) => {
    const newId = 'r-' + Math.random().toString(36).substring(2, 9);
    const newItem: RendezVousItem = {
      ...itemData,
      id: newId,
      user_id: userId || undefined
    };

    if (userId) {
      try {
        await setDoc(doc(db, 'rendezvous', newId), newItem);
        triggerToast('Rendez-vous enregistré sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `rendezvous/${newId}`);
      }
    } else {
      const updated = [...rendezVous, newItem];
      setRendezVous(updated);
      persist('rendezvous', updated);
      triggerToast('Rendez-vous ajouté !');
    }
  };

  const handleUpdateRendezVous = async (updatedItem: RendezVousItem) => {
    if (userId) {
      try {
        await setDoc(doc(db, 'rendezvous', updatedItem.id), updatedItem);
        triggerToast('Rendez-vous mis à jour sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `rendezvous/${updatedItem.id}`);
      }
    } else {
      const updated = rendezVous.map(item => item.id === updatedItem.id ? updatedItem : item);
      setRendezVous(updated);
      persist('rendezvous', updated);
      triggerToast('Profil de rendez-vous mis à jour !');
    }
  };

  const handleDeleteRendezVous = async (id: string) => {
    if (userId) {
      try {
        await deleteDoc(doc(db, 'rendezvous', id));
        triggerToast('Rendez-vous supprimé du Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `rendezvous/${id}`);
      }
    } else {
      const updated = rendezVous.filter(item => item.id !== id);
      setRendezVous(updated);
      persist('rendezvous', updated);
      triggerToast('Rendez-vous supprimé !');
    }
  };

  // --- ACTIONS: REPAS ---
  const handleAddMeal = async (itemData: Omit<MealItem, 'id'>) => {
    const newId = 'm-' + Math.random().toString(36).substring(2, 9);
    const newItem: MealItem = {
      ...itemData,
      id: newId,
      user_id: userId || undefined
    };

    if (userId) {
      try {
        await setDoc(doc(db, 'meals', newId), newItem);
        triggerToast('Repas enregistré sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `meals/${newId}`);
      }
    } else {
      const updated = [...meals, newItem];
      setMeals(updated);
      persist('meals', updated);
      triggerToast('Repas programmé !');
    }
  };

  const handleUpdateMeal = async (updatedItem: MealItem) => {
    if (userId) {
      try {
        await setDoc(doc(db, 'meals', updatedItem.id), updatedItem);
        triggerToast('Menu mis à jour sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `meals/${updatedItem.id}`);
      }
    } else {
      const updated = meals.map(item => item.id === updatedItem.id ? updatedItem : item);
      setMeals(updated);
      persist('meals', updated);
      triggerToast('Menu modifié !');
    }
  };

  const handleDeleteMeal = async (id: string) => {
    if (userId) {
      try {
        await deleteDoc(doc(db, 'meals', id));
        triggerToast('Repas retiré du Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `meals/${id}`);
      }
    } else {
      const updated = meals.filter(item => item.id !== id);
      setMeals(updated);
      persist('meals', updated);
      triggerToast('Repas retiré de l’agenda !');
    }
  };

  // --- ACTIONS: PROJET ---
  const handleAddProject = async (itemData: Omit<ProjectItem, 'id'>) => {
    const newId = 'p-' + Math.random().toString(36).substring(2, 9);
    const newItem: ProjectItem = {
      ...itemData,
      id: newId,
      user_id: userId || undefined
    };

    if (userId) {
      try {
        await setDoc(doc(db, 'projects', newId), newItem);
        triggerToast('Projet enregistré sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `projects/${newId}`);
      }
    } else {
      const updated = [...projects, newItem];
      setProjects(updated);
      persist('projects', updated);
      triggerToast('Nouveau projet familial initié !');
    }
  };

  const handleUpdateProject = async (updatedItem: ProjectItem) => {
    if (userId) {
      try {
        await setDoc(doc(db, 'projects', updatedItem.id), updatedItem);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `projects/${updatedItem.id}`);
      }
    } else {
      const updated = projects.map(item => item.id === updatedItem.id ? updatedItem : item);
      setProjects(updated);
      persist('projects', updated);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (userId) {
      try {
        await deleteDoc(doc(db, 'projects', id));
        triggerToast('Projet supprimé du Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    } else {
      const updated = projects.filter(item => item.id !== id);
      setProjects(updated);
      persist('projects', updated);
      triggerToast('Projet retiré !');
    }
  };

  // --- ACTIONS: SORTIES ---
  const handleAddOuting = async (itemData: Omit<OutingItem, 'id'>) => {
    const newId = 'o-' + Math.random().toString(36).substring(2, 9);
    const newItem: OutingItem = {
      ...itemData,
      id: newId,
      user_id: userId || undefined
    };

    if (userId) {
      try {
        await setDoc(doc(db, 'outings', newId), newItem);
        triggerToast('Sortie enregistrée sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `outings/${newId}`);
      }
    } else {
      const updated = [...outings, newItem];
      setOutings(updated);
      persist('outings', updated);
      triggerToast('L’animation de famille est planifiée !');
    }
  };

  const handleUpdateOuting = async (updatedItem: OutingItem) => {
    if (userId) {
      try {
        await setDoc(doc(db, 'outings', updatedItem.id), updatedItem);
        triggerToast('Sortie mise à jour sur le Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `outings/${updatedItem.id}`);
      }
    } else {
      const updated = outings.map(item => item.id === updatedItem.id ? updatedItem : item);
      setOutings(updated);
      persist('outings', updated);
      triggerToast('Sortie modifiée !');
    }
  };

  const handleDeleteOuting = async (id: string) => {
    if (userId) {
      try {
        await deleteDoc(doc(db, 'outings', id));
        triggerToast('Sortie supprimée du Cloud !');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `outings/${id}`);
      }
    } else {
      const updated = outings.filter(item => item.id !== id);
      setOutings(updated);
      persist('outings', updated);
      triggerToast('Sortie annulée / retirée !');
    }
  };

  // --- HANDLERS: USER AUTH ---
  const handleAuthSuccess = (email: string, id: string) => {
    setUserId(id);
    setUserEmail(email);
    localStorage.setItem('daday_user_id', id);
    localStorage.setItem('daday_user_email', email);
    triggerToast(`Bienvenue, ${email.split('@')[0]} !`);
  };

  const handleSignOut = () => {
    signOut(auth)
      .then(() => {
        setUserId(null);
        setUserEmail(null);
        localStorage.removeItem('daday_user_id');
        localStorage.removeItem('daday_user_email');
        triggerToast('Déconnexion réussie.');
      })
      .catch((err) => console.error(err));
  };

  // --- STATS FOR HOME DASHBOARD ---
  const totalBillsCount = budgets.filter(b => !b.paid).length;
  const totalBillsAmount = budgets.filter(b => !b.paid).reduce((sum, b) => sum + b.amount, 0);
  
  const upcomingAppointments = rendezVous
    .filter(r => r.status === 'upcoming')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  const activeProjectsCount = projects.filter(p => p.status !== 'completed').length;
  const plannedOutings = outings.filter(o => o.status === 'planned');

  // Find next meal (today's dinner if existing)
  const todayName = new Date().toLocaleDateString('fr-FR', { weekday: 'long' });
  const todayNameCapitalized = todayName.charAt(0).toUpperCase() + todayName.slice(1);
  const todaysMeal = meals.find(m => m.day === todayNameCapitalized && m.mealType === 'dinner') || meals[0];

  const navigationItems = [
    { id: 'dashboard', label: 'Espace Accueil', icon: <Home className="w-5 h-5" /> },
    { id: 'budget', label: 'Finances & Budget', icon: <Calculator className="w-5 h-5" /> },
    { id: 'rendezvous', label: 'Rendez-vous', icon: <Calendar className="w-5 h-5" /> },
    { id: 'repas', label: 'Menus de la Semaine', icon: <Utensils className="w-5 h-5" /> },
    { id: 'projet', label: 'Projets de Famille', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'sorties', label: 'Sorties & Loisirs', icon: <Ticket className="w-5 h-5" /> },
    { id: 'family-sync', label: 'Partage & Synchro', icon: <Users className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col font-sans text-gray-800" id="daday-app-container">
      {/* Mini notification banner if user is not authenticated on Firebase */}
      {!userId && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs text-center py-2 px-4 shadow-sm flex items-center justify-center space-x-2" id="sandbox-alert-banner">
          <Sparkles className="w-4 h-4 text-blue-200" />
          <span><b>Mode Sandbox Actif</b> : Testez l'application de famille à 100% avec notre simulateur de comptes !</span>
          <button 
            onClick={() => setActiveTab('family-sync')} 
            className="underline hover:text-blue-100 font-bold ml-1"
          >
            Ajuster profils &rarr;
          </button>
        </div>
      )}

      {/* Main Premium Navbar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-xs" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs">
                D
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-blue-900 block leading-none select-none">DADAY</span>
                <span className="text-[9px] text-gray-400 font-medium uppercase tracking-widest block mt-0.5">Home Organizer</span>
              </div>
            </div>

            {/* Micro widget Profile Info Desktop */}
            <div className="hidden md:flex items-center space-x-4">
              <div 
                onClick={() => setActiveTab('family-sync')}
                className="flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 py-1.5 px-3 rounded-full cursor-pointer transition-all border border-gray-200"
              >
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {currentProfile.charAt(0)}
                </div>
                <span className="text-xs font-bold text-gray-700">Profil : {currentProfile}</span>
                <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded-full uppercase">Chef</span>
              </div>

              {userId ? (
                <div className="bg-emerald-50 text-emerald-700 py-1.5 px-3 rounded-full border border-emerald-200 text-xs font-semibold flex items-center space-x-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="inline-block max-w-[120px] truncate">{userEmail}</span>
                </div>
              ) : (
                <button
                  onClick={() => setActiveTab('family-sync')}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-1.5 rounded-full text-xs font-bold transition-all border border-blue-150"
                >
                  Se connecter
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 focus:outline-none transition-all"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white py-3 px-4 space-y-1.5 shadow-lg absolute w-full left-0 transition-all">
            {navigationItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}

            {/* Small Quick-switch user inside mobile menu */}
            <div className="border-t border-gray-100 pt-3 mt-3 flex justify-between items-center px-2">
              <span className="text-xs font-bold text-gray-400">Profil : {currentProfile}</span>
              <button
                onClick={() => {
                  setActiveTab('family-sync');
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-blue-600 font-bold"
              >
                Changer de profil
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Structural Body */}
      <div className="flex-grow flex max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6" id="main-content-layout">
        {/* Desktop Left Sidebar Router */}
        <aside className="hidden md:block w-64 flex-shrink-0" id="desktop-sidebar">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-1 sticky top-24 shadow-xs">
            <span className="px-3 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block mb-3">
              Mon Espace DADAY
            </span>

            {navigationItems.map(item => {
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-6 border-t border-gray-100 mt-6" />

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-150 text-center">
              <p className="text-[10px] text-gray-400 font-medium">Connecté pour :</p>
              <p className="text-xs font-black text-blue-900 mt-0.5">Famille {currentProfile}</p>
            </div>
          </div>
        </aside>

        {/* Outer Dashboard/Tab Panel Output */}
        <main className="flex-grow" id="main-tab-viewport">
          {/* TOAST NOTIFICATIONS */}
          {showToast && (
            <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl border border-gray-800 flex items-center space-x-2 animate-bounce">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Render Active View */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6" id="dashboard-space">
              
              {/* Hero header greeting and status */}
              <div className="bg-gradient-to-br from-blue-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xs border border-blue-950/20">
                {/* Background ambient lighting */}
                <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
                <div className="absolute left-1/3 bottom-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-white/10 text-blue-200">
                      <Compass className="w-3.5 h-3.5" />
                      <span>TABLEAU DE BORD DADAY</span>
                    </div>
                  </div>

                  {/* Date badge */}
                  <div className="bg-white/10 p-4 rounded-xl border border-white/10 max-w-xs">
                    <p className="text-[10px] font-bold uppercase text-blue-300">Aujourd'hui</p>
                    <p className="text-sm font-bold mt-1">
                      {new Date().toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </p>
                    <p className="text-[10px] text-gray-400 font-medium">DADAY premium actif</p>
                  </div>
                </div>
              </div>

              {/* Bento grid layout widgets dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="dashboard-bento">
                
                {/* Widget Budget Summary */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="p-3 bg-red-50 text-red-600 rounded-xl">
                        <TrendingUp className="w-6 h-6" />
                      </span>
                      <button 
                        onClick={() => setActiveTab('budget')} 
                        className="text-xs text-blue-600 font-bold hover:underline inline-flex items-center"
                      >
                        Gérer <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mt-4">Échéances Légères</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Vous avez {totalBillsCount} éléments budgétaires en attente de paiement familial.
                    </p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/60 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-bold block">Total en attente</span>
                      <span className="text-lg font-bold text-rose-600 block">{totalBillsAmount.toFixed(2)} €</span>
                    </div>
                    <span className="bg-rose-50 text-rose-700 font-bold text-[10px] px-2.5 py-1 rounded-full border border-rose-200">
                      Action requise
                    </span>
                  </div>
                </div>

                {/* Widget Next Meal */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                        <Utensils className="w-6 h-6" />
                      </span>
                      <button 
                        onClick={() => setActiveTab('repas')} 
                        className="text-xs text-blue-600 font-bold hover:underline inline-flex items-center"
                      >
                        Semainier <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mt-4">Menu du Jour 🍎</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Le menu prévu pour ce soir est programmé à la maison.
                    </p>
                  </div>

                  {todaysMeal ? (
                    <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100/30">
                      <span className="text-[10px] text-amber-800 font-bold uppercase">Dîner : {todaysMeal.day}</span>
                      <p className="text-sm font-bold text-gray-950 leading-tight mt-1">{todaysMeal.name}</p>
                      <p className="text-[10px] text-gray-500 line-clamp-1 mt-1 truncate">Ingrédients: {todaysMeal.ingredients || 'non spéficié'}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-450 italic">Aucun repas planifié pour le moment.</p>
                  )}
                </div>

                {/* Widget Projects progress */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Briefcase className="w-6 h-6" />
                      </span>
                      <button 
                        onClick={() => setActiveTab('projet')} 
                        className="text-xs text-blue-600 font-bold hover:underline inline-flex items-center"
                      >
                        Projets <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mt-4">Projets en cours</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Vous organisez actuellement {activeProjectsCount} projets de maison actifs.
                    </p>
                  </div>

                  <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-blue-900">Mise au propre</span>
                      <span className="text-[10px] text-gray-500 block">Checklists interactives prêtes</span>
                    </div>
                    <span className="bg-blue-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-full uppercase">
                      Actif
                    </span>
                  </div>
                </div>

              </div>

              {/* Grid 2 slots for Appointements vs Outings */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Upcoming appointments list */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span>Rendez-vous à venir</span>
                    </h3>
                    <button 
                      onClick={() => setActiveTab('rendezvous')} 
                      className="text-xs text-blue-600 hover:underline font-bold"
                    >
                      Voir tous ({rendezVous.length})
                    </button>
                  </div>

                  {upcomingAppointments.length === 0 ? (
                    <p className="text-xs text-gray-400 italic text-center py-6">Aucun rendez-vous planifié.</p>
                  ) : (
                    <div className="space-y-3">
                      {upcomingAppointments.map(app => (
                        <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-150">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{app.person}</span>
                            <h4 className="text-xs font-bold text-gray-900 leading-tight">{app.title}</h4>
                            <p className="text-[10px] text-gray-500 flex items-center">
                              {new Date(app.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} • à {app.hour}
                            </p>
                          </div>
                          
                          <span className="px-2 py-0.5 rounded-lg text-[10px] bg-white border border-gray-200 font-semibold text-gray-600">
                            {app.status === 'upcoming' ? 'À venir' : 'Fait'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Planned family outings */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                      <Ticket className="w-5 h-5 text-blue-600" />
                      <span>Prochaines sorties programmées</span>
                    </h3>
                    <button 
                      onClick={() => setActiveTab('sorties')} 
                      className="text-xs text-blue-600 hover:underline font-bold"
                    >
                      Organiser ({outings.length})
                    </button>
                  </div>

                  {plannedOutings.length === 0 ? (
                    <div className="p-6 text-center text-gray-400 text-xs">
                      <p>Aucun weekend famille de planifié pour le moment.</p>
                      <button 
                        onClick={() => setActiveTab('sorties')}
                        className="mt-2 text-blue-600 font-bold hover:underline"
                      >
                        Planifier une escapade &rarr;
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {plannedOutings.slice(0, 3).map(out => (
                        <div key={out.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-150">
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-gray-900 leading-tight">{out.name}</h4>
                            <p className="text-[10px] text-gray-500">
                              Le {new Date(out.date).toLocaleDateString('fr-FR')} • {out.hour} • {out.location || 'Lieu libre'}
                            </p>
                          </div>

                          <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-lg border border-green-150">
                            {out.budget > 0 ? `${out.budget}€` : 'Gratuit'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
              
              {/* Marketing commercializable Footer credit design block */}
              <div className="bg-blue-50/45 p-6 rounded-2xl border border-blue-100 text-center flex flex-col items-center space-y-2">
                <span className="p-1 text-blue-600 bg-white rounded-lg border border-blue-100 shadow-xs text-[10px] font-bold font-mono">DADAY CORE ENGINE</span>
                <h4 className="text-xs font-bold text-blue-900">Prêt pour commercialisation & diffusion</h4>
                <p className="text-[11px] text-gray-500 max-w-lg leading-relaxed">
                  Cette application dispose d’une couche d’abstraction moderne permettant de brancher un client Supabase SQL instantané ou de tourner de façon asynchrone sur LocalStorage. Sécurité validée, accessibilité responsive mobile + desktop.
                </p>
              </div>

            </div>
          )}

          {/* BUDGET TAB EXPLAINED */}
          {activeTab === 'budget' && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <Calculator className="w-6 h-6 text-blue-600" />
                    <span>Prélèvements, Factures & Dettes Familiales</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Gérez et suivez le tableau des dépenses de la famille. Marquez les échéances payées en temps réel.
                  </p>
                </div>
              </div>

              <BudgetTab 
                items={budgets}
                onAdd={handleAddBudget}
                onUpdate={handleUpdateBudget}
                onDelete={handleDeleteBudget}
              />
            </div>
          )}

          {/* RENDEZ-VOUS TAB EXPLAINED */}
          {activeTab === 'rendezvous' && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <Calendar className="w-6 h-6 text-blue-600" />
                    <span>Rendez-vous de la Famille</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Gardez à l’œil les rendez-vous professionnels, médicaux et scolaires des membres de votre foyer.
                  </p>
                </div>
              </div>

              <RendezVousTab 
                items={rendezVous}
                onAdd={handleAddRendezVous}
                onUpdate={handleUpdateRendezVous}
                onDelete={handleDeleteRendezVous}
              />
            </div>
          )}

          {/* REPAS TAB EXPLAINED */}
          {activeTab === 'repas' && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <Utensils className="w-6 h-6 text-blue-600" />
                    <span>L’Organisateur de Menus Semaine</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Évitez la question de dernière minute : « Qu’est-ce qu’on mange ce soir ? » Planifiez la nutrition ici.
                  </p>
                </div>
              </div>

              <RepasTab 
                items={meals}
                onAdd={handleAddMeal}
                onUpdate={handleUpdateMeal}
                onDelete={handleDeleteMeal}
              />
            </div>
          )}

          {/* PROJET TAB EXPLAINED */}
          {activeTab === 'projet' && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <Briefcase className="w-6 h-6 text-blue-600" />
                    <span>Projets de Maison & Checklist Active</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Pilotez de grands objectifs, travaux ou préparatifs de vacances avec des checklists interactives co-signées.
                  </p>
                </div>
              </div>

              <ProjetTab 
                items={projects}
                onAdd={handleAddProject}
                onUpdate={handleUpdateProject}
                onDelete={handleDeleteProject}
              />
            </div>
          )}

          {/* SORTIES TAB EXPLAINED */}
          {activeTab === 'sorties' && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <Ticket className="w-6 h-6 text-blue-600" />
                    <span>Planificateur de Sorties & Escapades Famille</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Consultez l'historique des sorties faites, préparez le budget et déterminez les participants.
                  </p>
                </div>
              </div>

              <SortiesTab 
                items={outings}
                onAdd={handleAddOuting}
                onUpdate={handleUpdateOuting}
                onDelete={handleDeleteOuting}
              />
            </div>
          )}

          {/* SYNC PANEL TAB */}
          {activeTab === 'family-sync' && (
            <FamilySyncPanel 
              currentProfile={currentProfile}
              onProfileChange={setCurrentProfile}
              userId={userId}
              userEmail={userEmail}
              onAuthSuccess={handleAuthSuccess}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      {/* Elegant minimalist footer */}
      <footer className="bg-white border-t border-gray-150 py-6" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold tracking-wider text-gray-800">DADAY</span>
            <span>© 2026. Organisateur de Vie de Famille Moderne.</span>
          </div>
          <div className="flex space-x-3">
            <span className="hover:text-blue-600 cursor-pointer">Confidentialité</span>
            <span>•</span>
            <span className="hover:text-blue-600 cursor-pointer">Conditions d’utilisation</span>
            <span>•</span>
            <span 
              onClick={() => setActiveTab('family-sync')}
              className="text-blue-600 hover:underline cursor-pointer font-bold"
            >
              Paramètres de Synchro Cloud
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
