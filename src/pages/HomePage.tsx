import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { TrendingUp, Eye, ThumbsUp } from 'lucide-react'
import { hot, posts, galleries } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { PostCardSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { formatDate, formatNumber } from '@/lib/utils'

export default function HomePage() {
  const { data: galleriesData } = useQuery({
    queryKey: queryKeys.galleries.list(),
    queryFn: () => galleries.list(),
  })

  const { data: hotData, isLoading: hotLoading } = useQuery({
    queryKey: queryKeys.hot.list,
    queryFn: () => hot.list(),
  })

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: queryKeys.posts.list({ ordering: '-created_at' }),
    queryFn: () => posts.list({ ordering: '-created_at', page_size: 20 }),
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

  const hotPosts = hotData?.data ?? []

  return (
    <div className="space-y-8">
      {/* Hot Feed Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-6 w-6 text-neon-pink" />
          <h2 className="text-2xl font-display font-bold">핫피드</h2>
          <Badge variant="neon">48시간</Badge>
        </div>

        {hotLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : hotPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotPosts.slice(0, 6).map((post, index) => (
              <Link key={post.id} to={`/g/${post.gallery}/${post.id}`}>
                <Card
                  variant={index === 0 ? 'glass' : 'default'}
                  hover
                  className={index === 0 ? 'border-2 border-neon-pink/30' : ''}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="primary">{resolveGalleryTitle(post.gallery)}</Badge>
                      {index === 0 && (
                        <Badge variant="neon" className="animate-pulse">
                          🔥 HOT
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-display font-semibold text-lg line-clamp-2 hover:text-cyber-600 transition-colors">
                      {post.title}
                    </h3>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {post.content}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" />
                        {formatNumber(post.recommend)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {formatNumber(post.views)}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState type="empty" title="아직 인기 게시글이 없습니다" />
        )}
      </section>

      {/* Recent Posts Section */}
      <section>
        <h2 className="text-2xl font-display font-bold mb-4">최근 게시글</h2>

        {postsLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : postsData && postsData.data.results.length > 0 ? (
          <div className="space-y-3">
            {postsData.data.results.map((post) => (
              <Link key={post.id} to={`/g/${post.gallery}/${post.id}`}>
                <Card hover variant="bordered" className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-1 pt-1">
                      <ThumbsUp className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm font-semibold">{post.recommend}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="primary" className="text-xs">
                          {resolveGalleryTitle(post.gallery)}
                        </Badge>
                        {post.is_notice && (
                          <Badge variant="danger" className="text-xs">
                            공지
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {post.author_username || post.nickname || '익명'}
                        </span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(post.created_at)}
                        </span>
                      </div>

                      <h3 className="font-semibold text-base mb-1 hover:text-cyber-600 transition-colors">
                        {post.title}
                      </h3>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {formatNumber(post.views)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState type="empty" />
        )}
      </section>
    </div>
  )
}
