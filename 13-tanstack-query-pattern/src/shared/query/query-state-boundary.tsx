import type { JSX, ReactNode } from 'react';

import { getErrorMessage, isApiError } from '../api/api-error';

export interface QueryStateBoundaryProps<T> {
  readonly data: T | undefined;
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly error: unknown;
  readonly isFetching?: boolean;
  readonly isEmpty?: (data: T) => boolean;
  readonly onRetry?: () => void;
  readonly loadingFallback?: ReactNode;
  readonly emptyFallback?: ReactNode;
  readonly children: (data: T) => ReactNode;
}

/**
 * Component chuẩn hoá 4 trạng thái Loading / Error / Empty / Data của `useQuery`.
 * Giữ component feature sạch sẽ, không lặp `if (isPending) ... if (isError) ...` ở mọi màn hình.
 */
export function QueryStateBoundary<T>({
  data,
  isPending,
  isError,
  error,
  isFetching = false,
  isEmpty,
  onRetry,
  loadingFallback,
  emptyFallback,
  children,
}: QueryStateBoundaryProps<T>): JSX.Element {
  if (isPending) {
    return (
      <>
        {loadingFallback ?? (
          <div className="state-box" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Đang tải dữ liệu...</span>
          </div>
        )}
      </>
    );
  }

  if (isError) {
    const statusLabel = isApiError(error) ? `Mã lỗi: ${error.code}` : 'Lỗi tải dữ liệu';
    return (
      <div className="state-box state-box--error" role="alert">
        <div>
          <strong>{statusLabel}</strong>
          <p>{getErrorMessage(error)}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            className="btn btn--sm"
            disabled={isFetching}
            onClick={onRetry}
          >
            {isFetching ? 'Đang thử lại...' : 'Thử lại'}
          </button>
        )}
      </div>
    );
  }

  if (data === undefined || (isEmpty !== undefined && isEmpty(data))) {
    return (
      <>
        {emptyFallback ?? (
          <div className="state-box">
            <span>Không có dữ liệu phù hợp.</span>
          </div>
        )}
      </>
    );
  }

  return <>{children(data)}</>;
}
