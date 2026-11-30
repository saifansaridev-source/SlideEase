'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DEFAULT_SIZE_GUIDE_IMAGE, DEFAULT_SIZE_GUIDE_SETTINGS } from '@/lib/size-guide-data';

export default function AdminSizeGuidePage() {
  const [config, setConfig] = useState(DEFAULT_SIZE_GUIDE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetch('/api/admin/size-guide', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setConfig(res.data);
        }
      })
      .catch(() => setErr('Could not load Size Guide configuration from server.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (overridePayload = null) => {
    setSaving(true);
    setMsg('');
    setErr('');
    const payload = overridePayload || config;

    if (!payload.imageUrl || !payload.imageUrl.trim()) {
      setErr('Size Guide image URL cannot be empty.');
      setSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/size-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setConfig(json.data);
        setMsg('Size Guide settings saved and published to storefront!');
      } else {
        setErr(json.error || 'Failed to save Size Guide settings.');
      }
    } catch {
      setErr('Network error while saving Size Guide settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErr('');
    setMsg('');

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErr('Invalid file type. Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('Image is too large. Maximum allowed file size is 5MB.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'slideease/size-guide');

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (data.success && data.url) {
        const updated = {
          ...config,
          previousImageUrl: config.imageUrl,
          imageUrl: data.url,
        };
        setConfig(updated);
        setMsg('New Size Guide image uploaded! Click "Save & Publish" to make it live.');
      } else {
        setErr(data.error || 'Upload failed. Existing active image has been preserved.');
      }
    } catch {
      setErr('Network error during upload. Existing active image has been preserved.');
    } finally {
      setUploading(false);
    }
  };

  const handleRestorePrevious = async () => {
    if (!config.previousImageUrl) return;
    const updated = {
      ...config,
      imageUrl: config.previousImageUrl,
      previousImageUrl: config.imageUrl,
    };
    setConfig(updated);
    await handleSave(updated);
  };

  const handleResetDefault = async () => {
    const updated = {
      ...config,
      previousImageUrl: config.imageUrl !== DEFAULT_SIZE_GUIDE_IMAGE ? config.imageUrl : config.previousImageUrl,
      imageUrl: DEFAULT_SIZE_GUIDE_IMAGE,
      enabled: true,
      showOnProductDetail: true,
      showOnQuickView: true,
    };
    setConfig(updated);
    await handleSave(updated);
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '1.55rem', color: 'var(--primary-color)' }}>
            📏 Size Guide Management
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Control the Universal Size Guide image and visibility across all existing &amp; future products.
          </p>
        </div>
        <Link href="/size-guide" target="_blank" className="btn btn-outline btn-sm">
          Preview Storefront Size Guide ↗
        </Link>
      </div>

      {msg && (
        <div style={{ padding: '0.85rem 1rem', backgroundColor: '#dcfce7', border: '1px solid #86efac', color: '#166534', borderRadius: '8px', marginBottom: '1rem', fontWeight: 600, fontSize: '0.88rem' }}>
          ✓ {msg}
        </div>
      )}
      {err && (
        <div style={{ padding: '0.85rem 1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: '8px', marginBottom: '1rem', fontWeight: 600, fontSize: '0.88rem' }}>
          ⚠ {err}
        </div>
      )}

      {loading ? (
        <div className="admin-card" style={{ padding: '2rem', textAlign: 'center' }}>Loading Size Guide settings...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          {/* Controls Column */}
          <div className="admin-card" style={{ padding: '1.5rem', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '0.85rem', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Current Status</span>
              <span style={{
                padding: '0.3rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: config.enabled ? '#dcfce7' : '#fee2e2',
                color: config.enabled ? '#166534' : '#991b1b',
              }}>
                {config.enabled ? '● Active Globally' : '○ Disabled'}
              </span>
            </div>

            {/* Toggles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Enable Size Guide Globally</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Applies automatically to all existing &amp; future products.</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--accent-color)' }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Show on Product Detail Pages</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Displays &quot;View Size Guide&quot; next to the size selector.</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.showOnProductDetail}
                  onChange={(e) => setConfig({ ...config, showOnProductDetail: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--accent-color)' }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Show in Quick View Modal</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Displays &quot;View Size Guide&quot; in Quick Buy popups.</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.showOnQuickView}
                  onChange={(e) => setConfig({ ...config, showOnQuickView: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--accent-color)' }}
                />
              </label>
            </div>

            {/* Image Upload */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.45rem' }}>
                Upload New Size Guide Image (JPG, PNG, WebP • Max 5MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                disabled={uploading}
                style={{ width: '100%', padding: '0.55rem', border: '1px dashed #cbd5e1', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '0.84rem' }}
              />
              {uploading && <p style={{ fontSize: '0.8rem', color: 'var(--accent-dark)', marginTop: '0.4rem' }}>Uploading to Cloudinary CDN...</p>}
            </div>

            {/* Image URL Input */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.45rem' }}>
                Active Image URL
              </label>
              <input
                type="text"
                value={config.imageUrl}
                onChange={(e) => setConfig({ ...config, imageUrl: e.target.value })}
                placeholder="/assets/universal-size-guide.jpg"
                style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.84rem', boxSizing: 'border-box' }}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving || uploading}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.8rem' }}
              >
                {saving ? 'Saving & Publishing...' : 'Save & Publish Changes'}
              </button>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                {config.previousImageUrl && (
                  <button
                    type="button"
                    onClick={handleRestorePrevious}
                    disabled={saving}
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                  >
                    ↺ Restore Previous Image
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDefault}
                  disabled={saving}
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                >
                  Reset to Default Chart
                </button>
              </div>
            </div>
          </div>

          {/* Live Preview Column */}
          <div className="admin-card" style={{ padding: '1.5rem', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontFamily: 'var(--font-heading)' }}>
              Active Size Chart Preview
            </h3>
            <div style={{ backgroundColor: '#f6f2ea', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <img
                src={config.imageUrl || DEFAULT_SIZE_GUIDE_IMAGE}
                alt="Active Size Guide Preview"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_SIZE_GUIDE_IMAGE;
                }}
                style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '6px', objectFit: 'contain' }}
              />
            </div>
            {config.updatedAt && (
              <p style={{ margin: '0.75rem 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                Last updated: {new Date(config.updatedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
