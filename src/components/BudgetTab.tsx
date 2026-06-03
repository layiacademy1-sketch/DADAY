import React, { useState } from 'react';
import { BudgetItem, BudgetCategory } from '../types';
import { Plus, Trash2, Edit2, CheckCircle2, XCircle, Landmark, FileText, CreditCard, PieChart } from 'lucide-react';

interface BudgetTabProps {
  items: BudgetItem[];
  onAdd: (item: Omit<BudgetItem, 'id'>) => void;
  onUpdate: (item: BudgetItem) => void;
  onDelete: (id: string) => void;
}

export default function BudgetTab({ items, onAdd, onUpdate, onDelete }: BudgetTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<BudgetCategory>('prelevement');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [paid, setPaid] = useState(false);

  const filteredItems = items.filter(item => item.category === activeSubTab);

  // Sum calculations
  const totalPrelevements = items
    .filter(item => item.category === 'prelevement')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalFactures = items
    .filter(item => item.category === 'facture')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalDettes = items
    .filter(item => item.category === 'dette')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalToPay = items.reduce((sum, item) => sum + item.amount, 0);
  const alreadyPaid = items.filter(item => item.paid).reduce((sum, item) => sum + item.amount, 0);
  const remainingToPay = totalToPay - alreadyPaid;

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setAmount(0);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setPaid(false);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: BudgetItem) => {
    setEditingItem(item);
    setName(item.name);
    setAmount(item.amount);
    setDate(item.date);
    setDescription(item.description);
    setPaid(item.paid);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const itemData = {
      category: activeSubTab,
      name,
      amount: Number(amount),
      date,
      description,
      paid,
    };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemData });
    } else {
      onAdd(itemData);
    }
    setIsFormOpen(false);
  };

  const togglePaid = (item: BudgetItem) => {
    onUpdate({ ...item, paid: !item.paid });
  };

  return (
    <div className="space-y-6" id="budget-tab-root">
      {/* Résumé Global */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4" id="budget-summary-grid">
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0">
            <Landmark className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-gray-500 font-medium truncate">Prélèvements</p>
            <p className="text-sm sm:text-lg font-bold text-gray-900 truncate">{totalPrelevements.toFixed(2)} €</p>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-indigo-50 text-indigo-600 rounded-xl flex-shrink-0">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-gray-500 font-medium truncate">Factures</p>
            <p className="text-sm sm:text-lg font-bold text-gray-900 truncate">{totalFactures.toFixed(2)} €</p>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-amber-50 text-amber-600 rounded-xl flex-shrink-0">
            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-gray-500 font-medium truncate">Dettes</p>
            <p className="text-sm sm:text-lg font-bold text-gray-900 truncate">{totalDettes.toFixed(2)} €</p>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-emerald-50 text-emerald-600 rounded-xl flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-gray-500 font-medium truncate">Déjà Payé</p>
            <p className="text-sm sm:text-lg font-bold text-emerald-700 truncate">{alreadyPaid.toFixed(2)} €</p>
          </div>
        </div>

        <div className="col-span-2 md:col-span-2 lg:col-span-1 bg-gradient-to-br from-blue-600 to-blue-700 p-3 sm:p-4 rounded-2xl shadow-md text-white flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-white/10 rounded-xl flex-shrink-0">
            <PieChart className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-blue-100 font-medium truncate">À Payer / Reste</p>
            <p className="text-sm sm:text-lg font-bold truncate">{totalToPay.toFixed(2)} €</p>
            <p className="text-[9px] sm:text-[10px] text-blue-200 truncate">Reste: {remainingToPay.toFixed(2)} €</p>
          </div>
        </div>
      </div>

      {/* Progress Sync visually and beautifully */}
      <div className="bg-gray-100 rounded-full h-2.5 overflow-hidden w-full">
        <div 
          className="bg-emerald-500 h-full transition-all duration-500" 
          style={{ width: `${totalToPay > 0 ? (alreadyPaid / totalToPay) * 100 : 0}%` }}
        />
      </div>

      {/* Navigation entre sous-onglets et Bouton d'Ajout */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-2">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveSubTab('prelevement')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              activeSubTab === 'prelevement'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Prélèvements
          </button>
          <button
            onClick={() => setActiveSubTab('facture')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              activeSubTab === 'facture'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Factures
          </button>
          <button
            onClick={() => setActiveSubTab('dette')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              activeSubTab === 'dette'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Dettes
          </button>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl flex items-center space-x-2 transition-all shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un élément</span>
        </button>
      </div>

      {/* Formulaire Modal / Repliable d'Ajout ou Edition */}
      {isFormOpen && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-2xl transition-all duration-300">
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            {editingItem ? 'Modifier l\'élément' : 'Ajouter un nouveauté'} - {
              activeSubTab === 'prelevement' ? 'Prélèvement' : activeSubTab === 'facture' ? 'Facture' : 'Dette'
            }
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nom / Libellé *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Électricité, Prêt immo, Loyer..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Montant (€) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount || ''}
                onChange={e => setAmount(Number(e.target.value))}
                placeholder="0.00"
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Date d'échéance / de prélèvement *</label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center space-x-3 pt-6">
              <input
                type="checkbox"
                id="paid"
                checked={paid}
                onChange={e => setPaid(e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label htmlFor="paid" className="text-sm font-medium text-gray-700 select-none">
                Marquer comme déjà payé (réglé)
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Description / Notes complémentaires</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ajouter des précisions, numéros de facture ou références..."
                rows={2}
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
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des éléments */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center" id="budget-empty-state">
            <p className="text-gray-400 text-sm">Aucun élément dans cette catégorie pour le moment.</p>
            <button
              onClick={handleOpenAdd}
              className="mt-3 text-blue-600 hover:text-blue-700 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Cliquez ici pour ajouter le premier
            </button>
          </div>
        ) : (
          <div>
            {/* Mobile View: Cards */}
            <div className="block md:hidden divide-y divide-gray-100" id="budget-mobile-list">
              {filteredItems.map(item => (
                <div key={item.id} className="p-4 flex flex-col space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-gray-950 truncate">{item.name}</h4>
                      {item.description && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                      )}
                      <p className="text-[10px] text-gray-400 mt-2 font-medium">
                        Échéance : {new Date(item.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <span className="text-base font-bold text-gray-900 whitespace-nowrap">{item.amount.toFixed(2)} €</span>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <button
                      onClick={() => togglePaid(item)}
                      className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all border ${
                        item.paid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-250'
                          : 'bg-rose-50 text-rose-700 border-rose-250 hover:bg-rose-100/50'
                      }`}
                    >
                      {item.paid ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Payé</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Non payé</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-all"
                        title="Modifier"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">État</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nom</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date d'échéance</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Montant</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredItems.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-all">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => togglePaid(item)}
                          className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-all ${
                            item.paid
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100/50'
                          }`}
                        >
                          {item.paid ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Payé</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Non payé</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-900">{item.name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-500 max-w-xs truncate">{item.description || '—'}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600">
                          {new Date(item.date).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="text-sm font-bold text-gray-900">{item.amount.toFixed(2)} €</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <div className="flex justify-center space-x-2">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-all"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDelete(item.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
