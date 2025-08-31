import type { PaymentRequest, PaymentResult } from './types';

// 주문 ID 생성
export function generateOrderId(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 15);
  return `order_${timestamp}_${random}`;
}

// 고객 키 생성 (UUID 기반)
export function generateCustomerKey(userId?: string): string {
  if (userId) {
    return `customer_${userId}_${Date.now()}`;
  }
  
  // UUID v4 생성
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// 결제 금액 포맷팅
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount);
}

// 결제 요청 데이터 검증
export function validatePaymentRequest(request: PaymentRequest): boolean {
  if (!request.orderId || request.orderId.length < 6 || request.orderId.length > 64) {
    return false;
  }
  
  if (!request.orderName || request.orderName.length > 100) {
    return false;
  }
  
  if (request.amount <= 0) {
    return false;
  }
  
  if (request.customerEmail && request.customerEmail.length > 100) {
    return false;
  }
  
  if (request.customerName && request.customerName.length > 100) {
    return false;
  }
  
  if (request.customerMobilePhone && !/^\d{8,15}$/.test(request.customerMobilePhone)) {
    return false;
  }
  
  return true;
}

// 결제 결과 검증
export function validatePaymentResult(result: PaymentResult): boolean {
  if (!result.paymentKey || !result.orderId || !result.amount) {
    return false;
  }
  
  if (result.amount.value <= 0) {
    return false;
  }
  
  return true;
}

// 에러 메시지 매핑
export function getErrorMessage(errorCode: string): string {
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
  
  return errorMessages[errorCode] || '결제 중 오류가 발생했습니다.';
}

// 결제 상태에 따른 메시지
export function getStatusMessage(status: string): string {
  const statusMessages: Record<string, string> = {
    'READY': '결제 준비 중',
    'IN_PROGRESS': '결제 진행 중',
    'DONE': '결제 완료',
    'CANCELED': '결제 취소',
    'ABORTED': '결제 중단',
    'FAILED': '결제 실패',
  };
  
  return statusMessages[status] || '알 수 없는 상태';
}

// 결제 성공 URL 생성
export function getSuccessUrl(orderId: string): string {
  return `${window.location.origin}/payment/success?orderId=${orderId}`;
}

// 결제 실패 URL 생성
export function getFailUrl(orderId: string): string {
  return `${window.location.origin}/payment/fail?orderId=${orderId}`;
}
