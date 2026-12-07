import { useId } from 'react';

/** @param {{ options: Array<{ value: string, label: string }> }} props */
export function SelectField({ label, value, options, onChange }) {
  const selectId = useId();

  return (
    <div className="field">
      <label htmlFor={selectId} className="field__label">
        {label}
      </label>
      <select
        id={selectId}
        className="field__control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
