import React, { useState } from 'react';
import { User, Mail, Phone, Briefcase, Building2, Calendar, Save } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuthStore } from '../../store/authStore';
import { employeeService } from '../../services/employee.service';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const EmployeeProfile: React.FC = () => {
  const { user, setAuth } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: user?.email || '',
    telephone: user?.telephone || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setLoading(true);
    try {
      const updated = await employeeService.update(user.id, formData);
      
      // Mettre à jour le user dans le store
      const token = localStorage.getItem('token');
      if (token) {
        setAuth({ ...user, ...updated }, token);
      }
      
      toast.success('Profil mis à jour avec succès');
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      email: user?.email || '',
      telephone: user?.telephone || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
        <p className="text-gray-600 mt-1">Gérez vos informations personnelles</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card text-center">
          <div className="w-24 h-24 bg-primary-500 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-3xl text-white font-bold">
              {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
            </span>
          </div>
          <h2 className="text-xl font-bold text-gray-900">
            {user?.prenom} {user?.nom}
          </h2>
          <p className="text-gray-500 mt-1">{user?.email}</p>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm">
                <Briefcase className="text-gray-400" size={18} />
                <span className="text-gray-600">
                  {user?.poste || 'Non renseigné'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Building2 className="text-gray-400" size={18} />
                <span className="text-gray-600">
                  {user?.client?.nom_entreprise || 'Non renseigné'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="text-gray-400" size={18} />
                <span className="text-gray-600">
                  Membre depuis {format(new Date(user?.created_at || ''), 'MMMM yyyy', { locale: fr })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Informations personnelles
            </h2>
            {!isEditing && (
              <Button
                variant="secondary"
                onClick={() => setIsEditing(true)}
              >
                Modifier
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Prénom"
                value={user?.prenom || ''}
                disabled
                icon={User}
              />
              <Input
                label="Nom"
                value={user?.nom || ''}
                disabled
                icon={User}
              />
            </div>

            <Input
              type="email"
              label="Email"
              icon={Mail}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={!isEditing}
            />

            <Input
              label="Téléphone"
              icon={Phone}
              value={formData.telephone}
              onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
              disabled={!isEditing}
            />

            <Input
              label="Poste"
              icon={Briefcase}
              value={user?.poste || 'Non renseigné'}
              disabled
            />

            <Input
              label="Entreprise"
              icon={Building2}
              value={user?.client?.nom_entreprise || 'Non renseigné'}
              disabled
            />

            {isEditing && (
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  icon={Save}
                  loading={loading}
                  className="flex-1"
                >
                  Enregistrer
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Annuler
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};