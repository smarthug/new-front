import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import Dialog, { DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { useAuthStore } from '@/stores/authStore'
import { auth } from '@/api/endpoints'
import type { LoginRequest } from '@/api/types'

const loginSchema = z.object({
  username: z.string().min(1, '아이디를 입력해주세요'),
  password: z.string().min(1, '비밀번호를 입력해주세요'),
})

type LoginFormData = z.infer<typeof loginSchema>

interface LoginDialogProps {
  open: boolean
  onClose: () => void
  onSwitchToRegister: () => void
}

export default function LoginDialog({ open, onClose, onSwitchToRegister }: LoginDialogProps) {
  const { login: setAuth } = useAuthStore()
  const { success, error: showError } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => auth.login(data),
    onSuccess: (response) => {
      setAuth(response.data.access, response.data.refresh)
      success('로그인 성공!')
      reset()
      onClose()
    },
    onError: () => {
      showError('로그인에 실패했습니다. 아이디와 비밀번호를 확인해주세요.')
    },
  })

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data)
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>로그인</DialogTitle>
      </DialogHeader>

      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">아이디</label>
            <Input
              {...register('username')}
              placeholder="아이디를 입력하세요"
              error={errors.username?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">비밀번호</label>
            <Input
              {...register('password')}
              type="password"
              placeholder="비밀번호를 입력하세요"
              error={errors.password?.message}
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-cyber-600 hover:text-cyber-700 font-medium"
            >
              회원가입
            </button>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" variant="neon" isLoading={loginMutation.isPending}>
              로그인
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
