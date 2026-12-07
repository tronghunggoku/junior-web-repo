import { useId } from 'react';

export function SearchInput({ label, value, onChange, placeholder }) {
  const inputId = useId();

  return (
    <div className="field">
      <label htmlFor={inputId} className="field__label">
        {label}
      </label>
      <input
        id={inputId}
        type="search"
        className="field__control"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
