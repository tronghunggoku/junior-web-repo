export type ProjectStatus = 'live' | 'in-progress' | 'planning';
export type ProjectCategory = 'all' | 'bds-360' | 'agency' | 'cms';

export interface Project {
  readonly id: string;
  readonly name: string;
  readonly client: string;
  readonly category: Exclude<ProjectCategory, 'all'>;
  readonly status: ProjectStatus;
  readonly featured: boolean;
  readonly url: string;
  readonly summary: string;
  readonly updatedAt: string;
}

export interface ProjectListParams {
  readonly page: number;
  readonly pageSize: number;
  readonly category: ProjectCategory;
  readonly search: string;
}

export interface PaginatedProjects {
  readonly items: ReadonlyArray<Project>;
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface CreateProjectInput {
  readonly name: string;
  readonly client: string;
  readonly category: Exclude<ProjectCategory, 'all'>;
  readonly status: ProjectStatus;
  readonly url: string;
  readonly summary: string;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  live: 'Đã bàn giao',
  'in-progress': 'Đang triển khai',
  planning: 'Lên kế hoạch',
};

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  all: 'Tất cả',
  'bds-360': '360 BĐS',
  agency: 'Agency Web',
  cms: 'CMS / Backend',
};
