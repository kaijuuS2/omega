import { z } from 'zod';
import { todayStr } from '@/lib/utils/dates';

export const stepClientDatesSchema = z.object({
  client_id: z.string().uuid({ message: 'Seleccione un cliente' }),
  event_date: z.string().min(1, 'Ingrese la fecha del evento'),
  return_date: z.string().min(1, 'Ingrese la fecha de devolución'),
  event_address: z.string().optional(),
});

export const stepSummarySchema = z.object({
  flete: z.number().min(0, 'El flete no puede ser negativo'),
  sena: z.number().min(0, 'La seña no puede ser negativa'),
  notes: z.string().optional(),
});

export type StepClientDatesValues = z.infer<typeof stepClientDatesSchema>;
export type StepSummaryValues = z.infer<typeof stepSummarySchema>;
