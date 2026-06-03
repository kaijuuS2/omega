import { Rental, Client } from '@/lib/types/database';
import { formatGs } from './currency';
import { formatDate } from './dates';

export function buildWhatsAppUrl(phone: string, rental: Rental, client: Client): string {
  const digits = phone.replace(/\D/g, '');
  const number = digits.startsWith('595') ? digits : `595${digits}`;

  const message = encodeURIComponent(
    `Hola ${client.full_name}! Le recordamos su evento del ${formatDate(rental.event_date)}. ` +
    `Saldo pendiente: ${formatGs(rental.saldo)}. ` +
    `Cualquier consulta estamos a su disposición. ¡Gracias!`
  );

  return `https://wa.me/${number}?text=${message}`;
}

export function buildWhatsAppUrlSimple(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const number = digits.startsWith('595') ? digits : `595${digits}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
