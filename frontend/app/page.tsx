'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, inr } from '@/lib/api';
import { Bill, CartLine, Product } from '@/lib/types';

export default function BillingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customer, setCustomer] = useState('');
  const [payment, setPayment] = useState('CASH');
  const [discount, setDiscount] = useState('0');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [receipt, setReceipt] = useState<Bill | null>(null);

  const flash = (msg: string, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 2600);
  };

  const load = () =>
    api
      .listProducts()
      .then(setProducts)
      .catch((e) => flash(e.message, true));

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.barcode?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === p.id);
      if (existing) {
        if (existing.quantity >= p.stock) {
          flash(`Only ${p.stock} of ${p.name} in stock`, true);
          return prev;
        }
        return prev.map((l) =>
          l.product.id === p.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      if (p.stock <= 0) {
        flash(`${p.name} is out of stock`, true);
        return prev;
      }
      return [...prev, { product: p, quantity: 1 }];
    });
  };

  const changeQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => {
          if (l.product.id !== id) return l;
          const q = l.quantity + delta;
          if (q > l.product.stock) {
            flash(`Only ${l.product.stock} in stock`, true);
            return l;
          }
          return { ...l, quantity: q };
        })
        .filter((l) => l.quantity > 0)
    );
  };

  const removeLine = (id: number) =>
    setCart((prev) => prev.filter((l) => l.product.id !== id));

  const subtotal = cart.reduce((s, l) => s + l.product.price * l.quantity, 0);
  const taxTotal = cart.reduce(
    (s, l) => s + (l.product.price * l.quantity * l.product.taxRate) / 100,
    0
  );
  const disc = Math.max(0, parseFloat(discount) || 0);
  const grand = Math.max(0, subtotal + taxTotal - disc);

  const checkout = async () => {
    if (cart.length === 0) return;
    setBusy(true);
    try {
      const bill = await api.createBill({
        customerName: customer.trim() || undefined,
        paymentMethod: payment,
        discount: disc,
        items: cart.map((l) => ({
          productId: l.product.id,
          quantity: l.quantity,
        })),
      });
      setReceipt(bill);
      setCart([]);
      setCustomer('');
      setDiscount('0');
      load();
    } catch (e: any) {
      flash(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="pos-grid">
        {/* Left: catalogue */}
        <section className="card">
          <h2>Catalogue</h2>
          <input
            placeholder="Search by name, barcode or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="products">
            {filtered.map((p) => (
              <button
                key={p.id}
                className="product-tile"
                onClick={() => addToCart(p)}
                disabled={p.stock <= 0}
              >
                <div className="cat">{p.category}</div>
                <div className="name">{p.name}</div>
                <div className="price">{inr(p.price)}</div>
                <div className="stock">
                  {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                  {p.taxRate > 0 ? ` · GST ${p.taxRate}%` : ''}
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="empty">No products match “{search}”.</div>
            )}
          </div>
        </section>

        {/* Right: cart */}
        <aside className="card">
          <h2>Current Bill</h2>
          {cart.length === 0 && (
            <div className="empty">
              Tap a product to add it to the bill.
            </div>
          )}
          {cart.map((l) => (
            <div className="cart-line" key={l.product.id}>
              <div className="info">
                <div className="nm">{l.product.name}</div>
                <div className="up">{inr(l.product.price)} each</div>
              </div>
              <div className="qty">
                <button onClick={() => changeQty(l.product.id, -1)}>−</button>
                <span>{l.quantity}</span>
                <button onClick={() => changeQty(l.product.id, 1)}>+</button>
              </div>
              <div className="lt">{inr(l.product.price * l.quantity)}</div>
              <button className="rm" onClick={() => removeLine(l.product.id)}>
                ✕
              </button>
            </div>
          ))}

          {cart.length > 0 && (
            <>
              <div style={{ marginTop: 14 }} className="form-grid">
                <div className="full">
                  <label>Customer (optional)</label>
                  <input
                    value={customer}
                    onChange={(e) => setCustomer(e.target.value)}
                    placeholder="Walk-in"
                  />
                </div>
                <div>
                  <label>Payment</label>
                  <select
                    value={payment}
                    onChange={(e) => setPayment(e.target.value)}
                  >
                    <option value="CASH">Cash</option>
                    <option value="CARD">Card</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
                <div>
                  <label>Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
              </div>

              <div className="totals">
                <div className="row">
                  <span>Subtotal</span>
                  <span>{inr(subtotal)}</span>
                </div>
                <div className="row">
                  <span>Tax (GST)</span>
                  <span>{inr(taxTotal)}</span>
                </div>
                <div className="row">
                  <span>Discount</span>
                  <span>−{inr(disc)}</span>
                </div>
                <div className="row grand">
                  <span>Total</span>
                  <span>{inr(grand)}</span>
                </div>
              </div>

              <button
                className="btn"
                style={{ marginTop: 14 }}
                onClick={checkout}
                disabled={busy}
              >
                {busy ? 'Processing…' : `Charge ${inr(grand)}`}
              </button>
            </>
          )}
        </aside>
      </div>

      {receipt && (
        <Receipt bill={receipt} onClose={() => setReceipt(null)} />
      )}
      {toast && (
        <div className={`toast ${toast.err ? 'err' : ''}`}>{toast.msg}</div>
      )}
    </div>
  );
}

function Receipt({ bill, onClose }: { bill: Bill; onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="receipt" onClick={(e) => e.stopPropagation()}>
        <h3>SPENCER</h3>
        <div className="sub">Supermarket · Tax Invoice</div>
        <div className="r">
          <span>Bill #{bill.id}</span>
          <span>{new Date(bill.createdAt).toLocaleString('en-IN')}</span>
        </div>
        <div className="r">
          <span>Customer</span>
          <span>{bill.customerName || 'Walk-in'}</span>
        </div>
        <div className="r">
          <span>Payment</span>
          <span>{bill.paymentMethod}</span>
        </div>
        <div className="dashed" />
        {bill.items.map((it) => (
          <div className="r" key={it.id}>
            <span>
              {it.productName} × {it.quantity}
            </span>
            <span>{inr(it.lineTotal)}</span>
          </div>
        ))}
        <div className="dashed" />
        <div className="r">
          <span>Subtotal</span>
          <span>{inr(bill.subtotal)}</span>
        </div>
        <div className="r">
          <span>Tax</span>
          <span>{inr(bill.taxTotal)}</span>
        </div>
        <div className="r">
          <span>Discount</span>
          <span>−{inr(bill.discount)}</span>
        </div>
        <div className="dashed" />
        <div className="r" style={{ fontWeight: 800, fontSize: 16 }}>
          <span>TOTAL</span>
          <span>{inr(bill.grandTotal)}</span>
        </div>
        <div className="sub" style={{ marginTop: 14 }}>
          Thank you for shopping at Spencer!
        </div>
        <button className="btn" style={{ marginTop: 10 }} onClick={onClose}>
          New Sale
        </button>
      </div>
    </div>
  );
}
