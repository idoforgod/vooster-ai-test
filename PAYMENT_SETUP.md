# 토스페이먼츠 연동 가이드

## 개요

Workeasy는 토스페이먼츠의 결제위젯을 사용하여 구독 결제 기능을 제공합니다.

## 설정 방법

### 1. 토스페이먼츠 계정 설정

1. [토스페이먼츠 개발자센터](https://developers.tosspayments.com/)에 가입
2. 상점 생성 및 API 키 발급
3. 결제위젯 어드민에서 결제수단 설정

### 2. 환경 변수 설정

`.env.local` 파일에 다음 변수들을 추가하세요:

```bash
# 토스페이먼츠 설정
NEXT_PUBLIC_TOSS_CUSTOMER_KEY=your_customer_key_here
NEXT_PUBLIC_TOSS_WIDGET_VARIANT_KEY=DEFAULT

# 서버 사이드 (API 키)
TOSS_PAYMENTS_SECRET_KEY=your_secret_key_here
```

### 3. 결제위젯 어드민 설정

1. **결제수단 설정**
   - 신용/체크카드
   - 간편결제 (네이버페이, 카카오페이 등)
   - 가상계좌
   - 계좌이체

2. **디자인 커스터마이징**
   - 색상 테마 설정
   - 결제수단 레이아웃
   - 약관 설정

3. **약관 설정**
   - 결제 이용약관
   - 개인정보 처리방침
   - 마케팅 수신 동의 (선택)

## 구현된 기능

### 1. 결제위젯 컴포넌트

- **PaymentWidget**: 메인 결제 컴포넌트
- **usePaymentWidget**: 결제위젯 훅
- 결제수단 선택 및 약관 동의
- 실시간 결제 상태 관리

### 2. 결제 페이지

- **/payment**: 메인 결제 페이지
- **/payment/success**: 결제 성공 페이지
- **/payment/fail**: 결제 실패 페이지

### 3. 유틸리티 함수

- 주문 ID 생성
- 고객 키 생성
- 결제 금액 포맷팅
- 에러 메시지 매핑

## 사용 방법

### 1. 기본 결제 위젯 사용

```tsx
import { PaymentWidget } from '@/features/payment/components/PaymentWidget';

function MyComponent() {
  const handlePaymentSuccess = (result) => {
    console.log('결제 성공:', result);
  };

  const handlePaymentError = (error) => {
    console.log('결제 실패:', error);
  };

  return (
    <PaymentWidget
      amount={29000}
      orderName="Workeasy Pro 월 구독"
      onSuccess={handlePaymentSuccess}
      onError={handlePaymentError}
    />
  );
}
```

### 2. 커스텀 결제 위젯 훅 사용

```tsx
import { usePaymentWidget } from '@/features/payment/hooks/usePaymentWidget';

function MyComponent() {
  const {
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    isLoading,
    error,
  } = usePaymentWidget();

  useEffect(() => {
    renderPaymentMethods('#payment-method');
    renderAgreement('#agreement');
  }, []);

  const handlePayment = async () => {
    try {
      const result = await requestPayment({
        orderId: 'order_123',
        orderName: '상품명',
        amount: 10000,
      });
      console.log('결제 성공:', result);
    } catch (error) {
      console.log('결제 실패:', error);
    }
  };

  return (
    <div>
      <div id="payment-method"></div>
      <div id="agreement"></div>
      <button onClick={handlePayment}>결제하기</button>
    </div>
  );
}
```

## 테스트

### 1. 샌드박스 환경

- 테스트용 API 키 사용
- 실제 결제가 발생하지 않음
- 모든 결제수단 테스트 가능

### 2. 테스트 카드 정보

```
카드번호: 4111-1111-1111-1111
유효기간: 12/25
CVC: 123
```

### 3. 테스트 계좌이체

- 가상계좌 발급 후 입금 테스트
- 입금 확인 후 결제 완료

## 보안 고려사항

### 1. 클라이언트 사이드

- Customer Key는 공개 가능
- 민감한 정보는 서버에서 처리

### 2. 서버 사이드

- Secret Key는 절대 클라이언트에 노출하지 않음
- 결제 승인은 서버에서 처리
- 주문 검증 필수

### 3. 결제 검증

- 주문 금액 검증
- 중복 주문 방지
- 결제 상태 확인

## 에러 처리

### 1. 일반적인 에러 코드

- `INVALID_REQUEST`: 잘못된 요청
- `UNAUTHORIZED`: 인증 실패
- `PAYMENT_FAILED`: 결제 실패
- `CANCELED`: 결제 취소
- `ABORTED`: 결제 중단

### 2. 에러 처리 예시

```tsx
const handlePaymentError = (error) => {
  switch (error.code) {
    case 'PAYMENT_FAILED':
      // 결제 실패 처리
      break;
    case 'CANCELED':
      // 결제 취소 처리
      break;
    default:
      // 기타 에러 처리
      break;
  }
};
```

## 모니터링

### 1. 결제 로그

- 결제 시도/성공/실패 로그
- 에러 발생 시 상세 정보 기록
- 사용자 행동 분석

### 2. 알림 설정

- 결제 실패 시 즉시 알림
- 정기적인 결제 상태 리포트
- 이상 거래 탐지

## 추가 기능

### 1. 구독 관리

- 정기 결제 설정
- 구독 취소/일시정지
- 결제 수단 변경

### 2. 환불 처리

- 부분 환불 지원
- 전체 환불 처리
- 환불 사유 관리

### 3. 정산 관리

- 일별/월별 정산 리포트
- 수수료 계산
- 세금 처리

## 문의 및 지원

- 토스페이먼츠 기술 지원: [developers.tosspayments.com](https://developers.tosspayments.com/)
- Workeasy 개발팀: [support@workeasy.com](mailto:support@workeasy.com)

## 참고 자료

- [토스페이먼츠 결제위젯 가이드](https://docs.tosspayments.com/guides/payment-widget)
- [토스페이먼츠 API 문서](https://docs.tosspayments.com/reference)
- [결제위젯 어드민 가이드](https://docs.tosspayments.com/guides/payment-widget/admin)
