import { fetchJson } from '../../shared/api/http-client';
import {
  mockCreateProject,
  mockDeleteProject,
  mockFetchProjectById,
  mockFetchProjects,
  mockToggleProjectFeatured,
} from './mock-projects-transport';
import { parsePaginatedProjects, parseProject } from './projects-parser';
import type {
  CreateProjectInput,
  PaginatedProjects,
  Project,
  ProjectListParams,
} from './projects-types';

/**
 * Tầng service thuần (KHÔNG import React / TanStack Query):
 * Khi gắn API thật ở Goku Agency hoặc KNIC CMS, chỉ cần đổi `USE_MOCK_API = false`
 * và cấu hình `API_BASE_URL` — toàn bộ queryOptions, mutation hooks và UI giữ nguyên!
 */
const USE_MOCK_API = true;
const API_BASE_URL = '/api/projects';

function toQueryString(params: ProjectListParams): string {
  const search = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    category: params.category,
  });
  if (params.search.trim().length > 0) {
    search.set('search', params.search.trim());
  }
  return search.toString();
}

export async function getProjects(params: ProjectListParams): Promise<PaginatedProjects> {
  if (USE_MOCK_API) {
    const raw = await mockFetchProjects(params);
    return parsePaginatedProjects(raw);
  }
  return fetchJson(`${API_BASE_URL}?${toQueryString(params)}`, parsePaginatedProjects);
}

export async function getProjectById(id: string): Promise<Project> {
  if (USE_MOCK_API) {
    const raw = await mockFetchProjectById(id);
    return parseProject(raw);
  }
  return fetchJson(`${API_BASE_URL}/${encodeURIComponent(id)}`, parseProject);
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  if (USE_MOCK_API) {
    const raw = await mockCreateProject(input);
    return parseProject(raw);
  }
  return fetchJson(API_BASE_URL, parseProject, { method: 'POST', body: input });
}

export async function toggleProjectFeatured(id: string): Promise<Project> {
  if (USE_MOCK_API) {
    const raw = await mockToggleProjectFeatured(id);
    return parseProject(raw);
  }
  return fetchJson(`${API_BASE_URL}/${encodeURIComponent(id)}/featured`, parseProject, {
    method: 'PATCH',
  });
}

export async function deleteProject(id: string): Promise<void> {
  if (USE_MOCK_API) {
    await mockDeleteProject(id);
    return;
  }
  await fetchJson<void>(`${API_BASE_URL}/${encodeURIComponent(id)}`, () => undefined, {
    method: 'DELETE',
  });
}
