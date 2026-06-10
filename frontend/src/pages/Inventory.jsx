import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, FileDown, Edit2, Trash2, Loader2, X, Save, AlertCircle, Printer } from 'lucide-react';
import { apiFetch } from '../utils/api';
import logoLight from '../assets/IMG_9192.PNG';

// --- Edit Modal Component ---
function EditProductModal({ item, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: item.name,
    cost_price: item.costPrice,
    selling_price: item.price,
    reorder_level: item.min,
    barcode: item.barcode === '-' ? '' : item.barcode
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        cost_price: parseFloat(formData.cost_price),
        selling_price: parseFloat(formData.selling_price),
        reorder_level: parseInt(formData.reorder_level, 10),
        barcode: formData.barcode || null,
      };
      
      const res = await apiFetch(`/products/${item.dbId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      
      if (res.ok && res.data?.success) {
        onSave(); // Trigger reload
        onClose(); // Close modal
      } else {
        throw new Error(res.data?.error?.message || 'Failed to update item');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)', zIndex: 300,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
        <div className="flex justify-between items-center mb-6">
          <h3 style={{ margin: 0 }}>Edit Product</h3>
          <button onClick={onClose} className="btn-glass" style={{ padding: '0.4rem', borderRadius: '50%', border: 'none', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--status-danger)', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Product Name</label>
            <input name="name" required className="input-glass" value={formData.name} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Barcode</label>
            <input name="barcode" className="input-glass" value={formData.barcode} onChange={handleChange} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Cost Price (RS)</label>
              <input type="number" step="0.01" required name="cost_price" className="input-glass" value={formData.cost_price} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Selling Price (RS)</label>
              <input type="number" step="0.01" required name="selling_price" className="input-glass" value={formData.selling_price} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Reorder Level</label>
            <input type="number" required name="reorder_level" className="input-glass" value={formData.reorder_level} onChange={handleChange} />
          </div>

          <div className="flex gap-3 mt-4" style={{ justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-glass">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
// --------------------------------------------------------------------------

export default function Inventory() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [makeFilter, setMakeFilter] = useState('');
  const [modelFilter, setModelFilter] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    const result = await apiFetch('/products?limit=500'); // Increase limit to fetch more
    if (result.ok && result.data?.success) {
      const formatted = result.data.data.products.map(p => ({
        dbId: p.id,
        id: p.part_number,
        name: p.name,
        barcode: p.barcode || '-',
        stock: p.stock_qty,
        min: p.reorder_level,
        costPrice: parseFloat(p.cost_price) || 0,
        price: parseFloat(p.selling_price) || 0
      }));
      setInventory(formatted);
    } else {
      console.error('Failed to load inventory');
    }
    setLoading(false);
  };

  const filteredInventory = inventory.filter(item => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(term) || 
                          (item.id && item.id.toLowerCase().includes(term)) ||
                          (item.barcode && item.barcode.toLowerCase().includes(term));
    return matchesSearch; 
  });

  const handleAddPart = () => {
    navigate('/inventory/add');
  };

  const handlePrintBarcode = (item) => {
    if (!item.barcode || item.barcode === '-') return alert('No barcode available for this product.');
    
    const printWindow = window.open('', '_blank', 'width=400,height=400');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Barcode</title>
          <style>
            @page { margin: 0; }
            body { 
              font-family: 'Courier New', Courier, monospace; 
              margin: 0; 
              padding: 10px; 
              width: 58mm; 
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
            }
            .name { font-weight: bold; font-size: 14px; margin-bottom: 5px; word-break: break-word; }
            .price { font-size: 14px; font-weight: bold; margin-top: 5px; }
          </style>
        </head>
        <body>
          <img src="${window.location.origin}${logoLight}" alt="Logo" style="max-width: 120px; max-height: 40px; margin-bottom: 5px;" />
          <div class="name">${item.name || 'Spare Part'}</div>
          <img src="https://bwipjs-api.metafloor.com/?bcid=code128&text=${item.barcode}&scale=4&height=15" alt="Barcode" style="max-width: 90%; height: 60px; image-rendering: pixelated; margin-bottom: 2px;" />
          <div style="font-size: 13px; font-weight: bold; letter-spacing: 2px;">${item.barcode}</div>
          <div class="price">RS ${Number(item.price || 0).toFixed(2)}</div>
          <script>
            window.onload = function() { 
              window.print(); 
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDelete = async (dbId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    
    try {
      const res = await apiFetch(`/products/${dbId}`, { method: 'DELETE' });
      if (res.ok && res.data?.success) {
        setInventory(prev => prev.filter(i => i.dbId !== dbId));
      } else {
        alert(res.data?.error?.message || 'Failed to delete');
      }
    } catch (err) {
      alert('Error deleting product');
    }
  };

  const handleExportCSV = () => {
    if (inventory.length === 0) {
      alert('No data to export.');
      return;
    }

    const headers = [
      'Part Number (SKU)',
      'Product Name',
      'Barcode',
      'Stock Qty',
      'Reorder (Min)',
      'Cost Price (RS)',
      'Selling Price (RS)'
    ];

    const rows = inventory.map(item => [
      `"${item.id}"`,
      `"${(item.name || '').replace(/"/g, '""')}"`,
      `"${item.barcode}"`,
      item.stock,
      item.min,
      item.costPrice.toFixed(2),
      item.price.toFixed(2)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ paddingBottom: '2rem' }}>
      
      {editingItem && (
        <EditProductModal 
          item={editingItem} 
          onClose={() => setEditingItem(null)} 
          onSave={fetchInventory} 
        />
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 style={{ fontSize: '1.8rem' }}>Inventory Management</h1>
        <div className="flex gap-2">
          <button className="btn btn-glass" onClick={handleExportCSV}><FileDown size={18} /> Export</button>
          <button className="btn btn-primary" onClick={handleAddPart}><Plus size={18} /> Add New Part</button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 className="mb-4" style={{ fontSize: '1rem', color: 'var(--text-tertiary)' }}>Product Search</h3>
        <div className="grid-cards mb-4" style={{ gap: '1rem', gridTemplateColumns: '1fr' }}>
          <div className="search-container w-full">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="input-glass search-input" 
              placeholder="Search by SKU, Part Name, or Barcode..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
        {loading ? (
           <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
             <Loader2 size={36} className="spin" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
             Loading inventory...
           </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Part Number (SKU)</th>
                <th>Product Name</th>
                <th>Barcode</th>
                <th>Stock Qty</th>
                <th>Reorder (Min)</th>
                <th>Cost Price</th>
                <th>Selling Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((item, idx) => (
                <tr key={item.dbId}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{item.id}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span style={{ fontFamily: 'monospace', padding: '0.2rem 0.5rem', background: 'var(--bg-main)', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
                        {item.barcode}
                      </span>
                      {item.barcode && item.barcode !== '-' && (
                        <button className="btn-glass" style={{ padding: '0.3rem', borderRadius: '4px', border: 'none', cursor: 'pointer' }} onClick={() => handlePrintBarcode(item)} title="Print Barcode">
                          <Printer size={14} className="text-secondary" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 500, color: item.stock <= item.min ? 'var(--status-danger)' : 'var(--text-primary)' }}>
                        {item.stock}
                      </span>
                      {item.stock <= item.min && (
                        <span className="badge badge-danger" style={{ fontSize: '0.65rem' }}>Low</span>
                      )}
                    </div>
                  </td>
                  <td>{item.min}</td>
                  <td style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}>RS {item.costPrice.toFixed(2)}</td>
                  <td style={{ fontWeight: 500 }}>RS {item.price.toFixed(2)}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn-glass" onClick={() => setEditingItem(item)} style={{ padding: '0.4rem', borderRadius: '4px', border: 'none', color: 'var(--text-secondary)' }} title="Edit Product">
                        <Edit2 size={16} />
                      </button>
                      <button className="btn-glass" onClick={() => handleDelete(item.dbId, item.name)} style={{ padding: '0.4rem', borderRadius: '4px', border: 'none', color: 'var(--status-danger)' }} title="Delete Product">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-tertiary)' }}>
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
