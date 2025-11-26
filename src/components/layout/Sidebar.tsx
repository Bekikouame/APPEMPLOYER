import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  MessageSquare,
  LogOut,
  UserCircle,
  Inbox,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const isManager = user?.role === 'manager';

  const managerLinks = [
    { to: '/manager/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/manager/clients', icon: Building2, label: 'Clients' },
    { to: '/manager/employees', icon: Users, label: 'Employés' },
    { to: '/manager/documents', icon: FileText, label: 'Documents' },
    { to: '/manager/messages', icon: MessageSquare, label: 'Messages' },
  ];

  const employeeLinks = [
    { to: '/employee/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/employee/documents', icon: FileText, label: 'Mes Documents' },
    { to: '/employee/messages', icon: Inbox, label: 'Mes Messages' },
    { to: '/employee/profile', icon: UserCircle, label: 'Mon Profil' },
  ];

  const links = isManager ? managerLinks : employeeLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
            <Users className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">Employee Mgmt</h1>
            <p className="text-xs text-gray-500">
              {isManager ? 'Manager' : 'Employé'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-primary-50 text-primary-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`
            }
          >
            <link.icon size={20} />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold">
              {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-sm text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};