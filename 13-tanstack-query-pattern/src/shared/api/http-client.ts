import { ApiError, mapStatusToErrorCode } from './api-error';

export interface RequestConfig extends Omit<RequestInit, 'body'> {
  readonly timeoutMs?: number;
  readonly body?: unknown;
  readonly parser?: (raw: unknown) => unknown;
}

const DEFAULT_TIMEOUT_MS = 10_000;

function extractServerMessage(payload: unknown, fallback: string): string {
  if (payload !== null && typeof payload === 'object' && 'message' in payload) {
    const message = (payload as Record<string, unknown>)['message'];
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }
  return fallback;
}

/**
 * HTTP wrapper chuẩn cho toàn team:
 * - Luôn trả dữ liệu qua parser (`unknown -> T`) ở biên API thay vì ép `as T` mù.
 * - Chuẩn hoá lỗi HTTP / mạng / timeout thành `ApiError` có cờ `isRetryable`.
 * - Hỗ trợ `AbortSignal` ngoài và tự timeout sau `timeoutMs`.
 */
export async function fetchJson<T>(
  url: string,
  parse: (raw: unknown) => T,
  config: RequestConfig = {},
): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, body, headers, signal, ...rest } = config;

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  const forwardAbort = (): void => controller.abort();
  signal?.addEventListener('abort', forwardAbort, { once: true });

  try {
    const hasBody = body !== undefined;
    const response = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: hasBody ? JSON.stringify(body) : undefined,
    });

    const isJson = response.headers.get('content-type')?.includes('application/json') ?? false;
    const rawPayload: unknown = isJson ? await response.json() : null;

    if (!response.ok) {
      const fallback = `Yêu cầu thất bại (HTTP ${response.status})`;
      throw new ApiError(
        extractServerMessage(rawPayload, fallback),
        response.status,
        mapStatusToErrorCode(response.status),
        rawPayload,
      );
    }

    return parse(rawPayload);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(
        'Yêu cầu quá thời gian chờ hoặc đã bị hủy.',
        408,
        'TIMEOUT',
      );
    }
    throw new ApiError(
      'Không thể kết nối máy chủ. Vui lòng kiểm tra mạng.',
      0,
      'NETWORK_ERROR',
      error,
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', forwardAbort);
  }
}
