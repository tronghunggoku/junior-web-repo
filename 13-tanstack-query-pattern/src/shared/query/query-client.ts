import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { isApiError } from '../api/api-error';

export const MAX_QUERY_RETRIES = 1;

/**
 * Chính sách retry thông minh:
 * - Lỗi 4xx (400/401/403/404/422): KHÔNG retry vì gọi lại vẫn sai.
 * - Lỗi mạng (status 0), timeout (408), 5xx: retry tối đa 1 lần.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false;
  }
  if (isApiError(error)) {
    return error.isRetryable;
  }
  return true;
}

export interface CreateAppQueryClientOptions {
  readonly onGlobalError?: (error: unknown, scope: 'query' | 'mutation') => void;
}

export function createAppQueryClient(options: CreateAppQueryClientOptions = {}): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        options.onGlobalError?.(error, 'query');
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        options.onGlobalError?.(error, 'mutation');
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 phút mặc định: gom request giữa các component mount cùng lúc
        gcTime: 5 * 60 * 1000, // Giữ cache không dùng thêm 5 phút trước khi thu gom
        refetchOnWindowFocus: false,
        retry: shouldRetryQuery,
      },
      mutations: {
        retry: 0, // Mutation mặc định KHÔNG retry tự động để tránh tạo trùng bản ghi
      },
    },
  });
}

export const queryClient = createAppQueryClient();
