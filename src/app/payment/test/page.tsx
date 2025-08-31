'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePaymentWidget } from '@/features/payment/hooks/usePaymentWidget';
import { generateOrderId, formatAmount } from '@/features/payment/utils';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function PaymentTestPage() {
  const [testResult, setTestResult] = useState<string>('');
  const [isTesting, setIsTesting] = useState(false);

  const {
    widget,
    isLoading,
    error,
    selectedPaymentMethod,
    agreements,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
  } = usePaymentWidget();

  const testSDKLoad = () => {
    setTestResult('');
    setIsTesting(true);
    
    setTimeout(() => {
      if (typeof window !== 'undefined' && window.TossPayments) {
        setTestResult('✅ 토스페이먼츠 SDK가 성공적으로 로드되었습니다.');
      } else {
        setTestResult('❌ 토스페이먼츠 SDK 로드에 실패했습니다.');
      }
      setIsTesting(false);
    }, 1000);
  };

  const testWidgetInit = () => {
    setTestResult('');
    setIsTesting(true);
    
    setTimeout(() => {
      if (widget) {
        setTestResult('✅ 결제위젯이 성공적으로 초기화되었습니다.');
      } else {
        setTestResult('❌ 결제위젯 초기화에 실패했습니다.');
      }
      setIsTesting(false);
    }, 1000);
  };

  const testPaymentRequest = async () => {
    setTestResult('');
    setIsTesting(true);
    
    try {
      const testRequest = {
        orderId: generateOrderId(),
        orderName: '테스트 결제',
        amount: 1000,
        successUrl: window.location.origin + '/payment/success',
        failUrl: window.location.origin + '/payment/fail',
      };
      
      const result = await requestPayment(testRequest);
      setTestResult(`✅ 결제 요청 성공: ${JSON.stringify(result, null, 2)}`);
    } catch (err: any) {
      setTestResult(`❌ 결제 요청 실패: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>토스페이먼츠 결제 테스트</CardTitle>
            <CardDescription>
              결제 기능의 각 단계를 테스트할 수 있습니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* SDK 로드 테스트 */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-semibold">1. SDK 로드 테스트</h3>
                <p className="text-sm text-gray-600">토스페이먼츠 SDK가 제대로 로드되었는지 확인</p>
              </div>
              <Button onClick={testSDKLoad} disabled={isTesting}>
                {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : '테스트'}
              </Button>
            </div>

            {/* 위젯 초기화 테스트 */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-semibold">2. 위젯 초기화 테스트</h3>
                <p className="text-sm text-gray-600">결제위젯이 제대로 초기화되었는지 확인</p>
              </div>
              <Button onClick={testWidgetInit} disabled={isTesting}>
                {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : '테스트'}
              </Button>
            </div>

            {/* 결제 요청 테스트 */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-semibold">3. 결제 요청 테스트</h3>
                <p className="text-sm text-gray-600">실제 결제 요청을 테스트 (1,000원)</p>
              </div>
              <Button onClick={testPaymentRequest} disabled={isTesting}>
                {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : '테스트'}
              </Button>
            </div>

            {/* 현재 상태 표시 */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold mb-2">현재 상태</h3>
              <div className="space-y-1 text-sm">
                <div>SDK 로드: {typeof window !== 'undefined' && window.TossPayments ? '✅' : '❌'}</div>
                <div>위젯 초기화: {widget ? '✅' : '❌'}</div>
                <div>로딩 중: {isLoading ? '✅' : '❌'}</div>
                <div>결제수단 선택: {selectedPaymentMethod ? '✅' : '❌'}</div>
                <div>약관 동의: {agreements.terms && agreements.privacy ? '✅' : '❌'}</div>
              </div>
            </div>

            {/* 에러 표시 */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* 테스트 결과 */}
            {testResult && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <pre className="whitespace-pre-wrap text-xs">{testResult}</pre>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* 결제수단 렌더링 테스트 */}
        <Card>
          <CardHeader>
            <CardTitle>결제수단 렌더링 테스트</CardTitle>
            <CardDescription>
              결제수단과 약관 UI를 렌더링합니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div id="payment-method-test" className="min-h-[200px] border rounded-lg p-4">
              <p className="text-gray-500 text-center">결제수단이 여기에 렌더링됩니다</p>
            </div>
            <div id="agreement-test" className="min-h-[100px] border rounded-lg p-4">
              <p className="text-gray-500 text-center">약관이 여기에 렌더링됩니다</p>
            </div>
            <Button
              onClick={() => {
                renderPaymentMethods('#payment-method-test');
                renderAgreement('#agreement-test');
              }}
              disabled={!widget}
            >
              렌더링 시작
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
