'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, User } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Client } from '@/lib/types/database';
import { fetchClients } from '@/lib/queries/clients';
import { createClient } from '@/lib/mutations/clients';
import { queryKeys } from '@/lib/queries/keys';

interface ClientSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (client: Client) => void;
}

export function ClientSearchModal({ isOpen, onClose, onSelect }: ClientSearchModalProps) {
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const qc = useQueryClient();

  const { data: clients = [] } = useQuery({
    queryKey: queryKeys.clients.all,
    queryFn: fetchClients,
    enabled: isOpen,
  });

  const createMutation = useMutation({
    mutationFn: createClient,
    onSuccess: (client) => {
      qc.invalidateQueries({ queryKey: queryKeys.clients.all });
      onSelect(client);
      onClose();
      setCreating(false);
      setNewName('');
      setNewPhone('');
    },
  });

  const filtered = clients.filter(c =>
    !search || c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone && c.phone.includes(search))
  );

  async function handleCreate() {
    if (!newName.trim()) return;
    createMutation.mutate({
      full_name: newName.trim(),
      phone: newPhone.trim() || undefined,
      whatsapp: newPhone.trim() || undefined,
    });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Seleccionar cliente">
      {creating ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo *</label>
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Nombre del cliente"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base bg-gray-50 focus:outline-none focus:ring-2 focus:ring-accent-600"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono / WhatsApp</label>
            <input
              type="tel"
              value={newPhone}
              onChange={e => setNewPhone(e.target.value)}
              placeholder="0981 000 000"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base bg-gray-50 focus:outline-none focus:ring-2 focus:ring-accent-600"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreating(false)} className="flex-1">
              Cancelar
            </Button>
            <Button
              onClick={handleCreate}
              loading={createMutation.isPending}
              disabled={!newName.trim()}
              className="flex-1"
            >
              Crear cliente
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre o teléfono..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
              autoFocus
            />
          </div>

          <button
            onClick={() => setCreating(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed border-accent-200 text-accent-600 hover:bg-accent-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Nuevo cliente</span>
          </button>

          <div className="space-y-1">
            {filtered.map(client => (
              <button
                key={client.id}
                onClick={() => { onSelect(client); onClose(); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-full bg-accent-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-accent-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{client.full_name}</p>
                  {client.phone && <p className="text-xs text-gray-500">{client.phone}</p>}
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">No hay resultados</p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
