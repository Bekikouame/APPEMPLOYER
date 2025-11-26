import React, { useEffect, useState } from 'react';
import { MessageSquare, Mail, MailOpen } from 'lucide-react';
import { messageService } from '../../services/message.service';
import { useAuthStore } from '../../store/authStore';
import type { Message } from '../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const EmployeeMessages: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    if (!user?.id) return;

    try {
      const data = await messageService.getByEmployee(user.id);
      setMessages(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMessage = async (message: any) => {
    setSelectedMessage(message);
    
    if (!message.est_lu) {
      try {
        await messageService.markAsRead(message.id);
        loadMessages();
      } catch (error) {
        console.error('Erreur lors du marquage comme lu');
      }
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
        <h1 className="text-3xl font-bold text-gray-900">Mes Messages</h1>
        <p className="text-gray-600 mt-1">
          {messages.filter((m) => !m.est_lu).length} message(s) non lu(s)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages List */}
        <div className="lg:col-span-1 card max-h-[calc(100vh-250px)] overflow-y-auto">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Boîte de réception</h2>
          <div className="space-y-2">
            {messages.map((message) => (
              <button
                key={message.id}
                onClick={() => handleSelectMessage(message)}
                className={`w-full text-left p-4 rounded-lg transition-all ${
                  selectedMessage?.id === message.id
                    ? 'bg-primary-50 border-2 border-primary-500'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {message.est_lu ? (
                      <MailOpen className="text-gray-400" size={20} />
                    ) : (
                      <Mail className="text-primary-500" size={20} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className={`font-medium truncate ${
                        message.est_lu ? 'text-gray-700' : 'text-gray-900'
                      }`}>
                        {message.sujet}
                      </p>
                      {!message.est_lu && (
                        <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0"></span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {message.contenu.substring(0, 50)}...
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {format(new Date(message.date_envoi), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  </div>
                </div>
              </button>
            ))}
            {messages.length === 0 && (
              <div className="text-center py-8">
                <MessageSquare className="mx-auto text-gray-400 mb-3" size={48} />
                <p className="text-gray-500">Aucun message</p>
              </div>
            )}
          </div>
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2 card">
          {selectedMessage ? (
            <div>
              <div className="pb-4 border-b border-gray-200 mb-4">
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedMessage.sujet}
                  </h2>
                  {selectedMessage.type === 'groupe' && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                      Message groupé
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  Reçu le {format(new Date(selectedMessage.date_envoi), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                </p>
              </div>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {selectedMessage.contenu}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <div className="text-center">
                <MessageSquare className="mx-auto text-gray-400 mb-4" size={64} />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Sélectionnez un message
                </h3>
                <p className="text-gray-500">
                  Cliquez sur un message dans la liste pour le lire
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};