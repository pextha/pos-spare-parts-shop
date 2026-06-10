import React, { useState, useEffect } from 'react';
import { FileText, Search, Loader2, Calendar, DollarSign, ExternalLink, Trash2, Printer, TrendingUp } from 'lucide-react';
import { apiFetch } from '../utils/api';
import logoLight from '../assets/IMG_9192.PNG';

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    fetchSales();
  }, [dateFilter]);

  const fetchSales = async () => {
    setLoading(true);
    let url = '/sales';
    if (dateFilter) {
      url += `?date=${dateFilter}`;
    }
    const res = await apiFetch(url);
    if (res.ok && res.data?.success) {
      setSales(Array.isArray(res.data.data) ? res.data.data : []);
    } else {
      setSales([]);
    }
    setLoading(false);
  };

  const handlePrintReceipt = async (id) => {
    try {
      const res = await apiFetch(`/sales/${id}/receipt`);
      if (res.ok && res.data?.success) {
        const r = res.data.data;
        let itemsHtml = '';
        r.items.forEach(item => {
          itemsHtml += `
            <tr>
              <td style="padding: 4px 0;">${item.productName}</td>
              <td style="padding: 4px 0; text-align: center;">${item.quantity}</td>
              <td style="padding: 4px 0; text-align: right;">${Number(item.unitPrice).toFixed(2)}</td>
              <td style="padding: 4px 0; text-align: right;">${Number(item.subtotal).toFixed(2)}</td>
            </tr>
          `;
        });

        const printWindow = window.open('', '_blank', 'width=400,height=600');
        printWindow.document.write(`
          <html>
            <head>
              <title>Receipt #${r.receiptNo}</title>
              <style>
                @page { margin: 0; }
                body { font-family: 'Courier New', Courier, monospace; font-size: 12px; margin: 0; padding: 0 10px 10px 10px; width: 80mm; }
                h2, h3, p { margin: 0 0 10px 0; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 12px; }
                th { border-bottom: 1px dashed #000; border-top: 1px dashed #000; padding: 4px 0; }
                .totals { border-top: 1px dashed #000; padding-top: 5px; margin-top: 5px; }
                .totals div { display: flex; justify-content: space-between; margin-bottom: 3px; }
                .bold { font-weight: bold; }
              </style>
            </head>
            <body>
              <div style="text-align: center; margin-bottom: 5px; margin-top: 0;">
                <img src="${window.location.origin}${logoLight}" alt="MotoPart Pro" style="max-width: 250px; max-height: 120px;" />
              </div>
              <p>Koralima<br>Contact: 011-1234567</p>
              <div style="text-align: left; margin-bottom: 10px;">
                Inv No: ${r.receiptNo}<br>
                Date: ${new Date(r.date).toLocaleString()}
              </div>
              <table>
                <thead>
                  <tr>
                    <th style="text-align: left;">Item</th>
                    <th style="text-align: center;">Qty</th>
                    <th style="text-align: right;">Price</th>
                    <th style="text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
              <div class="totals">
                <div class="bold"><span>Total:</span><span>RS ${Number(r.totalAmount).toFixed(2)}</span></div>
                <div><span>Paid:</span><span>RS ${Number(r.paid).toFixed(2)}</span></div>
                <div><span>Change:</span><span>RS ${Number(r.changeAmt).toFixed(2)}</span></div>
              </div>
              <br>
              <p>Thank You! Come Again.</p>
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
      } else {
        alert('Failed to load receipt.');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to load receipt.');
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("WARNING: This will permanently delete ALL sales history. This action cannot be undone! Are you absolutely sure?")) return;
    
    setLoading(true);
    const res = await apiFetch('/sales', { method: 'DELETE' });
    if (res.ok) {
      alert("Sales history cleared successfully!");
      fetchSales(); // Refresh the list
    } else {
      alert("Failed to clear history. You must be an admin to perform this action.");
    }
    setLoading(false);
  };

  return (
    <div className="page-animate">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <FileText size={28} className="text-accent" /> Sales History
          </h1>
          <p className="text-secondary mt-1">View past transactions and reprint receipts.</p>
        </div>
        <div className="flex gap-4">
          <div className="search-bar flex items-center" style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s ease' }}>
            <Calendar size={18} className="text-primary mr-3" />
            <input 
              type="date" 
              className="bg-transparent border-none text-primary focus:outline-none" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={{ fontWeight: 500, fontSize: '0.95rem', cursor: 'pointer', color: 'var(--text-primary)' }}
            />
          </div>
          <button className="btn-glass flex items-center gap-2" onClick={handleClearHistory} style={{ padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-lg)', color: 'var(--status-danger)', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', fontWeight: 600 }}>
            <Trash2 size={18} /> Clear History
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
        {loading ? (
           <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
             <Loader2 size={36} className="spin" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
             Loading sales history...
           </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date & Time</th>
                <th>Total Amount</th>
                <th>Paid</th>
                <th>Change</th>
                <th>Method</th>
                <th>Cashier</th>
                <th>Print</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-tertiary)' }}>
                    No sales found for this date.
                  </td>
                </tr>
              )}
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>INV-{sale.id.toString().padStart(5, '0')}</div>
                  </td>
                  <td>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {new Date(sale.sale_date).toLocaleString()}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 'bold' }}>RS {Number(sale.total).toFixed(2)}</div>
                  </td>
                  <td>RS {Number(sale.paid).toFixed(2)}</td>
                  <td>RS {Number(sale.change_amount).toFixed(2)}</td>
                  <td>
                    <span className="badge" style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', textTransform: 'uppercase' }}>
                      {sale.payment_method}
                    </span>
                  </td>
                  <td>{sale.cashier_name || 'Admin'}</td>
                  <td>
                    <button className="btn-glass flex items-center justify-center" style={{ padding: '0.4rem', borderRadius: '50%', width: '32px', height: '32px', border: '1px solid var(--border-light)' }} onClick={() => handlePrintReceipt(sale.id)} title="Print Receipt">
                      <Printer size={16} className="text-secondary" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Summary Section */}
      {!loading && sales.length > 0 && (
        <div className="grid-cards" style={{ marginTop: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel flex items-center justify-between" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent-primary)' }}>
            <div>
              <p className="text-secondary font-semibold" style={{ fontSize: '0.9rem', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Bills</p>
              <h3 className="text-2xl font-bold">{sales.length}</h3>
            </div>
            <div className="btn-glass flex items-center justify-center" style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }}>
              <FileText size={28} className="text-primary" />
            </div>
          </div>

          <div className="glass-panel flex items-center justify-between" style={{ padding: '1.5rem', borderLeft: '4px solid var(--status-success)' }}>
            <div>
              <p className="text-secondary font-semibold" style={{ fontSize: '0.9rem', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Amount</p>
              <h3 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                RS {sales.reduce((acc, sale) => acc + Number(sale.total || 0), 0).toFixed(2)}
              </h3>
            </div>
            <div className="btn-glass flex items-center justify-center" style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }}>
              <DollarSign size={28} className="text-primary" />
            </div>
          </div>

          <div className="glass-panel flex items-center justify-between" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent-secondary)' }}>
            <div>
              <p className="text-secondary font-semibold" style={{ fontSize: '0.9rem', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Net Profit (Labaya)</p>
              <h3 className="text-2xl font-bold" style={{ color: 'var(--accent-secondary)' }}>
                RS {sales.reduce((acc, sale) => acc + Number(sale.profit || 0), 0).toFixed(2)}
              </h3>
            </div>
            <div className="btn-glass flex items-center justify-center" style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(236, 72, 153, 0.05)' }}>
              <TrendingUp size={28} className="text-accent" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
