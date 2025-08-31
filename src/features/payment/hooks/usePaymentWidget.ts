'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import type { PaymentRequest, PaymentResult, PaymentWidgetConfig } from '../types';
import { generateCustomerKey, validatePaymentRequest, getErrorMessage } from '../utils';

declare global {
  interface Window {
    TossPayments: any;
  }
}

export function usePaymentWidget(config?: PaymentWidgetConfig) {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const [widget, setWidget] = useState<any>(null);
  const [paymentMethodWidget, setPaymentMethodWidget] = useState<any>(null);
  const [agreementWidget, setAgreementWidget] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [agreements, setAgreements] = useState({
    terms: false,
    privacy: false,
    marketing: false,
  });

  // 토스페이먼츠 SDK 로드 확인
  useEffect(() => {
    const checkSDK = () => {
      if (typeof window === 'undefined') {
        return;
      }

      if (window.TossPayments) {
        console.log('TossPayments SDK is available');
        setError(null);
      } else {
        console.log('TossPayments SDK not yet loaded, waiting...');
        // SDK가 로드될 때까지 대기
        setTimeout(checkSDK, 100);
      }
    };

    checkSDK();
  }, []);

  // 결제위젯 초기화
  useEffect(() => {
    const initializeWidget = () => {
      if (!window.TossPayments || !user) {
        return;
      }

      try {
        console.log('Initializing payment widget...');
        const customerKey = config?.customerKey || generateCustomerKey(user.id);
        console.log('Customer key:', customerKey);
        
        const paymentWidget = window.TossPayments.widgets({
          customerKey,
          brandpay: config?.brandpay,
        });

        console.log('Payment widget initialized:', paymentWidget);
        setWidget(paymentWidget);
        setError(null);
        setIsInitializing(false);
      } catch (err) {
        console.error('Failed to initialize payment widget:', err);
        setError('결제위젯 초기화에 실패했습니다.');
      }
    };

    // SDK가 로드될 때까지 대기
    if (!window.TossPayments) {
      const checkSDK = () => {
        if (window.TossPayments) {
          initializeWidget();
        } else {
          setTimeout(checkSDK, 100);
        }
      };
      checkSDK();
    } else {
      initializeWidget();
    }
  }, [user, config]);

  // 결제수단 렌더링
  const renderPaymentMethods = useCallback(async (selector: string) => {
    if (!widget) {
      console.log('Widget not ready yet, skipping render');
      return;
    }

    try {
      console.log('Rendering payment methods to:', selector);
      setIsLoading(true);
      setError(null);

      const paymentMethodWidget = await widget.renderPaymentMethods({
        selector,
        variantKey: config?.variantKey || 'DEFAULT',
      });

      console.log('Payment method widget rendered:', paymentMethodWidget);
      setPaymentMethodWidget(paymentMethodWidget);

      // 결제수단 선택 이벤트 리스너
      paymentMethodWidget.on('paymentMethodChange', (selectedPaymentMethod: any) => {
        console.log('Payment method changed:', selectedPaymentMethod);
        setSelectedPaymentMethod(selectedPaymentMethod.method);
      });

    } catch (err) {
      console.error('Failed to render payment methods:', err);
      setError('결제수단 렌더링에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [widget, config?.variantKey]);

  // 약관 렌더링
  const renderAgreement = useCallback(async (selector: string) => {
    if (!widget) {
      console.log('Widget not ready yet, skipping agreement render');
      return;
    }

    try {
      console.log('Rendering agreement to:', selector);
      setIsLoading(true);
      setError(null);

      const agreementWidget = await widget.renderAgreement({
        selector,
        variantKey: config?.variantKey || 'DEFAULT',
      });

      console.log('Agreement widget rendered:', agreementWidget);
      setAgreementWidget(agreementWidget);

      // 약관 동의 이벤트 리스너
      agreementWidget.on('agreementChange', (agreement: any) => {
        console.log('Agreement changed:', agreement);
        setAgreements({
          terms: agreement.terms,
          privacy: agreement.privacy,
          marketing: agreement.marketing || false,
        });
      });

    } catch (err) {
      console.error('Failed to render agreement:', err);
      setError('약관 렌더링에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [widget, config?.variantKey]);

  // 결제 요청
  const requestPayment = useCallback(async (request: PaymentRequest): Promise<PaymentResult> => {
    if (!widget) {
      throw new Error('결제위젯이 초기화되지 않았습니다.');
    }

    if (!validatePaymentRequest(request)) {
      throw new Error('잘못된 결제 요청입니다.');
    }

    if (!agreements.terms || !agreements.privacy) {
      throw new Error('필수 약관에 동의해주세요.');
    }

    try {
      setIsLoading(true);
      setError(null);

      const result = await widget.requestPayment({
        orderId: request.orderId,
        orderName: request.orderName,
        customerEmail: request.customerEmail || profile?.email,
        customerName: request.customerName || profile?.full_name,
        customerMobilePhone: request.customerMobilePhone,
        successUrl: request.successUrl,
        failUrl: request.failUrl,
        windowTarget: request.windowTarget,
        metadata: request.metadata,
      });

      return result;
    } catch (err: any) {
      const errorMessage = getErrorMessage(err.code || 'UNKNOWN_ERROR');
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [widget, agreements, profile]);

  // 위젯 정리
  const destroy = useCallback(() => {
    if (paymentMethodWidget) {
      paymentMethodWidget.destroy();
      setPaymentMethodWidget(null);
    }
    
    if (agreementWidget) {
      agreementWidget.destroy();
      setAgreementWidget(null);
    }
  }, [paymentMethodWidget, agreementWidget]);

  // 선택된 결제수단 가져오기
  const getSelectedPaymentMethod = useCallback(() => {
    if (!paymentMethodWidget) {
      return null;
    }
    
    try {
      return paymentMethodWidget.getSelectedPaymentMethod();
    } catch (err) {
      return null;
    }
  }, [paymentMethodWidget]);

  return {
    widget,
    paymentMethodWidget,
    agreementWidget,
    isLoading,
    isInitializing,
    error,
    selectedPaymentMethod,
    agreements,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    destroy,
    getSelectedPaymentMethod,
  };
}
