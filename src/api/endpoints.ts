import apiClient from './client'
import type * as T from './types'

// Auth endpoints
export const auth = {
  login: (credentials: T.LoginRequest) =>
    apiClient.post<T.TokenResponse>('/auth/jwt/create/', credentials),

  refresh: (refresh: string) =>
    apiClient.post<{ access: string }>('/auth/jwt/refresh/', { refresh }),

  register: (data: T.RegisterRequest) =>
    apiClient.post<T.User>('/users/register/', data),

  verifyEmail: (token: string) =>
    apiClient.post('/users/verify/', { token }),
}

// User endpoints
export const users = {
  getMe: () =>
    apiClient.get<T.User>('/users/me/'),

  updateMe: (data: Partial<T.User>) =>
    apiClient.patch<T.User>('/users/me/', data),
}

// Gallery endpoints
export const galleries = {
  list: (params?: T.GalleryListParams) =>
    apiClient.get<T.PaginatedResponse<T.Gallery>>('/galleries/', { params }),

  get: (slug: string) =>
    apiClient.get<T.Gallery>(`/galleries/${slug}/`),
}

// Post endpoints
export const posts = {
  list: (params?: T.PostListParams) =>
    apiClient.get<T.PaginatedResponse<T.Post>>('/posts/', { params }),

  get: (id: number) =>
    apiClient.get<T.Post>(`/posts/${id}/`),

  create: (data: T.PostCreateRequest) =>
    apiClient.post<T.Post>('/posts/', data),

  update: (id: number, data: Partial<T.PostCreateRequest>) =>
    apiClient.patch<T.Post>(`/posts/${id}/`, data),

  delete: (id: number) =>
    apiClient.delete(`/posts/${id}/`),

  view: (id: number) =>
    apiClient.post<T.Post>(`/posts/${id}/view/`),

  vote: (id: number, value: number) =>
    apiClient.post<T.Post>(`/posts/${id}/vote/`, { value }),
}

// Comment endpoints
export const comments = {
  list: (params?: T.CommentListParams) =>
    apiClient.get<T.PaginatedResponse<T.Comment>>('/comments/', { params }),

  create: (data: T.CommentCreateRequest) =>
    apiClient.post<T.Comment>('/comments/', data),

  vote: (id: number, value: number) =>
    apiClient.post<T.Comment>(`/comments/${id}/vote/`, { value }),
}

// Hot feed endpoint
export const hot = {
  list: () =>
    apiClient.get<T.Post[]>('/hot/'),
}
