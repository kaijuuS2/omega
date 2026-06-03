export const queryKeys = {
  rentals: {
    all:    ['rentals'] as const,
    active: ['rentals', 'active'] as const,
    detail: (id: string) => ['rentals', id] as const,
  },
  stock: {
    all:     ['stock'] as const,
    product: (id: string) => ['stock', id] as const,
    serials: (productId: string) => ['stock', productId, 'serials'] as const,
  },
  clients: {
    all:    ['clients'] as const,
    search: (q: string) => ['clients', 'search', q] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  payments: {
    byRental: (rentalId: string) => ['payments', rentalId] as const,
  },
  caja: {
    monthly: (month: string) => ['caja', 'monthly', month] as const,
    daily:   (date: string)  => ['caja', 'daily', date] as const,
    top:     (month: string) => ['caja', 'top', month] as const,
  },
} as const;
