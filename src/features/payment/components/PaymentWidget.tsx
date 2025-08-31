'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { usePaymentWidget } from '../hooks/usePaymentWidget';
import { generateOrderId, formatAmount, getSuccessUrl, getFailUrl } from '../utils';
import type { PaymentRequest } from '../types';
import { CreditCard, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface PaymentWidgetProps {
  amount: number;
  orderName: string;
  onSuccess?: (result: any) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
  className?: string;
}

export function PaymentWidget({
  amount,
  orderName,
  onSuccess,
  onError,
  onCancel,
  className = '',
}: PaymentWidgetProps) {
  const [orderId] = useState(() => generateOrderId());
  const [isProcessing, setIsProcessing] = useState(false);
  
  const {
    isLoading,
    isInitializing,
    error,
    selectedPaymentMethod,
    agreements,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    destroy,
  } = usePaymentWidget();

  // 결제수단 렌더링
  useEffect(() => {
    if (!isInitializing && !isLoading) {
      console.log('Rendering payment methods...');
      renderPaymentMethods('#payment-method');
    }
  }, [renderPaymentMethods, isInitializing, isLoading]);

  // 약관 렌더링
  useEffect(() => {
    if (!isInitializing && !isLoading) {
      console.log('Rendering agreement...');
      renderAgreement('#agreement');
    }
  }, [renderAgreement, isInitializing, isLoading]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      destroy();
    };
  }, [destroy]);

  // 결제 처리
  const handlePayment = async () => {
    console.log('Payment button clicked');
    console.log('Selected payment method:', selectedPaymentMethod);
    console.log('Agreements:', agreements);
    
    if (!selectedPaymentMethod) {
      console.log('No payment method selected');
      onError?.('결제수단을 선택해주세요.');
      return;
    }

    if (!agreements.terms || !agreements.privacy) {
      console.log('Required agreements not accepted');
      onError?.('필수 약관에 동의해주세요.');
      return;
    }

    console.log('Starting payment process...');
    setIsProcessing(true);

    try {
      const paymentRequest: PaymentRequest = {
        orderId,
        orderName,
        amount,
        successUrl: getSuccessUrl(orderId),
        failUrl: getFailUrl(orderId),
        windowTarget: 'self',
        metadata: {
          userId: 'user_id', // 실제 사용자 ID로 교체
          productType: 'subscription',
        },
      };

      console.log('Payment request:', paymentRequest);
      const result = await requestPayment(paymentRequest);
      console.log('Payment result:', result);
      onSuccess?.(result);
    } catch (err: any) {
      console.error('Payment error:', err);
      onError?.(err.message || '결제 처리 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  const canProceed = selectedPaymentMethod && agreements.terms && agreements.privacy && !isProcessing;
  
  // 디버깅을 위한 상태 로깅
  useEffect(() => {
    console.log('Payment widget state:', {
      selectedPaymentMethod,
      agreements,
      isProcessing,
      canProceed,
      isLoading,
      isInitializing,
      error
    });
  }, [selectedPaymentMethod, agreements, isProcessing, canProceed, isLoading, isInitializing, error]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 주문 정보 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#FF6B2C]" />
            결제 정보
          </CardTitle>
          <CardDescription>
            주문 정보를 확인하고 결제를 진행해주세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">주문번호</span>
            <span className="text-sm font-mono">{orderId}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">상품명</span>
            <span className="text-sm">{orderName}</span>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">결제 금액</span>
            <span className="text-xl font-bold text-[#FF6B2C]">
              {formatAmount(amount)}원
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 결제수단 선택 */}
      <Card>
        <CardHeader>
          <CardTitle>결제수단 선택</CardTitle>
          <CardDescription>
            원하시는 결제수단을 선택해주세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div id="payment-method" className="min-h-[200px]">
            {(isInitializing || isLoading) && (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-6 h-6 animate-spin text-[#FF6B2C]" />
                <span className="ml-2 text-sm text-gray-600">
                  {isInitializing ? '결제위젯을 초기화하는 중...' : '결제수단을 불러오는 중...'}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 약관 동의 */}
      <Card>
        <CardHeader>
          <CardTitle>약관 동의</CardTitle>
          <CardDescription>
            결제 진행을 위해 아래 약관에 동의해주세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div id="agreement" className="min-h-[100px]">
            {(isInitializing || isLoading) && (
              <div className="flex items-center justify-center h-16">
                <Loader2 className="w-4 h-4 animate-spin text-[#FF6B2C]" />
                <span className="ml-2 text-sm text-gray-600">
                  {isInitializing ? '결제위젯을 초기화하는 중...' : '약관을 불러오는 중...'}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 에러 메시지 */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* 디버깅 정보 */}
      <div className="bg-gray-50 p-4 rounded-lg text-sm">
        <h4 className="font-semibold mb-2">디버깅 정보</h4>
        <div className="space-y-1 text-xs">
          <div>결제수단 선택: {selectedPaymentMethod ? '✅' : '❌'}</div>
          <div>이용약관 동의: {agreements.terms ? '✅' : '❌'}</div>
          <div>개인정보 동의: {agreements.privacy ? '✅' : '❌'}</div>
          <div>초기화 중: {isInitializing ? '✅' : '❌'}</div>
          <div>로딩 중: {isLoading ? '✅' : '❌'}</div>
          <div>처리 중: {isProcessing ? '✅' : '❌'}</div>
          <div>결제 가능: {canProceed ? '✅' : '❌'}</div>
        </div>
      </div>

      {/* 결제 버튼 */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1"
        >
          취소
        </Button>
        <Button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Button clicked, canProceed:', canProceed);
            if (canProceed) {
              handlePayment();
            }
          }}
          disabled={!canProceed}
          className="flex-1 bg-[#FF6B2C] hover:bg-[#e35f27]"
          type="button"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              결제 처리 중...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              {formatAmount(amount)}원 결제하기
            </>
          )}
        </Button>
      </div>

      {/* 결제 진행 상태 */}
      {isProcessing && (
        <Alert>
          <Loader2 className="h-4 w-4 animate-spin" />
          <AlertDescription>
            결제창이 열리고 있습니다. 잠시만 기다려주세요...
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
