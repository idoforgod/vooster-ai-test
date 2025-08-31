'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Building2, MapPin, Phone, Clock, Users, ArrowRight, CheckCircle } from 'lucide-react';

const storeSchema = z.object({
  name: z.string().min(2, '매장명은 2자 이상이어야 합니다').max(100, '매장명은 100자 이하여야 합니다'),
  address: z.string().min(5, '주소를 입력해주세요').max(200, '주소가 너무 깁니다'),
  phone: z.string().min(10, '올바른 전화번호를 입력해주세요').max(15, '전화번호가 너무 깁니다'),
  description: z.string().max(500, '설명은 500자 이하여야 합니다').optional(),
  business_hours: z.string().max(100, '영업시간이 너무 깁니다').optional(),
});

type StoreFormValues = z.infer<typeof storeSchema>;

export default function OnboardingStorePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: '',
      address: '',
      phone: '',
      description: '',
      business_hours: '',
    },
  });

  useEffect(() => {
    if (!user) {
      router.replace('/auth/login');
      return;
    }

          if (profile?.store_id) {
        router.replace('/schedule/calendar');
        return;
      }

          if (profile && profile.role !== 'manager') {
        router.replace('/schedule/calendar');
        return;
      }
  }, [user, profile, router]);

  async function onSubmit(values: StoreFormValues) {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/stores/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: '매장 생성 실패',
          description: data.error || '매장 생성 중 오류가 발생했습니다.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: '매장 생성 완료!',
        description: `${values.name} 매장이 성공적으로 생성되었습니다.`,
      });

      // 잠시 후 스케줄로 이동
      setTimeout(() => {
        router.replace('/schedule/calendar');
      }, 1500);

    } catch (error) {
      console.error('Store creation error:', error);
      toast({
        title: '네트워크 오류',
        description: '잠시 후 다시 시도해주세요.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  // 로딩 상태
  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2C] mx-auto mb-4"></div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-teal-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#FF6B2C] rounded-full mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">매장 설정</h1>
          <p className="text-lg text-gray-600">
            Workeasy와 함께 매장을 관리하기 위한 기본 정보를 입력해주세요
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#FF6B2C]" />
                매장 정보 입력
              </CardTitle>
              <CardDescription>
                매장의 기본 정보를 입력하여 Workeasy 서비스를 시작하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    매장명 *
                  </Label>
                  <Input
                    id="name"
                    placeholder="예: 스타벅스 강남점"
                    {...form.register('name')}
                    className="h-12"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    주소 *
                  </Label>
                  <Input
                    id="address"
                    placeholder="예: 서울시 강남구 테헤란로 123"
                    {...form.register('address')}
                    className="h-12"
                  />
                  {form.formState.errors.address && (
                    <p className="text-sm text-red-600">{form.formState.errors.address.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    연락처 *
                  </Label>
                  <Input
                    id="phone"
                    placeholder="예: 02-1234-5678"
                    {...form.register('phone')}
                    className="h-12"
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-600">{form.formState.errors.phone.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="business_hours" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    영업시간
                  </Label>
                  <Input
                    id="business_hours"
                    placeholder="예: 09:00 - 22:00"
                    {...form.register('business_hours')}
                    className="h-12"
                  />
                  {form.formState.errors.business_hours && (
                    <p className="text-sm text-red-600">{form.formState.errors.business_hours.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">매장 설명</Label>
                  <Textarea
                    id="description"
                    placeholder="매장에 대한 간단한 설명을 입력해주세요"
                    {...form.register('description')}
                    rows={3}
                  />
                  {form.formState.errors.description && (
                    <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 bg-[#FF6B2C] hover:bg-[#e35f27] text-white font-medium"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      매장 생성 중...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      매장 생성하기
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Info Card */}
          <div className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#15C5B3]" />
                  Workeasy 시작하기
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-[#FF6B2C] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">매장 정보 입력</h4>
                    <p className="text-sm text-gray-600">매장의 기본 정보를 입력해주세요</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-[#15C5B3] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">직원 초대</h4>
                    <p className="text-sm text-gray-600">알바생들을 초대하여 함께 사용하세요</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-[#C8E651] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-bold">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">스케줄 관리</h4>
                    <p className="text-sm text-gray-600">직관적인 스케줄 관리로 효율적인 운영</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#15C5B3]" />
                  매장 관리 기능
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-[#FF6B2C] rounded-full"></div>
                  <span>직원 스케줄 관리</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-[#15C5B3] rounded-full"></div>
                  <span>교대 요청 승인/거절</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-[#C8E651] rounded-full"></div>
                  <span>실시간 채팅</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-[#F59E0B] rounded-full"></div>
                  <span>교육 자료 관리</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


