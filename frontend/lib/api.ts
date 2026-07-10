import { Bill, Product } from './types';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  // Products
  listProducts: (q?: string) =>
    fetch(`${BASE}/api/products${q ? `?q=${encodeURIComponent(q)}` : ''}`, {
      cache: 'no-store',
    }).then((r) => handle<Product[]>(r)),

  createProduct: (p: Partial<Product>) =>
    fetch(`${BASE}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    }).then((r) => handle<Product>(r)),

  updateProduct: (id: number, p: Partial<Product>) =>
    fetch(`${BASE}/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    }).then((r) => handle<Product>(r)),

  deleteProduct: (id: number) =>
    fetch(`${BASE}/api/products/${id}`, { method: 'DELETE' }).then((r) =>
      handle<void>(r)
    ),

  // Bills
  listBills: () =>
    fetch(`${BASE}/api/bills`, { cache: 'no-store' }).then((r) =>
      handle<Bill[]>(r)
    ),

  createBill: (payload: {
    customerName?: string;
    paymentMethod: string;
    discount: number;
    items: { productId: number; quantity: number }[];
  }) =>
    fetch(`${BASE}/api/bills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((r) => handle<Bill>(r)),
};

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n ?? 0);
