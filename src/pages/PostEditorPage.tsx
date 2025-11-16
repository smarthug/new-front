import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { posts, galleries } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/components/ui/Toast'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import type { PostCreateRequest } from '@/api/types'

const postSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요'),
  content: z.string().min(1, '내용을 입력해주세요'),
  nickname: z.string().optional(),
})

type PostFormData = z.infer<typeof postSchema>

export default function PostEditorPage() {
  const { slug, postId } = useParams<{ slug: string; postId?: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuthStore()
  const { success, error: showError } = useToast()
  const isEdit = !!postId

  const { data: galleryData } = useQuery({
    queryKey: queryKeys.galleries.detail(slug!),
    queryFn: () => galleries.get(slug!),
    enabled: !!slug,
  })

  const { data: postData } = useQuery({
    queryKey: queryKeys.posts.detail(Number(postId)),
    queryFn: () => posts.get(Number(postId)),
    enabled: isEdit,
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
  })

  useEffect(() => {
    if (postData?.data) {
      setValue('title', postData.data.title)
      setValue('content', postData.data.content)
    }
  }, [postData, setValue])

  const createMutation = useMutation({
    mutationFn: (data: PostCreateRequest) => posts.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.list() })
      success('게시글이 작성되었습니다')
      navigate(`/g/${slug}/${response.data.id}`)
    },
    onError: (error: any) => {
      const message = error.response?.data?.nickname?.[0] || '게시글 작성에 실패했습니다'
      showError(message)
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<PostCreateRequest>) => posts.update(Number(postId), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(Number(postId)) })
      success('게시글이 수정되었습니다')
      navigate(`/g/${slug}/${postId}`)
    },
    onError: () => {
      showError('게시글 수정에 실패했습니다')
    },
  })

  const onSubmit = (data: PostFormData) => {
    if (!galleryData?.data.slug) return

    const requestData: PostCreateRequest = {
      title: data.title,
      content: data.content,
      gallery: galleryData.data.slug,
      ...(!isAuthenticated && data.nickname && { nickname: data.nickname }),
    }

    if (isEdit) {
      updateMutation.mutate(requestData)
    } else {
      createMutation.mutate(requestData)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        뒤로 가기
      </button>

      <Card>
        <h1 className="text-3xl font-display font-bold mb-6">
          {isEdit ? '게시글 수정' : '새 게시글 작성'}
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">갤러리</label>
            <Input value={galleryData?.data.title || ''} disabled className="bg-muted" />
          </div>

          {!isAuthenticated && (
            <div>
              <label className="block text-sm font-medium mb-2">닉네임 *</label>
              <Input
                {...register('nickname')}
                placeholder="닉네임을 입력하세요"
                error={errors.nickname?.message}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">제목 *</label>
            <Input
              {...register('title')}
              placeholder="제목을 입력하세요"
              error={errors.title?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">내용 *</label>
            <Textarea
              {...register('content')}
              placeholder="내용을 입력하세요"
              rows={15}
              error={errors.content?.message}
            />
          </div>

          {galleryData?.data.allow_images && (
            <div className="p-4 border border-dashed border-border rounded-lg text-center text-sm text-muted-foreground">
              이미지 업로드는 추후 지원 예정입니다
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate(-1)}
            >
              취소
            </Button>
            <Button
              type="submit"
              variant="neon"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {isEdit ? '수정하기' : '작성하기'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
