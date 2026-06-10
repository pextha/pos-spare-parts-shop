import { useState, useEffect, useCallback } from 'react';
import { PackagePlus, History, AlertCircle, CheckCircle, X, ArrowRight, Package, Truck, User, Search, Filter } from 'lucide-react';
import { apiFetch } from '../utils/api';

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const ok = toast.type === 'success';
  return (
    <div style={{
      position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 999,
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)',
      background: ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
      border: `1px solid ${ok ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
      backdropFilter: 'blur(12px)', boxShadow: 'var(--shadow-lg)',
      color: ok ? 'var(--status-success)' : 'var(--status-danger)',
      fontWeight: 500, minWidth: '300px',
    }}>
      {ok ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>
        <X size={16} />
      </button>
    </div>
  );
}

// ─── Stock Arrival Form ───────────────────────────────────────────────────────
function ArrivalForm({ suppliers, products, onRecorded }) {
  const [form, setForm] = useState({ product_id: '', supplier_id: '', qty: '', unit_cost: '', note: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess(null);

    if (!form.product_id) { setError('Product is required'); return; }
    if (!form.qty || parseInt(form.qty) < 1) { setError('Quantity must be a positive integer'); return; }

    setSubmitting(true);
    try {
      const body = {
        product_id: form.product_id, // Keep as string (UUID)
        supplier_id: form.supplier_id || null, // Keep as string (UUID) if applicable
        qty: parseInt(form.qty),
        unit_cost: parseFloat(form.unit_cost) || 0,
        note: form.note || null,
      };
      
      const res = await apiFetch('/stock-in', { method: 'POST', body: JSON.stringify(body) });

      if (!res.ok || !res.data?.success) throw new Error(res.data?.error?.message || 'Failed to record arrival');

      setSuccess({ insertId: res.data.data.id || 'N/A', new_stock_qty: res.data.data.new_stock_qty });
      setForm({ product_id: '', supplier_id: '', qty: '', unit_cost: '', note: '' });
      onRecorded();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <PackagePlus size={20} style={{ color: 'var(--accent-primary)' }} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Record Stock Arrival</h3>
          <p style={{ margin: 0, fontSize: '0.85rem' }}>Stock qty is updated atomically with the receipt record</p>
        </div>
      </div>

      {error && (
        <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--status-danger)', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {success && (
        <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: 'var(--status-success)', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <CheckCircle size={16} />
          Arrival recorded
          {success.new_stock_qty !== null && (
            <span style={{ marginLeft: 'auto', fontWeight: 600 }}>New stock qty: {success.new_stock_qty}</span>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid-cards grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
          {/* Product ID */}
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Package size={14} style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: 'middle' }} />
              Product <span style={{ color: 'var(--status-danger)' }}>*</span>
            </label>
            <select name="product_id" className="input-glass" value={form.product_id} onChange={handleChange}>
              <option value="">Select a Product...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.part_number} — {p.name}</option>
              ))}
            </select>
          </div>

          {/* Supplier */}
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Truck size={14} style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: 'middle' }} />
              Supplier <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic', fontWeight: 400 }}>(optional)</span>
            </label>
            <select name="supplier_id" className="input-glass" value={form.supplier_id} onChange={handleChange}>
              <option value="">Walk-in / Direct purchase</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Quantity <span style={{ color: 'var(--status-danger)' }}>*</span>
            </label>
            <input
              name="qty"
              type="number"
              min="1"
              step="1"
              className="input-glass"
              placeholder="e.g. 50"
              value={form.qty}
              onChange={handleChange}
            />
          </div>

          {/* Unit Cost */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Unit Cost (LKR)
            </label>
            <input
              name="unit_cost"
              type="number"
              min="0"
              step="0.01"
              className="input-glass"
              placeholder="e.g. 1250.00"
              value={form.unit_cost}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Note */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Reference Note <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic', fontWeight: 400 }}>(bill no., batch no., etc.)</span>
          </label>
          <input
            name="note"
            className="input-glass"
            placeholder="e.g. Bill #INV-2024-001"
            value={form.note}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn btn-primary w-full" disabled={submitting} style={{ justifyContent: 'center' }}>
          {submitting ? 'Recording…' : <><ArrowRight size={18} /> Record Arrival</>}
        </button>
      </form>
    </div>
  );
}

// ─── Records Table ────────────────────────────────────────────────────────────
function RecordsTable({ records, loading, searchTerm, setSearchTerm }) {
  const filtered = records.filter(r =>
    (r.product_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.supplier_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.recorded_by || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(r.product_id).includes(searchTerm)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="flex justify-between items-center mb-4">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <History size={20} style={{ color: 'var(--accent-primary)' }} />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Recent Arrivals</h3>
            {!loading && <span className="badge badge-primary">{records.length}</span>}
          </div>
          <div className="search-container" style={{ width: '260px' }}>
            <Search className="search-icon" size={16} />
            <input
              className="input-glass search-input"
              placeholder="Filter records…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ padding: '0.5rem 1rem 0.5rem 2.5rem', fontSize: '0.85rem' }}
            />
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>

      {loading ? (
        <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid var(--border-light)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
          Loading records…
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
          <Package size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
          <p>{searchTerm ? 'No records match your search.' : 'No stock arrivals recorded yet.'}</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Supplier</th>
                <th>Qty</th>
                <th>Unit Cost</th>
                <th>Recorded By</th>
                <th>Note</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>#{r.id}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {r.product_name || `Product #${r.product_id}`}
                    </div>
                    {r.part_number && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontFamily: 'monospace' }}>{r.part_number}</div>
                    )}
                  </td>
                  <td>
                    {r.supplier_name
                      ? <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>{r.supplier_name}</span>
                      : <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic', fontSize: '0.85rem' }}>Walk-in</span>
                    }
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--status-success)', fontSize: '1rem' }}>+{r.qty}</span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>
                    {r.unit_cost > 0 ? `LKR ${Number(r.unit_cost).toLocaleString('en-LK', { minimumFractionDigits: 2 })}` : <span style={{ color: 'var(--text-tertiary)' }}>—</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <User size={13} style={{ opacity: 0.5 }} />
                      {r.recorded_by}
                    </div>
                  </td>
                  <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
                    {r.note || '—'}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>
                    {new Date(r.created_at).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function StockReceiving() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const showToast = (message, type = 'success') => setToast({ message, type });

  const loadSuppliers = useCallback(async () => {
    try {
      const res = await apiFetch('/suppliers');
      if (res.ok && res.data?.success) setSuppliers(res.data.data);
    } catch { /* non-critical */ }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const res = await apiFetch('/products?limit=500');
      if (res.ok && res.data?.success) setProducts(res.data.data.products);
    } catch { /* non-critical */ }
  }, []);

  const loadRecords = useCallback(async () => {
    setLoadingRecords(true);
    try {
      const res = await apiFetch('/stock-in');
      if (res.ok && res.data?.success) setRecords(res.data.data);
      else showToast(res.data?.error?.message || 'Failed to load records', 'error');
    } catch {
      showToast('Network error — could not load records', 'error');
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
    loadProducts();
    loadRecords();
  }, [loadSuppliers, loadProducts, loadRecords]);

  const handleRecorded = () => {
    showToast('Stock arrival recorded — inventory updated');
    loadRecords();
  };

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>Stock Receiving</h1>
          <p style={{ fontSize: '0.9rem' }}>Record goods arrivals — updates inventory atomically</p>
        </div>
        <div className="badge badge-primary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
          Storekeeper / Admin
        </div>
      </div>

      {/* Two-column layout */}
      <div className="layout-2col-sidebar">
        <ArrivalForm suppliers={suppliers} products={products} onRecorded={handleRecorded} />
        <RecordsTable
          records={records}
          loading={loadingRecords}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
