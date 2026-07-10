'use client';

import { useEffect, useState } from 'react';
import { api, inr } from '@/lib/api';
import { Product } from '@/lib/types';

const BLANK: Partial<Product> = {
  name: '',
  category: '',
  barcode: '',
  price: 0,
  taxRate: 0,
  stock: 0,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);

  const flash = (msg: string, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 2600);
  };

  const load = () =>
    api.listProducts().then(setProducts).catch((e) => flash(e.message, true));

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!editing) return;
    try {
      const payload = {
        name: editing.name,
        category: editing.category,
        barcode: editing.barcode,
        price: Number(editing.price) || 0,
        taxRate: Number(editing.taxRate) || 0,
        stock: Number(editing.stock) || 0,
      };
      if (editing.id) {
        await api.updateProduct(editing.id, payload);
        flash('Product updated');
      } else {
        await api.createProduct(payload);
        flash('Product added');
      }
      setEditing(null);
      load();
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await api.deleteProduct(p.id);
      flash('Product deleted');
      load();
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1>Products</h1>
        <button className="btn sm" onClick={() => setEditing({ ...BLANK })}>
          + Add Product
        </button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Barcode</th>
              <th className="num">Price</th>
              <th className="num">GST %</th>
              <th className="num">Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.barcode}</td>
                <td className="num">{inr(p.price)}</td>
                <td className="num">{p.taxRate}%</td>
                <td className="num">
                  <span className={`badge ${p.stock < 20 ? 'low' : ''}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="num">
                  <button
                    className="btn ghost sm"
                    onClick={() => setEditing({ ...p })}
                  >
                    Edit
                  </button>{' '}
                  <button className="btn ghost sm" onClick={() => remove(p)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">
                  No products yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="overlay" onClick={() => setEditing(null)}>
          <div
            className="receipt"
            style={{ width: 420 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ color: 'var(--ink)' }}>
              {editing.id ? 'Edit Product' : 'New Product'}
            </h3>
            <div className="form-grid" style={{ marginTop: 16 }}>
              <div className="full">
                <label>Name</label>
                <input
                  value={editing.name ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Category</label>
                <input
                  value={editing.category ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Barcode</label>
                <input
                  value={editing.barcode ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, barcode: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Price (₹)</label>
                <input
                  type="number"
                  value={editing.price ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, price: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label>GST %</label>
                <input
                  type="number"
                  value={editing.taxRate ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, taxRate: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label>Stock</label>
                <input
                  type="number"
                  value={editing.stock ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, stock: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button className="btn ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn" onClick={save}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.err ? 'err' : ''}`}>{toast.msg}</div>
      )}
    </div>
  );
}
