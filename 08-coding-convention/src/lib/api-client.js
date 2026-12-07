const API_BASE_URL = 'https://dummyjson.com';

/**
 * Wrapper mỏng quanh fetch: ghép base URL, ném lỗi khi HTTP status không OK
 * (fetch gốc chỉ reject khi lỗi mạng, 404/500 vẫn "thành công").
 */
export async function fetchJson(path, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`Yêu cầu thất bại (HTTP ${response.status})`);
  }
  return response.json();
}
