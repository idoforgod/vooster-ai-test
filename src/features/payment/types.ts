export interface PaymentRequest {
  orderId: string;
  orderName: string;
  customerEmail?: string;
  customerName?: string;
  customerMobilePhone?: string;
  amount: number;
  successUrl?: string;
  failUrl?: string;
  windowTarget?: 'self' | 'iframe';
  metadata?: Record<string, string>;
}

export interface PaymentResult {
  paymentType: 'NORMAL' | 'BRANDPAY';
  paymentKey: string;
  orderId: string;
  amount: {
    value: number;
    currency: string;
  };
}

export interface PaymentWidgetConfig {
  customerKey: string;
  variantKey?: string;
}

export interface PaymentMethod {
  method: string;
  label: string;
  description?: string;
}

export interface PaymentAgreement {
  terms: boolean;
  privacy: boolean;
  marketing?: boolean;
}

export type PaymentStatus = 
  | 'READY' 
  | 'IN_PROGRESS' 
  | 'DONE' 
  | 'CANCELED' 
  | 'ABORTED' 
  | 'FAILED';

export interface PaymentError {
  code: string;
  message: string;
  orderId?: string;
}
