/**
 * Query key factory chuẩn cho mọi resource trong dự án GOKU:
 *
 *   const projectKeys = createResourceKeys<ProjectListParams>('projects');
 *   projectKeys.all           -> ['projects']
 *   projectKeys.lists()       -> ['projects', 'list']
 *   projectKeys.list(params)  -> ['projects', 'list', { page, status, search }]
 *   projectKeys.details()     -> ['projects', 'detail']
 *   projectKeys.detail(id)    -> ['projects', 'detail', id]
 *
 * Lợi ích: invalidation theo tầng (`lists()` làm mới mọi danh sách mà không xoá `detail` khác).
 */
export interface ResourceKeys<TListParams extends object = Record<string, unknown>> {
  readonly all: readonly [string];
  readonly lists: () => readonly [string, 'list'];
  readonly list: (params: TListParams) => readonly [string, 'list', TListParams];
  readonly infinite: (
    params?: Omit<TListParams, 'page'>,
  ) => readonly [string, 'infinite', Omit<TListParams, 'page'> | Record<string, never>];
  readonly details: () => readonly [string, 'detail'];
  readonly detail: (id: string) => readonly [string, 'detail', string];
}

export function createResourceKeys<TListParams extends object = Record<string, unknown>>(
  resource: string,
): ResourceKeys<TListParams> {
  const all = [resource] as const;

  return {
    all,
    lists: () => [resource, 'list'] as const,
    list: (params: TListParams) => [resource, 'list', params] as const,
    infinite: (params?: Omit<TListParams, 'page'>) =>
      [resource, 'infinite', params ?? {}] as const,
    details: () => [resource, 'detail'] as const,
    detail: (id: string) => [resource, 'detail', id] as const,
  };
}
