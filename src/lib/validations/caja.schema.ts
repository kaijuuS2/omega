import { z } from 'zod';

export const egresoSchema = z.object({
  amount: z.number().min(1, 'El monto debe ser mayor a 0'),
  category: z.string().min(1, 'Seleccione una categoría'),
  description: z.string().optional(),
});

export type EgresoFormValues = z.infer<typeof egresoSchema>;

export const EGRESO_CATEGORIES = [
  { value: 'combustible', label: 'Combustible' },
  { value: 'mantenimiento', label: 'Mantenimiento' },
  { value: 'transporte', label: 'Transporte' },
  { value: 'limpieza', label: 'Limpieza' },
  { value: 'personal', label: 'Personal' },
  { value: 'varios', label: 'Varios' },
] as const;
