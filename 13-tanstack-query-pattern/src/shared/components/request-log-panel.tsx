import type { JSX } from 'react';

import { clearRequestLog, useRequestLog } from '../state/request-log-store';

export function RequestLogPanel(): JSX.Element {
  const entries = useRequestLog();

  return (
    <aside className="log-panel" aria-label="Nhật ký service request">
      <div className="log-panel__header">
        <strong>Request Log ({entries.length})</strong>
        <button type="button" className="btn btn--sm" onClick={clearRequestLog}>
          Xoá log
        </button>
      </div>
      {entries.length === 0 ? (
        <p className="muted">Chưa có request nào.</p>
      ) : (
        <ul className="log-list">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className={`log-item ${entry.status >= 400 ? 'log-item--error' : ''}`}
            >
              <div className="log-item__top">
                <span className="log-method">{entry.method}</span>
                <span className="log-status">{entry.status}</span>
                <span className="muted">{entry.durationMs}ms</span>
                <span className="muted">{entry.timestamp}</span>
              </div>
              <code className="log-endpoint">{entry.endpoint}</code>
              {entry.note && <span className="log-note">{entry.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
