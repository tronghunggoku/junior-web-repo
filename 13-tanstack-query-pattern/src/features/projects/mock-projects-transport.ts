import { ApiError } from '../../shared/api/api-error';
import { pushRequestLog } from '../../shared/state/request-log-store';
import type { CreateProjectInput, Project, ProjectListParams } from './projects-types';

export type SimulatedFailure = 'none' | 'server-500' | 'validation-400';

let simulatedFailure: SimulatedFailure = 'none';

export function setSimulatedFailure(mode: SimulatedFailure): void {
  simulatedFailure = mode;
}

export function getSimulatedFailure(): SimulatedFailure {
  return simulatedFailure;
}

let db: Project[] = [
  {
    id: 'knic-360',
    name: 'KNIC 360 & Admin CMS',
    client: 'KNIC',
    category: 'cms',
    status: 'in-progress',
    featured: true,
    url: 'https://360.knic.com.vn/gallery',
    summary: 'CMS song ngữ Anh–Việt, danh mục động, đang tối ưu media lưu trữ R2/NAS.',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'genesis-vr360',
    name: 'Genesis VR360',
    client: 'TT Genesis',
    category: 'bds-360',
    status: 'in-progress',
    featured: true,
    url: 'https://works.goku.agency/genesis/toan-canh',
    summary: 'Tổng quan, mặt bằng 2D vị trí, mặt bằng 3D và cấu hình SSL tên miền vr360.',
    updatedAt: '2026-12-19T14:30:00.000Z',
  },
  {
    id: 'qtopia-360',
    name: 'Qtopia Overview 360',
    client: 'Qtopia',
    category: 'bds-360',
    status: 'in-progress',
    featured: true,
    url: 'https://360.qtopia.vn/overview',
    summary: 'Tour 360 tương tác, đang tích hợp Goku Analytic cho đợt bàn giao 1.',
    updatedAt: '2026-12-18T11:20:00.000Z',
  },
  {
    id: 'eco-retreat-rh',
    name: 'Eco Retreat Rừng Hồng',
    client: 'Eco Retreat',
    category: 'bds-360',
    status: 'live',
    featured: false,
    url: 'https://360.eco-retreat.com.vn/retreatforest/plan',
    summary: 'Tab mặt bằng tương tác và cập nhật phân khu 8.',
    updatedAt: '2026-11-28T08:45:00.000Z',
  },
  {
    id: 'the-688-collection',
    name: 'The 688 Collection',
    client: '688',
    category: 'bds-360',
    status: 'live',
    featured: true,
    url: 'https://360.thecollection688.com.vn/location',
    summary: 'UI responsive, hover highlight căn SVG và trang tổng quan 360.',
    updatedAt: '2026-10-30T17:10:00.000Z',
  },
  {
    id: 'goku-agency-web',
    name: 'Goku Agency Website',
    client: 'GOKU Internal',
    category: 'agency',
    status: 'live',
    featured: true,
    url: 'https://goku.agency',
    summary: 'Tối ưu layer, animation tab Năng lực, áp dụng TanStack Query (getProjects.ts).',
    updatedAt: '2026-10-25T15:00:00.000Z',
  },
  {
    id: 'kcn-phuoc-dong',
    name: 'KCN Cầu cảng Phước Đông',
    client: 'Phước Đông',
    category: 'bds-360',
    status: 'in-progress',
    featured: false,
    url: 'https://goku.agency',
    summary: 'Bản đồ vị trí song ngữ Anh–Trung và hiệu ứng làm mờ bằng code.',
    updatedAt: '2026-10-22T10:15:00.000Z',
  },
  {
    id: 'technest-showroom',
    name: 'TechNest Showroom (Next.js)',
    client: 'Junior Path FE-005',
    category: 'agency',
    status: 'live',
    featured: false,
    url: 'https://junior-web-07-nextjs-form.vercel.app',
    summary: 'Mẫu SSG/ISR/SSR kết hợp multi-step booking form React Hook Form + Zod.',
    updatedAt: '2026-12-21T00:30:00.000Z',
  },
  {
    id: 'media-r2-gateway',
    name: 'KNIC R2 Media Gateway',
    client: 'KNIC',
    category: 'cms',
    status: 'planning',
    featured: false,
    url: 'https://loc.goku.agency/cloud/',
    summary: 'Kế hoạch chuyển lưu trữ ảnh/video lớn sang Cloudflare R2 để giảm tải host.',
    updatedAt: '2026-12-28T09:00:00.000Z',
  },
  {
    id: 'imperia-sensa',
    name: 'Imperia Sensa Park',
    client: 'Imperia',
    category: 'bds-360',
    status: 'in-progress',
    featured: false,
    url: 'https://goku.agency',
    summary: 'Tour 360 đa phân khu, phối hợp cùng team frontend.',
    updatedAt: '2026-11-18T12:00:00.000Z',
  },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

function maybeThrowSimulated(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  endpoint: string,
  startedAt: number,
): void {
  if (simulatedFailure === 'server-500') {
    pushRequestLog({
      method,
      endpoint,
      status: 500,
      durationMs: Date.now() - startedAt,
      note: 'Giả lập 500 (retryable)',
    });
    throw new ApiError('Máy chủ giả lập lỗi 500. TanStack Query sẽ tự retry 1 lần (với GET).', 500, 'SERVER_ERROR');
  }
  if (simulatedFailure === 'validation-400') {
    pushRequestLog({
      method,
      endpoint,
      status: 400,
      durationMs: Date.now() - startedAt,
      note: 'Giả lập 400 (KHÔNG retry)',
    });
    throw new ApiError('Dữ liệu gửi lên không hợp lệ (HTTP 400). Không retry.', 400, 'VALIDATION_ERROR');
  }
}

export async function mockFetchProjects(params: ProjectListParams): Promise<unknown> {
  const startedAt = Date.now();
  const endpoint = `/api/projects?page=${params.page}&size=${params.pageSize}&cat=${params.category}&q=${params.search}`;
  await delay(320);
  maybeThrowSimulated('GET', endpoint, startedAt);

  const normalized = params.search.trim().toLowerCase();
  const filtered = db.filter((project) => {
    const matchesCategory = params.category === 'all' || project.category === params.category;
    const matchesSearch =
      normalized.length === 0 ||
      project.name.toLowerCase().includes(normalized) ||
      project.client.toLowerCase().includes(normalized);
    return matchesCategory && matchesSearch;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
  const safePage = Math.min(Math.max(1, params.page), totalPages);
  const start = (safePage - 1) * params.pageSize;

  pushRequestLog({
    method: 'GET',
    endpoint,
    status: 200,
    durationMs: Date.now() - startedAt,
  });

  return {
    items: filtered.slice(start, start + params.pageSize),
    page: safePage,
    pageSize: params.pageSize,
    total,
    totalPages,
  };
}

export async function mockFetchProjectById(id: string): Promise<unknown> {
  const startedAt = Date.now();
  const endpoint = `/api/projects/${id}`;
  await delay(240);
  maybeThrowSimulated('GET', endpoint, startedAt);

  const found = db.find((project) => project.id === id);
  if (!found) {
    pushRequestLog({ method: 'GET', endpoint, status: 404, durationMs: Date.now() - startedAt });
    throw new ApiError(`Không tìm thấy dự án "${id}".`, 404, 'NOT_FOUND');
  }
  pushRequestLog({ method: 'GET', endpoint, status: 200, durationMs: Date.now() - startedAt });
  return found;
}

export async function mockCreateProject(input: CreateProjectInput): Promise<unknown> {
  const startedAt = Date.now();
  const endpoint = '/api/projects';
  await delay(300);
  maybeThrowSimulated('POST', endpoint, startedAt);

  const created: Project = {
    id: `proj-${crypto.randomUUID().slice(0, 6)}`,
    name: input.name.trim(),
    client: input.client.trim(),
    category: input.category,
    status: input.status,
    featured: false,
    url: input.url.trim() || 'https://goku.agency',
    summary: input.summary.trim() || 'Dự án mới tạo từ template TanStack Query Pattern.',
    updatedAt: new Date().toISOString(),
  };
  db = [created, ...db];
  pushRequestLog({ method: 'POST', endpoint, status: 201, durationMs: Date.now() - startedAt });
  return created;
}

export async function mockToggleProjectFeatured(id: string): Promise<unknown> {
  const startedAt = Date.now();
  const endpoint = `/api/projects/${id}/featured`;
  await delay(350);
  maybeThrowSimulated('PATCH', endpoint, startedAt);

  const target = db.find((project) => project.id === id);
  if (!target) {
    pushRequestLog({ method: 'PATCH', endpoint, status: 404, durationMs: Date.now() - startedAt });
    throw new ApiError(`Không tìm thấy dự án "${id}".`, 404, 'NOT_FOUND');
  }
  const updated: Project = {
    ...target,
    featured: !target.featured,
    updatedAt: new Date().toISOString(),
  };
  db = db.map((project) => (project.id === id ? updated : project));
  pushRequestLog({ method: 'PATCH', endpoint, status: 200, durationMs: Date.now() - startedAt });
  return updated;
}

export async function mockDeleteProject(id: string): Promise<void> {
  const startedAt = Date.now();
  const endpoint = `/api/projects/${id}`;
  await delay(250);
  maybeThrowSimulated('DELETE', endpoint, startedAt);

  db = db.filter((project) => project.id !== id);
  pushRequestLog({ method: 'DELETE', endpoint, status: 204, durationMs: Date.now() - startedAt });
}
