import MinimalTemplate from '../templates/MinimalTemplate.jsx';
import CyberpunkTemplate from '../templates/CyberpunkTemplate.jsx';

const templateMap = {
  minimal: MinimalTemplate,
  cyberpunk: CyberpunkTemplate,
};

function PortfolioPreview({ data }) {
  const Template =
    templateMap[data?.templateId] || templateMap.minimal;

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
        <span className="badge pro">Pro-ready</span>
      </div>
      <div className="preview-surface">
        <Template data={data} />
      </div>
    </div>
  );
}

export default PortfolioPreview;

