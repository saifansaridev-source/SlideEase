'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

const CATEGORY_OPTIONS = [
  { value: 'products', label: 'Products & Tech' },
  { value: 'ordering', label: 'Ordering & Payment' },
  { value: 'shipping', label: 'Shipping & Delivery' },
  { value: 'returns', label: 'Returns & Exchanges' },
  { value: 'account', label: 'Account & Support' },
];

const PAGE_OPTIONS = [
  { value: 'faq', label: 'FAQ Page (/faq)' },
  { value: 'contact', label: 'Contact Page (/contact)' },
  { value: 'all', label: 'Both FAQ & Contact Pages' },
];

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [filterCat, setFilterCat] = useState('all');

  // Form state
  const [editingId, setEditingId] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('products');
  const [page, setPage] = useState('faq');
  const [order, setOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/faqs', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setFaqs(data.faqs || []);
      } else {
        setErr(data.error || 'Failed to load FAQs.');
      }
    } catch {
      setErr('Network error while loading FAQs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const resetForm = () => {
    setEditingId(null);
    setQuestion('');
    setAnswer('');
    setCategory('products');
    setPage('faq');
    setOrder(faqs.length + 1);
    setIsActive(true);
  };

  const handleEdit = (faq) => {
    setEditingId(faq._id);
    setQuestion(faq.question || '');
    setAnswer(faq.answer || '');
    setCategory(faq.category || 'products');
    setPage(faq.page || 'faq');
    setOrder(faq.order ?? 1);
    setIsActive(faq.isActive !== false);
    setMsg('');
    setErr('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const method = editingId ? 'PUT' : 'POST';
      const payload = editingId
        ? { _id: editingId, question, answer, category, page, order: Number(order), isActive }
        : { question, answer, category, page, order: Number(order), isActive };

      const res = await fetch('/api/admin/faqs', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setMsg(editingId ? '✓ FAQ updated and published!' : '✓ New FAQ added and published!');
        resetForm();
        await loadFaqs();
        setTimeout(() => setMsg(''), 4000);
      } else {
        setErr(data.error || 'Failed to save FAQ.');
      }
    } catch {
      setErr('Network error while saving FAQ.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (faq) => {
    try {
      const res = await fetch('/api/admin/faqs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: faq._id, isActive: faq.isActive === false }),
      });
      const data = await res.json();
      if (data.success) {
        setMsg(`✓ FAQ ${faq.isActive === false ? 'enabled' : 'disabled'} and published.`);
        await loadFaqs();
        setTimeout(() => setMsg(''), 3000);
      }
    } catch {
      setErr('Failed to toggle FAQ status.');
    }
  };

  const handleDelete = async (faq) => {
    if (!confirm(`Delete FAQ: "${faq.question}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/faqs?id=${faq._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMsg('✓ FAQ deleted.');
        if (editingId === faq._id) resetForm();
        await loadFaqs();
        setTimeout(() => setMsg(''), 3000);
      } else {
        setErr(data.error || 'Failed to delete FAQ.');
      }
    } catch {
      setErr('Network error while deleting FAQ.');
    }
  };

  const handleMoveOrder = async (faq, delta) => {
    const newOrder = Math.max(0, (Number(faq.order) || 0) + delta);
    try {
      await fetch('/api/admin/faqs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: faq._id, order: newOrder }),
      });
      await loadFaqs();
    } catch {}
  };

  const visibleFaqs = filterCat === 'all' ? faqs : faqs.filter((f) => f.category === filterCat);

  return (
    <div style={{ width: '100%', maxWidth: '1080px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: 'var(--primary-color)' }}>
            ❓ FAQ Management
          </h2>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Create, edit, reorder, and publish FAQs displayed dynamically on /faq and /contact.
          </p>
        </div>
        <Link href="/faq" target="_blank" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.5rem 1rem' }}>
          View Public FAQ Page ↗
        </Link>
      </div>

      {msg && <div style={{ padding: '0.8rem 1.2rem', background: '#dcfce7', color: '#166534', borderRadius: '8px', marginBottom: '1.25rem', fontWeight: 600 }}>{msg}</div>}
      {err && <div style={{ padding: '0.8rem 1.2rem', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', marginBottom: '1.25rem', fontWeight: 600 }}>⚠ {err}</div>}

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="admin-card" style={{ padding: '1.5rem', marginBottom: '2rem', background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: 'var(--primary-color)' }}>
          {editingId ? 'Edit FAQ Entry' : 'Add New FAQ'}
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label className="form-label" htmlFor="faq-category">Category</label>
            <select id="faq-category" className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%' }}>
              {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="faq-page">Target Page</label>
            <select id="faq-page" className="filter-select" value={page} onChange={(e) => setPage(e.target.value)} style={{ width: '100%' }}>
              {PAGE_OPTIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="faq-order">Display Order</label>
            <input id="faq-order" type="number" className="form-input" value={order} onChange={(e) => setOrder(e.target.value)} min="0" />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '0.4rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              Published (Visible on Storefront)
            </label>
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label className="form-label" htmlFor="faq-question">Question *</label>
          <input
            id="faq-question"
            type="text"
            className="form-input"
            required
            placeholder="e.g. How does SlideEase™ hands-free technology work?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label className="form-label" htmlFor="faq-answer">Answer *</label>
          <textarea
            id="faq-answer"
            className="form-input"
            rows={4}
            required
            placeholder="Enter clear, accurate answer..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
            {saving ? 'Saving...' : editingId ? 'Update & Publish FAQ' : 'Add & Publish FAQ'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn btn-outline">
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* Filter & List */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--primary-color)' }}>
          Published &amp; Draft FAQs ({visibleFaqs.length})
        </h3>
        <select className="filter-select" value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading FAQs...</div>
      ) : visibleFaqs.length === 0 ? (
        <div style={{ padding: '2.5rem', textAlign: 'center', background: '#fff', borderRadius: '10px', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
          No FAQs found. Use the form above to add your first FAQ.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {visibleFaqs.map((faq) => (
            <div
              key={faq._id}
              style={{
                background: '#fff',
                border: '1px solid var(--border-color)',
                borderLeft: `4px solid ${faq.isActive !== false ? '#16a34a' : '#9ca3af'}`,
                borderRadius: '8px',
                padding: '1.15rem 1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: '1 1 420px' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: '#f1f5f9', color: '#334155' }}>Order: {faq.order ?? 0}</span>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: '#fef3c7', color: '#92400e' }}>{faq.category}</span>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: '#e0f2fe', color: '#075985' }}>Page: {faq.page || 'faq'}</span>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: faq.isActive !== false ? '#dcfce7' : '#f3f4f6', color: faq.isActive !== false ? '#166534' : '#6b7280' }}>
                    {faq.isActive !== false ? 'Published' : 'Disabled'}
                  </span>
                </div>
                <h4 style={{ margin: '0 0 0.35rem', fontSize: '1rem', color: 'var(--primary-color)' }}>{faq.question}</h4>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>{faq.answer}</p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => handleMoveOrder(faq, -1)} className="btn btn-outline" style={{ padding: '0.35rem 0.6rem', fontSize: '0.78rem' }} title="Move Up">↑</button>
                <button type="button" onClick={() => handleMoveOrder(faq, 1)} className="btn btn-outline" style={{ padding: '0.35rem 0.6rem', fontSize: '0.78rem' }} title="Move Down">↓</button>
                <button type="button" onClick={() => handleToggleActive(faq)} className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}>
                  {faq.isActive !== false ? 'Disable' : 'Enable'}
                </button>
                <button type="button" onClick={() => handleEdit(faq)} className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}>
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(faq)} className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', color: '#dc2626', borderColor: '#fecaca' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
