import React, { useState } from 'react';
import { RendezVousItem, RendezVousStatus } from '../types';
import { Plus, Trash2, Edit2, Clock, MapPin, Calendar, Bell, User, Check, X, MailOpen } from 'lucide-react';

interface RendezVousTabProps {
  items: RendezVousItem[];
  onAdd: (item: Omit<RendezVousItem, 'id'>) => void;
  onUpdate: (item: RendezVousItem) => void;
  onDelete: (id: string) => void;
}

export default function RendezVousTab({ items, onAdd, onUpdate, onDelete }: RendezVousTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RendezVousItem | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [hour, setHour] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [person, setPerson] = useState('Famille');
  const [reminder, setReminder] = useState('Aucun');
  const [status, setStatus] = useState<RendezVousStatus>('upcoming');

  // Filters
  const [filterPerson, setFilterPerson] = useState('Tous');
  const [filterStatus, setFilterStatus] = useState<'all' | RendezVousStatus>('all');

  const popularPeople = ['Famille', 'Papa', 'Maman', 'Petit frère', 'Grand-père', 'Sœur'];

  const filteredItems = items.filter(item => {
    const matchesPerson = filterPerson === 'Tous' || item.person === filterPerson;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesPerson && matchesStatus;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setTitle('');
    setDate(new Date().toISOString().split('T')[0]);
    setHour('12:00');
    setLocation('');
    setDescription('');
    setPerson('Famille');
    setReminder('15 minutes avant');
    setStatus('upcoming');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: RendezVousItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDate(item.date);
    setHour(item.hour);
    setLocation(item.location);
    setDescription(item.description);
    setPerson(item.person);
    setReminder(item.reminder);
    setStatus(item.status);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const itemData = {
      title,
      date,
      hour,
      location,
      description,
      person,
      reminder,
      status,
    };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemData });
    } else {
      onAdd(itemData);
    }
    setIsFormOpen(false);
  };

  // Change quick status
  const updateStatus = (item: RendezVousItem, newStatus: RendezVousStatus) => {
    onUpdate({ ...item, status: newStatus });
  };

  const getStatusStyle = (s: RendezVousStatus) => {
    switch (s) {
      case 'upcoming':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'canceled':
        return 'bg-gray-100 text-gray-500 border-gray-200';
    }
  };

  return (
    <div className="space-y-6" id="rendezvous-tab-root">
      {/* Filtres et bouton d'ajout */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-gray-500 mr-2 uppercase tracking-wider">Filtrer par :</span>
          
          <select
            value={filterPerson}
            onChange={e => setFilterPerson(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 focus:outline-none"
          >
            <option value="Tous">Toutes personnes</option>
            {popularPeople.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as any)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 focus:outline-none"
          >
            <option value="all">Tous les statuts</option>
            <option value="upcoming">À venir</option>
            <option value="completed">Terminé</option>
            <option value="canceled">Annulé</option>
          </select>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl flex items-center space-x-2 transition-all shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau raccord / RDV</span>
        </button>
      </div>

      {/* Formulaire Modal / Repliable d'Ajout ou Edition */}
      {isFormOpen && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-2xl transition-all duration-300">
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            {editingItem ? 'Modifier le rendez-vous' : 'Créer un nouveau rendez-vous'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Titre du rendez-vous *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: RDV Dentiste, Réunion parents d'élèves..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Personne concernée *</label>
              <select
                value={person}
                onChange={e => setPerson(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {popularPeople.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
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
              <label className="block text-xs font-semibold text-gray-700 mb-1">Heure *</label>
              <input
                type="time"
                required
                value={hour}
                onChange={e => setHour(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Lieu</label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Ex: Cabinet Médical, École..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Rappel / Alerte</label>
              <select
                value={reminder}
                onChange={e => setReminder(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="Aucun">Aucun rappel</option>
                <option value="15 minutes avant">15 minutes avant</option>
                <option value="30 minutes avant">30 minutes avant</option>
                <option value="1 heure avant">1 heure avant</option>
                <option value="1 jour avant">1 jour avant</option>
              </select>
            </div>
            {editingItem && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Statut</label>
                <div className="flex space-x-2 pt-1">
                  {(['upcoming', 'completed', 'canceled'] as RendezVousStatus[]).map(s => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setStatus(s)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        status === s
                          ? s === 'upcoming'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : s === 'completed'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-gray-600 text-white border-gray-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {s === 'upcoming' ? 'À venir' : s === 'completed' ? 'Terminé' : 'Annulé'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Détails du médecin, choses à apporter..."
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

      {/* Grid de Rendez-Vous */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-medium">Aucun rendez-vous trouvé.</p>
          <p className="text-xs text-gray-400 mt-1">Créez-en un ou ajustez les filtres de sélection de famille.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" id="rendezvous-grid">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all relative flex flex-col justify-between"
            >
              {/* Top labels */}
              <div className="flex justify-between items-start mb-3">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusStyle(item.status)}`}>
                  {item.status === 'upcoming' ? 'À venir' : item.status === 'completed' ? 'Terminé' : 'Annulé'}
                </span>

                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-100">
                  <User className="w-3.5 h-3.5" />
                  <span>{item.person}</span>
                </span>
              </div>

              {/* Contenu */}
              <div className="space-y-3 flex-grow">
                <h4 className="text-base font-bold text-gray-900 tracking-tight">{item.title}</h4>
                
                {item.description && (
                  <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    {item.description}
                  </p>
                )}

                <div className="space-y-1.5 pt-1 text-xs text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-blue-500" />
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
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="font-semibold">{item.hour}</span>
                  </div>

                  {item.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-blue-500" />
                      <span className="truncate">{item.location}</span>
                    </div>
                  )}

                  {item.reminder && item.reminder !== 'Aucun' && (
                    <div className="flex items-center space-x-2 text-indigo-600 font-medium bg-indigo-50/50 px-2 py-1 rounded-lg w-fit">
                      <Bell className="w-3.5 h-3.5" />
                      <span>Rappel : {item.reminder}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bas Card Actions */}
              <div className="flex justify-between items-center border-t border-gray-100 pt-4 mt-4">
                <div className="flex space-x-1">
                  {item.status === 'upcoming' && (
                    <button
                      onClick={() => updateStatus(item, 'completed')}
                      className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                      title="Marquer comme Terminé"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {item.status === 'upcoming' && (
                    <button
                      onClick={() => updateStatus(item, 'canceled')}
                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                      title="Annuler le RDV"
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
