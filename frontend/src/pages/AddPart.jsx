import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Save, X, Barcode, DollarSign, Database, Image as ImageIcon, Printer, RefreshCcw } from 'lucide-react';
import { apiFetch } from '../utils/api';
import logoLight from '../assets/IMG_9192.PNG';

export default function AddPart() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    part_number: '',
    barcode: '',
    category_id: '',
    stock_qty: '',
    reorder_level: '',
    cost_price: '',
    selling_price: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Fetch categories for the dropdown
    const fetchCategories = async () => {
      const res = await apiFetch('/categories');
      if (res.ok && res.data?.success) {
        setCategories(res.data.data);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerateBarcode = (e) => {
    e.preventDefault();
    const generated = 'SM' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    setFormData({ ...formData, barcode: generated });
  };

  const handlePrintBarcode = (e) => {
    e.preventDefault();
    if (!formData.barcode) return alert('Please enter or generate a barcode first.');
    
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
          <div class="name">${formData.name || 'Spare Part'}</div>
          <img src="https://bwipjs-api.metafloor.com/?bcid=code128&text=${formData.barcode}&scale=4&height=15" alt="Barcode" style="max-width: 90%; height: 60px; image-rendering: pixelated; margin-bottom: 2px;" />
          <div style="font-size: 13px; font-weight: bold; letter-spacing: 2px;">${formData.barcode}</div>
          <div class="price">RS ${Number(formData.selling_price || 0).toFixed(2)}</div>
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

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        name: formData.name,
        part_number: formData.part_number,
        barcode: formData.barcode || null,
        category_id: Number(formData.category_id) || null,
        stock_qty: Number(formData.stock_qty) || 0,
        reorder_level: Number(formData.reorder_level) || 5,
        cost_price: parseFloat(formData.cost_price) || 0,
        selling_price: parseFloat(formData.selling_price) || 0
      };

      const res = await apiFetch('/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res.ok && res.data?.success) {
        alert('Product added successfully!');
        navigate('/inventory');
      } else {
        alert(res.data?.error?.message || 'Failed to create product');
      }
    } catch (err) {
      console.error('Failed to create part', err);
      alert('Error creating part');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Package size={28} className="text-primary" /> Add New Product
          </h1>
          <p className="text-tertiary" style={{ marginTop: '0.25rem' }}>Register a new component to your inventory master catalog</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-glass" onClick={() => navigate('/inventory')} disabled={isLoading}>
            <X size={18} /> Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={isLoading}>
            <Save size={18} /> {isLoading ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid-cards" style={{ alignItems: 'start', gridTemplateColumns: '1fr 1fr' }}>
        
        {/* Core Information */}
        <div className="flex flex-col gap-4">
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 className="mb-4 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
              <Barcode size={18} className="text-primary"/> Base Identity
            </h3>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Product Name *</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="input-glass" placeholder="e.g. Brembo Front Brake Pads" />
              </div>
              
              <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Part Number (SKU) *</label>
                  <input type="text" name="part_number" required value={formData.part_number} onChange={handleChange} className="input-glass" placeholder="SKU-XXXX" />
                </div>
                <div>
                  <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Barcode (EAN/UPC)</label>
                  <div className="flex gap-2">
                    <input type="text" name="barcode" value={formData.barcode} onChange={handleChange} className="input-glass" placeholder="Scan Barcode" style={{ flex: 1 }} />
                    <button type="button" className="btn btn-glass" onClick={handleGenerateBarcode} style={{ padding: '0.5rem' }} title="Auto Generate">
                      <RefreshCcw size={16} />
                    </button>
                    <button type="button" className="btn btn-glass" onClick={handlePrintBarcode} style={{ padding: '0.5rem' }} title="Print Barcode">
                      <Printer size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Category *</label>
                <select name="category_id" required value={formData.category_id} onChange={handleChange} className="input-glass">
                  <option value="">Select Category...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              
            </div>
          </div>
        </div>

        {/* Dynamic Details */}
        <div className="flex flex-col gap-4">

          {/* Pricing & Stock Management */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
             <h3 className="mb-4 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
              <Database size={18} className="text-primary"/> Stock Logistics
            </h3>
            
            <div className="grid-cards mb-4" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Initial Stock (Qty)</label>
                <input type="number" required name="stock_qty" value={formData.stock_qty} onChange={handleChange} className="input-glass" placeholder="0" />
              </div>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Reorder Level (Min Alert)</label>
                <input type="number" required name="reorder_level" value={formData.reorder_level} onChange={handleChange} className="input-glass" placeholder="5" />
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem' }}>
             <h3 className="mb-4 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
              <DollarSign size={18} className="text-primary"/> Pricing
            </h3>
            <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Unit Cost Price (RS)</label>
                <input type="number" required step="0.01" name="cost_price" value={formData.cost_price} onChange={handleChange} className="input-glass" placeholder="0.00" />
              </div>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Selling Price (RS)</label>
                <input type="number" required step="0.01" name="selling_price" value={formData.selling_price} onChange={handleChange} className="input-glass" placeholder="0.00" />
              </div>
            </div>

          </div>

        </div>
      </form>
    </div>
  );
}
