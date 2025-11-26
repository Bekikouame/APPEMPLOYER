import React, { useEffect, useState } from 'react';
import { Plus, Search, UserCheck, UserX, Edit, Trash2, User, Mail, Phone, Briefcase, Building2, Calendar } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { employeeService } from '../../services/employee.service';
import { clientService } from '../../services/client.service';
import type { Employee, Client } from '../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const ManagerEmployees: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nom: '',
    prenom: '',
    date_naissance: '',
    telephone: '',
    poste: '',
    client_id: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [employeesData, clientsData] = await Promise.all([
        employeeService.getAll(),
        clientService.getAll(),
      ]);
      setEmployees(employeesData);
      setClients(clientsData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadData();
      return;
    }
    try {
      const results = await employeeService.search(searchQuery);
      setEmployees(results);
    } catch (error) {
      toast.error('Erreur lors de la recherche');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, formData);
        toast.success('Employé modifié avec succès');
      } else {
        await employeeService.create(formData);
        toast.success('Employé créé avec succès');
      }
      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'opération');
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      email: employee.email,
      password: '',
      nom: employee.nom,
      prenom: employee.prenom,
      date_naissance: employee.date_naissance || '',
      telephone: employee.telephone || '',
      poste: employee.poste || '',
      client_id: employee.client_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir désactiver cet employé ?')) return;
    try {
      await employeeService.delete(id);
      toast.success('Employé désactivé');
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la désactivation');
    }
  };

  const handleActivate = async (id: string) => {
    try {
      await employeeService.activate(id);
      toast.success('Employé réactivé');
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la réactivation');
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      nom: '',
      prenom: '',
      date_naissance: '',
      telephone: '',
      poste: '',
      client_id: '',
    });
    setEditingEmployee(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const calculateAge = (dateNaissance: string) => {
    if (!dateNaissance) return null;
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employés</h1>
          <p className="text-gray-600 mt-1">{employees.length} employé(s) au total</p>
        </div>
        <Button icon={Plus} onClick={openCreateModal}>
          Nouvel employé
        </Button>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Rechercher un employé (nom, email, poste)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button variant="secondary" onClick={handleSearch}>
            Rechercher
          </Button>
          {searchQuery && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery('');
                loadData();
              }}
            >
              Réinitialiser
            </Button>
          )}
        </div>
      </div>

      {/* Employees Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Employé
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Poste
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Entreprise
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Âge
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-600 font-bold text-lg">
                          {employee.prenom?.charAt(0)}{employee.nom?.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900">
                          {employee.prenom} {employee.nom}
                        </div>
                        {employee.date_naissance && (
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Calendar size={12} />
                            {format(new Date(employee.date_naissance), 'dd/MM/yyyy', { locale: fr })}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="text-sm text-gray-900 flex items-center gap-2">
                        <Mail size={14} className="text-gray-400" />
                        <span className="truncate max-w-[200px]">{employee.email}</span>
                      </div>
                      {employee.telephone && (
                        <div className="text-sm text-gray-600 flex items-center gap-2">
                          <Phone size={14} className="text-gray-400" />
                          {employee.telephone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {employee.poste ? (
                      <div className="flex items-center gap-2">
                        <Briefcase size={16} className="text-primary-500" />
                        <span className="text-sm text-gray-900 font-medium">{employee.poste}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {employee.client?.nom_entreprise ? (
                      <div className="flex items-center gap-2">
                        <Building2 size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900">{employee.client.nom_entreprise}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {employee.date_naissance ? (
                      <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {calculateAge(employee.date_naissance)} ans
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {employee.actif ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        <UserCheck size={14} />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        <UserX size={14} />
                        Inactif
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(employee)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Modifier"
                      >
                        <Edit size={18} />
                      </button>
                      {employee.actif ? (
                        <button
                          onClick={() => handleDelete(employee.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Désactiver"
                        >
                          <Trash2 size={18} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivate(employee.id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Réactiver"
                        >
                          <UserCheck size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingEmployee ? 'Modifier l\'employé' : 'Nouvel employé'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Informations personnelles */}
          <div className="border-b border-gray-200 pb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <User size={18} className="text-primary-500" />
              Informations personnelles
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Prénom"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  placeholder="Ex: Jean"
                  required
                />
                <Input
                  label="Nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  placeholder="Ex: Dupont"
                  required
                />
              </div>

              <Input
                type="date"
                label="Date de naissance"
                value={formData.date_naissance}
                onChange={(e) => setFormData({ ...formData, date_naissance: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Informations de contact */}
          <div className="border-b border-gray-200 pb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <Mail size={18} className="text-primary-500" />
              Informations de contact
            </h3>
            <div className="space-y-4">
              <Input
                type="email"
                label="Email (identifiant de connexion)"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="nom.prenom@entreprise.com"
                required
              />

              <Input
                label="Téléphone"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                placeholder="+225 01 23 45 67 89"
              />
            </div>
          </div>

          {/* Informations professionnelles */}
          <div className="border-b border-gray-200 pb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <Briefcase size={18} className="text-primary-500" />
              Informations professionnelles
            </h3>
            <div className="space-y-4">
              <Input
                label="Poste"
                value={formData.poste}
                onChange={(e) => setFormData({ ...formData, poste: e.target.value })}
                placeholder="Ex: Développeur, Comptable, etc."
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Entreprise
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-900 transition-colors"
                  value={formData.client_id}
                  onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                  required
                >
                  <option value="">Sélectionner une entreprise</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.nom_entreprise}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Sécurité */}
          <div className="pb-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              {/* <Lock size={18} className="text-primary-500" /> */}
              Sécurité
            </h3>
            <Input
              type="password"
              label={editingEmployee ? 'Mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              required={!editingEmployee}
            />
            <p className="text-xs text-gray-500 mt-2">
              Le mot de passe sera utilisé pour la connexion à l'espace employé
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="primary" className="flex-1">
              {editingEmployee ? 'Modifier' : 'Créer'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
            >
              Annuler
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};