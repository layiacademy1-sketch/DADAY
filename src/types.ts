export type BudgetCategory = 'prelevement' | 'facture' | 'dette';

export interface BudgetItem {
  id: string;
  category: BudgetCategory;
  name: string;
  amount: number;
  date: string;
  description: string;
  paid: boolean;
  created_at?: string;
  user_id?: string;
}

export type RendezVousStatus = 'upcoming' | 'completed' | 'canceled';

export interface RendezVousItem {
  id: string;
  title: string;
  date: string;
  hour: string;
  location: string;
  description: string;
  person: string;
  reminder: string;
  status: RendezVousStatus;
  created_at?: string;
  user_id?: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface MealItem {
  id: string;
  day: string; // e.g., 'Lundi', 'Mardi'...
  mealType: MealType;
  name: string;
  ingredients: string;
  note: string;
  created_at?: string;
  user_id?: string;
}

export type ProjectPriority = 'low' | 'medium' | 'high';
export type ProjectStatus = 'todo' | 'inprogress' | 'completed';

export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  priority: ProjectPriority;
  status: ProjectStatus;
  tasks: ProjectTask[];
  created_at?: string;
  user_id?: string;
}

export type OutingStatus = 'planned' | 'done' | 'canceled';

export interface OutingItem {
  id: string;
  name: string;
  date: string;
  hour: string;
  location: string;
  budget: number;
  participants: string;
  note: string;
  status: OutingStatus;
  created_at?: string;
  user_id?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  color: string;
  avatar?: string;
}
