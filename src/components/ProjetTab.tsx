import React, { useState } from 'react';
import { ProjectItem, ProjectPriority, ProjectStatus, ProjectTask } from '../types';
import { Plus, Trash2, Edit2, Calendar, CheckSquare, Square, CheckCircle, BarChart, ListTodo, AlertTriangle } from 'lucide-react';

interface ProjetTabProps {
  items: ProjectItem[];
  onAdd: (item: Omit<ProjectItem, 'id'>) => void;
  onUpdate: (item: ProjectItem) => void;
  onDelete: (id: string) => void;
}

export default function ProjetTab({ items, onAdd, onUpdate, onDelete }: ProjetTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProjectItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>('medium');
  const [status, setStatus] = useState<ProjectStatus>('todo');
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  
  // Quick task input state (bound to specific project during interactive checklist management)
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [activeTaskIdInput, setActiveTaskIdInput] = useState<string | null>(null);

  // Filters
  const [filterPriority, setFilterPriority] = useState<string>('Tous');
  const [filterStatus, setFilterStatus] = useState<string>('Tous');

  const filteredItems = items.filter(item => {
    const matchesPriority = filterPriority === 'Tous' || item.priority === filterPriority;
    const matchesStatus = filterStatus === 'Tous' || item.status === filterStatus;
    return matchesPriority && matchesStatus;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setPriority('medium');
    setStatus('todo');
    setTasks([]);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: ProjectItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setStartDate(item.startDate);
    setEndDate(item.endDate);
    setPriority(item.priority);
    setStatus(item.status);
    setTasks(item.tasks || []);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const itemData = {
      name,
      description,
      startDate,
      endDate,
      priority,
      status,
      tasks,
    };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemData });
    } else {
      onAdd(itemData);
    }
    setIsFormOpen(false);
  };

  // Add individual task within the form
  const handleFormAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: ProjectTask = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTaskTitle.trim(),
      completed: false
    };
    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
  };

  // Remove individual task from form
  const handleFormRemoveTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Add individual task directly to an existing project card
  const handleCardAddTask = (project: ProjectItem) => {
    if (!newTaskTitle.trim()) return;
    const newTask: ProjectTask = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTaskTitle.trim(),
      completed: false
    };
    const updatedTasks = [...(project.tasks || []), newTask];
    onUpdate({ ...project, tasks: updatedTasks });
    setNewTaskTitle('');
    setActiveTaskIdInput(null);
  };

  // Toggle quick task completed status directly from the project card
  const handleToggleTask = (project: ProjectItem, taskId: string) => {
    const updatedTasks = (project.tasks || []).map(t => {
      if (t.id === taskId) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    
    // Check if all tasks are complete, maybe offer change of status to 'completed'
    let updatedStatus = project.status;
    const allCompleted = updatedTasks.length > 0 && updatedTasks.every(t => t.completed);
    if (allCompleted && project.status === 'todo') {
      updatedStatus = 'inprogress';
    }

    onUpdate({ ...project, tasks: updatedTasks, status: updatedStatus });
  };

  // Remove individual task from project card directly
  const handleRemoveTaskCard = (project: ProjectItem, taskId: string) => {
    const updatedTasks = (project.tasks || []).filter(t => t.id !== taskId);
    onUpdate({ ...project, tasks: updatedTasks });
  };

  const getPriorityBadge = (p: ProjectPriority) => {
    switch (p) {
      case 'low':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'high':
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  const getPriorityLabel = (p: ProjectPriority) => {
    switch (p) {
      case 'low': return 'Basse';
      case 'medium': return 'Moyenne';
      case 'high': return 'Haute';
    }
  };

  const getStatusLabel = (s: ProjectStatus) => {
    switch (s) {
      case 'todo': return 'À faire';
      case 'inprogress': return 'En cours';
      case 'completed': return 'Terminé';
    }
  };

  const getStatusBadge = (s: ProjectStatus) => {
    switch (s) {
      case 'todo':
        return 'bg-gray-100 text-gray-700 border-gray-250';
      case 'inprogress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250';
    }
  };

  return (
    <div className="space-y-6" id="projet-tab-root">
      {/* Filtres et bouton d'ajout */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-gray-500 mr-2 uppercase tracking-wider">Filtrer par :</span>
          
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 focus:outline-none"
          >
            <option value="Tous">Toutes priorités</option>
            <option value="low">Priorité Basse</option>
            <option value="medium">Priorité Moyenne</option>
            <option value="high">Priorité Haute</option>
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 focus:outline-none"
          >
            <option value="Tous">Tous les statuts</option>
            <option value="todo">À faire</option>
            <option value="inprogress">En cours</option>
            <option value="completed">Terminé</option>
          </select>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl flex items-center space-x-2 transition-all shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau projet</span>
        </button>
      </div>

      {/* Formulaire Modal / Repliable d'Ajout ou Edition */}
      {isFormOpen && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-2xl transition-all duration-300">
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            {editingItem ? 'Modifier le projet' : 'Lancer un nouveau projet familial'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nom du projet *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Rénovation balcon, Organisation anniversaire..."
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Priorité *</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as ProjectPriority)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="low">Basse</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Statut *</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as ProjectStatus)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="todo">À faire</option>
                  <option value="inprogress">En cours</option>
                  <option value="completed">Terminé</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Date de début *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Date de fin prévue *</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Description / Objectif</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Quel est l'objectif de ce projet ? Qui s'en occupe ?"
                rows={2}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Checklist de tâches d'accompagnement dans le projet */}
            <div className="md:col-span-2 border-t border-gray-250/55 pt-4 mt-2">
              <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Checklist des tâches ({tasks.length})
              </label>
              <div className="flex space-x-2 mb-3">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  placeholder="Ex: Acheter de la peinture, Envoyer les invitations..."
                  className="flex-grow bg-white border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={handleFormAddTask}
                  className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                >
                  Ajouter tâche
                </button>
              </div>

              {tasks.length > 0 ? (
                <div className="max-h-48 overflow-y-auto space-y-1.5 bg-white p-3 rounded-xl border border-gray-200">
                  {tasks.map((task, idx) => (
                    <div key={task.id} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-100">
                      <span className="text-xs text-gray-700 font-medium">
                        {idx + 1}. {task.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFormRemoveTask(task.id)}
                        className="text-gray-400 hover:text-red-600 text-xs font-semibold px-2 py-0.5 rounded hover:bg-red-50 transition-all"
                      >
                        Enlever
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">Aucune tâche créée pour le moment. Vous pouvez en ajouter ci-dessus.</p>
              )}
            </div>

            <div className="md:col-span-2 flex justify-end space-x-2 pt-2 border-t border-gray-100 mt-2">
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
                Sauvegarder le Projet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rendu des Projets */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          <ListTodo className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-medium">Aucun projet à afficher.</p>
          <p className="text-xs text-gray-400 mt-1">Créez votre premier grand projet de maison ci-dessus !</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="projects-grid">
          {filteredItems.map(item => {
            const projectTasks = item.tasks || [];
            const doneTasksCount = projectTasks.filter(t => t.completed).length;
            const tasksCount = projectTasks.length;
            const progressPercent = tasksCount > 0 ? (doneTasksCount / tasksCount) * 100 : 0;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-150 p-6 hover:shadow-sm transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Header labels */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getPriorityBadge(item.priority)}`}>
                      Priorité : {getPriorityLabel(item.priority)}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 tracking-tight">{item.name}</h4>
                    {item.description && (
                      <p className="text-xs text-gray-500 mt-1.5 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Dates */}
                  <div className="flex items-center space-x-4 text-xs text-gray-500 bg-gray-100/55 p-2 rounded-xl">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      <span>Début : {new Date(item.startDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      <span className="font-semibold">Échéance : {new Date(item.endDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {tasksCount > 0 && (
                    <div className="space-y-1.5 bg-blue-50/50 p-3 rounded-xl border border-blue-100/30">
                      <div className="flex justify-between text-xs font-semibold text-blue-800">
                        <span>Progression des tâches</span>
                        <span>{doneTasksCount} / {tasksCount} ({Math.round(progressPercent)}%)</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-1.5 w-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Interactive checklist on-card */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Tâches et Checklist :</span>
                    
                    {projectTasks.length > 0 ? (
                      <div className="space-y-1 bg-gray-50/60 p-2.5 rounded-xl border border-gray-100 max-h-36 overflow-y-auto">
                        {projectTasks.map(task => (
                          <div
                            key={task.id}
                            className="flex items-center justify-between text-xs text-gray-700 py-1 hover:bg-white px-2 rounded-md transition-all"
                          >
                            <button
                              onClick={() => handleToggleTask(item, task.id)}
                              className="flex items-center space-x-2 text-left cursor-pointer flex-grow"
                            >
                              {task.completed ? (
                                <CheckSquare className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              )}
                              <span className={`font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                {task.title}
                              </span>
                            </button>

                            <button
                              onClick={() => handleRemoveTaskCard(item, task.id)}
                              className="text-[10px] text-gray-400 hover:text-red-600 px-1.5 py-0.5 rounded transition-all"
                            >
                              Retirer
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">Pas encore de tâches.</p>
                    )}

                    {/* Quick Task add inline link */}
                    {activeTaskIdInput === item.id ? (
                      <div className="flex space-x-1.5 pt-1.5">
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                          placeholder="Ajouter une tâche à ce projet..."
                          autoFocus
                          className="flex-grow bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleCardAddTask(item);
                          }}
                        />
                        <button
                          onClick={() => handleCardAddTask(item)}
                          className="bg-blue-600 text-white rounded-lg px-3 text-xs font-semibold py-1 hover:bg-blue-700 transition"
                        >
                          Ok
                        </button>
                        <button
                          onClick={() => {
                            setActiveTaskIdInput(null);
                            setNewTaskTitle('');
                          }}
                          className="bg-gray-100 text-gray-500 rounded-lg px-2 text-xs py-1 hover:bg-gray-200"
                        >
                          X
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setActiveTaskIdInput(item.id);
                          setNewTaskTitle('');
                        }}
                        className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Créer rapidement une tâche pour ce projet</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                  <span className="text-[10px] font-semibold text-gray-400">
                    DADAY PROJECTS
                  </span>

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
            );
          })}
        </div>
      )}
    </div>
  );
}
