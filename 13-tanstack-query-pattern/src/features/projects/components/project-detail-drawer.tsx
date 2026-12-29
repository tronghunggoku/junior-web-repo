import type { JSX } from 'react';
import { useQuery } from '@tanstack/react-query';

import { QueryStateBoundary } from '../../../shared/query/query-state-boundary';
import { projectDetailQueryOptions } from '../projects-queries';
import { PROJECT_CATEGORY_LABELS, PROJECT_STATUS_LABELS } from '../projects-types';

export interface ProjectDetailDrawerProps {
  readonly projectId: string | null;
  readonly onClose: () => void;
}

export function ProjectDetailDrawer({
  projectId,
  onClose,
}: ProjectDetailDrawerProps): JSX.Element {
  const detailQuery = useQuery(projectDetailQueryOptions(projectId));

  return (
    <section className="card stack">
      <div className="panel-header">
        <div>
          <h3>Chi tiết dự án (dependent query)</h3>
          <p className="muted">Chỉ fetch khi có <code>projectId</code> (<code>enabled: Boolean(id)</code>).</p>
        </div>
        {projectId !== null && (
          <button type="button" className="btn btn--sm" onClick={onClose}>
            Đóng
          </button>
        )}
      </div>

      {projectId === null ? (
        <p className="muted">Chọn 1 dự án ở danh sách bên cạnh để xem chi tiết.</p>
      ) : (
        <QueryStateBoundary
          data={detailQuery.data}
          isPending={detailQuery.isPending}
          isError={detailQuery.isError}
          error={detailQuery.error}
          isFetching={detailQuery.isFetching}
          onRetry={() => void detailQuery.refetch()}
        >
          {(project) => (
            <div className="detail-body">
              <div className="detail-body__header">
                <strong>{project.name}</strong>
                <span className={`badge badge--${project.status}`}>
                  {PROJECT_STATUS_LABELS[project.status]}
                </span>
              </div>
              <p className="muted">
                Khách hàng: {project.client} · {PROJECT_CATEGORY_LABELS[project.category]} ·{' '}
                {project.featured ? '★ Nổi bật' : 'Thường'}
              </p>
              <p>{project.summary}</p>
              <a href={project.url} target="_blank" rel="noreferrer" className="link">
                {project.url}
              </a>
            </div>
          )}
        </QueryStateBoundary>
      )}
    </section>
  );
}
