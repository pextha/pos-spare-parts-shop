import React, { useState } from 'react';
import { Search, Scan, Trash2, Tag, CreditCard, Banknote, FileText, ArrowLeftRight, Loader2, RotateCcw } from 'lucide-react';
import { apiFetch } from '../utils/api';
import logoLight from '../assets/IMG_9192.PNG';

export default function Sales() {
  const [customerType, setCustomerType] = useState('retail');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleUpdateQty = (idx, qty) => {
    const newCart = [...cart];
    newCart[idx].qty = Number(qty);
    setCart(newCart);
  };

  const handleRemoveItem = (idx) => {
    const newCart = [...cart];
    newCart.splice(idx, 1);
    setCart(newCart);
  };

  const handleSearchEnter = async (e) => {
    const term = e.target.value.trim();
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!term) {
        const completeBtn = document.getElementById('btn-complete-sale');
        if (completeBtn) completeBtn.focus();
        return;
      }
      setIsLoading(true);
      // Fetch product by barcode first
      let res = await apiFetch(`/products?barcode=${encodeURIComponent(term)}&limit=1`);

      // If not found by barcode, try searching by name/part_number
      if (!res.ok || !res.data?.success || res.data.data.products.length === 0) {
        res = await apiFetch(`/products?search=${encodeURIComponent(term)}&limit=1`);
      }

      if (res.ok && res.data?.success && res.data.data.products.length > 0) {
        const p = res.data.data.products[0];

        // check if already in cart
        const existingIdx = cart.findIndex(c => c.dbId === p.id);
        if (existingIdx >= 0) {
          const newCart = [...cart];
          newCart[existingIdx].qty += 1;
          setCart(newCart);
        } else {
          setCart([...cart, {
            dbId: p.id,
            id: p.part_number,
            name: p.name,
            qty: 1,
            price: parseFloat(p.selling_price) || 0,
            isCore: false
          }]);
        }
        setSearchTerm('');

        setTimeout(() => {
          const searchInput = document.getElementById('search-barcode-input');
          if (searchInput) {
            searchInput.focus();
          }
        }, 10);
      } else {
        alert('Product not found in inventory.');
      }
      setIsLoading(false);
    }
  };

  const handleRecallLastSale = async () => {
    if (cart.length > 0 && !window.confirm('Current cart will be replaced. Continue?')) {
      return;
    }

    setIsLoading(true);
    const res = await apiFetch('/sales');
    if (res.ok && res.data?.success && res.data.data.length > 0) {
      const latestSaleId = res.data.data[0].id;
      const detailRes = await apiFetch(`/sales/${latestSaleId}`);

      if (detailRes.ok && detailRes.data?.success) {
        const sale = detailRes.data.data;
        const previousCart = sale.items.map(item => ({
          dbId: item.product_id,
          id: item.part_number || 'UNKNOWN',
          name: item.product_name,
          qty: item.qty,
          price: parseFloat(item.unit_price) || 0,
          isCore: false
        }));

        setCart(previousCart);
        setCustomerType(sale.payment_method === 'cash' ? 'retail' : customerType);
      } else {
        alert('Could not fetch last sale details.');
      }
    } else {
      alert('No previous sales found.');
    }
    setIsLoading(false);
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) return alert('Cart is empty.');

    setIsLoading(true);
    const payload = {
      items: cart,
      total: total,
      paid: total, // Assuming 100% paid on POS for now
      paymentMethod: paymentMethod,
      note: customerType === 'wholesale' ? 'Wholesale Customer' : ''
    };

    if (!navigator.onLine) {
      // Offline mode handling
      const offlineSales = JSON.parse(localStorage.getItem('offlineSales') || '[]');
      const offlineId = 'OFF-' + Date.now();
      offlineSales.push({ ...payload, tempId: offlineId, date: new Date().toISOString() });
      localStorage.setItem('offlineSales', JSON.stringify(offlineSales));

      setIsLoading(false);
      setCart([]);
      setShowConfirmModal(false);

      // Print temporary offline receipt
      let itemsHtml = '';
      payload.items.forEach(item => {
        itemsHtml += `
          <tr>
            <td style="padding: 4px 0; word-break: break-word; white-space: normal; vertical-align: top;">${item.name}</td>
            <td style="padding: 4px 0; text-align: center; vertical-align: top;">${item.qty}</td>
            <td style="padding: 4px 0; text-align: right; vertical-align: top;">${Number(item.price).toFixed(0)}</td>
            <td style="padding: 4px 0; text-align: right; vertical-align: top;">${Number(item.price * item.qty).toFixed(0)}</td>
          </tr>
        `;
      });

      const printWindow = window.open('', '_blank', 'width=400,height=600');
      printWindow.document.write(`
        <html>
          <head>
            <title>Offline Receipt</title>
            <style>
              @page { margin: 0; }
              body { font-family: 'Courier New', Courier, monospace; font-size: 12px; margin: 0; padding: 0 10px 10px 10px; width: 80mm; }
              h2, h3, p { margin: 0 0 10px 0; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 12px; table-layout: fixed; }
              th { border-bottom: 1px dashed #000; border-top: 1px dashed #000; padding: 4px 0; }
              th:nth-child(1) { width: 45%; }
              th:nth-child(2) { width: 15%; }
              th:nth-child(3) { width: 20%; }
              th:nth-child(4) { width: 20%; }
              .totals { border-top: 1px dashed #000; padding-top: 5px; margin-top: 5px; }
              .totals div { display: flex; justify-content: space-between; margin-bottom: 3px; }
              .bold { font-weight: bold; }
            </style>
          </head>
          <body>
            <div style="text-align: center; margin-bottom: 5px; margin-top: 0;">
              <h2 style="margin: 0; font-size: 18px;">MotoPart Pro</h2>
              <p style="margin: 0;">(OFFLINE COPY)</p>
            </div>
            <p>Koralima<br>Contact: 011-1234567</p>
            <div style="text-align: left; margin-bottom: 10px;">
              Date: ${new Date().toLocaleString()}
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
              <div class="bold"><span>Total:</span><span>RS ${Number(payload.total).toFixed(2)}</span></div>
            </div>
            <br>
            <p>Saved Offline - Will sync automatically.</p>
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
      
      setTimeout(() => {
        const searchInput = document.getElementById('search-barcode-input');
        if (searchInput) searchInput.focus();
      }, 10);
      return;
    }

    try {
      const res = await apiFetch('/sales', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      setIsLoading(false);

      if (res.ok && res.data?.success) {
        const saleData = res.data.data;
        setCart([]);
        setShowConfirmModal(false);

        // Try to fetch and print receipt
      try {
        const receiptRes = await apiFetch(`/sales/${saleData.saleId}/receipt`);
        if (receiptRes.ok && receiptRes.data?.success) {
          const r = receiptRes.data.data;
          let itemsHtml = '';
          r.items.forEach(item => {
            itemsHtml += `
              <tr>
                <td style="padding: 4px 0; word-break: break-word; white-space: normal; vertical-align: top;">${item.productName}</td>
                <td style="padding: 4px 0; text-align: center; vertical-align: top;">${item.quantity}</td>
                <td style="padding: 4px 0; text-align: right; vertical-align: top;">${Number(item.unitPrice).toFixed(0)}</td>
                <td style="padding: 4px 0; text-align: right; vertical-align: top;">${Number(item.subtotal).toFixed(0)}</td>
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
                  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 12px; table-layout: fixed; }
                  th { border-bottom: 1px dashed #000; border-top: 1px dashed #000; padding: 4px 0; }
                  th:nth-child(1) { width: 45%; }
                  th:nth-child(2) { width: 15%; }
                  th:nth-child(3) { width: 20%; }
                  th:nth-child(4) { width: 20%; }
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
          alert(`Sale completed successfully! Invoice #${saleData.invoiceNo}`);
        }
      } catch (err) {
        alert(`Sale completed successfully! Invoice #${saleData.invoiceNo}`);
      }

      // Notify Topbar to refresh notifications immediately
      window.dispatchEvent(new CustomEvent('productStockUpdated'));

      setTimeout(() => {
        const searchInput = document.getElementById('search-barcode-input');
        if (searchInput) searchInput.focus();
      }, 10);
    } else {
      alert(`Sale failed: ${res.data?.error?.message || 'Unknown error'}`);
    }
  } catch (err) {
    setIsLoading(false);
    alert('Failed to connect to the server to complete sale.');
  }
};

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const discount = customerType === 'wholesale' ? subtotal * 0.15 : 0;
  const tax = 0; // Tax removed as requested
  const total = subtotal - discount + tax;

  return (
    <div style={{ paddingBottom: '2rem' }}>

      {showConfirmModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)', zIndex: 300,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem', textAlign: 'center' }}>
            <h3 className="mb-4" style={{ fontSize: '1.5rem' }}>Do you want to pay the bill?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Please confirm to process the payment and print the receipt.</p>

            <div className="flex justify-center gap-4">
              <button
                id="modal-btn-cancel"
                className="btn btn-glass"
                onClick={() => {
                  setShowConfirmModal(false);
                  setTimeout(() => document.getElementById('search-barcode-input')?.focus(), 10);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    document.getElementById('modal-btn-bill')?.focus();
                  }
                }}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                id="modal-btn-bill"
                autoFocus
                className="btn btn-primary"
                onClick={() => {
                  setShowConfirmModal(false);
                  handleCompleteSale();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    document.getElementById('modal-btn-cancel')?.focus();
                  }
                }}
                style={{ flex: 1 }}
              >
                Bill
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 style={{ fontSize: '1.8rem' }}>Point of Sale</h1>
        <div className="flex gap-2 bg-glass" style={{ padding: '0.25rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-glass)' }}>
          <button
            className={`btn ${customerType === 'retail' ? 'btn-primary' : ''}`}
            onClick={() => setCustomerType('retail')}
            style={{ padding: '0.5rem 1rem' }}
          >
            Retail Cust.
          </button>
          {/* 
          <button 
            className={`btn ${customerType === 'wholesale' ? 'btn-primary' : ''}`}
            onClick={() => setCustomerType('wholesale')}
            style={{ padding: '0.5rem 1rem' }}
          >
            Wholesale (Mechanic)
          </button> 
          */}
        </div>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '2fr 1.2fr', alignItems: 'start' }}>

        {/* Left Side: Search & Cart */}
        <div className="flex flex-col gap-4">
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div className="search-container w-full mb-4">
              <Search className="search-icon" size={18} />
              <input
                id="search-barcode-input"
                type="text"
                className="input-glass search-input"
                placeholder="Scan Barcode or Search Part #, Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchEnter}
                autoFocus
              />
              <button className="btn-glass" style={{ position: 'absolute', right: '0.5rem', padding: '0.5rem', border: 'none' }}>
                <Scan size={18} />
              </button>
            </div>

            <div className="flex gap-2 mb-4">
              <button className="btn btn-glass" style={{ fontSize: '0.85rem' }} onClick={() => setCart([...cart, { id: 'RTN-01', name: 'Return Items', qty: -1, price: 10.00, isCore: false }])}>
                <ArrowLeftRight size={14} /> Process Return
              </button>
              <button className="btn btn-glass" style={{ fontSize: '0.85rem' }} onClick={() => setCart([...cart, { id: 'CORE-01', name: 'Core Exchange', qty: -1, price: 15.00, isCore: true }])}>
                <Tag size={14} /> Add Core Exchange
              </button>
              <button className="btn btn-glass" style={{ fontSize: '0.85rem' }} onClick={handleRecallLastSale} disabled={isLoading}>
                {isLoading ? <Loader2 size={14} className="spin" /> : <RotateCcw size={14} />} Edit Last Bill
              </button>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '40%' }}>Item</th>
                  <th style={{ textAlign: 'center', width: '15%' }}>Qty</th>
                  <th style={{ width: '20%' }}>Price</th>
                  <th style={{ width: '20%' }}>Total</th>
                  <th style={{ width: '5%' }}></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ maxWidth: '200px', whiteSpace: 'normal', wordBreak: 'break-word', verticalAlign: 'middle' }}>
                      <div style={{ fontWeight: 600, lineHeight: '1.2', marginBottom: '4px' }}>{item.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{item.id}</div>
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <input
                        id={`qty-input-${idx}`}
                        type="number"
                        value={item.qty}
                        onChange={(e) => handleUpdateQty(idx, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const searchInput = document.getElementById('search-barcode-input');
                            if (searchInput) {
                              searchInput.focus();
                              searchInput.select();
                            }
                          }
                        }}
                        className="input-glass"
                        style={{ width: '60px', padding: '0.25rem 0.5rem', textAlign: 'center' }}
                      />
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>RS {item.price.toFixed(0)}</td>
                    <td style={{ fontWeight: 600, verticalAlign: 'middle' }}>RS {(item.price * item.qty).toFixed(0)}</td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <button onClick={() => handleRemoveItem(idx)} className="btn-glass" style={{ padding: '0.4rem', color: 'var(--status-danger)', border: 'none' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Checkout Summary */}
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'sticky', top: '2rem' }}>
          <h3 className="mb-4">Order Summary</h3>

          <div className="flex flex-col gap-3 mb-6">
            <div className="flex justify-between text-secondary">
              <span>Subtotal</span>
              <span>RS {subtotal.toFixed(2)}</span>
            </div>
            {/* customerType === 'wholesale' && (
              <div className="flex justify-between" style={{ color: 'var(--status-success)' }}>
                <span>Wholesale Discount (15%)</span>
                <span>-RS {discount.toFixed(2)}</span>
              </div>
            ) */}
            {/* <div className="flex justify-between text-secondary">
              <span>Tax (8%)</span>
              <span>RS {tax.toFixed(2)}</span>
            </div> */}
            <div style={{ height: '1px', background: 'var(--border-light)', margin: '0.5rem 0' }}></div>
            <div className="flex justify-between text-primary" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              <span>Total</span>
              <span>RS {total.toFixed(2)}</span>
            </div>
          </div>

          <p className="mb-2" style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Payment Method</p>
          <div className="grid-cards mb-6" style={{ gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button className={`btn ${paymentMethod === 'cash' ? 'btn-primary' : 'btn-glass'} flex justify-center w-full`} onClick={() => setPaymentMethod('cash')}><Banknote size={18} /> Cash</button>
            <button className={`btn ${paymentMethod === 'card' ? 'btn-primary' : 'btn-glass'} flex justify-center w-full`} onClick={() => setPaymentMethod('card')}><CreditCard size={18} /> Card</button>
            <button className={`btn ${paymentMethod === 'mobile' ? 'btn-primary' : 'btn-glass'} flex justify-center w-full`} style={{ gridColumn: 'span 2' }} onClick={() => setPaymentMethod('mobile')}>Mobile Transfer</button>
          </div>

          <div className="flex flex-col gap-2">
            <button id="btn-complete-sale" className="btn btn-primary w-full" onClick={() => setShowConfirmModal(true)} style={{ padding: '1rem', fontSize: '1.1rem' }}>
              Complete Sale
            </button>
            <button className="btn btn-glass w-full" onClick={() => alert('Quotation Saved!')} style={{ padding: '0.75rem' }}>
              <FileText size={16} /> Save as Quotation
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
