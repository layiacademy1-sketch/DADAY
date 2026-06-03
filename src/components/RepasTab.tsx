import React, { useState } from 'react';
import { MealItem, MealType } from '../types';
import { Plus, Trash2, Edit2, Coffee, Utensils, Moon, ClipboardList, BookOpen, AlertCircle } from 'lucide-react';

interface RepasTabProps {
  items: MealItem[];
  onAdd: (item: Omit<MealItem, 'id'>) => void;
  onUpdate: (item: MealItem) => void;
  onDelete: (id: string) => void;
}

const DAYS_OF_WEEK = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche'
];

export default function RepasTab({ items, onAdd, onUpdate, onDelete }: RepasTabProps) {
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('Tous');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MealItem | null>(null);

  // Form states
  const [day, setDay] = useState('Lundi');
  const [mealType, setMealType] = useState<MealType>('dinner');
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [note, setNote] = useState('');

  const filteredItems = items.filter(item => {
    return selectedDayFilter === 'Tous' || item.day === selectedDayFilter;
  });

  const handleOpenAdd = (defaultDay?: string, defaultType?: MealType) => {
    setEditingItem(null);
    setDay(defaultDay || 'Lundi');
    setMealType(defaultType || 'dinner');
    setName('');
    setIngredients('');
    setNote('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: MealItem) => {
    setEditingItem(item);
    setDay(item.day);
    setMealType(item.mealType);
    setName(item.name);
    setIngredients(item.ingredients);
    setNote(item.note);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const itemData = {
      day,
      mealType,
      name,
      ingredients,
      note,
    };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemData });
    } else {
      onAdd(itemData);
    }
    setIsFormOpen(false);
  };

  const getMealTypeIcon = (type: MealType) => {
    switch (type) {
      case 'breakfast':
        return <Coffee className="w-4 h-4 text-amber-500" />;
      case 'lunch':
        return <Utensils className="w-4 h-4 text-blue-500" />;
      case 'dinner':
        return <Moon className="w-4 h-4 text-indigo-500" />;
    }
  };

  const getMealTypeLabel = (type: MealType) => {
    switch (type) {
      case 'breakfast':
        return 'Petit-déjeuner';
      case 'lunch':
        return 'Déjeuner';
      case 'dinner':
        return 'Dîner';
    }
  };

  return (
    <div className="space-y-6" id="repas-tab-root">
      {/* Sélecteur de jour de la semaine pour filtrer */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex flex-nowrap gap-1.5 bg-gray-100 p-1.5 rounded-xl max-w-full overflow-x-auto scrollbar-none">
          <button
            onClick={() => setSelectedDayFilter('Tous')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex-shrink-0 whitespace-nowrap ${
              selectedDayFilter === 'Tous'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Toute la semaine
          </button>
          {DAYS_OF_WEEK.map(d => (
            <button
              key={d}
              onClick={() => setSelectedDayFilter(d)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex-shrink-0 whitespace-nowrap ${
                selectedDayFilter === d
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <button
          onClick={() => handleOpenAdd(selectedDayFilter !== 'Tous' ? selectedDayFilter : 'Lundi')}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl flex items-center space-x-2 transition-all shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un repas</span>
        </button>
      </div>

      {/* Formulaire Modal / Repliable d'Ajout ou Edition */}
      {isFormOpen && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-2xl transition-all duration-300">
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            {editingItem ? 'Modifier le repas' : 'Programmer un repas de la semaine'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nom du plat ou recette *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Pavé de saumon et riz, Lasagnes maison, Crêpes..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Jour *</label>
                <select
                  value={day}
                  onChange={e => setDay(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {DAYS_OF_WEEK.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Type de repas *</label>
                <select
                  value={mealType}
                  onChange={e => setMealType(e.target.value as MealType)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="breakfast">Petit-déjeuner</option>
                  <option value="lunch">Déjeuner</option>
                  <option value="dinner">Dîner</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Ingrédients requis (séparés par des virgules)</label>
              <textarea
                value={ingredients}
                onChange={e => setIngredients(e.target.value)}
                placeholder="Ex: Saumon, Riz basmati, Crème fraîche, Aneth..."
                rows={3}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Notes / Instructions de cuisine</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Ex: Préchauffer le four à 180°C, préparer la sauce à la dernière minute..."
                rows={3}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2 flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-all"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-all shadow-sm"
              >
                Enregistrer le repas
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rendu des Repas */}
      {selectedDayFilter === 'Tous' ? (
        // Mode vue d'ensemble par jours de la semaine
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4" id="week-meal-grid">
          {DAYS_OF_WEEK.map(dayName => {
            const dayMeals = items.filter(m => m.day === dayName);
            // Sort: breakfast, lunch, dinner
            const sortedMeals = [...dayMeals].sort((a, b) => {
              const order = { breakfast: 1, lunch: 2, dinner: 3 };
              return order[a.mealType] - order[b.mealType];
            });

            return (
              <div key={dayName} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:border-blue-200 transition-all flex flex-col h-full min-h-[220px]">
                <div className="flex justify-between items-center border-b border-gray-50 pb-2 mb-2">
                  <h4 className="text-sm font-bold text-gray-900">{dayName}</h4>
                  <button
                    onClick={() => handleOpenAdd(dayName)}
                    className="p-1 text-gray-400 hover:text-blue-600 rounded-lg transition-all"
                    title="Ajouter un repas ce jour"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 flex-grow">
                  {sortedMeals.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-6">
                      <p className="text-[11px] text-gray-400 italic text-center">Aucun repas planifié</p>
                    </div>
                  ) : (
                    sortedMeals.map(meal => (
                      <div key={meal.id} className="bg-gray-50/75 p-2.5 rounded-xl border border-gray-100 hover:bg-gray-50 transition-all relative group">
                        <div className="flex items-center space-x-1.5 mb-1">
                          {getMealTypeIcon(meal.mealType)}
                          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                            {getMealTypeLabel(meal.mealType)}
                          </span>
                        </div>
                        <h5 className="text-xs font-bold text-gray-900 leading-tight">{meal.name}</h5>
                        
                        {/* Actions overlaying upon hover to maintain clean design */}
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 flex space-x-0.5 bg-white/90 rounded-md p-0.5 shadow-sm transition-all">
                          <button
                            onClick={() => handleOpenEdit(meal)}
                            className="p-1 text-gray-400 hover:text-blue-600 rounded"
                            title="Modifier"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => onDelete(meal.id)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {meal.ingredients && (
                          <p className="text-[10px] text-gray-500 mt-1 line-clamp-2 italic">
                            Ingr : {meal.ingredients}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Mode vue zoomée pour un seul jour sélectionné
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h4 className="text-base font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Repas planifiés pour le {selectedDayFilter}</span>
          </h4>

          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-sm">Aucun repas au menu pour ce jour.</p>
              <button
                onClick={() => handleOpenAdd(selectedDayFilter)}
                className="mt-3 bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" /> Programmer le repas du {selectedDayFilter}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map(meal => (
                <div key={meal.id} className="p-5 bg-gray-50 rounded-2xl border border-gray-150 flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="p-1.5 bg-white rounded-lg border border-gray-200">
                        {getMealTypeIcon(meal.mealType)}
                      </span>
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                        {getMealTypeLabel(meal.mealType)}
                      </span>
                    </div>

                    <h5 className="text-lg font-bold text-gray-900 tracking-tight">{meal.name}</h5>

                    {meal.ingredients && (
                      <div className="pt-2">
                        <span className="text-[11px] font-semibold text-gray-400 block uppercase">Ingrédients :</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {meal.ingredients.split(',').map((ing, idx) => (
                            <span key={idx} className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-xs text-gray-700">
                              {ing.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {meal.note && (
                      <div className="pt-2">
                        <span className="text-[11px] font-semibold text-gray-400 block uppercase">Note / Préparation :</span>
                        <p className="text-xs text-gray-600 italic bg-amber-50/50 p-2.5 rounded-xl border border-amber-100/50 mt-1 max-w-xl">
                          {meal.note}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex md:flex-col justify-end space-x-2 md:space-x-0 md:space-y-2 items-center md:items-end">
                    <button
                      onClick={() => handleOpenEdit(meal)}
                      className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-blue-200 flex items-center space-x-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Modifier</span>
                    </button>
                    <button
                      onClick={() => onDelete(meal.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-all border border-red-200 flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
