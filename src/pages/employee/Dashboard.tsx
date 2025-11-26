import React, { useEffect, useState } from 'react';
import { FileText, MessageSquare, Download, Mail } from 'lucide-react';
import { StatsCard } from '../../components/dashboard/StatsCard';
import { documentService } from '../../services/document.service';
import { messageService } from '../../services/message.service';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const EmployeeDashboard: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    documents: 0,
    documentsNonLus: 0,
    messages: 0,
    messagesNonLus: 0,
  });
  const [recentDocs, setRecentDocs] = useState<any[]>([]);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!user?.id) return;

    try {
      const [docs, messages, unreadCount] = await Promise.all([
        documentService.getByEmployee(user.id),
        messageService.getByEmployee(user.id),
        messageService.getUnreadCount(),
      ]);

      setStats({
        documents: docs.length,
        documentsNonLus: docs.filter((d: any) => !d.est_lu).length,
        messages: messages.length,
        messagesNonLus: unreadCount.count,
      });

      setRecentDocs(docs.slice(0, 5));
      setRecentMessages(messages.slice(0, 5));
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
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
      loadData();
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    }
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
        <h1 className="text-3xl font-bold text-gray-900">
          Bonjour, {user?.prenom} {user?.nom}
        </h1>
        <p className="text-gray-600 mt-1">Bienvenue sur votre espace personnel</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Documents"
          value={stats.documents}
          icon={FileText}
          color="primary"
          trend={{ value: `${stats.documentsNonLus} non lus`, isPositive: false }}
        />
        <StatsCard
          title="Messages"
          value={stats.messages}
          icon={MessageSquare}
          color="success"
          trend={{ value: `${stats.messagesNonLus} non lus`, isPositive: false }}
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Documents récents</h2>
            <a href="/employee/documents" className="text-sm text-primary-500 hover:text-primary-600 font-medium">
              Voir tout
            </a>
          </div>
          <div className="space-y-3">
            {recentDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileText className="text-primary-500 flex-shrink-0" size={20} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900 truncate">{doc.titre}</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(doc.date_upload), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(doc.id, doc.fichier_nom)}
                  className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors flex-shrink-0"
                  title="Télécharger"
                >
                  <Download size={18} />
                </button>
              </div>
            ))}
            {recentDocs.length === 0 && (
              <p className="text-center text-gray-500 py-4">Aucun document disponible</p>
            )}
          </div>
        </div>

        {/* Recent Messages */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Messages récents</h2>
            <a href="/employee/messages" className="text-sm text-primary-500 hover:text-primary-600 font-medium">
              Voir tout
            </a>
          </div>
          <div className="space-y-3">
            {recentMessages.map((msg) => (
              <div key={msg.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-start gap-3">
                  <Mail className="text-primary-500 flex-shrink-0 mt-1" size={20} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{msg.sujet}</p>
                    <p className="text-sm text-gray-600 line-clamp-2 mt-1">{msg.contenu}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(msg.date_envoi), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  </div>
                  {!msg.est_lu && (
                    <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-2"></span>
                  )}
                </div>
              </div>
            ))}
            {recentMessages.length === 0 && (
              <p className="text-center text-gray-500 py-4">Aucun message</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};