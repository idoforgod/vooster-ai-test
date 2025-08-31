'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { XCircle, ArrowLeft, Home, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function PaymentFailPage() {
  const searchParams = useSearchParams();
  const [errorInfo, setErrorInfo] = useState<any>(null);

  useEffect(() => {
    const orderId = searchParams.get('orderId');
    const code = searchParams.get('code');
    const message = searchParams.get('message');

    if (orderId) {
      setErrorInfo({
        orderId,
        code: code || 'UNKNOWN_ERROR',
        message: message || '알 수 없는 오류가 발생했습니다.',
      });
    }
  }, [searchParams]);

  if (!errorInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">오류 정보를 불러오는 중...</h1>
        </div>
      </div>
    );
  }

  const getErrorMessage = (code: string) => {
    const errorMessages: Record<string, string> = {
      'INVALID_REQUEST': '잘못된 요청입니다.',
      'UNAUTHORIZED': '인증에 실패했습니다.',
      'FORBIDDEN': '접근이 거부되었습니다.',
      'NOT_FOUND': '결제 정보를 찾을 수 없습니다.',
      'PAYMENT_FAILED': '결제에 실패했습니다.',
      'CANCELED': '결제가 취소되었습니다.',
      'ABORTED': '결제가 중단되었습니다.',
      'INVALID_AMOUNT': '잘못된 결제 금액입니다.',
      'INVALID_ORDER_ID': '잘못된 주문 번호입니다.',
      'DUPLICATE_ORDER_ID': '중복된 주문 번호입니다.',
      'INVALID_CUSTOMER_KEY': '잘못된 고객 키입니다.',
      'NETWORK_ERROR': '네트워크 오류가 발생했습니다.',
      'TIMEOUT': '요청 시간이 초과되었습니다.',
      'UNKNOWN_ERROR': '알 수 없는 오류가 발생했습니다.',
    };
    
    return errorMessages[code] || '결제 중 오류가 발생했습니다.';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-red-600">
            결제에 실패했습니다
          </CardTitle>
          <CardDescription>
            결제 처리 중 문제가 발생했습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 오류 정보 */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">주문번호</span>
              <span className="text-sm font-mono">{errorInfo.orderId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">오류 코드</span>
              <Badge variant="destructive" className="text-xs">
                {errorInfo.code}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">결제 상태</span>
              <Badge variant="destructive">
                결제 실패
              </Badge>
            </div>
          </div>

          {/* 오류 메시지 */}
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>
              {getErrorMessage(errorInfo.code)}
            </AlertDescription>
          </Alert>

          {/* 안내 메시지 */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-yellow-800">
              결제가 실패했지만 주문은 보존됩니다.
              <br />
              다시 시도하거나 다른 결제수단을 이용해주세요.
            </p>
          </div>

          {/* 액션 버튼 */}
          <div className="space-y-3">
            <Button asChild className="w-full bg-[#FF6B2C] hover:bg-[#e35f27]">
              <Link href="/payment" className="flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4" />
                다시 시도하기
              </Link>
            </Button>
            
            <Button variant="outline" asChild className="w-full">
              <Link href="/" className="flex items-center justify-center gap-2">
                <Home className="w-4 h-4" />
                홈으로 돌아가기
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
