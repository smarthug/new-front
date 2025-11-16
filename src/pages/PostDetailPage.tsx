import { useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ThumbsUp, ThumbsDown, Eye, MessageCircle, Edit, Trash, ChevronLeft } from 'lucide-react'
import { posts, comments, galleries } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/components/ui/Toast'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { PostCardSkeleton, CommentSkeleton } from '@/components/ui/Skeleton'
import { formatDate, formatNumber } from '@/lib/utils'
import CommentList from '@/features/comments/components/CommentList'
import CommentForm from '@/features/comments/components/CommentForm'

export default function PostDetailPage() {
  const { slug, postId } = useParams<{ slug: string; postId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAuthenticated, user } = useAuthStore()
  const { success, error: showError } = useToast()

  const { data: postData, isLoading: postLoading } = useQuery({
    queryKey: queryKeys.posts.detail(Number(postId)),
    queryFn: () => posts.get(Number(postId)),
    enabled: !!postId,
  })

  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: queryKeys.comments.list({ post: Number(postId) }),
    queryFn: () => comments.list({ post: Number(postId) }),
    enabled: !!postId,
  })

  const { data: galleryData } = useQuery({
    queryKey: queryKeys.galleries.detail(slug ?? ''),
    queryFn: () => galleries.get(slug!),
    enabled: Boolean(slug),
  })

  // Increment view count on mount
  const { mutate: incrementView } = useMutation({
    mutationFn: (id: number) => posts.view(id),
  })

  useEffect(() => {
    if (postId) {
      incrementView(Number(postId))
    }
  }, [incrementView, postId])

  const voteMutation = useMutation({
    mutationFn: ({ id, value }: { id: number; value: number }) => posts.vote(id, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(Number(postId)) })
      success(voteMutation.variables?.value === 1 ? '추천했습니다' : '비추천했습니다')
    },
    onError: () => {
      showError('이미 추천/비추천한 게시글입니다')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => posts.delete(id),
    onSuccess: () => {
      success('게시글이 삭제되었습니다')
      navigate(`/g/${slug}`)
    },
    onError: () => {
      showError('게시글 삭제에 실패했습니다')
    },
  })

  const handleVote = (value: number) => {
    if (!postId) return
    voteMutation.mutate({ id: Number(postId), value })
  }

  const handleDelete = () => {
    if (!postId) return
    if (window.confirm('정말 삭제하시겠습니까?')) {
      deleteMutation.mutate(Number(postId))
    }
  }

  const post = postData?.data

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Link
        to={`/g/${slug}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        {galleryData?.data.title || post?.gallery || '갤러리'}로 돌아가기
      </Link>

      {/* Post Card */}
      {postLoading ? (
        <PostCardSkeleton />
      ) : post ? (
        <Card>
          {/* Post Header */}
          <div className="border-b border-border pb-4 mb-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Badge variant="primary">{galleryData?.data.title || post.gallery}</Badge>
                {post.is_notice && <Badge variant="danger">공지</Badge>}
              </div>
              {isAuthenticated && user?.id === post.author && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/g/${slug}/${postId}/edit`)}
                    className="gap-1"
                  >
                    <Edit className="h-4 w-4" />
                    수정
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash className="h-4 w-4" />
                    삭제
                  </Button>
                </div>
              )}
            </div>

            <h1 className="text-3xl font-display font-bold mb-3">{post.title}</h1>

            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>{post.author_username || post.nickname || '익명'}</span>
              <span>•</span>
              <span>{formatDate(post.created_at)}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                조회 {formatNumber(post.views)}
              </span>
            </div>
          </div>

          {/* Post Content */}
          <div className="prose prose-lg max-w-none mb-6">
            <p className="whitespace-pre-wrap">{post.content}</p>
          </div>

          {/* Post Images */}
          {post.image && (
            <div className="mb-6">
              <img
                src={post.image}
                alt={post.title}
                className="rounded-lg w-full object-cover max-h-[600px]"
              />
            </div>
          )}

          {/* Vote Buttons */}
          <div className="flex items-center justify-center gap-4 pt-6 border-t border-border">
            <Button
              variant="ghost"
              onClick={() => handleVote(1)}
              className="flex-col h-auto py-3 px-6 gap-1"
              disabled={voteMutation.isPending}
            >
              <ThumbsUp className="h-6 w-6" />
              <span className="text-xs">추천 {formatNumber(post.recommend)}</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleVote(-1)}
              className="flex-col h-auto py-3 px-6 gap-1"
              disabled={voteMutation.isPending}
            >
              <ThumbsDown className="h-6 w-6" />
              <span className="text-xs">비추천</span>
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Comments Section */}
      <Card>
        <div className="flex items-center gap-2 mb-6">
          <MessageCircle className="h-5 w-5" />
          <h2 className="text-xl font-display font-semibold">
            댓글 {commentsData?.data.count || 0}개
          </h2>
        </div>

        {/* Comment Form */}
        {postId && <CommentForm postId={Number(postId)} />}

        {/* Comments List */}
        {commentsLoading ? (
          <div className="space-y-4 mt-6">
            {[...Array(3)].map((_, i) => (
              <CommentSkeleton key={i} />
            ))}
          </div>
        ) : commentsData && commentsData.data.results.length > 0 ? (
          <div className="mt-6">
            <CommentList comments={commentsData.data.results} postId={Number(postId)} />
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            아직 댓글이 없습니다. 첫 댓글을 작성해보세요!
          </p>
        )}
      </Card>
    </div>
  )
}
