'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MENS_SIZE_CHART,
  WOMENS_SIZE_CHART,
  MEASUREMENT_STEPS,
  DEFAULT_SIZE_GUIDE_IMAGE,
} from '@/lib/size-guide-data';
import SizeGuideModal from './SizeGuideModal';

const UNITS = [
  { id: 'slideEase', label: 'SlideEase™ Size' },
  { id: 'inches', label: 'Inches' },
  { id: 'cm', label: 'CM' },
  { id: 'uk', label: 'UK' },
  { id: 'us', label: 'US' },
  { id: 'eu', label: 'EU' },
];

export default function SizeGuideClient() {
  const [genderTab, setGenderTab] = useState('mens'); // 'mens' | 'womens'
  const [activeUnit, setActiveUnit] = useState('slideEase');
  const [guideImg, setGuideImg] = useState(DEFAULT_SIZE_GUIDE_IMAGE);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fit Finder Quiz State
  const [quizGender, setQuizGender] = useState('mens');
  const [inputMode, setInputMode] = useState('inches'); // 'inches' | 'cm' | 'uk' | 'us' | 'eu'
  const [inputValue, setInputValue] = useState('');
  const [widthProfile, setWidthProfile] = useState('standard'); // 'narrow' | 'standard' | 'wide' | 'high-instep'
  const [sockPref, setSockPref] = useState('regular'); // 'barefoot' | 'regular'
  const [quizError, setQuizError] = useState('');
  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    fetch('/api/settings/size-guide', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.imageUrl) {
          setGuideImg(res.data.imageUrl);
        }
      })
      .catch(() => {});
  }, []);

  const activeChart = genderTab === 'mens' ? MENS_SIZE_CHART : WOMENS_SIZE_CHART;

  const formatUnitCell = (row, unit) => {
    switch (unit) {
      case 'slideEase':
        return `Size ${row.slideEase}`;
      case 'inches':
        return `${row.inches.toFixed(1)}"`;
      case 'cm':
        return `${row.cm.toFixed(1)} cm`;
      case 'uk':
        return `UK ${row.uk}`;
      case 'us':
        return row.us;
      case 'eu':
        return `EU ${row.eu}`;
      default:
        return row.slideEase;
    }
  };

  const handleFindMySize = (e) => {
    e.preventDefault();
    setQuizError('');
    setRecommendation(null);

    const chart = quizGender === 'mens' ? MENS_SIZE_CHART : WOMENS_SIZE_CHART;
    const rawStr = String(inputValue).trim();
    if (!rawStr) {
      setQuizError('Please enter your foot measurement or current shoe size.');
      return;
    }

    const numVal = parseFloat(rawStr.replace(/[^\d.]/g, ''));
    if (isNaN(numVal) || numVal <= 0) {
      setQuizError('Please enter a valid positive number.');
      return;
    }

    let baseIndex = -1;
    let baseReason = '';
    let isUpperBoundary = false;

    if (inputMode === 'inches') {
      const minIn = chart[0].inches;
      const maxIn = chart[chart.length - 1].inches;
      if (numVal < minIn - 0.5 || numVal > maxIn + 0.5) {
        setRecommendation({
          outOfRange: true,
          message: `Your measurement (${numVal}") falls outside our standard ${quizGender === 'mens' ? "Men's (9.0\"–12.0\")" : "Women's (8.0\"–11.0\")"} chart. Please contact our Fit Specialists at support@slideease.in for personalized sizing assistance.`,
        });
        return;
      }
      // Round measurements between sizes UP to next half size
      baseIndex = chart.findIndex((row) => row.inches >= numVal - 0.01);
      if (baseIndex === -1) baseIndex = chart.length - 1;
      const exactMatch = Math.abs(chart[baseIndex].inches - numVal) < 0.05;
      isUpperBoundary = !exactMatch || numVal >= chart[baseIndex].inches - 0.1;
      baseReason = exactMatch
        ? `Your foot length (${numVal.toFixed(1)}") maps 1-to-1 to SlideEase™ Size ${chart[baseIndex].slideEase}.`
        : `Your foot length (${numVal.toFixed(2)}") falls between sizes, so we rounded UP to Size ${chart[baseIndex].slideEase} for optimal toe room.`;
    } else if (inputMode === 'cm') {
      const minCm = chart[0].cm;
      const maxCm = chart[chart.length - 1].cm;
      if (numVal < minCm - 1.2 || numVal > maxCm + 1.2) {
        setRecommendation({
          outOfRange: true,
          message: `Your measurement (${numVal} cm) falls outside our standard ${quizGender === 'mens' ? "Men's (22.9–30.5 cm)" : "Women's (20.3–27.9 cm)"} chart. Please reach out to support@slideease.in for sizing assistance.`,
        });
        return;
      }
      baseIndex = chart.findIndex((row) => row.cm >= numVal - 0.1);
      if (baseIndex === -1) baseIndex = chart.length - 1;
      const exactMatch = Math.abs(chart[baseIndex].cm - numVal) <= 0.2;
      isUpperBoundary = !exactMatch || numVal >= chart[baseIndex].cm - 0.25;
      baseReason = exactMatch
        ? `Your measurement (${numVal.toFixed(1)} cm) corresponds directly to SlideEase™ Size ${chart[baseIndex].slideEase}.`
        : `Your measurement (${numVal.toFixed(1)} cm) is between sizes, so we rounded UP to Size ${chart[baseIndex].slideEase}.`;
    } else if (inputMode === 'uk') {
      const minUk = chart[0].uk;
      const maxUk = chart[chart.length - 1].uk;
      if (numVal < minUk - 0.5 || numVal > maxUk + 0.5) {
        setRecommendation({
          outOfRange: true,
          message: `UK ${numVal} falls outside our ${quizGender === 'mens' ? "Men's (UK 8–11)" : "Women's (UK 6–9)"} chart. Please contact support@slideease.in for assistance.`,
        });
        return;
      }
      baseIndex = chart.findIndex((row) => row.uk >= numVal - 0.01);
      if (baseIndex === -1) baseIndex = chart.length - 1;
      baseReason = `UK ${numVal} converts to SlideEase™ Size ${chart[baseIndex].slideEase}.`;
    } else if (inputMode === 'us') {
      const usNumeric = (r) => parseFloat(r.us.replace(/[^\d.]/g, ''));
      const minUs = usNumeric(chart[0]);
      const maxUs = usNumeric(chart[chart.length - 1]);
      if (numVal < minUs - 0.5 || numVal > maxUs + 0.5) {
        setRecommendation({
          outOfRange: true,
          message: `US ${numVal} falls outside our ${quizGender === 'mens' ? "Men's (US M 9–12)" : "Women's (US W 8–11)"} chart. Please contact support@slideease.in for assistance.`,
        });
        return;
      }
      baseIndex = chart.findIndex((row) => usNumeric(row) >= numVal - 0.01);
      if (baseIndex === -1) baseIndex = chart.length - 1;
      baseReason = `${chart[baseIndex].us} converts to SlideEase™ Size ${chart[baseIndex].slideEase}.`;
    } else if (inputMode === 'eu') {
      const minEu = chart[0].eu;
      const maxEu = chart[chart.length - 1].eu;
      if (numVal < minEu - 0.5 || numVal > maxEu + 0.5) {
        setRecommendation({
          outOfRange: true,
          message: `EU ${numVal} falls outside our ${quizGender === 'mens' ? "Men's (EU 42–45)" : "Women's (EU 39–42)"} chart. Please contact support@slideease.in for assistance.`,
        });
        return;
      }
      baseIndex = chart.findIndex((row) => row.eu >= numVal - 0.01);
      if (baseIndex === -1) baseIndex = chart.length - 1;
      baseReason = `EU ${numVal} converts to SlideEase™ Size ${chart[baseIndex].slideEase}.`;
    }

    // Apply single half-size buffer (avoid duplicate adjustments)
    const needsComfortBuffer =
      widthProfile === 'wide' ||
      widthProfile === 'high-instep' ||
      (sockPref === 'regular' && isUpperBoundary);

    let finalIndex = baseIndex;
    const bufferNotes = [];

    if (needsComfortBuffer) {
      if (baseIndex + 1 < chart.length) {
        finalIndex = baseIndex + 1;
        if (widthProfile === 'wide' || widthProfile === 'high-instep') {
          bufferNotes.push(
            `We added a +0.5 size buffer for your ${widthProfile === 'wide' ? 'wide foot' : 'high instep'} profile so step-in entry stays effortless.`
          );
        } else if (sockPref === 'regular') {
          bufferNotes.push(
            'We added a +0.5 size buffer for regular everyday socks since your measurement sits near the upper boundary.'
          );
        }
      } else {
        bufferNotes.push(
          'You are at the top of our current size chart; if you need extra width beyond Size ' +
            chart[finalIndex].slideEase +
            ', please reach out to our team for fit guidance.'
        );
      }
    } else if (widthProfile === 'narrow' && sockPref === 'barefoot') {
      bufferNotes.push('True-to-size snug heel lock is ideal for narrow feet worn barefoot or with no-show socks.');
    }

    const finalRow = chart[finalIndex];
    setRecommendation({
      outOfRange: false,
      row: finalRow,
      genderLabel: quizGender === 'mens' ? "Men's Collection" : "Women's Collection",
      reason: [baseReason, ...bufferNotes].join(' '),
    });
  };

  const handleResetQuiz = () => {
    setInputValue('');
    setWidthProfile('standard');
    setSockPref('regular');
    setQuizError('');
    setRecommendation(null);
  };

  return (
    <>
      {/* 1. Universal Size Chart Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          padding: '4rem 1.25rem',
          textAlign: 'center',
        }}
      >
        <div className="container" style={{ maxWidth: '820px' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--accent-color)',
              marginBottom: '0.75rem',
            }}
          >
            SLIDEEASE™ UNIVERSAL SIZING SYSTEM
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.85rem, 4.5vw, 3rem)',
              fontWeight: 800,
              margin: '0 0 1rem',
              color: '#ffffff',
            }}
          >
            Universal Size Guide &amp; Fit Finder
          </h1>
          <p
            style={{
              fontSize: '1.02rem',
              color: 'rgba(255, 255, 255, 0.85)',
              margin: '0 auto 1.5rem',
              lineHeight: 1.6,
            }}
          >
            Your foot length in inches equals your SlideEase™ Size. Measure at home in 60 seconds or use our interactive Fit Finder below.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <a href="#fit-finder" className="btn btn-accent">
              Find My SlideEase™ Size →
            </a>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="btn btn-outline"
              style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)' }}
            >
              🔍 View Full Size Chart Image
            </button>
          </div>
        </div>
      </section>

      {/* 2. Original Universal Sizing & Fit Guide Image */}
      <section className="section-padding" style={{ backgroundColor: '#faf8f5', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h2 className="section-title" style={{ marginBottom: '0.4rem' }}>Official SlideEase™ Sizing Chart</h2>
            <p className="section-subtitle" style={{ marginBottom: 0 }}>
              Tap the chart below to zoom in or view full-screen on mobile.
            </p>
          </div>
          <div
            onClick={() => setIsModalOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsModalOpen(true); }}
            aria-label="Open full-screen zoomable SlideEase Size Guide image"
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              border: '1px solid var(--border-color)',
              padding: '0.75rem',
              boxShadow: 'var(--shadow-md)',
              cursor: 'zoom-in',
            }}
          >
            <img
              src={guideImg}
              alt="SlideEase Universal Sizing and Fit Guide"
              onError={() => { if (guideImg !== DEFAULT_SIZE_GUIDE_IMAGE) setGuideImg(DEFAULT_SIZE_GUIDE_IMAGE); }}
              style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '8px', objectFit: 'contain' }}
            />
          </div>
        </div>
      </section>

      {/* 3. Interactive Size Chart Matrix + Unit Switcher */}
      <section className="section-padding" id="size-charts" style={{ backgroundColor: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 className="section-title">Interactive Size Conversion Chart</h2>
            <p className="section-subtitle">
              Switch between Men&apos;s (Sizes 9–12) and Women&apos;s (Sizes 8–11) or highlight your preferred measurement unit.
            </p>
          </div>

          {/* Gender Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setGenderTab('mens')}
              className={genderTab === 'mens' ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ minWidth: '170px' }}
            >
              Men&apos;s Sizing (9–12)
            </button>
            <button
              type="button"
              onClick={() => setGenderTab('womens')}
              className={genderTab === 'womens' ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ minWidth: '170px' }}
            >
              Women&apos;s Sizing (8–11)
            </button>
          </div>

          {/* Unit Switcher */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.45rem',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
            }}
            role="group"
            aria-label="Measurement Unit Switcher"
          >
            {UNITS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setActiveUnit(u.id)}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '999px',
                  border: activeUnit === u.id ? '1.5px solid var(--accent-color)' : '1px solid var(--border-color)',
                  backgroundColor: activeUnit === u.id ? 'var(--primary-color)' : '#faf8f5',
                  color: activeUnit === u.id ? '#ffffff' : 'var(--primary-color)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {u.label}
              </button>
            ))}
          </div>

          {/* Responsive Table */}
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <table style={{ width: '100%', minWidth: '580px', borderCollapse: 'collapse', textAlign: 'center', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#1a2332', color: '#ffffff' }}>
                  {UNITS.map((u) => (
                    <th
                      key={u.id}
                      style={{
                        padding: '0.9rem 0.75rem',
                        fontWeight: 700,
                        backgroundColor: activeUnit === u.id ? 'var(--accent-dark)' : undefined,
                      }}
                    >
                      {u.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeChart.map((row, idx) => (
                  <tr
                    key={row.slideEase}
                    style={{
                      backgroundColor: idx % 2 === 0 ? '#ffffff' : '#faf8f5',
                      borderBottom: '1px solid #e2e8f0',
                    }}
                  >
                    {UNITS.map((u) => (
                      <td
                        key={u.id}
                        style={{
                          padding: '0.85rem 0.75rem',
                          fontWeight: activeUnit === u.id || u.id === 'slideEase' ? 700 : 500,
                          color: activeUnit === u.id ? 'var(--accent-dark)' : 'var(--primary-color)',
                          backgroundColor: activeUnit === u.id ? 'rgba(201, 169, 97, 0.12)' : undefined,
                        }}
                      >
                        {formatUnitCell(row, u.id)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              padding: '1rem 1.25rem',
              backgroundColor: '#faf5ea',
              border: '1px solid rgba(201, 169, 97, 0.45)',
              borderRadius: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#78350f' }}>
              <strong>Pro Fitting Tip:</strong> If your measurement falls halfway between sizes, round <strong>UP</strong> to the next half size.
            </p>
            <a href="#fit-finder" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-color)', textDecoration: 'underline' }}>
              Try Interactive Fit Finder ↓
            </a>
          </div>
        </div>
      </section>

      {/* 4. Five-Step Foot Measurement Guide */}
      <section className="section-padding" style={{ backgroundColor: '#faf8f5', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
            <span className="craft-eyebrow">SIMPLE 60-SECOND CHECK</span>
            <h2 className="section-title">HOW TO MEASURE YOUR FOOT (AT HOME)</h2>
            <p className="section-subtitle">
              Your foot length in inches equals your SlideEase™ Size (Example: 10.0 inches = Size 10).
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '1.15rem' }}>
            {MEASUREMENT_STEPS.map((item) => (
              <div
                key={item.step}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                  padding: '1.25rem',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-color)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    marginBottom: '0.85rem',
                  }}
                >
                  {item.step}
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--primary-color)', margin: '0 0 0.45rem' }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive "Find My SlideEase™ Size" 4-Step Quiz */}
      <section className="section-padding" id="fit-finder" style={{ backgroundColor: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '760px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="craft-eyebrow">INTERACTIVE FIT FINDER</span>
            <h2 className="section-title">Find My SlideEase™ Size</h2>
            <p className="section-subtitle">
              Answer 4 quick questions to get an exact size recommendation backed by our 7-day exchange guarantee.
            </p>
          </div>

          <form
            onSubmit={handleFindMySize}
            style={{
              backgroundColor: '#faf8f5',
              borderRadius: '16px',
              border: '1px solid var(--border-color)',
              padding: 'clamp(1.25rem, 3vw, 2.25rem)',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
            }}
          >
            {/* Question 1 */}
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary-color)', marginBottom: '0.65rem' }}>
                1. Who are you shopping for?
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                {[
                  { id: 'mens', label: "Men's Collection (Sizes 9–12)" },
                  { id: 'womens', label: "Women's Collection (Sizes 8–11)" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => { setQuizGender(opt.id); setRecommendation(null); }}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      border: quizGender === opt.id ? '2px solid var(--accent-color)' : '1px solid #cbd5e1',
                      backgroundColor: quizGender === opt.id ? '#ffffff' : '#f8fafc',
                      color: 'var(--primary-color)',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {quizGender === opt.id ? '● ' : '○ '}{opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 2 */}
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary-color)', marginBottom: '0.65rem' }}>
                2. How would you like to find your size?
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.55rem', marginBottom: '0.85rem' }}>
                {[
                  { id: 'inches', label: 'Foot Length (Inches)', placeholder: quizGender === 'mens' ? 'e.g. 10.0' : 'e.g. 9.0' },
                  { id: 'cm', label: 'Foot Length (CM)', placeholder: quizGender === 'mens' ? 'e.g. 25.4' : 'e.g. 22.9' },
                  { id: 'uk', label: 'Current UK Size', placeholder: quizGender === 'mens' ? 'e.g. 9' : 'e.g. 7' },
                  { id: 'us', label: 'Current US Size', placeholder: quizGender === 'mens' ? 'e.g. 10' : 'e.g. 9' },
                  { id: 'eu', label: 'Current EU Size', placeholder: quizGender === 'mens' ? 'e.g. 43' : 'e.g. 40' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setInputMode(m.id); setQuizError(''); setRecommendation(null); }}
                    style={{
                      padding: '0.6rem 0.75rem',
                      borderRadius: '8px',
                      border: inputMode === m.id ? '1.5px solid var(--primary-color)' : '1px solid #cbd5e1',
                      backgroundColor: inputMode === m.id ? 'var(--primary-color)' : '#ffffff',
                      color: inputMode === m.id ? '#ffffff' : 'var(--primary-color)',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                step="0.05"
                value={inputValue}
                onChange={(e) => { setInputValue(e.target.value); setQuizError(''); }}
                placeholder={
                  inputMode === 'inches'
                    ? `Enter foot length in inches (e.g. ${quizGender === 'mens' ? '10.0' : '9.0'})`
                    : inputMode === 'cm'
                    ? `Enter foot length in cm (e.g. ${quizGender === 'mens' ? '25.4' : '22.9'})`
                    : `Enter your current ${inputMode.toUpperCase()} size`
                }
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Question 3 */}
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary-color)', marginBottom: '0.65rem' }}>
                3. How is your foot width and arch profile?
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.6rem' }}>
                {[
                  { id: 'narrow', label: 'Narrow' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'wide', label: 'Wide' },
                  { id: 'high-instep', label: 'High Instep' },
                ].map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWidthProfile(w.id)}
                    style={{
                      padding: '0.7rem 0.8rem',
                      borderRadius: '8px',
                      border: widthProfile === w.id ? '2px solid var(--accent-color)' : '1px solid #cbd5e1',
                      backgroundColor: widthProfile === w.id ? '#ffffff' : '#f8fafc',
                      color: 'var(--primary-color)',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 4 */}
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary-color)', marginBottom: '0.65rem' }}>
                4. How do you plan to wear your SlideEase™ shoes?
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
                {[
                  { id: 'barefoot', label: 'Barefoot or Thin No-Show Socks' },
                  { id: 'regular', label: 'Regular Everyday Socks' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSockPref(s.id)}
                    style={{
                      padding: '0.8rem 1rem',
                      borderRadius: '8px',
                      border: sockPref === s.id ? '2px solid var(--accent-color)' : '1px solid #cbd5e1',
                      backgroundColor: sockPref === s.id ? '#ffffff' : '#f8fafc',
                      color: 'var(--primary-color)',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {sockPref === s.id ? '● ' : '○ '}{s.label}
                  </button>
                ))}
              </div>
            </div>

            {quizError && (
              <div style={{ padding: '0.8rem 1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '0.86rem', fontWeight: 600 }}>
                {quizError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, minWidth: '180px' }}>
                Find My Size
              </button>
              <button type="button" onClick={handleResetQuiz} className="btn btn-outline">
                Start Again
              </button>
            </div>

            {/* Result Panel */}
            {recommendation && (
              <div
                style={{
                  marginTop: '0.5rem',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  backgroundColor: recommendation.outOfRange ? '#fff7ed' : '#ffffff',
                  border: recommendation.outOfRange ? '1.5px solid #fdba74' : '2px solid var(--accent-color)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {recommendation.outOfRange ? (
                  <>
                    <h3 style={{ margin: '0 0 0.5rem', color: '#9a3412', fontSize: '1.1rem' }}>Sizing Assistance Needed</h3>
                    <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: '#7c2d12', lineHeight: 1.55 }}>
                      {recommendation.message}
                    </p>
                    <Link href="/contact" className="btn btn-primary btn-sm">
                      Contact Fit Support →
                    </Link>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-dark)' }}>
                      Recommended for {recommendation.genderLabel}
                    </div>
                    <div style={{ fontSize: 'clamp(1.75rem, 4vw, 2.4rem)', fontWeight: 800, color: 'var(--primary-color)', margin: '0.3rem 0 0.75rem', fontFamily: 'var(--font-heading)' }}>
                      SlideEase™ Size {recommendation.row.slideEase}
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                      <span style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', backgroundColor: '#f1f5f9', fontSize: '0.82rem', fontWeight: 700 }}>
                        UK {recommendation.row.uk}
                      </span>
                      <span style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', backgroundColor: '#f1f5f9', fontSize: '0.82rem', fontWeight: 700 }}>
                        {recommendation.row.us}
                      </span>
                      <span style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', backgroundColor: '#f1f5f9', fontSize: '0.82rem', fontWeight: 700 }}>
                        EU {recommendation.row.eu}
                      </span>
                      <span style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', backgroundColor: '#f1f5f9', fontSize: '0.82rem', fontWeight: 600 }}>
                        {recommendation.row.inches.toFixed(1)}&quot; / {recommendation.row.cm.toFixed(1)} cm
                      </span>
                    </div>
                    <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                      {recommendation.reason}
                    </p>
                    <Link href={`/shop?category=${quizGender}`} className="btn btn-accent btn-sm">
                      Shop {recommendation.genderLabel} →
                    </Link>
                  </>
                )}
              </div>
            )}
          </form>
        </div>
      </section>

      <SizeGuideModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        imageUrl={guideImg}
      />
    </>
  );
}
