import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { TrendingUp, Eye, ThumbsUp, Flame } from 'lucide-react'
import { hot, galleries } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { PostCardSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { formatDate, formatNumber } from '@/lib/utils'

export default function HotFeedPage() {
  const { data: galleriesData } = useQuery({
    queryKey: queryKeys.galleries.list(),
    queryFn: () => galleries.list(),
  })

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.hot.list,
    queryFn: () => hot.list(),
  })

  const galleryTitleMap = useMemo(() => {
    const results = galleriesData?.data?.results ?? []
    return results.reduce<Record<string, string>>((acc, gallery) => {
      acc[gallery.slug] = gallery.title
      return acc
    }, {})
  }, [galleriesData])

  const resolveGalleryTitle = (slug?: string | null) => {
    if (!slug) return '갤러리'
    return galleryTitleMap[slug] ?? slug
  }

  const hotPosts = data?.data ?? []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-neon-pink to-neon-orange rounded-xl">
            <Flame className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">핫피드</h1>
            <p className="text-sm text-muted-foreground">48시간 내 인기 게시글</p>
          </div>
        </div>
        <Badge variant="neon" className="text-sm px-4 py-2">
          <TrendingUp className="h-4 w-4 mr-1" />
          실시간 트렌딩
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      ) : hotPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hotPosts.map((post, index) => (
            <Link key={post.id} to={`/g/${post.gallery}/${post.id}`}>
              <Card
                variant={index < 3 ? 'glass' : 'default'}
                hover
                className={index < 3 ? 'border-2 border-neon-purple/30' : ''}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {index < 3 && (
                        <span className="text-2xl font-bold text-neon-pink">
                          #{index + 1}
                        </span>
                      )}
                      <Badge variant="primary">{resolveGalleryTitle(post.gallery)}</Badge>
                    </div>
                    {index === 0 && (
                      <Badge variant="neon" className="animate-pulse">
                        🔥 HOT
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-display font-semibold text-lg line-clamp-2 hover:text-cyber-600 transition-colors">
                    {post.title}
                  </h3>

                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {post.content}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 font-semibold text-neon-pink">
                        <ThumbsUp className="h-3 w-3" />
                        {formatNumber(post.recommend)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {formatNumber(post.views)}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(post.created_at)}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          type="empty"
          title="아직 인기 게시글이 없습니다"
          description="게시글을 작성하고 추천을 받아보세요!"
        />
      )}
    </div>
  )
}
