import React, { useState } from 'react';
import { OutingItem, OutingStatus } from '../types';
import { Plus, Trash2, Edit2, MapPin, Calendar, Clock, DollarSign, Users, Paperclip, Clipboard, Check, X } from 'lucide-react';

interface SortiesTabProps {
  items: OutingItem[];
  onAdd: (item: Omit<OutingItem, 'id'>) => void;
  onUpdate: (item: OutingItem) => void;
  onDelete: (id: string) => void;
}

export default function SortiesTab({ items, onAdd, onUpdate, onDelete }: SortiesTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OutingItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [hour, setHour] = useState('');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState<number>(0);
  const [participants, setParticipants] = useState('Toute la famille');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<OutingStatus>('planned');

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>('Tous');

  const filteredItems = items.filter(item => {
    return filterStatus === 'Tous' || item.status === filterStatus;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setDate(new Date().toISOString().split('T')[0]);
    setHour('14:00');
    setLocation('');
    setBudget(0);
    setParticipants('Toute la famille');
    setNote('');
    setStatus('planned');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: OutingItem) => {
    setEditingItem(item);
    setName(item.name);
    setDate(item.date);
    setHour(item.hour);
    setLocation(item.location);
    setBudget(item.budget);
    setParticipants(item.participants);
    setNote(item.note);
    setStatus(item.status);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const itemData = {
      name,
      date,
      hour,
      location,
      budget: Number(budget),
      participants,
      note,
      status,
    };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemData });
    } else {
      onAdd(itemData);
    }
    setIsFormOpen(false);
  };

  const updateStatus = (item: OutingItem, newStatus: OutingStatus) => {
    onUpdate({ ...item, status: newStatus });
  };

  const statusLabels = {
    planned: 'Prévue',
    done: 'Faite',
    canceled: 'Annulée'
  };

  const getStatusBadge = (s: OutingStatus) => {
    switch (s) {
      case 'planned': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'done': return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'canceled': return 'bg-gray-100 text-gray-500 border-gray-250';
    }
  };

  return (
    <div className="space-y-6" id="sorties-tab-root">
      {/* Filtres et bouton d'ajout */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-gray-400 mr-2 uppercase tracking-wider">Filtrer les sorties par :</span>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 focus:outline-none"
          >
            <option value="Tous">Tous les statuts</option>
            <option value="planned">Sorties Prévues</option>
            <option value="done">Sorties Faites</option>
            <option value="canceled">Sorties Annulées</option>
          </select>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl flex items-center space-x-2 transition-all shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Organiser une sortie</span>
        </button>
      </div>

      {/* Formulaire Modal / Repliable d'Ajout ou Edition */}
      {isFormOpen && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-2xl transition-all duration-300">
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            {editingItem ? 'Modifier la sortie' : 'Organiser une nouvelle sortie en famille'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nom / Destination de la sortie *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Eurodisney, Sortie vélo forêt, Restaurant italien..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Budget prévu (€)</label>
              <input
                type="number"
                value={budget || ''}
                onChange={e => setBudget(Number(e.target.value))}
                placeholder="0.00"
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Heure de rendez-vous *</label>
              <input
                type="time"
                required
                value={hour}
                onChange={e => setHour(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Lieu de rendez-vous / Adresse</label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Ex: Parking de la gare, Devant le parc..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Participants *</label>
              <input
                type="text"
                required
                value={participants}
                onChange={e => setParticipants(e.target.value)}
                placeholder="Ex: Papa, Maman, Frérot, Sœur..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            {editingItem && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Statut</label>
                <div className="flex space-x-2 pt-1">
                  {(['planned', 'done', 'canceled'] as OutingStatus[]).map(s => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setStatus(s)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        status === s
                          ? s === 'planned'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : s === 'done'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-gray-600 text-white border-gray-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {statusLabels[s]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Note complémentaire / Précisions</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Ex: Prévoir des vêtements de pluie, apporter des gourdes, réservation déjà faite..."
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
                Planifier l'événement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid de Sorties */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <Paperclip className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-medium">Aucune sortie planifiée.</p>
          <p className="text-xs text-gray-400 mt-1">Créez votre première sortie ou modifiez vos filtres.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="sorties-grid">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-150 p-5 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Status bar header */}
                <div className="flex justify-between items-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(item.status)}`}>
                    {statusLabels[item.status]}
                  </span>
                  
                  {item.budget > 0 && (
                    <div className="inline-flex items-center text-xs font-bold text-gray-900 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg">
                      <DollarSign className="w-3.5 h-3.5 text-blue-600 mr-0.5" />
                      <span>{item.budget.toFixed(0)} € budget</span>
                    </div>
                  )}
                </div>

                {/* Content main name */}
                <div>
                  <h4 className="text-base font-bold text-gray-900 tracking-tight leading-tight">{item.name}</h4>
                  
                  {item.note && (
                    <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100/50 mt-2 leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </div>

                {/* Event attributes */}
                <div className="space-y-2 pt-1 border-t border-gray-50 text-xs text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>
                      {new Date(item.date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>À <b>{item.hour}</b></span>
                  </div>

                  {item.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-2 font-medium text-blue-800 bg-blue-50/50 px-2 py-1 rounded-lg w-fit">
                    <Users className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>Part. : {item.participants}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex justify-between items-center border-t border-gray-100 pt-4 mt-4">
                <div className="flex space-x-1">
                  {item.status === 'planned' && (
                    <button
                      onClick={() => updateStatus(item, 'done')}
                      className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                      title="Marquer comme Faite"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {item.status === 'planned' && (
                    <button
                      onClick={() => updateStatus(item, 'canceled')}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
                      title="Annuler"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex space-x-1">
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
