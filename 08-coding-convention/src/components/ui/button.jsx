/** Nút dùng chung: mặc định type="button" để không vô tình submit form. */
export function Button({ variant = 'secondary', className = '', ...buttonProps }) {
  return <button type="button" className={`btn btn--${variant} ${className}`} {...buttonProps} />;
}
