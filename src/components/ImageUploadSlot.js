'use client';

import React, { useState, useRef } from 'react';

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15MB

/**
 * Premium Image Upload Slot supporting:
 * - Drag and Drop
 * - Click to upload / Browse Files
 * - Live upload progress indicator (0%–100%)
 * - Immediate complete image preview (object-fit: contain)
 * - Atomic onUploadComplete({ url, publicId, name, ... }) callback
 * - Safe Remove / Reset action
 * - Manual URL paste fallback
 */
export default function ImageUploadSlot({
  label,
  value,
  publicId = '',
  fileName = '',
  onChange,
  onUploadComplete,
  onRemove,
  folder = 'slideease/cms/pages',
  helpText = 'Recommended: High resolution JPG, PNG, WEBP, or AVIF (up to 15MB)',
  id,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const fileInputRef = useRef(null);

  const handleUploadFile = async (file) => {
    if (!file) return;

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'image/avif',
    ];
    if (!file.type || !allowed.includes(file.type.toLowerCase())) {
      setUploadError(`Invalid file type "${file.type || 'unknown'}". Use JPG, PNG, WEBP, GIF, SVG, or AVIF.`);
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max size is 15MB.`);
      return;
    }

    setUploading(true);
    setProgress(5);
    setUploadError('');
    setUploadSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (folder) formData.append('folder', folder);

      const { status, data } = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/upload', true);

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            const pct = Math.min(95, Math.max(5, Math.round((evt.loaded / evt.total) * 100)));
            setProgress(pct);
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText || '{}');
            resolve({ status: xhr.status, data: parsed });
          } catch {
            resolve({
              status: xhr.status,
              data: { success: false, error: `Server returned status ${xhr.status}: ${xhr.statusText || 'Invalid JSON response'}` },
            });
          }
        };

        xhr.onerror = () => {
          reject(new Error('Network error during upload. Please check your connection and try again.'));
        };

        xhr.send(formData);
      });

      if (status >= 200 && status < 300 && data?.success && data?.url) {
        setProgress(100);
        const asset = {
          ...(data.asset || {}),
          url: data.url,
          publicId: data.publicId || data.asset?.publicId || '',
          name: data.asset?.name || file.name,
        };

        // Prefer atomic callback when provided so parent state never suffers stale-closure overwrites
        if (typeof onUploadComplete === 'function') {
          if (onUploadComplete.length === 0) {
            onUploadComplete(asset);
            if (typeof onChange === 'function') onChange(data.url);
          } else {
            onUploadComplete(asset);
            if (typeof onChange === 'function' && !onUploadComplete.__handlesUrl) {
              // Call onChange only if parent did not mark atomic handler
              onChange(data.url);
            }
          }
        } else if (typeof onChange === 'function') {
          onChange(data.url);
        }

        setUploadSuccess(`Uploaded to Cloudinary (${asset.name})`);
        setTimeout(() => setUploadSuccess(''), 4500);
      } else {
        setUploadError(data?.error || `Upload failed (HTTP ${status}). Please try again.`);
      }
    } catch (err) {
      setUploadError(err.message || 'Network error during upload. Please check connection.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleUploadFile(file);
    }
  };

  const onFileSelect = (e) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange
    e.target.value = '';
    if (file) {
      handleUploadFile(file);
    }
  };

  const handleRemove = () => {
    setUploadError('');
    setUploadSuccess('');
    if (typeof onRemove === 'function') {
      onRemove();
    } else if (typeof onChange === 'function') {
      onChange('');
    }
  };

  const openFilePicker = () => {
    if (!uploading) fileInputRef.current?.click();
  };

  return (
    <div className="image-upload-slot" id={id} style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <label style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--primary-color)' }}>
          {label}
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={openFilePicker}
            disabled={uploading}
            style={{
              background: 'none',
              border: '1px solid var(--border-color)',
              borderRadius: '4px',
              padding: '0.2rem 0.55rem',
              color: 'var(--primary-color)',
              fontSize: '0.75rem',
              cursor: uploading ? 'not-allowed' : 'pointer',
              fontWeight: 600,
            }}
          >
            {value ? 'Replace Image' : 'Browse Image'}
          </button>
          {value && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--danger-color, #b91c1c)',
                fontSize: '0.76rem',
                cursor: uploading ? 'not-allowed' : 'pointer',
                fontWeight: 600,
              }}
            >
              ✕ Remove
            </button>
          )}
        </div>
      </div>

      {/* Upload & Drop Zone */}
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={openFilePicker}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openFilePicker();
          }
        }}
        style={{
          border: isDragging ? '2px dashed var(--accent-color, #c9a961)' : '1.5px dashed var(--border-color)',
          backgroundColor: isDragging ? 'rgba(201, 169, 97, 0.1)' : '#faf8f5',
          borderRadius: 'var(--radius-sm, 8px)',
          padding: '1rem',
          textAlign: 'center',
          cursor: uploading ? 'wait' : 'pointer',
          position: 'relative',
          transition: 'all 0.2s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '145px',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif"
          onChange={onFileSelect}
          style={{ display: 'none' }}
        />

        {value ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem' }}>
            <div style={{
              width: '100%',
              maxWidth: '380px',
              height: '150px',
              borderRadius: '6px',
              overflow: 'hidden',
              background: '#ffffff',
              border: '1px solid rgba(15,22,34,0.08)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.25rem',
            }}>
              <img
                src={value}
                alt={label}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
            {(fileName || publicId) && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', maxWidth: '100%', wordBreak: 'break-all' }}>
                {fileName ? `File: ${fileName}` : `Cloudinary ID: ${publicId}`}
              </div>
            )}
            <span style={{ fontSize: '0.76rem', color: 'var(--accent-dark, #9a7b2c)', fontWeight: 600 }}>
              Click or drag &amp; drop a new image to replace
            </span>
          </div>
        ) : (
          <div>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark, #9a7b2c)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '0.4rem' }}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-color)' }}>
              Drag &amp; drop image here, or <span style={{ color: 'var(--accent-dark, #9a7b2c)', textDecoration: 'underline' }}>browse files</span>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {helpText}
            </div>
          </div>
        )}

        {uploading && (
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.55rem',
            borderRadius: 'var(--radius-sm, 8px)',
            zIndex: 5,
            padding: '1rem',
          }}>
            <div style={{ width: '24px', height: '24px', border: '3px solid rgba(15,22,34,0.15)', borderTopColor: 'var(--accent-color, #b8973e)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--primary-color)' }}>
              Uploading to Cloudinary... {progress}%
            </div>
            <div style={{ width: '75%', maxWidth: '240px', height: '6px', background: 'rgba(15,22,34,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-color, #b8973e)', transition: 'width 180ms ease' }} />
            </div>
          </div>
        )}
      </div>

      {uploadError && (
        <div role="alert" style={{ fontSize: '0.78rem', color: '#b91c1c', background: 'rgba(185,28,28,0.06)', border: '1px solid rgba(185,28,28,0.2)', borderRadius: '6px', padding: '0.45rem 0.65rem', fontWeight: 600 }}>
          ⚠ {uploadError}
        </div>
      )}
      {uploadSuccess && !uploadError && (
        <div role="status" style={{ fontSize: '0.78rem', color: '#15803d', background: 'rgba(21,128,61,0.06)', border: '1px solid rgba(21,128,61,0.2)', borderRadius: '6px', padding: '0.45rem 0.65rem', fontWeight: 600 }}>
          ✓ {uploadSuccess}
        </div>
      )}

      {/* Manual URL Input Fallback */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.1rem' }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', flexShrink: 0 }}>URL:</span>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange && onChange(e.target.value)}
          placeholder="https://res.cloudinary.com/..."
          style={{
            flex: 1,
            padding: '0.35rem 0.6rem',
            fontSize: '0.76rem',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            backgroundColor: '#ffffff',
            color: 'var(--text-dark)',
          }}
        />
      </div>
    </div>
  );
}
