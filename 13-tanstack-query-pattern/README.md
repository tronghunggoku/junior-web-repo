# Pattern TanStack Query dùng chung (GOKU Team Standard)

> Mẫu kiến trúc chuẩn cho **Server State** dùng **TanStack Query v5 + TypeScript Strict** — đóng gói từ kinh nghiệm áp dụng ở Goku Agency (`getProjects.ts`) và bài tập `06-TanStack Query`, sẵn sàng để Leader review và tái sử dụng cho các dự án React/Next.js như **Goku Agency**, **KNIC CMS**, **Qtopia**, **Genesis**.

Stack: Vite 8 · React 19 · TypeScript ~5.9.3 · TanStack Query v5 · Vitest 5.

```bash
npm install
npm run dev        # http://localhost:5173 (kèm Request Log + React Query Devtools)
npm run typecheck  # tsc --noEmit (0 lỗi)
npm test           # 9 unit tests (Vitest)
npm run build
npm run check      # typecheck + test + build
```

---

## 1. Khi nào dùng TanStack Query vs Client State

| Loại dữ liệu | Nơi lưu | Ví dụ trong dự án GOKU |
| :-- | :-- | :-- |
| **Server state** (có từ API/DB, có thể cũ) | **TanStack Query** | Danh sách dự án, danh mục CMS KNIC, chi tiết căn hộ |
| **Client UI state chia sẻ được qua link** | **URL (`useSearchParams`)** | `page`, `category`, `search`, `unit`, `view` |
| **Client UI state toàn cục nhỏ** | **Zustand / Context** | Ngôn ngữ `vi/en`, mở/đóng sidebar, theme |
| **Client UI state cục bộ** | **`useState`** | Nội dung đang gõ trong input, dòng đang mở modal |

> Nguyên tắc: **không copy dữ liệu từ `useQuery` vào `useState`/Zustand** (sẽ sinh 2 nguồn sự thật và cache lệch).

---

## 2. Kiến trúc 6 lớp chuẩn

```text
src/
├── shared/
│   ├── api/
│   │   ├── api-error.ts              # ApiError chuẩn (status, code, isRetryable) + getErrorMessage
│   │   └── http-client.ts            # fetchJson<T>(url, parse, config): timeout, abort, error chuẩn
│   ├── query/
│   │   ├── query-client.ts           # Default staleTime/gcTime + shouldRetryQuery (không retry 4xx!)
│   │   ├── query-key-factory.ts      # createResourceKeys(resource) dùng chung toàn app
│   │   └── query-state-boundary.tsx  # Chuẩn hoá 4 trạng thái Loading / Error / Empty / Data
│   └── components/
│       └── request-log-panel.tsx     # Panel theo dõi request thực tế (chỉ dùng cho demo)
└── features/projects/                # Template mẫu theo chuẩn feature-based
    ├── index.ts                      # Public API — bên ngoài chỉ import từ đây
    ├── projects-types.ts             # Domain types & nhãn hiển thị
    ├── projects-parser.ts            # Runtime narrowing `unknown -> T` (0 `any`)
    ├── projects-service.ts           # HTTP service thuần (0 React import, dễ test & đổi transport)
    ├── projects-queries.ts           # projectKeys + queryOptions + prefetch helper
    ├── projects-mutations.ts         # useCreateProject, useToggleProjectFeatured (optimistic), useDeleteProject
    ├── mock-projects-transport.ts    # Mock dữ liệu & giả lập 400/500 (xoá khi gắn API thật)
    └── components/
        ├── project-list-panel.tsx
        ├── project-detail-drawer.tsx
        └── project-create-form.tsx
```

```mermaid
flowchart LR
  UI["UI Component\n(QueryStateBoundary)"] --> Q["*-queries.ts\n(queryOptions + key factory)"]
  UI --> M["*-mutations.ts\n(useMutation + invalidate / optimistic)"]
  Q --> S["*-service.ts\n(pure async, 0 React)"]
  M --> S
  S --> H["shared/api/http-client.ts\n(fetchJson + ApiError)"]
  H --> P["*-parser.ts\n(unknown -> T)"]
```

---

## 3. Các quy ước cốt lõi (bắt buộc khi review PR)

### 3.1. Query Key Factory — cấm gõ mảng key thủ công
```ts
export const projectKeys = createResourceKeys<ProjectListParams>('projects');

projectKeys.all           // ['projects']
projectKeys.lists()       // ['projects', 'list']
projectKeys.list(params)  // ['projects', 'list', { page, pageSize, category, search }]
projectKeys.details()     // ['projects', 'detail']
projectKeys.detail(id)    // ['projects', 'detail', id]
```
→ Tạo/xoá dự án chỉ invalidate `projectKeys.lists()`, không xoá nhầm các resource hoặc detail khác.

### 3.2. `queryOptions` dùng chung cho `useQuery` và `prefetchQuery`
- Key, `queryFn`, `staleTime`, `placeholderData: keepPreviousData` khai báo **1 nơi duy nhất**.
- **Lưu ý StrictMode & `signal`**: trong app demo cố ý không truyền `signal` vào `queryFn` để khi StrictMode mount → unmount → mount, request đang chạy dở không bị huỷ và gọi lặp 2 lần (đã kiểm chứng ở bài `06-TanStack Query`).
- Dependent query (drawer chi tiết): dùng `enabled: id !== null && id.length > 0`.

### 3.3. Chính sách Retry thông minh (`query-client.ts`)
- **4xx (`400`, `401`, `403`, `404`, `422`)**: `isRetryable = false` → **KHÔNG retry** (gọi lại vẫn sai).
- **Lỗi mạng (`0`), timeout (`408`), `5xx`**: retry tối đa **1 lần**.
- **Mutations**: mặc định `retry: 0` để tránh tạo trùng bản ghi khi mạng chập chờn.

### 3.4. Optimistic Update + Rollback an toàn (`useToggleProjectFeatured`)
1. `onMutate`: `cancelQueries` → chụp snapshot `previousLists` + `previousDetail` → cập nhật cache lạc quan.
2. `onError`: khôi phục đúng snapshot cũ nếu server lỗi (400/500).
3. `onSettled`: luôn `invalidateQueries` để đồng bộ lại 1 nguồn sự thật từ server.

### 3.5. Chuẩn hoá Loading / Error / Empty bằng `QueryStateBoundary`
Không lặp lại khối `if (isPending) ... if (isError) ... if (!data.length) ...` ở mọi component; chỉ truyền `data/isPending/isError/error/isEmpty/onRetry`.

### 3.6. Runtime narrowing `unknown -> T` tại biên API
`fetchJson<T>(url, parse)` bắt buộc truyền hàm `parse` (hoặc Zod schema như `07-nextjs-form-handling`). Lỗi contract backend nổ ngay tại biên với `ApiError('INVALID_RESPONSE')` thay vì `Cannot read properties of undefined` trong JSX.

---

## 4. Hướng dẫn áp dụng vào Goku Agency (`getProjects.ts`) / KNIC CMS

1. Copy 2 thư mục `src/shared/api/` và `src/shared/query/` vào dự án đích.
2. Với mỗi feature mới (ví dụ `categories`, `media`, `projects`):
   - Tạo `<feature>-types.ts`, `<feature>-parser.ts` (hoặc Zod schema), `<feature>-service.ts` (gọi `fetchJson`).
   - Thay `getProjects.ts` cũ bằng `projects-service.ts` + `projects-queries.ts` (`projectKeys` + `projectListQueryOptions`).
   - Đổi `USE_MOCK_API = false` và trỏ `API_BASE_URL` sang endpoint thật.
3. Gắn `<QueryClientProvider client={queryClient}>` + `<ReactQueryDevtools />` (chỉ dev) ở root app.

## 5. Checklist review PR cho Leader

- [ ] Không gõ tay query key rời rạc trong component; mọi key đi qua `createResourceKeys`.
- [ ] Service layer không import React/hooks; mọi response đi qua parser hoặc Zod schema (`0 any`).
- [ ] Có `staleTime` rõ ràng (không để mặc định `0` vô tình gây refetch liên tục).
- [ ] Pagination có `keepPreviousData` + khoá nút "Sau" khi `isPlaceholderData`.
- [ ] Mutation có `invalidateQueries` đúng tầng hoặc rollback snapshot nếu dùng optimistic update.
- [ ] Xử lý đủ 4 trạng thái Loading / Error (có nút thử lại) / Empty / Data qua `QueryStateBoundary`.
- [ ] Không dùng `retry` cho lỗi 4xx hoặc mutation tạo dữ liệu.

## 6. Tài liệu thuyết trình Monthly Case Review

Xem dàn ý 6 slide (~7 phút trình bày + Q&A) tại [`docs/case-review-slides.md`](./docs/case-review-slides.md).
