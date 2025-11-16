import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { comments } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/components/ui/Toast'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import type { CommentCreateRequest } from '@/api/types'

const commentSchema = z.object({
  content: z.string().min(1, '댓글 내용을 입력해주세요'),
  nickname: z.string().optional(),
})

type CommentFormData = z.infer<typeof commentSchema>

interface CommentFormProps {
  postId: number
  parentId?: number
  onSuccess?: () => void
}

export default function CommentForm({ postId, parentId, onSuccess }: CommentFormProps) {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuthStore()
  const { success, error: showError } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
  })

  const commentMutation = useMutation({
    mutationFn: (data: CommentCreateRequest) => comments.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.list({ post: postId }) })
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(postId) })
      success('댓글이 작성되었습니다')
      reset()
      onSuccess?.()
    },
    onError: (error: any) => {
      const message = error.response?.data?.nickname?.[0] || '댓글 작성에 실패했습니다'
      showError(message)
    },
  })

  const onSubmit = (data: CommentFormData) => {
    const requestData: CommentCreateRequest = {
      post: postId,
      content: data.content,
      ...(parentId && { parent: parentId }),
      ...(!isAuthenticated && data.nickname && { nickname: data.nickname }),
    }
    commentMutation.mutate(requestData)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      {!isAuthenticated && (
        <Input
          {...register('nickname')}
          placeholder="닉네임 (필수)"
          error={errors.nickname?.message}
        />
      )}

      <Textarea
        {...register('content')}
        placeholder="댓글을 입력하세요..."
        rows={parentId ? 3 : 4}
        error={errors.content?.message}
      />

      <div className="flex justify-end">
        <Button type="submit" variant="neon" isLoading={commentMutation.isPending}>
          {parentId ? '답글 작성' : '댓글 작성'}
        </Button>
      </div>
    </form>
  )
}
