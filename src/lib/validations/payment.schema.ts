import { z } from 'zod';

export const paymentSchema = z.object({
  amount: z.number().min(1, 'El monto debe ser mayor a 0'),
  method: z.enum(['efectivo', 'transferencia', 'qr'], {
    required_error: 'Seleccione el método de pago',
  }),
  notes: z.string().optional(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;
