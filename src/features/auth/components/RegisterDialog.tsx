import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import Dialog, { DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { auth } from '@/api/endpoints'
import type { RegisterRequest } from '@/api/types'

const registerSchema = z.object({
  username: z.string()
    .min(4, '아이디는 4자 이상이어야 합니다')
    .max(20, '아이디는 20자 이하여야 합니다'),
  email: z.string()
    .email('올바른 이메일 주소를 입력해주세요'),
  password: z.string()
    .min(8, '비밀번호는 8자 이상이어야 합니다'),
  passwordConfirm: z.string(),
  email_opt_in: z.boolean().optional(),
  message_opt_in: z.boolean().optional(),
}).refine((data) => data.password === data.passwordConfirm, {
  message: '비밀번호가 일치하지 않습니다',
  path: ['passwordConfirm'],
})

type RegisterFormData = z.infer<typeof registerSchema>

interface RegisterDialogProps {
  open: boolean
  onClose: () => void
  onSwitchToLogin: () => void
}

export default function RegisterDialog({ open, onClose, onSwitchToLogin }: RegisterDialogProps) {
  const { success, error: showError } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email_opt_in: false,
      message_opt_in: false,
    },
  })

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => auth.register(data),
    onSuccess: () => {
      success('회원가입 성공! 이메일 인증 링크를 확인해주세요.')
      reset()
      onClose()
      onSwitchToLogin()
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || '회원가입에 실패했습니다.'
      showError(message)
    },
  })

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data)
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>회원가입</DialogTitle>
      </DialogHeader>

      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">아이디 *</label>
            <Input
              {...register('username')}
              placeholder="아이디 (4-20자)"
              error={errors.username?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">이메일 *</label>
            <Input
              {...register('email')}
              type="email"
              placeholder="example@email.com"
              error={errors.email?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">비밀번호 *</label>
            <Input
              {...register('password')}
              type="password"
              placeholder="비밀번호 (8자 이상)"
              error={errors.password?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">비밀번호 확인 *</label>
            <Input
              {...register('passwordConfirm')}
              type="password"
              placeholder="비밀번호 확인"
              error={errors.passwordConfirm?.message}
            />
          </div>

          <div className="space-y-2 text-sm">
            <label className="font-medium">알림 설정</label>
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('email_opt_in')} />
              이메일 알림 수신 동의
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('message_opt_in')} />
              문자 알림 수신 동의
            </label>
          </div>

          <div className="text-sm text-muted-foreground">
            이미 계정이 있으신가요?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-cyber-600 hover:text-cyber-700 font-medium"
            >
              로그인
            </button>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" variant="neon" isLoading={registerMutation.isPending}>
              가입하기
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
