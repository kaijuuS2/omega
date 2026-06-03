'use client';

import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PedidoReceipt } from './PedidoReceipt';
import { Rental, Client, RentalItemWithProduct } from '@/lib/types/database';

interface ShareButtonProps {
  rental: Rental;
  client: Client;
  items: RentalItemWithProduct[];
  iconOnly?: boolean;
}

export function ShareButton({ rental, client, items, iconOnly = false }: ShareButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleShare() {
    setLoading(true);
    try {
      // 1. Montar el recibo en un contenedor oculto fuera de pantalla
      const container = document.createElement('div');
      container.style.cssText = 'position:fixed;left:-9999px;top:-9999px;z-index:-1;';
      document.body.appendChild(container);

      const root = createRoot(container);
      await new Promise<void>((resolve) => {
        root.render(
          <PedidoReceipt
            rental={rental}
            client={client}
            items={items}
            ref={(el) => { if (el) resolve(); }}
          />
        );
      });

      // 2. Esperar un tick para que el DOM se pinte
      await new Promise(r => setTimeout(r, 100));

      // 3. Capturar con html2canvas
      // @ts-ignore
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(container.firstElementChild as HTMLElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      // 4. Limpiar el contenedor
      root.unmount();
      document.body.removeChild(container);

      // 5. Convertir a Blob/File
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), 'image/png', 1)
      );
      const file = new File([blob], `pedido-${client.full_name.replace(/\s+/g, '-')}.png`, { type: 'image/png' });

      // 6. Web Share API (nativo en móvil) o fallback a descarga
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Pedido OMEGA — ${client.full_name}`,
        });
      } else {
        // Fallback: descarga directa
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Error al compartir:', err);
    } finally {
      setLoading(false);
    }
  }

  if (iconOnly) {
    return (
      <button
        onClick={handleShare}
        disabled={loading}
        className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 transition-colors"
        aria-label="Compartir pedido"
      >
        {loading
          ? <span className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          : <Share2 className="w-5 h-5" />
        }
      </button>
    );
  }

  return (
    <Button
      variant="secondary"
      fullWidth
      onClick={handleShare}
      loading={loading}
    >
      <Share2 className="w-4 h-4 mr-2" />
      {loading ? 'Generando imagen...' : 'Compartir pedido'}
    </Button>
  );
}
