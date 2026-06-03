'use client';

import { useState } from 'react';
import { User, Calendar, MapPin, ChevronRight } from 'lucide-react';
import { useWizard } from './WizardContext';
import { ClientSearchModal } from './ClientSearchModal';
import { Client } from '@/lib/types/database';
import { WizardShell } from './WizardShell';

export function StepClientDates({ onNext }: { onNext: () => void }) {
  const { draft, updateDraft } = useWizard();
  const [showClientModal, setShowClientModal] = useState(false);

  const canProceed = !!draft.client_id && !!draft.event_date && !!draft.return_date;

  function handleClientSelect(client: Client) {
    updateDraft({ client_id: client.id, client_name: client.full_name });
  }

  return (
    <>
      <WizardShell
        currentStep={1}
        onNext={canProceed ? onNext : undefined}
        isNextDisabled={!canProceed}
      >
        <div className="px-4 pt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cliente <span className="text-red-500">*</span>
            </label>
            <button
              onClick={() => setShowClientModal(true)}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
            >
              <User className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <span className={`flex-1 text-base ${draft.client_name ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                {draft.client_name || 'Seleccionar cliente...'}
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha del evento <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={draft.event_date}
                  onChange={e => updateDraft({ event_date: e.target.value })}
                  className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Devolución <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={draft.return_date}
                  min={draft.event_date}
                  onChange={e => updateDraft({ return_date: e.target.value })}
                  className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dirección del evento
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <textarea
                value={draft.event_address}
                onChange={e => updateDraft({ event_address: e.target.value })}
                placeholder="Calle, número, barrio, ciudad..."
                rows={2}
                className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600 resize-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
            <textarea
              value={draft.notes}
              onChange={e => updateDraft({ notes: e.target.value })}
              placeholder="Observaciones adicionales..."
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600 resize-none"
            />
          </div>
        </div>
      </WizardShell>

      <ClientSearchModal
        isOpen={showClientModal}
        onClose={() => setShowClientModal(false)}
        onSelect={handleClientSelect}
      />
    </>
  );
}
