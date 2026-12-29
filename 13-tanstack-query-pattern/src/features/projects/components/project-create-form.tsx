import { type FormEvent, type JSX, useState } from 'react';

import { getErrorMessage } from '../../../shared/api/api-error';
import { useCreateProject } from '../projects-mutations';
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
  type ProjectCategory,
  type ProjectStatus,
} from '../projects-types';

const EDITABLE_CATEGORIES: ReadonlyArray<Exclude<ProjectCategory, 'all'>> = [
  'bds-360',
  'agency',
  'cms',
];
const STATUSES: ReadonlyArray<ProjectStatus> = ['planning', 'in-progress', 'live'];

export function ProjectCreateForm(): JSX.Element {
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState<Exclude<ProjectCategory, 'all'>>('bds-360');
  const [status, setStatus] = useState<ProjectStatus>('planning');
  const [summary, setSummary] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const createMutation = useCreateProject();

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (name.trim().length < 2 || client.trim().length < 2) {
      setLocalError('Vui lòng nhập tên dự án và khách hàng (tối thiểu 2 ký tự).');
      return;
    }
    setLocalError(null);
    createMutation.mutate(
      { name, client, category, status, url: '', summary },
      {
        onSuccess: () => {
          setName('');
          setClient('');
          setSummary('');
        },
      },
    );
  }

  return (
    <form className="card stack" onSubmit={handleSubmit} noValidate>
      <h3>Tạo dự án mới (useCreateProject)</h3>
      <div className="form-grid">
        <label className="field">
          <span>Tên dự án</span>
          <input
            type="text"
            className="input"
            placeholder="Ví dụ: Vinhomes Smart City 360"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Khách hàng</span>
          <input
            type="text"
            className="input"
            placeholder="Ví dụ: Vingroup"
            value={client}
            onChange={(event) => setClient(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Nhóm</span>
          <select
            className="select"
            value={category}
            onChange={(event) => {
              const found = EDITABLE_CATEGORIES.find((item) => item === event.target.value);
              if (found) setCategory(found);
            }}
          >
            {EDITABLE_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {PROJECT_CATEGORY_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Trạng thái</span>
          <select
            className="select"
            value={status}
            onChange={(event) => {
              const found = STATUSES.find((item) => item === event.target.value);
              if (found) setStatus(found);
            }}
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {PROJECT_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Mô tả ngắn</span>
        <input
          type="text"
          className="input"
          placeholder="Ghi chú phạm vi kỹ thuật..."
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
        />
      </label>

      {localError && (
        <p className="form-error" role="alert">
          {localError}
        </p>
      )}
      {createMutation.isError && (
        <p className="form-error" role="alert">
          {getErrorMessage(createMutation.error)}
        </p>
      )}
      {createMutation.isSuccess && (
        <p className="status-ok" role="status">
          Đã tạo dự án và tự invalidate <code>projectKeys.lists()</code>.
        </p>
      )}

      <div>
        <button type="submit" className="btn btn--primary" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Đang tạo...' : '+ Tạo dự án'}
        </button>
      </div>
    </form>
  );
}
