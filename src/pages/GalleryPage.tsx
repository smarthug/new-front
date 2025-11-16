import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, Plus, Eye, ThumbsUp } from 'lucide-react'
import { galleries, posts } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { PostCardSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { formatDate, formatNumber } from '@/lib/utils'

export default function GalleryPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [ordering, setOrdering] = useState('-created_at')

  const { data: galleryData, isLoading: galleryLoading } = useQuery({
    queryKey: queryKeys.galleries.detail(slug!),
    queryFn: () => galleries.get(slug!),
    enabled: !!slug,
  })

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: queryKeys.posts.list({ gallery: slug, search: searchQuery, ordering }),
    queryFn: () => posts.list({ gallery: slug, search: searchQuery, ordering }),
    enabled: !!slug,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
  }

  return (
    <div className="space-y-6">
      {/* Gallery Header */}
      {galleryLoading ? (
        <div className="h-32 animate-pulse bg-muted rounded-xl" />
      ) : galleryData ? (
        <div className="bg-gradient-to-r from-cyber-600 to-cyber-800 dark:from-cyber-800 dark:to-cyber-950 rounded-xl p-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-display font-bold mb-2 flex items-center gap-3">
                {galleryData.data.title}
              </h1>
              {galleryData.data.description && (
                <p className="text-cyber-100 text-lg">{galleryData.data.description}</p>
              )}
            </div>
            <Button
              variant="neon"
              onClick={() => navigate(`/g/${slug}/write`)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              글쓰기
            </Button>
          </div>
        </div>
      ) : null}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="게시글 검색..."
              className="pl-10"
            />
          </div>
        </form>

        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          className="h-10 px-4 rounded-lg border border-input bg-background focus:ring-2 focus:ring-cyber-500 focus:border-transparent"
        >
          <option value="-created_at">최신순</option>
          <option value="-views">조회수순</option>
          <option value="-recommend">추천순</option>
        </select>
      </div>

      {/* Posts List */}
      {postsLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      ) : postsData && postsData.data.results.length > 0 ? (
        <div className="space-y-3">
          {/* Notice Posts */}
          {postsData.data.results
            .filter((post) => post.is_notice)
            .map((post) => (
              <Link key={post.id} to={`/g/${slug}/${post.id}`}>
                <Card hover variant="bordered" className="p-4 bg-cyber-50/50 dark:bg-cyber-950/50">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-1 pt-1">
                      <Badge variant="danger" className="text-xs">공지</Badge>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-muted-foreground">
                          {post.author_username || post.nickname || '관리자'}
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
                          <ThumbsUp className="h-3 w-3" />
                          {formatNumber(post.recommend)}
                        </span>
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

          {/* Regular Posts */}
          {postsData.data.results
            .filter((post) => !post.is_notice)
            .map((post) => (
              <Link key={post.id} to={`/g/${slug}/${post.id}`}>
                <Card hover variant="bordered" className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-1 pt-1">
                      <ThumbsUp className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm font-semibold">{post.recommend}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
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
                          <ThumbsUp className="h-3 w-3" />
                          {formatNumber(post.recommend)}
                        </span>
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
        <EmptyState
          type="empty"
          action={{
            label: '첫 게시글 작성하기',
            onClick: () => navigate(`/g/${slug}/write`),
          }}
        />
      )}
    </div>
  )
}
