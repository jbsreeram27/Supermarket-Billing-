'use client';

import { useEffect, useState } from 'react';
import { api, inr } from '@/lib/api';
import { Bill } from '@/lib/types';

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [open, setOpen] = useState<Bill | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listBills().then(setBills).catch((e) => setError(e.message));
  }, []);

  const total = bills.reduce((s, b) => s + b.grandTotal, 0);

  return (
    <div className="container">
      <div className="page-head">
        <h1>Sales History</h1>
        <div className="badge">
          {bills.length} bills · {inr(total)} collected
        </div>
      </div>

      {error && <div className="card empty">{error}</div>}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Bill #</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Payment</th>
              <th className="num">Items</th>
              <th className="num">Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b.id}>
                <td>#{b.id}</td>
                <td>{new Date(b.createdAt).toLocaleString('en-IN')}</td>
                <td>{b.customerName || 'Walk-in'}</td>
                <td>
                  <span className="badge">{b.paymentMethod}</span>
                </td>
                <td className="num">{b.items.length}</td>
                <td className="num">{inr(b.grandTotal)}</td>
                <td className="num">
                  <button className="btn ghost sm" onClick={() => setOpen(b)}>
                    View
                  </button>
                </td>
              </tr>
            ))}
            {bills.length === 0 && !error && (
              <tr>
                <td colSpan={7} className="empty">
                  No sales yet. Head to Billing to make your first sale.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="receipt" onClick={(e) => e.stopPropagation()}>
            <h3>SPENCER</h3>
            <div className="sub">Bill #{open.id}</div>
            <div className="r">
              <span>{new Date(open.createdAt).toLocaleString('en-IN')}</span>
              <span>{open.paymentMethod}</span>
            </div>
            <div className="dashed" />
            {open.items.map((it) => (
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
              <span>{inr(open.subtotal)}</span>
            </div>
            <div className="r">
              <span>Tax</span>
              <span>{inr(open.taxTotal)}</span>
            </div>
            <div className="r">
              <span>Discount</span>
              <span>−{inr(open.discount)}</span>
            </div>
            <div className="r" style={{ fontWeight: 800, fontSize: 16 }}>
              <span>TOTAL</span>
              <span>{inr(open.grandTotal)}</span>
            </div>
            <button
              className="btn"
              style={{ marginTop: 16 }}
              onClick={() => setOpen(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
