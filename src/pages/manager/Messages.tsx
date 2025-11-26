import React, { useEffect, useState } from 'react';
import { Send, MessageSquare, Users, Trash2, Eye } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { messageService } from '../../services/message.service';
import { employeeService } from '../../services/employee.service';
import type { Message, Employee } from '../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const ManagerMessages: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [messageType, setMessageType] = useState<'individuel' | 'groupe'>('individuel');
  const [formData, setFormData] = useState({
    employee_id: '',
    employee_ids: [] as string[],
    sujet: '',
    contenu: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [messagesData, employeesData] = await Promise.all([
        messageService.getAll(),
        employeeService.getAll(),
      ]);
      setMessages(messagesData);
      setEmployees(employeesData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (messageType === 'individuel') {
        await messageService.sendIndividual({
          employee_id: formData.employee_id,
          sujet: formData.sujet,
          contenu: formData.contenu,
        });
      } else {
        await messageService.sendGroup({
          employee_ids: formData.employee_ids,
          sujet: formData.sujet,
          contenu: formData.contenu,
        });
      }
      toast.success('Message envoyé avec succès');
      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'envoi');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) return;
    try {
      await messageService.delete(id);
      toast.success('Message supprimé');
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      employee_ids: [],
      sujet: '',
      contenu: '',
    });
    setMessageType('individuel');
  };

  const handleEmployeeToggle = (employeeId: string) => {
    setFormData((prev) => ({
      ...prev,
      employee_ids: prev.employee_ids.includes(employeeId)
        ? prev.employee_ids.filter((id) => id !== employeeId)
        : [...prev.employee_ids, employeeId],
    }));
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
          <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600 mt-1">{messages.length} message(s) envoyé(s)</p>
        </div>
        <Button icon={Send} onClick={() => setIsModalOpen(true)}>
          Nouveau message
        </Button>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="card hover:shadow-lg transition-all duration-200 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  message.type === 'groupe' ? 'bg-purple-100' : 'bg-blue-100'
                }`}>
                  {message.type === 'groupe' ? (
                    <Users className="text-purple-600" size={24} />
                  ) : (
                    <MessageSquare className="text-blue-600" size={24} />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{message.sujet}</h3>
                  <p className="text-sm text-gray-500">
                    {format(new Date(message.date_envoi), 'dd MMM yyyy à HH:mm', { locale: fr })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  message.type === 'groupe'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {message.type === 'groupe' ? 'Message groupé' : 'Message individuel'}
                </span>
                <button
                  onClick={() => handleDelete(message.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Supprimer"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{message.contenu}</p>
          </div>
        ))}
      </div>

      {/* Send Message Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title="Envoyer un message"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type de message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Type de message
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMessageType('individuel')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  messageType === 'individuel'
                    ? 'border-primary-500 bg-primary-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <MessageSquare className={`mx-auto mb-2 ${
                  messageType === 'individuel' ? 'text-primary-500' : 'text-gray-400'
                }`} size={24} />
                <div className="font-medium text-gray-900">Individuel</div>
                <div className="text-xs text-gray-500 mt-1">Envoyer à un employé</div>
              </button>
              <button
                type="button"
                onClick={() => setMessageType('groupe')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  messageType === 'groupe'
                    ? 'border-primary-500 bg-primary-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <Users className={`mx-auto mb-2 ${
                  messageType === 'groupe' ? 'text-primary-500' : 'text-gray-400'
                }`} size={24} />
                <div className="font-medium text-gray-900">Groupe</div>
                <div className="text-xs text-gray-500 mt-1">Envoyer à plusieurs</div>
              </button>
            </div>
          </div>

          {/* Destinataire(s) */}
          {messageType === 'individuel' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destinataire
              </label>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-900 transition-colors"
                value={formData.employee_id}
                onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                required
              >
                <option value="">Sélectionner un employé</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.prenom} {emp.nom} - {emp.email}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destinataires ({formData.employee_ids.length} sélectionné(s))
              </label>
              <div className="max-h-64 overflow-y-auto border-2 border-gray-300 rounded-lg bg-white">
                {employees.map((emp) => (
                  <label
                    key={emp.id}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0"
                  >
                    <input
                      type="checkbox"
                      checked={formData.employee_ids.includes(emp.id)}
                      onChange={() => handleEmployeeToggle(emp.id)}
                      className="w-5 h-5 text-primary-500 rounded focus:ring-primary-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900">
                        {emp.prenom} {emp.nom}
                      </div>
                      <div className="text-sm text-gray-500 truncate">{emp.email}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          <Input
            label="Sujet"
            value={formData.sujet}
            onChange={(e) => setFormData({ ...formData, sujet: e.target.value })}
            required
            placeholder="Objet du message..."
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-900 min-h-[150px] resize-none transition-colors"
              value={formData.contenu}
              onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
              placeholder="Votre message..."
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="primary" className="flex-1" icon={Send}>
              Envoyer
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