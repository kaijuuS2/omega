import { Rental, SemaforoColor } from '@/lib/types/database';

export function getRentalColor(rental: Rental, today: Date = new Date()): SemaforoColor {
  if (rental.status === 'Completado' || rental.status === 'Cancelado') {
    return 'green';
  }

  const todayStr = today.toISOString().split('T')[0];
  const tomorrowDate = new Date(today);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().split('T')[0];

  if (rental.event_date < todayStr) return 'red';
  if (rental.event_date === todayStr || rental.event_date === tomorrowStr) return 'yellow';
  return 'green';
}

export function getSemaforoCounts(rentals: Rental[]): { red: number; yellow: number; green: number } {
  return rentals.reduce(
    (acc, r) => {
      acc[getRentalColor(r)]++;
      return acc;
    },
    { red: 0, yellow: 0, green: 0 }
  );
}

export const semaforoConfig = {
  red: {
    bg: 'bg-red-50',
    border: 'border-red-400',
    badge: 'bg-red-100 text-red-700',
    dot: 'bg-red-500',
    label: 'Urgente',
  },
  yellow: {
    bg: 'bg-amber-50',
    border: 'border-amber-400',
    badge: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-500',
    label: 'Hoy/Mañana',
  },
  green: {
    bg: 'bg-white',
    border: 'border-gray-200',
    badge: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
    label: 'Programado',
  },
} as const;
