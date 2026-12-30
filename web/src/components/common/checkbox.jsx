const Checkbox = ({ name, label, value, onChange }) => {
  return (
    <div className="form-check mb-3">
      <input
        type="checkbox"
        id={name}
        name={name}
        checked={value}
        onChange={onChange}
        className="form-check-input"
      />
      <label htmlFor={name} className="form-check-label">
        {label}
      </label>
    </div>
  );
};

export default Checkbox;
