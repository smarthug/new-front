import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Phone, Briefcase, MapPin } from 'lucide-react'
import { users } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/components/ui/Toast'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

const profileSchema = z.object({
  display_name: z.string().optional(),
  korean_name: z.string().optional(),
  english_name: z.string().optional(),
  phone_primary: z.string().optional(),
  phone_secondary: z.string().optional(),
  postal_code: z.string().optional(),
  address: z.string().optional(),
  company_info: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAuthenticated, setUser } = useAuthStore()
  const { success, error: showError } = useToast()

  const { data: userData } = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => users.getMe(),
    enabled: isAuthenticated,
  })

  const {
    register,
    handleSubmit,
    reset,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    if (userData?.data) {
      reset({
        display_name: userData.data.display_name ?? '',
        korean_name: userData.data.korean_name ?? '',
        english_name: userData.data.english_name ?? '',
        phone_primary: userData.data.phone_primary ?? '',
        phone_secondary: userData.data.phone_secondary ?? '',
        postal_code: userData.data.postal_code ?? '',
        address: userData.data.address ?? '',
        company_info: userData.data.company_info ?? '',
      })
    }
  }, [reset, userData])

  const updateMutation = useMutation({
    mutationFn: (data: Partial<ProfileFormData>) => users.updateMe(data),
    onSuccess: (response) => {
      setUser(response.data)
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
      success('프로필이 업데이트되었습니다')
    },
    onError: () => {
      showError('프로필 업데이트에 실패했습니다')
    },
  })

  const onSubmit = (data: ProfileFormData) => {
    updateMutation.mutate(data)
  }

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) {
    return null
  }

  const user = userData?.data

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-gradient-to-br from-neon-blue to-neon-purple rounded-2xl">
          <User className="h-8 w-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">프로필</h1>
          <p className="text-sm text-muted-foreground">
            계정 정보를 관리하세요
          </p>
        </div>
      </div>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>계정 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">아이디</label>
              <Input value={user?.username || ''} disabled className="bg-muted" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                이메일
              </label>
              <Input value={user?.email || ''} disabled className="bg-muted" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Info */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>개인 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">표시 이름</label>
                <Input
                  {...register('display_name')}
                  placeholder="표시될 이름"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">한글 이름</label>
                <Input
                  {...register('korean_name')}
                  placeholder="한글 이름"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">영문 이름</label>
                <Input
                  {...register('english_name')}
                  placeholder="영문 이름"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  기본 연락처
                </label>
                <Input
                  {...register('phone_primary')}
                  placeholder="010-0000-0000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  보조 연락처
                </label>
                <Input
                  {...register('phone_secondary')}
                  placeholder="보조 연락처"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">우편번호</label>
                <Input
                  {...register('postal_code')}
                  placeholder="우편번호"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  주소
                </label>
                <Input
                  {...register('address')}
                  placeholder="주소"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  <Briefcase className="inline h-4 w-4 mr-1" />
                  회사/소속
                </label>
                <Input
                  {...register('company_info')}
                  placeholder="회사명 또는 소속"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button
                type="submit"
                variant="neon"
                isLoading={updateMutation.isPending}
              >
                저장하기
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
