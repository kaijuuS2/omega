export function formatGs(amount: number): string {
  return 'Gs. ' + Math.round(amount).toLocaleString('es-PY', {
    maximumFractionDigits: 0,
    useGrouping: true,
  });
}

export function parseGs(input: string): number {
  const cleaned = input.replace(/[^0-9]/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

export function formatGsCompact(amount: number): string {
  if (amount >= 1_000_000) {
    return 'Gs. ' + (amount / 1_000_000).toFixed(1).replace('.', ',') + 'M';
  }
  if (amount >= 1_000) {
    return 'Gs. ' + (amount / 1_000).toFixed(0) + 'K';
  }
  return formatGs(amount);
}
