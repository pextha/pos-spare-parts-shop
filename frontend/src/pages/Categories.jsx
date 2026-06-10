import React, { useState, useEffect } from 'react';
import { Tag, Plus, Edit2, Trash2, X, Save, AlertCircle, Loader2 } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/categories');
      if (res.ok && res.data?.success) {
        setCategories(res.data.data);
      } else {
        setError(res.data?.error?.message || 'Failed to fetch categories');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cat = null) => {
    setEditingCategory(cat);
    setCategoryName(cat ? cat.name : '');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    setCategoryName('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    
    setSaving(true);
    try {
      const payload = { name: categoryName.trim() };
      let res;
      if (editingCategory) {
        res = await apiFetch(`/categories/${editingCategory.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
      } else {
        res = await apiFetch('/categories', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      if (res.ok && res.data?.success) {
        handleCloseModal();
        fetchCategories(); // Refresh list
      } else {
        alert(res.data?.error?.message || 'Failed to save category');
      }
    } catch (err) {
      alert('Error saving category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"?`)) return;
    try {
      const res = await apiFetch(`/categories/${id}`, { method: 'DELETE' });
      if (res.ok && res.data?.success) {
        setCategories(categories.filter(c => c.id !== id));
      } else {
        alert(res.data?.error?.message || 'Failed to delete category');
      }
    } catch (err) {
      alert('Error deleting category');
    }
  };

  return (
    <div style={{ paddingBottom: '2rem', width: '100%' }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Tag size={28} className="text-primary" /> Manage Categories
          </h1>
          <p className="text-tertiary" style={{ marginTop: '0.25rem' }}>Organize your inventory components</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1rem' }}>
        {loading ? (
           <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
             <Loader2 size={36} className="spin" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
             Loading categories...
           </div>
        ) : error ? (
           <div style={{ padding: '2rem', color: 'var(--status-danger)' }}>{error}</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th style={{ width: '150px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cat.name}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="flex gap-2 justify-end">
                      <button className="btn-glass" onClick={() => handleOpenModal(cat)} style={{ padding: '0.4rem', borderRadius: '4px', border: 'none', color: 'var(--text-secondary)' }} title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button className="btn-glass" onClick={() => handleDelete(cat.id, cat.name)} style={{ padding: '0.4rem', borderRadius: '4px', border: 'none', color: 'var(--status-danger)' }} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="2" style={{ textAlign: 'center', padding: '2rem' }}>No categories found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)', zIndex: 300,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 style={{ margin: 0 }}>{editingCategory ? 'Edit Category' : 'New Category'}</h3>
              <button onClick={handleCloseModal} className="btn-glass" style={{ padding: '0.4rem', borderRadius: '50%', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category Name</label>
                <input name="name" required className="input-glass" placeholder="e.g. Engine Parts" value={categoryName} onChange={e => setCategoryName(e.target.value)} />
              </div>
              <div className="flex gap-3 mt-2" style={{ justifyContent: 'flex-end' }}>
                <button type="button" onClick={handleCloseModal} className="btn btn-glass">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={16} /> {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
