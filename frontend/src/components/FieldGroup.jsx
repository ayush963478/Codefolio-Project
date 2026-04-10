function FieldGroup({ label, description, error, success, children }) {
  return (
    <div className="field-group">
      <div className="field-header">
        <label className="field-label">{label}</label>
        {description ? <p className="field-description">{description}</p> : null}
      </div>
      {children}
      {error && <p className="field-error">{error}</p>}
      {success && <p className="field-success">{success}</p>}
    </div>
  );
}

export default FieldGroup;
