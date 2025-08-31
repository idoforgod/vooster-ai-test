import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import { AppNavigation } from '@/components/navigation/AppNavigation';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Workeasy - 교대근무 걱정 없는 매장 운영',
  description: '작고 바쁜 매장에서 알바생 근무표 작성·교대·소통을 한 번에 해결하는 모바일 중심 스케줄 SaaS',
  keywords: '스케줄, 교대, 알바, 매장, 근무표, PWA',
  authors: [{ name: 'Workeasy Team' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#FF6B2C',
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning lang="ko">
      <head>
        <script
          src="https://js.tosspayments.com/v1/payment-widget"
          async
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <AppNavigation />
          <main className="pb-16 md:pb-0">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
