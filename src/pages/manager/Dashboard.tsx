import React, { useEffect, useState } from 'react';
import { Users, Building2, FileText, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';
import { StatsCard } from '../../components/dashboard/StatsCard';
import { employeeService } from '../../services/employee.service';
import { clientService } from '../../services/client.service';
import { documentService } from '../../services/document.service';
import { messageService } from '../../services/message.service';
import toast from 'react-hot-toast';

export const ManagerDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    employees: { total: 0, actifs: 0, inactifs: 0 },
    clients: { total: 0, actifs: 0, inactifs: 0 },
    documents: { total: 0, lus: 0, non_lus: 0 },
    messages: { total: 0, lus: 0, non_lus: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [employeeStats, clientStats, documentStats, messageStats] = await Promise.all([
        employeeService.getStats(),
        clientService.getStats(),
        documentService.getStats(),
        messageService.getStats(),
      ]);

      setStats({
        employees: employeeStats,
        clients: clientStats,
        documents: documentStats,
        messages: messageStats.destinataires || { total: 0, lus: 0, non_lus: 0 },
      });
    } catch (error) {
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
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
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-1">Vue d'ensemble de votre activité</p>
      </div>

      {/* Stats Grid - Meilleures colonnes responsives */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
        <StatsCard
          title="Employés Actifs"
          value={stats.employees.actifs}
          icon={Users}
          color="primary"
          trend={{ value: `${stats.employees.total} total`, isPositive: true }}
        />

        <StatsCard
          title="Clients"
          value={stats.clients.actifs}
          icon={Building2}
          color="success"
          trend={{ value: `${stats.clients.total} total`, isPositive: true }}
        />

        <StatsCard
          title="Documents"
          value={stats.documents.total}
          icon={FileText}
          color="warning"
          trend={{ value: `${stats.documents.non_lus} non lus`, isPositive: false }}
        />

        <StatsCard
          title="Messages"
          value={stats.messages.total}
          icon={MessageSquare}
          color="danger"
          trend={{ value: `${stats.messages.non_lus} non lus`, isPositive: false }}
        />
      </div>

      {/* Recent Activity Section - Meilleure grille */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {/* Quick Actions avec meilleurs effets de survol */}
        {/* <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Actions rapides</h2>
          <div className="space-y-3">
            <a
              href="/manager/employees"
              className="group flex items-center justify-between p-4 bg-gray-50 hover:bg-primary-50 rounded-lg transition-all duration-200 hover:shadow-md border border-transparent hover:border-primary-200"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg group-hover:bg-primary-100 transition-colors">
                  <Users className="text-primary-500 group-hover:text-primary-600" size={20} />
                </div>
                <span className="font-medium text-gray-900 group-hover:text-primary-700">
                  Gérer les employés
                </span>
              </div>
              <ArrowRight className="text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" size={18} />
            </a>

            <a
              href="/manager/documents"
              className="group flex items-center justify-between p-4 bg-gray-50 hover:bg-primary-50 rounded-lg transition-all duration-200 hover:shadow-md border border-transparent hover:border-primary-200"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg group-hover:bg-primary-100 transition-colors">
                  <FileText className="text-primary-500 group-hover:text-primary-600" size={20} />
                </div>
                <span className="font-medium text-gray-900 group-hover:text-primary-700">
                  Envoyer des documents
                </span>
              </div>
              <ArrowRight className="text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" size={18} />
            </a>

            <a
              href="/manager/messages"
              className="group flex items-center justify-between p-4 bg-gray-50 hover:bg-primary-50 rounded-lg transition-all duration-200 hover:shadow-md border border-transparent hover:border-primary-200"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg group-hover:bg-primary-100 transition-colors">
                  <MessageSquare className="text-primary-500 group-hover:text-primary-600" size={20} />
                </div>
                <span className="font-medium text-gray-900 group-hover:text-primary-700">
                  Envoyer un message
                </span>
              </div>
              <ArrowRight className="text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" size={18} />
            </a>
          </div>
        </div> */}

        {/* Statistics avec meilleurs effets de survol */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Activité récente</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-gray-50 transition-colors cursor-default border-b border-gray-100 last:border-b-0">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Employés actifs</span>
              </div>
              <span className="font-bold text-gray-900 text-lg">{stats.employees.actifs}</span>
            </div>

            <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-gray-50 transition-colors cursor-default border-b border-gray-100 last:border-b-0">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Employés inactifs</span>
              </div>
              <span className="font-bold text-gray-900 text-lg">{stats.employees.inactifs}</span>
            </div>

            <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-gray-50 transition-colors cursor-default border-b border-gray-100 last:border-b-0">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Documents non lus</span>
              </div>
              <span className="font-bold text-gray-900 text-lg">{stats.documents.non_lus}</span>
            </div>

            <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-gray-50 transition-colors cursor-default">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Messages non lus</span>
              </div>
              <span className="font-bold text-gray-900 text-lg">{stats.messages.non_lus}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};