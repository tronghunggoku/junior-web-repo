import { describe, expect, it } from 'vitest';

import { ApiError } from '../api/api-error';
import { shouldRetryQuery } from './query-client';
import { createResourceKeys } from './query-key-factory';

describe('createResourceKeys', () => {
  const keys = createResourceKeys<{ page: number; status: string }>('projects');

  it('tạo hierarchy key ổn định cho all / lists / list / detail / infinite', () => {
    expect(keys.all).toEqual(['projects']);
    expect(keys.lists()).toEqual(['projects', 'list']);
    expect(keys.list({ page: 1, status: 'live' })).toEqual([
      'projects',
      'list',
      { page: 1, status: 'live' },
    ]);
    expect(keys.details()).toEqual(['projects', 'detail']);
    expect(keys.detail('knic-360')).toEqual(['projects', 'detail', 'knic-360']);
    expect(keys.infinite({ status: 'live' })).toEqual(['projects', 'infinite', { status: 'live' }]);
    expect(keys.infinite()).toEqual(['projects', 'infinite', {}]);
  });
});

describe('shouldRetryQuery', () => {
  it('KHÔNG retry lỗi 4xx (400 / 401 / 403 / 404)', () => {
    expect(shouldRetryQuery(0, new ApiError('bad', 400, 'VALIDATION_ERROR'))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError('unauth', 401, 'UNAUTHORIZED'))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError('not found', 404, 'NOT_FOUND'))).toBe(false);
  });

  it('retry tối đa 1 lần cho lỗi mạng (0), timeout (408) và 5xx', () => {
    const serverErr = new ApiError('err', 500, 'SERVER_ERROR');
    expect(shouldRetryQuery(0, serverErr)).toBe(true);
    expect(shouldRetryQuery(1, serverErr)).toBe(false);

    expect(shouldRetryQuery(0, new ApiError('timeout', 408, 'TIMEOUT'))).toBe(true);
    expect(shouldRetryQuery(0, new ApiError('offline', 0, 'NETWORK_ERROR'))).toBe(true);
  });
});
