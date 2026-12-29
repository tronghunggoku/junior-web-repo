# Dàn ý Monthly Case Review — Pattern TanStack Query (GOKU)

> Thời lượng đề xuất: **5–7 phút trình bày + Q&A** (gửi anh Hoàng review trước buổi chia sẻ).

---

## Slide 1 — Vấn đề gặp phải ở dự án trước (Before)
- Fetch thủ công bằng `useEffect + useState` lặp lại `loading / error / cleanup` ở mọi component.
- Ở bài đo `06-TanStack Query`: 2 component cùng hiển thị danh sách user ở StrictMode tạo **4 request (3 trùng)**; chuyển trang unmount/mount gọi lại từ đầu.
- Khi mỗi dev tự viết `useQuery` khác nhau: query key gõ tay (`['project']` vs `['projects']`), mặc định `staleTime: 0` gây refetch liên tục, retry cả lỗi 400/404, ép kiểu `as Project[]` mù.

## Slide 2 — Mục tiêu của Pattern dùng chung
- **1 cách làm nhất quán** cho toàn team trên Goku Agency, KNIC CMS, Qtopia, Genesis.
- Giảm request thừa, chuẩn hoá Loading/Error/Empty, bắt lỗi contract API ngay tại biên, và dễ review PR theo checklist.

## Slide 3 — Sơ đồ 6 lớp & Ranh giới State
- `Server State` → TanStack Query · `Shareable UI State` → URL · `Global UI` → Zustand/Context · `Local UI` → `useState`.
- Luồng: `UI (QueryStateBoundary)` → `queries/mutations` → `service (pure)` → `http-client (fetchJson + ApiError)` → `parser (unknown -> T)`.

## Slide 4 — Demo trực tiếp (3 điểm nhấn)
1. **Lọc & phân trang mượt**: `keepPreviousData` + `prefetchNextProjectsPage` + khoá nút "Sau" khi `isPlaceholderData`.
2. **Giả lập lỗi 400 vs 500 trên thanh công cụ**:
   - Lỗi `400`: **không retry** (chỉ 1 log đỏ).
   - Lỗi `500`: **tự retry 1 lần** (2 log đỏ với GET).
3. **Optimistic Update + Rollback**: bật lỗi `500` rồi bấm `☆ Đánh dấu` → sao đổi màu ngay lập tức rồi tự rollback về trạng thái cũ khi API báo lỗi!

## Slide 5 — Checklist áp dụng nhanh cho dự án thật
- Đổi `USE_MOCK_API = false` trong `projects-service.ts`, trỏ `API_BASE_URL` sang endpoint thật.
- Tái sử dụng nguyên `shared/api/` và `shared/query/` cho mọi feature mới (`categories`, `media`, `projects`).
- Kết hợp tốt với `08-coding-convention` (kebab-case, feature-based) và `11-typescript` (strict, `0 any`).

## Slide 6 — Câu hỏi xin góp ý từ Leader & Team
1. Với các trang CMS admin (như KNIC), có nên bật `refetchOnWindowFocus: true` riêng cho list nhạy cảm dữ liệu thay vì giữ `false` mặc định?
2. `staleTime` mặc định `1 phút` có phù hợp với toàn bộ dự án 360/CMS của GOKU không, hay chia 2 preset (`cms` vs `public-360`)?
3. Có muốn đưa mẫu `shared/api/` + `shared/query/` này vào starter template nội bộ (`@goku/*`)?
