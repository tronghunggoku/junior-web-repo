const ROLE_BY_TONE = { error: 'alert', info: 'status' };

/** Thông báo trạng thái (loading / rỗng / lỗi) với role ARIA tương ứng. */
export function StatusMessage({ tone = 'info', children }) {
  return (
    <p className={`status-message status-message--${tone}`} role={ROLE_BY_TONE[tone]}>
      {children}
    </p>
  );
}
