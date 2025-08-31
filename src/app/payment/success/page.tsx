'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowLeft, Home, Receipt } from 'lucide-react';
import Link from 'next/link';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [paymentInfo, setPaymentInfo] = useState<any>(null);

  useEffect(() => {
    const orderId = searchParams.get('orderId');
    const paymentKey = searchParams.get('paymentKey');
    const amount = searchParams.get('amount');

    if (orderId && paymentKey && amount) {
      setPaymentInfo({
        orderId,
        paymentKey,
        amount: parseInt(amount),
      });
    }
  }, [searchParams]);

  if (!paymentInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">결제 정보를 불러오는 중...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-green-600">
            결제가 완료되었습니다!
          </CardTitle>
          <CardDescription>
            안전하게 결제가 처리되었습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 결제 정보 */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">주문번호</span>
              <span className="text-sm font-mono">{paymentInfo.orderId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">결제 금액</span>
              <span className="text-lg font-semibold text-[#FF6B2C]">
                {paymentInfo.amount.toLocaleString()}원
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">결제 상태</span>
              <Badge variant="default" className="bg-green-100 text-green-800">
                결제 완료
              </Badge>
            </div>
          </div>

          {/* 안내 메시지 */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              결제 내역은 이메일로도 발송되었습니다.
              <br />
              문의사항이 있으시면 고객센터로 연락해주세요.
            </p>
          </div>

          {/* 액션 버튼 */}
          <div className="space-y-3">
            <Button asChild className="w-full bg-[#FF6B2C] hover:bg-[#e35f27]">
              <Link href="/" className="flex items-center justify-center gap-2">
                <Home className="w-4 h-4" />
                홈으로 돌아가기
              </Link>
            </Button>
            
            <Button variant="outline" asChild className="w-full">
              <Link href="/schedule/calendar" className="flex items-center justify-center gap-2">
                <Receipt className="w-4 h-4" />
                스케줄 확인하기
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
