import { useMutation, useQueryClient } from '@tanstack/react-query';

import { projectKeys } from './projects-queries';
import {
  createProject,
  deleteProject,
  toggleProjectFeatured,
} from './projects-service';
import type { CreateProjectInput, PaginatedProjects, Project } from './projects-types';

/**
 * Create mutation: sau khi tạo thành công, invalidate tầng `lists()`
 * (làm mới mọi bộ lọc/trang đang mở nhưng không đụng vào cache `detail` khác).
 */
export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),
    onSuccess: (created) => {
      queryClient.setQueryData<Project>(projectKeys.detail(created.id), created);
      void queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

interface ToggleFeaturedContext {
  readonly previousLists: ReadonlyArray<
    readonly [readonly unknown[], PaginatedProjects | undefined]
  >;
  readonly previousDetail: Project | undefined;
}

/**
 * Optimistic Update + Rollback tự động:
 * 1. Huỷ refetch đang bay trên `projects` để không ghi đè state lạc quan.
 * 2. Chụp snapshot cache cũ để rollback nếu API trả lỗi (400/500).
 * 3. Cập nhật UI ngay lập tức.
 * 4. `onSettled`: luôn invalidate lại từ server để đảm bảo 1 nguồn sự thật.
 */
export function useToggleProjectFeatured() {
  const queryClient = useQueryClient();

  return useMutation<Project, unknown, string, ToggleFeaturedContext>({
    mutationFn: (id: string) => toggleProjectFeatured(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: projectKeys.all });

      const previousLists = queryClient.getQueriesData<PaginatedProjects>({
        queryKey: projectKeys.lists(),
      });
      const previousDetail = queryClient.getQueryData<Project>(projectKeys.detail(id));

      queryClient.setQueriesData<PaginatedProjects>(
        { queryKey: projectKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.map((item) =>
              item.id === id ? { ...item, featured: !item.featured } : item,
            ),
          };
        },
      );

      if (previousDetail) {
        queryClient.setQueryData<Project>(projectKeys.detail(id), {
          ...previousDetail,
          featured: !previousDetail.featured,
        });
      }

      return { previousLists, previousDetail };
    },
    onError: (_error, id, context) => {
      if (!context) return;
      for (const [key, data] of context.previousLists) {
        queryClient.setQueryData(key, data);
      }
      if (context.previousDetail !== undefined) {
        queryClient.setQueryData(projectKeys.detail(id), context.previousDetail);
      }
    },
    onSettled: (_data, _error, id) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(id) });
    },
  });
}

/**
 * Delete mutation: xoá cache `detail` của item vừa xoá và invalidate toàn bộ `lists()`.
 */
export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: projectKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}
