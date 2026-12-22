'use client';

import React, { useState } from 'react';
import Calculator from '@/components/Calculator';
import EmailGateModal from '@/components/EmailGateModal';
import { CalculationResult } from '@/lib/calculator';
import { CalculatorInput } from '@/lib/schema';

interface CalculatorClientShellProps {
  initialToolIds?: string[];
  initialHourlyRate?: number;
  initialTaxBracketPercent?: 22 | 24 | 32;
  placementSubId?: string;
  startInExampleMode?: boolean;
}

export default function CalculatorClientShell({
  initialToolIds,
  initialHourlyRate = 75,
  initialTaxBracketPercent = 24,
  placementSubId = 'calc_main_card',
  startInExampleMode = false,
}: CalculatorClientShellProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<{
    result: CalculationResult | null;
    input: CalculatorInput | null;
  }>({ result: null, input: null });

  const handleOpenEmailGate = (result: CalculationResult, input: CalculatorInput) => {
    setModalData({ result, input });
    setModalOpen(true);
  };

  return (
    <>
      <Calculator
        initialToolIds={initialToolIds}
        initialHourlyRate={initialHourlyRate}
        initialTaxBracketPercent={initialTaxBracketPercent}
        placementSubId={placementSubId}
        startInExampleMode={startInExampleMode}
        onOpenEmailGate={handleOpenEmailGate}
      />
      <EmailGateModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        result={modalData.result}
        input={modalData.input}
      />
    </>
  );
}
