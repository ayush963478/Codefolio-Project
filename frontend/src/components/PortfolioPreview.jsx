import MinimalTemplate from '../templates/MinimalTemplate.jsx';
import CyberpunkTemplate from '../templates/CyberpunkTemplate.jsx';

const templateMap = {
  minimal: MinimalTemplate,
  cyberpunk: CyberpunkTemplate,
};

function PortfolioPreview({ data }) {
  const Template =
    templateMap[data?.templateId] || templateMap.minimal;

  const handleDownload = () => {
    const filename = `codefolio-${data?.username || 'portfolio'}.json`;
    const json = JSON.stringify(data || {}, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="card-surface soft">
      <div className="form-header">
        <div>
          <h2 className="section-title">Live preview</h2>
          <p className="section-subtitle">
            This is what your public CodeFolio will look like at{' '}
            <span className="muted">codefolio.com/{data?.username || 'username'}</span>
          </p>
        </div>
        <div>
          <span className="badge pro">Pro-ready</span>
          <button
            type="button"
            className="secondary-btn"
            style={{ marginLeft: '0.75rem' }}
            onClick={handleDownload}
          >
            Download data
          </button>
        </div>
      </div>
      <div className="preview-surface">
        <Template data={data} />
      </div>
    </div>
  );
}

export default PortfolioPreview;

