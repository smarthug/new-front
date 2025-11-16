import { ReactNode } from 'react'
import { FileQuestion, Inbox, SearchX } from 'lucide-react'
import Button from './Button'

interface EmptyStateProps {
  type?: 'empty' | 'search' | 'error'
  title?: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  icon?: ReactNode
}

export default function EmptyState({
  type = 'empty',
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  const defaultIcons = {
    empty: <Inbox className="h-16 w-16 text-muted-foreground" />,
    search: <SearchX className="h-16 w-16 text-muted-foreground" />,
    error: <FileQuestion className="h-16 w-16 text-muted-foreground" />,
  }

  const defaultTitles = {
    empty: '아직 게시글이 없습니다',
    search: '검색 결과가 없습니다',
    error: '문제가 발생했습니다',
  }

  const defaultDescriptions = {
    empty: '첫 번째 게시글을 작성해보세요',
    search: '다른 검색어로 시도해보세요',
    error: '잠시 후 다시 시도해주세요',
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="mb-4 opacity-50">
        {icon || defaultIcons[type]}
      </div>
      <h3 className="text-xl font-display font-semibold mb-2">
        {title || defaultTitles[type]}
      </h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        {description || defaultDescriptions[type]}
      </p>
      {action && (
        <Button onClick={action.onClick} variant="neon">
          {action.label}
        </Button>
      )}
    </div>
  )
}
