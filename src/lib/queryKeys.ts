import type { GalleryListParams, PostListParams, CommentListParams } from '@/api/types'

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  galleries: {
    all: ['galleries'] as const,
    list: (params?: GalleryListParams) => ['galleries', 'list', params] as const,
    detail: (slug: string) => ['galleries', 'detail', slug] as const,
  },
  posts: {
    all: ['posts'] as const,
    list: (params?: PostListParams) => ['posts', 'list', params] as const,
    detail: (id: number) => ['posts', 'detail', id] as const,
  },
  comments: {
    all: ['comments'] as const,
    list: (params: CommentListParams) => ['comments', 'list', params] as const,
  },
  hot: {
    list: ['hot'] as const,
  },
}
