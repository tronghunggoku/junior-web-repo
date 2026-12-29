import {
  type QueryClient,
  keepPreviousData,
  queryOptions,
} from '@tanstack/react-query';

import { createResourceKeys } from '../../shared/query/query-key-factory';
import { getProjectById, getProjects } from './projects-service';
import type { ProjectListParams } from './projects-types';

/**
 * Query Key Factory duy nhất cho feature `projects`.
 * Cấm gõ tay mảng key như `['projects']` rải rác trong component.
 */
export const projectKeys = createResourceKeys<ProjectListParams>('projects');

const PROJECTS_LIST_STALE_TIME = 2 * 60 * 1000; // 2 phút
const PROJECT_DETAIL_STALE_TIME = 5 * 60 * 1000; // 5 phút

/**
 * Dùng `queryOptions` của TanStack Query v5:
 * - Chia sẻ cùng key + staleTime + kiểu trả về cho `useQuery`, `prefetchQuery`, `ensureQueryData`.
 * - Cố ý không truyền `signal` vào `queryFn` để StrictMode mount→unmount→mount không huỷ request đang chạy dở.
 */
export function projectListQueryOptions(params: ProjectListParams) {
  return queryOptions({
    queryKey: projectKeys.list(params),
    queryFn: () => getProjects(params),
    staleTime: PROJECTS_LIST_STALE_TIME,
    placeholderData: keepPreviousData,
  });
}

export function projectDetailQueryOptions(id: string | null) {
  return queryOptions({
    queryKey: projectKeys.detail(id ?? ''),
    queryFn: () => getProjectById(id ?? ''),
    staleTime: PROJECT_DETAIL_STALE_TIME,
    enabled: id !== null && id.length > 0,
  });
}

/** Prefetch trang kế tiếp khi người dùng đang xem trang hiện tại để chuyển trang tức thì. */
export function prefetchNextProjectsPage(
  queryClient: QueryClient,
  params: ProjectListParams,
  totalPages: number,
): void {
  if (params.page >= totalPages) {
    return;
  }
  const nextParams: ProjectListParams = { ...params, page: params.page + 1 };
  void queryClient.prefetchQuery(projectListQueryOptions(nextParams));
}
