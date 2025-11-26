import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Building2, User, Users } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState<'manager' | 'employee'>('employee');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authService.login(formData);
      setAuth(response.user, response.access_token);
      toast.success(`Bienvenue ${response.user.prenom} !`);
      
      // Redirection selon le rôle
      if (response.user.role === 'manager') {
        navigate('/manager/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (type: 'manager' | 'employee') => {
    if (type === 'manager') {
      setFormData({
        email: 'admin@example.com',
        password: 'Admin123456',
      });
      setUserType('manager');
    } else {
      // Exemple pour un employé - à adapter selon vos données
      setFormData({
        email: 'employe@example.com',
        password: 'Employe123',
      });
      setUserType('employee');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Orange Gradient */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-500 to-primary-700 p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
        </div>

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <Building2 className="text-primary-500" size={30} />
            </div>
            <span className="text-2xl font-bold text-white">Employee Manager</span>
          </div>
        </div>

        <div className="relative z-10 text-white">
          <h2 className="text-4xl font-bold mb-4 leading-tight">
            Gérez vos employés en toute simplicité
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Une plateforme complète pour la gestion des documents, bulletins de paie et communications internes.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span className="text-primary-50">Gestion centralisée des employés</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span className="text-primary-50">Distribution automatique des documents</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span className="text-primary-50">Messagerie interne sécurisée</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-primary-100 text-sm">
          © 2025 Employee Manager. Tous droits réservés.
        </div>
      </div>

      {/* Right Side - White Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center">
              <Building2 className="text-white" size={28} />
            </div>
            <span className="text-2xl font-bold text-gray-900">Employee Manager</span>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Form Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Connexion
              </h1>
              <p className="text-gray-600">
                Accédez à votre espace personnel
              </p>
            </div>

            {/* User Type Selector */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Je suis :
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setUserType('employee')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    userType === 'employee'
                      ? 'border-primary-500 bg-primary-50 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <User className={`mx-auto mb-2 ${
                    userType === 'employee' ? 'text-primary-500' : 'text-gray-400'
                  }`} size={24} />
                  <div className={`text-sm font-semibold ${
                    userType === 'employee' ? 'text-primary-700' : 'text-gray-600'
                  }`}>
                    Employé
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setUserType('manager')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    userType === 'manager'
                      ? 'border-primary-500 bg-primary-50 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <Users className={`mx-auto mb-2 ${
                    userType === 'manager' ? 'text-primary-500' : 'text-gray-400'
                  }`} size={24} />
                  <div className={`text-sm font-semibold ${
                    userType === 'manager' ? 'text-primary-700' : 'text-gray-600'
                  }`}>
                    Manager
                  </div>
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Adresse email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="email"
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-gray-900 placeholder-gray-400 bg-white"
                    placeholder="nom@entreprise.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="password"
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-gray-900 placeholder-gray-400 bg-white"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500 cursor-pointer"
                  />
                  <span className="ml-2 text-sm text-gray-600">Se souvenir de moi</span>
                </label>
                <button
                  type="button"
                  className="text-sm font-semibold text-primary-500 hover:text-primary-600 transition-colors"
                >
                  Mot de passe oublié ?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Connexion en cours...</span>
                  </>
                ) : (
                  <>
                    <span>Se connecter</span>
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Test Credentials */}
          {/* <div className="mt-6 p-5 bg-white rounded-xl border-2 border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                Comptes de test
              </p>
            </div>
            
            <div className="space-y-3">
            
              <div className="p-3 bg-primary-50 rounded-lg border border-primary-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-primary-600" />
                    <span className="text-xs font-semibold text-primary-700">Manager</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickFill('manager')}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 underline"
                  >
                    Remplir
                  </button>
                </div>
                <div className="space-y-1 text-xs text-gray-700 font-mono">
                  <p>📧 admin@example.com</p>
                  <p>🔒 Admin123456</p>
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-blue-600" />
                    <span className="text-xs font-semibold text-blue-700">Employé</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickFill('employee')}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 underline"
                  >
                    Remplir
                  </button>
                </div>
                <div className="space-y-1 text-xs text-gray-700 font-mono">
                  <p>📧 employe@example.com</p>
                  <p>🔒 Employe123</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-3 text-center">
              💡 Utilisez ces comptes pour tester l'application
            </p>
          </div> */}

          {/* Mobile Footer */}
          {/* <div className="lg:hidden text-center mt-6 text-sm text-gray-500">
            © 2025 Employee Manager
          </div> */}
        </div>
      </div>
    </div>
  );
};