import React, { useEffect, useState } from 'react';
import { FileText, Download, Eye, Search } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { documentService } from '../../services/document.service';
import { useAuthStore } from '../../store/authStore';
import type { Document } from '../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const EmployeeDocuments: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filteredDocs, setFilteredDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    filterDocuments();
  }, [searchQuery, filterType, documents]);

  const loadDocuments = async () => {
    if (!user?.id) return;

    try {
      const data = await documentService.getByEmployee(user.id);
      setDocuments(data);
      setFilteredDocs(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des documents');
    } finally {
      setLoading(false);
    }
  };

  const filterDocuments = () => {
    let filtered = [...documents];

    if (searchQuery) {
      filtered = filtered.filter((doc) =>
        doc.titre.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter((doc) => doc.type === filterType);
    }

    setFilteredDocs(filtered);
  };

  const handleDownload = async (id: string, filename: string) => {
    try {
      const response = await documentService.download(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      await documentService.markAsRead(id);
      toast.success('Document téléchargé');
      loadDocuments();
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    }
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      bulletin_paie: 'Bulletin de paie',
      contrat: 'Contrat',
      attestation: 'Attestation',
      autre: 'Autre',
    };
    return types[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      bulletin_paie: 'bg-blue-100 text-blue-700',
      contrat: 'bg-green-100 text-green-700',
      attestation: 'bg-purple-100 text-purple-700',
      autre: 'bg-gray-100 text-gray-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mes Documents</h1>
        <p className="text-gray-600 mt-1">{documents.length} document(s) disponible(s)</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            icon={Search}
            placeholder="Rechercher un document..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="input-field"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">Tous les types</option>
            <option value="bulletin_paie">Bulletin de paie</option>
            <option value="contrat">Contrat</option>
            <option value="attestation">Attestation</option>
            <option value="autre">Autre</option>
          </select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocs.map((doc) => (
          <div key={doc.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <FileText className="text-primary-600" size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{doc.titre}</h3>
                  <p className="text-xs text-gray-500">{doc.fichier_nom}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(doc.type)}`}>
                  {getTypeLabel(doc.type)}
                </span>
                {!doc.est_lu && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                    Nouveau
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">
                Envoyé le {format(new Date(doc.date_upload), 'dd MMMM yyyy', { locale: fr })}
              </p>
              {doc.description && (
                <p className="text-sm text-gray-500 line-clamp-2">{doc.description}</p>
              )}
            </div>

            <button
              onClick={() => handleDownload(doc.id, doc.fichier_nom)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              <Download size={18} />
              <span className="font-medium">Télécharger</span>
            </button>
          </div>
        ))}
      </div>

      {filteredDocs.length === 0 && (
        <div className="card text-center py-12">
          <FileText className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Aucun document disponible
          </h3>
          <p className="text-gray-500">
            {searchQuery || filterType !== 'all'
              ? 'Aucun document ne correspond à vos critères'
              : 'Vous n\'avez pas encore de documents'}
          </p>
        </div>
      )}
    </div>
  );
};