import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ThumbsUp, ThumbsDown, MessageCircle } from 'lucide-react'
import { comments } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import { useToast } from '@/components/ui/Toast'
import { formatDate } from '@/lib/utils'
import CommentForm from './CommentForm'
import type { Comment } from '@/api/types'

interface CommentNode extends Comment {
  children: CommentNode[]
}

interface CommentListProps {
  comments: Comment[]
  postId: number
}

const buildCommentTree = (items: Comment[]): CommentNode[] => {
  const nodeMap = new Map<number, CommentNode>()
  const roots: CommentNode[] = []

  items.forEach((item) => {
    nodeMap.set(item.id, { ...item, children: [] })
  })

  nodeMap.forEach((node) => {
    if (node.parent) {
      const parentNode = nodeMap.get(node.parent)
      if (parentNode) {
        parentNode.children.push(node)
      } else {
        roots.push(node)
      }
    } else {
      roots.push(node)
    }
  })

  return roots
}

export default function CommentList({ comments: commentsList, postId }: CommentListProps) {
  const commentTree = useMemo(() => buildCommentTree(commentsList), [commentsList])

  return (
    <div className="space-y-4">
      {commentTree.map((comment) => (
        <CommentItem key={comment.id} comment={comment} postId={postId} />
      ))}
    </div>
  )
}

interface CommentItemProps {
  comment: CommentNode
  postId: number
  isChild?: boolean
}

function CommentItem({ comment, postId, isChild = false }: CommentItemProps) {
  const queryClient = useQueryClient()
  const { success, error: showError } = useToast()
  const [showReplyForm, setShowReplyForm] = useState(false)

  const voteMutation = useMutation({
    mutationFn: ({ id, value }: { id: number; value: number }) => comments.vote(id, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.list({ post: postId }) })
      success(voteMutation.variables?.value === 1 ? '추천했습니다' : '비추천했습니다')
    },
    onError: () => {
      showError('이미 추천/비추천한 댓글입니다')
    },
  })

  const handleVote = (value: number) => {
    voteMutation.mutate({ id: comment.id, value })
  }

  return (
    <div className={isChild ? 'ml-12 border-l-2 border-cyber-500/30 pl-4' : ''}>
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-white font-semibold">
            {(comment.author_username || comment.nickname || '익')[0].toUpperCase()}
          </div>
        </div>

        {/* Comment Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm">
              {comment.author_username || comment.nickname || '익명'}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDate(comment.created_at)}
            </span>
          </div>

          <p className="text-sm mb-2 whitespace-pre-wrap">{comment.content}</p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleVote(1)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-neon-blue transition-colors"
              disabled={voteMutation.isPending}
            >
              <ThumbsUp className="h-3 w-3" />
              <span>{comment.recommend > 0 ? comment.recommend : ''}</span>
            </button>

            <button
              onClick={() => handleVote(-1)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
              disabled={voteMutation.isPending}
            >
              <ThumbsDown className="h-3 w-3" />
            </button>

            {!isChild && (
              <button
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-cyber-600 transition-colors ml-2"
              >
                <MessageCircle className="h-3 w-3" />
                답글
              </button>
            )}
          </div>

          {/* Reply Form */}
          {showReplyForm && (
            <div className="mt-3 p-3 bg-accent/50 rounded-lg">
              <CommentForm
                postId={postId}
                parentId={comment.id}
                onSuccess={() => setShowReplyForm(false)}
              />
            </div>
          )}

          {/* Child Comments */}
          {comment.children.length > 0 && (
            <div className="mt-4 space-y-4">
              {comment.children.map((child) => (
                <CommentItem key={child.id} comment={child} postId={postId} isChild />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
