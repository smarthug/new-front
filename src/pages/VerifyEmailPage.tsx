import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle, XCircle, Loader } from 'lucide-react'
import { auth } from '@/api/endpoints'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  const verifyMutation = useMutation({
    mutationFn: (token: string) => auth.verifyEmail(token),
    onSuccess: () => {
      setStatus('success')
    },
    onError: () => {
      setStatus('error')
    },
  })

  useEffect(() => {
    const token = searchParams.get('token')
    if (token) {
      verifyMutation.mutate(token)
    } else {
      setStatus('error')
    }
  }, [searchParams])

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Card className="max-w-md w-full text-center">
        {status === 'loading' && (
          <>
            <Loader className="h-16 w-16 text-cyber-600 mx-auto mb-4 animate-spin" />
            <h2 className="text-2xl font-display font-semibold mb-2">
              이메일 인증 중...
            </h2>
            <p className="text-muted-foreground">
              잠시만 기다려주세요
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-display font-semibold mb-2">
              이메일 인증 완료!
            </h2>
            <p className="text-muted-foreground mb-6">
              이메일이 성공적으로 인증되었습니다.
            </p>
            <Button
              variant="neon"
              onClick={() => navigate('/')}
              className="w-full"
            >
              홈으로 이동
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-display font-semibold mb-2">
              인증 실패
            </h2>
            <p className="text-muted-foreground mb-6">
              유효하지 않거나 만료된 인증 링크입니다.
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/')}
              className="w-full"
            >
              홈으로 이동
            </Button>
          </>
        )}
      </Card>
    </div>
  )
}
