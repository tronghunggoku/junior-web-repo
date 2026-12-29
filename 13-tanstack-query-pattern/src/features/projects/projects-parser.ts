import { ApiError } from '../../shared/api/api-error';
import type { PaginatedProjects, Project, ProjectCategory, ProjectStatus } from './projects-types';

const VALID_STATUSES: ReadonlySet<string> = new Set<ProjectStatus>([
  'live',
  'in-progress',
  'planning',
]);

const VALID_CATEGORIES: ReadonlySet<string> = new Set<Exclude<ProjectCategory, 'all'>>([
  'bds-360',
  'agency',
  'cms',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isUnknownArray(value: unknown): value is ReadonlyArray<unknown> {
  return Array.isArray(value);
}

function isStatus(value: unknown): value is ProjectStatus {
  return typeof value === 'string' && VALID_STATUSES.has(value);
}

function isCategory(value: unknown): value is Exclude<ProjectCategory, 'all'> {
  return typeof value === 'string' && VALID_CATEGORIES.has(value);
}

/**
 * Validate dữ liệu API ở biên (`unknown -> Project`).
 * Nếu backend đổi contract, lỗi lộ ra ngay tại parser thay vì crash sâu trong JSX.
 */
export function parseProject(raw: unknown): Project {
  if (!isRecord(raw)) {
    throw new ApiError('Phản hồi dự án không hợp lệ.', 500, 'INVALID_RESPONSE', raw);
  }

  const { id, name, client, category, status, featured, url, summary, updatedAt } = raw;

  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof client !== 'string' ||
    !isCategory(category) ||
    !isStatus(status) ||
    typeof featured !== 'boolean' ||
    typeof url !== 'string' ||
    typeof summary !== 'string' ||
    typeof updatedAt !== 'string'
  ) {
    throw new ApiError('Thiếu hoặc sai kiểu dữ liệu dự án.', 500, 'INVALID_RESPONSE', raw);
  }

  return { id, name, client, category, status, featured, url, summary, updatedAt };
}

export function parsePaginatedProjects(raw: unknown): PaginatedProjects {
  if (!isRecord(raw)) {
    throw new ApiError('Phản hồi danh sách dự án không hợp lệ.', 500, 'INVALID_RESPONSE', raw);
  }

  const { items, page, pageSize, total, totalPages } = raw;
  if (
    !isUnknownArray(items) ||
    typeof page !== 'number' ||
    typeof pageSize !== 'number' ||
    typeof total !== 'number' ||
    typeof totalPages !== 'number'
  ) {
    throw new ApiError('Phản hồi phân trang dự án không hợp lệ.', 500, 'INVALID_RESPONSE', raw);
  }

  return {
    items: items.map(parseProject),
    page,
    pageSize,
    total,
    totalPages,
  };
}
