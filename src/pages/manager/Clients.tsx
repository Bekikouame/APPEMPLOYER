import React, { useEffect, useState } from 'react';
import { Plus, Search, Building2, Edit, Trash2, CheckCircle, Mail } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { clientService } from '../../services/client.service';
import type { Client } from '../../types';
import toast from 'react-hot-toast';

export const ManagerClients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    nom_entreprise: '',
    email: '',
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const data = await clientService.getAll();
      // ✅ AJOUTÉ: Filtrer pour afficher seulement les clients actifs
      const activeClients = data.filter((client: Client) => client.actif);
      setClients(activeClients);
    } catch (error) {
      toast.error('Erreur lors du chargement des clients');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadClients();
      return;
    }
    try {
      const results = await clientService.getAll();
      // ✅ MODIFIÉ: Filtrer les clients actifs ET correspondant à la recherche
      const filtered = results.filter((client: Client) =>
        client.actif && (
          client.nom_entreprise.toLowerCase().includes(searchQuery.toLowerCase()) ||
          client.email?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setClients(filtered);
    } catch (error) {
      toast.error('Erreur lors de la recherche');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await clientService.update(editingClient.id, formData);
        toast.success('Client modifié avec succès');
      } else {
        await clientService.create(formData);
        toast.success('Client créé avec succès');
      }
      setIsModalOpen(false);
      resetForm();
      loadClients();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'opération');
    }
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      nom_entreprise: client.nom_entreprise,
      email: client.email || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir désactiver ce client ?')) return;
    try {
      await clientService.delete(id);
      toast.success('Client désactivé');
      
      // ✅ AJOUTÉ: Supprimer immédiatement le client de la liste affichée
      setClients(clients.filter(client => client.id !== id));
    } catch (error) {
      toast.error('Erreur lors de la désactivation');
    }
  };

  const resetForm = () => {
    setFormData({
      nom_entreprise: '',
      email: '',
    });
    setEditingClient(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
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
          <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
          <p className="text-gray-600 mt-1">{clients.length} client(s) actif(s)</p>
        </div>
        <Button icon={Plus} onClick={openCreateModal}>
          Nouveau client
        </Button>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Rechercher un client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button variant="secondary" onClick={handleSearch}>
            Rechercher
          </Button>
        </div>
      </div>

      {/* Message si aucun client */}
      {clients.length === 0 && !loading && (
        <div className="text-center py-12">
          <Building2 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">Aucun client</h3>
          <p className="mt-1 text-sm text-gray-500">
            Commencez par créer un nouveau client.
          </p>
          <div className="mt-6">
            <Button icon={Plus} onClick={openCreateModal}>
              Nouveau client
            </Button>
          </div>
        </div>
      )}

      {/* Clients Grid */}
      {clients.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {clients.map((client) => (
            <div key={client.id} className="card hover:shadow-xl transition-all duration-200 border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Building2 className="text-primary-600" size={26} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg truncate">
                      {client.nom_entreprise}
                    </h3>
                    {client.email && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <Mail size={14} className="text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-600 truncate">{client.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 flex-shrink-0 ml-2">
                  <CheckCircle size={12} />
                  Actif
                </span>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleEdit(client)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
                >
                  <Edit size={16} />
                  <span className="text-sm">Modifier</span>
                </button>
                <button
                  onClick={() => handleDelete(client.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                >
                  <Trash2 size={16} />
                  <span className="text-sm">Supprimer</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingClient ? 'Modifier le client' : 'Nouveau client'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Nom de l'entreprise"
            value={formData.nom_entreprise}
            onChange={(e) => setFormData({ ...formData, nom_entreprise: e.target.value })}
            placeholder="Ex: ACME Corporation"
            required
          />

          <Input
            type="email"
            label="Email de l'entreprise"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="contact@entreprise.com"
            required
          />

          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="primary" className="flex-1">
              {editingClient ? 'Modifier' : 'Créer'}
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