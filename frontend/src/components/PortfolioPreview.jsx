import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import MinimalTemplate from '../templates/MinimalTemplate.jsx';
import CyberpunkTemplate from '../templates/CyberpunkTemplate.jsx';
import EmeraldTemplate from '../templates/EmeraldTemplate.jsx';
import StudioTemplate from '../templates/StudioTemplate.jsx';
import MonoTemplate from '../templates/MonoTemplate.jsx';

const templateMap = {
  minimal: MinimalTemplate,
  cyberpunk: CyberpunkTemplate,
  emerald: EmeraldTemplate,
  studio: StudioTemplate,
  mono: MonoTemplate,
};

/** Solid backing — avoids html2canvas mangling stacked rgba/glass surfaces. */
const EXPORT_BG = {
  dark: '#16182a',
  light: '#faf8ff',
};

function injectExportCaptureStyles(doc, rootSelector, isLight) {
  const bgCard = isLight ? '#f3f0ff' : '#1e2238';
  const borderCard = isLight ? 'rgba(109, 40, 217, 0.22)' : 'rgba(196, 181, 253, 0.28)';
  const link = isLight ? '#5b21b6' : '#ddd6fe';
  const linkBorder = isLight ? 'rgba(91, 33, 182, 0.35)' : 'rgba(221, 214, 254, 0.45)';
  const username = isLight ? '#6d28d9' : '#c4b5fd';
  const bodyMuted = isLight ? '#4b5563' : '#b8bfd4';
  const heading = isLight ? '#111827' : '#f4f6fb';

  const style = doc.createElement('style');
  style.textContent = `
    /* Cloned doc: keyframes + fill-mode can leave opacity/transform at “start” → blank capture */
    ${rootSelector}, ${rootSelector} * {
      animation: none !important;
      transition: none !important;
      opacity: 1 !important;
      transform: none !important;
    }
    ${rootSelector} {
      filter: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      text-rendering: geometricPrecision !important;
      -webkit-font-smoothing: antialiased !important;
    }
    ${rootSelector} h1, ${rootSelector} h2, ${rootSelector} h3 {
      color: ${heading} !important;
      opacity: 1 !important;
    }
    ${rootSelector} .username {
      color: ${username} !important;
      opacity: 1 !important;
    }
    ${rootSelector} .social-row a {
      color: ${link} !important;
      opacity: 1 !important;
      border-color: ${linkBorder} !important;
    }
    ${rootSelector} .project-card {
      background: ${bgCard} !important;
      border-color: ${borderCard} !important;
      box-shadow: none !important;
    }
    ${rootSelector} .project-description,
    ${rootSelector} .bio,
    ${rootSelector} .template-minimal-header .bio {
      color: ${bodyMuted} !important;
      opacity: 1 !important;
    }
  `;
  doc.head.appendChild(style);
}

function PortfolioPreview({ data }) {
  /** Inner node only — height matches content (no extra empty band in captures). */
  const exportRef = useRef(null);
  const [exporting, setExporting] = useState(false);

  const Template =
    templateMap[data?.templateId] || templateMap.minimal;

  const captureResumeCanvas = async () => {
    const el = exportRef.current;
    if (!el) return null;

    const isLight =
      document.documentElement.getAttribute('data-theme') === 'light';
    const solidBg = isLight ? EXPORT_BG.light : EXPORT_BG.dark;
    const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 2));

    await new Promise((r) => {
      requestAnimationFrame(() => requestAnimationFrame(r));
    });

    // foreignObjectRendering often yields an empty/white canvas in Chromium; keep default raster path.
    return html2canvas(el, {
      backgroundColor: solidBg,
      useCORS: true,
      scale,
      logging: false,
      foreignObjectRendering: false,
      onclone(doc, cloned) {
        if (!(cloned instanceof HTMLElement)) return;
        cloned.setAttribute('data-export-capture', 'true');
        cloned.style.backgroundColor = solidBg;
        cloned.style.backgroundImage = 'none';
        cloned.style.boxShadow = 'none';
        injectExportCaptureStyles(doc, '[data-export-capture="true"]', isLight);
      },
    });
  };

  const handleDownloadImage = async () => {
    if (!exportRef.current) return;

    setExporting(true);
    try {
      const canvas = await captureResumeCanvas();
      if (!canvas) return;

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `codefolio-${data?.username || 'portfolio'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('PNG export failed:', error);
      alert('Failed to export PNG. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!exportRef.current) return;

    setExporting(true);
    try {
      const canvas = await captureResumeCanvas();
      if (!canvas) return;

      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const imgData = canvas.toDataURL('image/png');
      let heightLeft = imgHeight;
      let y = 0;

      pdf.addImage(imgData, 'PNG', 0, y, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        y = -(imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, y, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`codefolio-${data?.username || 'portfolio'}.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="card-surface soft">
      <div className="form-header">
        <div>
          <h2 className="section-title">Live preview</h2>
          <p className="section-subtitle">
            Your public CodeFolio at{' '}
            <span className="muted" style={{ fontFamily: 'var(--font-mono)' }}>
              codefolio.com/{data?.username || 'username'}
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge pro">Pro-ready</span>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleDownloadImage}
            disabled={exporting}
          >
            📥 Export (PNG)
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleDownloadPDF}
            disabled={exporting}
          >
            {exporting ? '⏳ Exporting...' : '📄 Export (PDF)'}
          </button>
        </div>
      </div>

      {/* Browser chrome wrapper */}
      <div className="preview-browser-chrome">
        <div className="preview-browser-dots">
          <span />
          <span />
          <span />
        </div>
        <span className="preview-browser-url">
          codefolio.com/{data?.username || 'username'}
        </span>
      </div>
      <div className="preview-surface" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
        <div className="preview-export-target">
          <div className="preview-export-inner" ref={exportRef}>
            <Template data={data} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PortfolioPreview;
