// Auth types
export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
  passwordConfirm: string
  email_opt_in?: boolean
  message_opt_in?: boolean
}

export interface TokenResponse {
  access: string
  refresh: string
}

// User types
export interface User {
  id: number
  username: string
  email: string
  display_name?: string | null
  date_joined: string
  last_login: string | null
  korean_name?: string | null
  english_name?: string | null
  postal_code?: string | null
  address?: string | null
  phone_primary?: string | null
  phone_secondary?: string | null
  birth_date?: string | null
  appraiser_class?: string | null
  specialty_primary?: number | null
  specialty_secondary?: number | null
  specialty_tertiary?: number | null
  company_info?: string | null
  education?: string | null
  experience?: string | null
  certificate1?: string | null
  certificate2?: string | null
  homepage_url?: string | null
  email_opt_in?: boolean
  message_opt_in?: boolean
  photo?: string | null
}

// Gallery types
export interface Gallery {
  id: number
  slug: string
  title: string
  description?: string | null
  is_anonymous: boolean
  allow_images: boolean
  created_at: string
  updated_at: string
}

export interface GalleryListParams {
  search?: string
  ordering?: string
}

// Post types
export interface Post {
  id: number
  gallery: string
  title: string
  content: string
  author: number | null
  author_username: string | null
  nickname?: string | null
  image?: string | null
  recommend: number
  views: number
  created_at: string
  updated_at: string
  is_notice: boolean
}

export interface PostListParams {
  gallery?: string
  search?: string
  ordering?: string
  is_notice?: boolean
  page?: number
  page_size?: number
}

export interface PostCreateRequest {
  title: string
  content: string
  gallery: string
  nickname?: string
  image?: File | null
}

// Comment types
export interface Comment {
  id: number
  post: number
  author: number | null
  author_username: string | null
  nickname?: string | null
  content: string
  parent: number | null
  recommend: number
  created_at: string
  updated_at: string
}

export interface CommentListParams {
  post: number
  ordering?: string
}

export interface CommentCreateRequest {
  post: number
  content: string
  nickname?: string
  parent?: number
}

// Generic paginated response
export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
