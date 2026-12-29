import { type JSX, useState } from 'react';

import {
  ProjectCreateForm,
  ProjectDetailDrawer,
  ProjectListPanel,
  type ProjectListParams,
} from './features/projects';
import {
  type SimulatedFailure,
  setSimulatedFailure,
} from './features/projects/mock-projects-transport';
import { RequestLogPanel } from './shared/components/request-log-panel';

const FAILURE_MODES: ReadonlyArray<{ readonly value: SimulatedFailure; readonly label: string }> = [
  { value: 'none', label: 'Bình thường (200)' },
  { value: 'server-500', label: 'Giả lập lỗi 500 (retry 1×)' },
  { value: 'validation-400', label: 'Giả lập lỗi 400 (không retry)' },
];

export function App(): JSX.Element {
  // Client UI state (bộ lọc / dòng đang chọn) tách biệt khỏi Server state (TanStack Query cache)
  const [params, setParams] = useState<ProjectListParams>({
    page: 1,
    pageSize: 5,
    category: 'all',
    search: '',
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failureMode, setFailureMode] = useState<SimulatedFailure>('none');

  function handleParamsChange(patch: Partial<ProjectListParams>): void {
    setParams((prev) => ({ ...prev, ...patch }));
  }

  function handleFailureModeChange(mode: SimulatedFailure): void {
    setFailureMode(mode);
    setSimulatedFailure(mode);
  }

  return (
    <main className="app">
      <header className="app__header">
        <p className="app__eyebrow">GOKU Pattern · TanStack Query v5 + TypeScript Strict</p>
        <h1>Chuẩn hoá TanStack Query dùng chung</h1>
        <p className="muted">
          Tách lớp rõ ràng: <code>api/http-client</code> → <code>parser (unknown → T)</code> →{' '}
          <code>service</code> → <code>key factory &amp; queryOptions</code> →{' '}
          <code>mutation hooks</code> → <code>QueryStateBoundary</code>.
        </p>

        <div className="sim-bar" role="group" aria-label="Chế độ giả lập lỗi API">
          <span className="muted">Chế độ API:</span>
          {FAILURE_MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`btn btn--sm ${failureMode === item.value ? 'btn--active' : ''}`}
              aria-pressed={failureMode === item.value}
              onClick={() => handleFailureModeChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <div className="layout">
        <div className="stack-lg">
          <ProjectListPanel
            params={params}
            selectedId={selectedId}
            onParamsChange={handleParamsChange}
            onSelectProject={setSelectedId}
          />
          <ProjectDetailDrawer projectId={selectedId} onClose={() => setSelectedId(null)} />
          <ProjectCreateForm />
        </div>

        <RequestLogPanel />
      </div>
    </main>
  );
}
