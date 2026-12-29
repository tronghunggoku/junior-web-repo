import { type JSX, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { getErrorMessage } from '../../../shared/api/api-error';
import { QueryStateBoundary } from '../../../shared/query/query-state-boundary';
import { useDeleteProject, useToggleProjectFeatured } from '../projects-mutations';
import { prefetchNextProjectsPage, projectListQueryOptions } from '../projects-queries';
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
  type ProjectCategory,
  type ProjectListParams,
} from '../projects-types';

const CATEGORIES: ReadonlyArray<ProjectCategory> = ['all', 'bds-360', 'agency', 'cms'];

export interface ProjectListPanelProps {
  readonly params: ProjectListParams;
  readonly selectedId: string | null;
  readonly onParamsChange: (patch: Partial<ProjectListParams>) => void;
  readonly onSelectProject: (id: string) => void;
}

export function ProjectListPanel({
  params,
  selectedId,
  onParamsChange,
  onSelectProject,
}: ProjectListPanelProps): JSX.Element {
  const queryClient = useQueryClient();
  const listQuery = useQuery(projectListQueryOptions(params));
  const toggleFeatured = useToggleProjectFeatured();
  const deleteProject = useDeleteProject();

  const totalPages = listQuery.data?.totalPages ?? 1;

  useEffect(() => {
    if (listQuery.data && !listQuery.isPlaceholderData) {
      prefetchNextProjectsPage(queryClient, params, totalPages);
    }
  }, [queryClient, params, listQuery.data, listQuery.isPlaceholderData, totalPages]);

  const mutationError = toggleFeatured.error ?? deleteProject.error;

  return (
    <section className="card stack">
      <div className="panel-header">
        <div>
          <h2>Danh sách dự án (Pattern chuẩn)</h2>
          <p className="muted">
            Key: <code>{JSON.stringify(['projects', 'list', params])}</code>
          </p>
        </div>
        <button
          type="button"
          className="btn btn--sm"
          disabled={listQuery.isFetching}
          onClick={() => void listQuery.refetch()}
        >
          {listQuery.isFetching ? 'Đang tải...' : 'Làm mới'}
        </button>
      </div>

      <div className="toolbar">
        <div className="btn-group" role="group" aria-label="Lọc danh mục dự án">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`btn btn--sm ${params.category === category ? 'btn--active' : ''}`}
              aria-pressed={params.category === category}
              onClick={() => onParamsChange({ category, page: 1 })}
            >
              {PROJECT_CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="input"
          placeholder="Tìm theo tên hoặc khách hàng..."
          aria-label="Tìm dự án"
          value={params.search}
          onChange={(event) => onParamsChange({ search: event.target.value, page: 1 })}
        />
      </div>

      {mutationError !== null && (
        <div className="inline-alert" role="alert">
          {getErrorMessage(mutationError)} — trạng thái UI đã tự rollback về dữ liệu cũ.
        </div>
      )}

      <QueryStateBoundary
        data={listQuery.data}
        isPending={listQuery.isPending}
        isError={listQuery.isError}
        error={listQuery.error}
        isFetching={listQuery.isFetching}
        isEmpty={(data) => data.items.length === 0}
        onRetry={() => void listQuery.refetch()}
      >
        {(data) => (
          <>
            <ul
              className={`project-list ${listQuery.isPlaceholderData ? 'project-list--stale' : ''}`}
            >
              {data.items.map((project) => (
                <li
                  key={project.id}
                  className={`project-row ${selectedId === project.id ? 'project-row--selected' : ''}`}
                >
                  <button
                    type="button"
                    className="project-row__body"
                    onClick={() => onSelectProject(project.id)}
                  >
                    <div className="project-row__title-line">
                      <strong>{project.name}</strong>
                      <span className={`badge badge--${project.status}`}>
                        {PROJECT_STATUS_LABELS[project.status]}
                      </span>
                    </div>
                    <span className="muted">
                      {project.client} · {PROJECT_CATEGORY_LABELS[project.category]}
                    </span>
                  </button>

                  <div className="project-row__actions">
                    <button
                      type="button"
                      className={`btn btn--sm ${project.featured ? 'btn--star' : ''}`}
                      aria-pressed={project.featured}
                      title="Optimistic update + rollback khi lỗi"
                      onClick={() => toggleFeatured.mutate(project.id)}
                    >
                      {project.featured ? '★ Nổi bật' : '☆ Đánh dấu'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm btn--danger"
                      disabled={deleteProject.isPending && deleteProject.variables === project.id}
                      onClick={() => deleteProject.mutate(project.id)}
                    >
                      Xoá
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="pagination">
              <button
                type="button"
                className="btn btn--sm"
                disabled={data.page <= 1}
                onClick={() => onParamsChange({ page: data.page - 1 })}
              >
                ← Trước
              </button>
              <span className="muted num">
                Trang {data.page} / {data.totalPages} ({data.total} dự án)
              </span>
              <button
                type="button"
                className="btn btn--sm"
                disabled={data.page >= data.totalPages || listQuery.isPlaceholderData}
                onClick={() => onParamsChange({ page: data.page + 1 })}
              >
                Sau →
              </button>
            </div>
          </>
        )}
      </QueryStateBoundary>
    </section>
  );
}
