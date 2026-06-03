'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Package, Plus, Wallet } from 'lucide-react';

const navItems = [
  { href: '/inicio',           label: 'Inicio',   icon: Home    },
  { href: '/stock',            label: 'Stock',    icon: Package  },
  { href: '/alquileres/nuevo', label: 'Nuevo',    icon: Plus     },
  { href: '/caja',             label: 'Caja',     icon: Wallet   },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 pb-safe">
      <div className="flex items-center justify-around px-2 pt-1 pb-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/inicio' && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center flex-1 py-1"
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-accent-600' : 'text-gray-400'}`} />
              <span className={`text-[10px] font-medium mt-0.5 ${
                isActive ? 'text-accent-600' : 'text-gray-500'
              }`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
