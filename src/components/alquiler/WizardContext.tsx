'use client';

import { createContext, useContext, useState } from 'react';
import { DraftRentalItem, RentalDraft } from '@/lib/types/database';
import { todayStr, tomorrowStr } from '@/lib/utils/dates';

interface WizardContextType {
  step: 1 | 2 | 3;
  draft: RentalDraft;
  setStep: (s: 1 | 2 | 3) => void;
  updateDraft: (partial: Partial<RentalDraft>) => void;
  addItem: (item: DraftRentalItem) => void;
  removeItem: (productId: string) => void;
  updateItem: (productId: string, partial: Partial<DraftRentalItem>) => void;
  resetDraft: () => void;
}

const defaultDraft: RentalDraft = {
  client_id: '',
  client_name: '',
  event_date: todayStr(),
  return_date: tomorrowStr(),
  event_address: '',
  flete: 0,
  sena: 0,
  notes: '',
  items: [],
};

const WizardContext = createContext<WizardContextType>({
  step: 1,
  draft: defaultDraft,
  setStep: () => {},
  updateDraft: () => {},
  addItem: () => {},
  removeItem: () => {},
  updateItem: () => {},
  resetDraft: () => {},
});

export function WizardProvider({ children }: { children: React.ReactNode }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draft, setDraft] = useState<RentalDraft>(defaultDraft);

  function updateDraft(partial: Partial<RentalDraft>) {
    setDraft(prev => ({ ...prev, ...partial }));
  }

  function addItem(item: DraftRentalItem) {
    setDraft(prev => {
      const exists = prev.items.findIndex(i => i.product.id === item.product.id);
      if (exists >= 0) {
        const updated = [...prev.items];
        updated[exists] = item;
        return { ...prev, items: updated };
      }
      return { ...prev, items: [...prev.items, item] };
    });
  }

  function removeItem(productId: string) {
    setDraft(prev => ({ ...prev, items: prev.items.filter(i => i.product.id !== productId) }));
  }

  function updateItem(productId: string, partial: Partial<DraftRentalItem>) {
    setDraft(prev => ({
      ...prev,
      items: prev.items.map(i => i.product.id === productId ? { ...i, ...partial } : i),
    }));
  }

  function resetDraft() {
    setDraft(defaultDraft);
    setStep(1);
  }

  return (
    <WizardContext.Provider value={{ step, draft, setStep, updateDraft, addItem, removeItem, updateItem, resetDraft }}>
      {children}
    </WizardContext.Provider>
  );
}

export function useWizard() {
  return useContext(WizardContext);
}
