import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Workeasy — 교대근무 걱정 없는 매장 운영',
  description: '작고 바쁜 매장을 위한 스케줄·교대·소통을 한 번에 해결하는 모바일 중심 스케줄 SaaS',
  keywords: ['매장 운영', '스케줄 관리', '교대 요청', '알바 관리', '근무표', 'PWA'],
  authors: [{ name: 'Workeasy Team' }],
  creator: 'Workeasy',
  publisher: 'Workeasy',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Workeasy — 교대근무 걱정 없는 매장 운영',
    description: '작고 바쁜 매장을 위한 스케줄·교대·소통을 한 번에 해결하는 모바일 중심 스케줄 SaaS',
    url: '/',
    siteName: 'Workeasy',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Workeasy - 교대근무 걱정 없는 매장 운영',
      },
    ],
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Workeasy — 교대근무 걱정 없는 매장 운영',
    description: '작고 바쁜 매장을 위한 스케줄·교대·소통을 한 번에 해결하는 모바일 중심 스케줄 SaaS',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Workeasy',
              description: '교대근무 걱정 없는 매장 운영의 표준 도구',
              url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
              logo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/logo.png`,
              sameAs: [
                'https://twitter.com/workeasy',
                'https://facebook.com/workeasy',
              ],
              contactPoint: {
                '@type': 'ContactPoint',
                telephone: '+82-2-1234-5678',
                contactType: 'customer service',
                availableLanguage: 'Korean',
              },
            }),
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}