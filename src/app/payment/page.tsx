'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PaymentWidget } from '@/features/payment/components/PaymentWidget';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, ArrowLeft, Package } from 'lucide-react';
import Link from 'next/link';

export default function PaymentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [showPayment, setShowPayment] = useState(false);

  // 구독 플랜 정보 (실제로는 API에서 가져올 수 있음)
  const subscriptionPlan = {
    name: 'Workeasy Pro',
    description: '무제한 스케줄 관리 및 고급 기능',
    price: 29000,
    features: [
      '무제한 직원 관리',
      '고급 스케줄링 기능',
      '실시간 알림',
      '데이터 백업',
      '우선 고객 지원',
    ],
  };

  const handlePaymentSuccess = (result: any) => {
    toast({
      title: '결제 성공!',
      description: '구독이 성공적으로 활성화되었습니다.',
    });
    
    // 성공 페이지로 리다이렉트
    router.push(`/payment/success?orderId=${result.orderId}&paymentKey=${result.paymentKey}&amount=${result.amount.value}`);
  };

  const handlePaymentError = (error: string) => {
    toast({
      title: '결제 실패',
      description: error,
      variant: 'destructive',
    });
  };

  const handleCancel = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4">
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              뒤로 가기
            </Link>
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              구독 결제
            </h1>
            <p className="text-gray-600">
              Workeasy Pro로 더 나은 스케줄 관리를 경험해보세요
            </p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* 구독 플랜 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#FF6B2C]" />
                  {subscriptionPlan.name}
                </CardTitle>
                <CardDescription>
                  {subscriptionPlan.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 가격 */}
                <div className="text-center">
                  <div className="text-4xl font-bold text-[#FF6B2C] mb-2">
                    ₩{subscriptionPlan.price.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">월 구독료</div>
                </div>

                {/* 기능 목록 */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">포함 기능</h3>
                  <ul className="space-y-2">
                    {subscriptionPlan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-[#15C5B3] rounded-full"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 안내사항 */}
                <Alert>
                  <CreditCard className="h-4 w-4" />
                  <AlertDescription>
                    구독은 언제든지 취소할 수 있으며, 취소 시 다음 결제일부터 적용됩니다.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* 결제 위젯 */}
            <div>
              {!showPayment ? (
                <Card>
                  <CardHeader>
                    <CardTitle>결제 진행</CardTitle>
                    <CardDescription>
                      아래 버튼을 클릭하여 결제를 진행하세요.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => setShowPayment(true)}
                      className="w-full bg-[#FF6B2C] hover:bg-[#e35f27] h-12 text-lg"
                    >
                      ₩{subscriptionPlan.price.toLocaleString()} 결제하기
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <PaymentWidget
                  amount={subscriptionPlan.price}
                  orderName={`${subscriptionPlan.name} 월 구독`}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                  onCancel={handleCancel}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
