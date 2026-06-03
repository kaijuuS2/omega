'use client';

import { WizardProvider, useWizard } from '@/components/alquiler/WizardContext';
import { StepClientDates } from '@/components/alquiler/StepClientDates';
import { StepProducts } from '@/components/alquiler/StepProducts';
import { StepSummary } from '@/components/alquiler/StepSummary';

function WizardContent() {
  const { step, setStep } = useWizard();

  return (
    <>
      {step === 1 && <StepClientDates onNext={() => setStep(2)} />}
      {step === 2 && <StepProducts onNext={() => setStep(3)} onPrev={() => setStep(1)} />}
      {step === 3 && <StepSummary onPrev={() => setStep(2)} />}
    </>
  );
}

export default function NuevoAlquilerPage() {
  return (
    <WizardProvider>
      <WizardContent />
    </WizardProvider>
  );
}
