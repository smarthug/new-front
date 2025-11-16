import { ReactNode, useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ToastType = 'success' | 'error' | 'info'

interface ToastProps {
  message: string
  type?: ToastType
  duration?: number
  onClose: () => void
}

export default function Toast({ message, type = 'info', duration = 3000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onClose, 200)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  const icons: Record<ToastType, ReactNode> = {
    success: <CheckCircle className="h-5 w-5 text-green-500" />,
    error: <AlertCircle className="h-5 w-5 text-red-500" />,
    info: <Info className="h-5 w-5 text-blue-500" />,
  }

  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl',
        'bg-card border border-border max-w-md',
        'transition-all duration-200',
        isVisible ? 'animate-slide-up opacity-100' : 'opacity-0 translate-y-2'
      )}
    >
      {icons[type]}
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        onClick={() => {
          setIsVisible(false)
          setTimeout(onClose, 200)
        }}
        className="rounded-lg p-1 hover:bg-accent transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

// Toast manager hook
interface ToastItem {
  id: string
  message: string
  type: ToastType
}

let toastCount = 0
const toastListeners: Array<(toasts: ToastItem[]) => void> = []
let toasts: ToastItem[] = []

function emitChange() {
  toastListeners.forEach((listener) => listener(toasts))
}

export function useToast() {
  const [, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    toastListeners.push(setToasts)
    return () => {
      const index = toastListeners.indexOf(setToasts)
      if (index > -1) {
        toastListeners.splice(index, 1)
      }
    }
  }, [])

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = `toast-${++toastCount}`
    toasts = [...toasts, { id, message, type }]
    emitChange()
  }

  const removeToast = (id: string) => {
    toasts = toasts.filter((t) => t.id !== id)
    emitChange()
  }

  return {
    toasts,
    showToast,
    removeToast,
    success: (message: string) => showToast(message, 'success'),
    error: (message: string) => showToast(message, 'error'),
    info: (message: string) => showToast(message, 'info'),
  }
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast()

  return (
    <>
      {toasts.map((toast, index) => (
        <div
          key={toast.id}
          style={{ bottom: `${4 + index * 80}px` }}
          className="fixed right-4"
        >
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        </div>
      ))}
    </>
  )
}
