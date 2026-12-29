import { beforeEach, describe, expect, it } from 'vitest';

import { ApiError } from '../../shared/api/api-error';
import { setSimulatedFailure } from './mock-projects-transport';
import { parsePaginatedProjects, parseProject } from './projects-parser';
import { projectKeys } from './projects-queries';
import { getProjectById, getProjects } from './projects-service';

const VALID_ITEM = {
  id: 'demo-1',
  name: 'Demo 360',
  client: 'GOKU',
  category: 'bds-360',
  status: 'live',
  featured: true,
  url: 'https://goku.agency',
  summary: 'Mẫu kiểm thử',
  updatedAt: '2026-12-29T00:00:00.000Z',
};

describe('projects-parser', () => {
  it('parseProject chấp nhận payload đúng hợp đồng', () => {
    expect(parseProject(VALID_ITEM)).toEqual(VALID_ITEM);
  });

  it('parseProject ném ApiError INVALID_RESPONSE khi sai kiểu hoặc thiếu field', () => {
    expect(() => parseProject({ ...VALID_ITEM, status: 'unknown' })).toThrowError(ApiError);
    expect(() => parseProject(null)).toThrowError(ApiError);
  });

  it('parsePaginatedProjects từ chối items không phải mảng', () => {
    expect(() =>
      parsePaginatedProjects({ items: 'bad', page: 1, pageSize: 5, total: 1, totalPages: 1 }),
    ).toThrowError(ApiError);
  });
});

describe('projects-service & query keys', () => {
  beforeEach(() => {
    setSimulatedFailure('none');
  });

  it('getProjects lọc & phân trang chính xác và qua parser', async () => {
    const result = await getProjects({ page: 1, pageSize: 3, category: 'bds-360', search: '' });
    expect(result.items.length).toBeLessThanOrEqual(3);
    expect(result.items.every((item) => item.category === 'bds-360')).toBe(true);
    expect(result.totalPages).toBeGreaterThanOrEqual(1);
  });

  it('getProjectById ném ApiError 404 khi không tồn tại', async () => {
    await expect(getProjectById('khong-ton-tai')).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
      isRetryable: false,
    });
  });

  it('projectKeys giữ namespace chuẩn "projects"', () => {
    expect(projectKeys.all).toEqual(['projects']);
    expect(projectKeys.lists()).toEqual(['projects', 'list']);
  });
});
