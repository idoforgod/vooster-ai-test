'use client';

import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { getSiteUrl } from '@/lib/site-url';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export function Footer() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const supabase = createClient();

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getSiteUrl('/auth/callback'),
        },
      });
      if (error) throw error;
    } catch (error) {
      toast({
        title: '로그인 오류',
        description: 'Google 로그인 중 오류가 발생했습니다. 다시 시도해주세요.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-gray-900 text-white">
      {/* CTA Section */}
      <div className="bg-gradient-to-r from-[#FF6B2C] to-[#15C5B3] py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            지금 시작해보세요
          </h2>
          <p className="text-xl mb-8 opacity-90">
            교대근무 걱정 없는 매장 운영을 경험해보세요
          </p>
          <Button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="bg-white text-[#FF6B2C] hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
          >
            {isLoading ? '로그인 중...' : '무료로 시작하기'}
          </Button>
        </div>
      </div>

      {/* Footer Links */}
      <div className="py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-[#FF6B2C]">Workeasy</h3>
              <p className="text-gray-400 leading-relaxed">
                교대근무 걱정 없는 매장 운영의 표준 도구
              </p>
            </div>

            {/* Product */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">제품</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#features" className="hover:text-white transition-colors">기능</Link></li>
                <li><Link href="#how" className="hover:text-white transition-colors">사용법</Link></li>
                <li><Link href="#faq" className="hover:text-white transition-colors">FAQ</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">회사</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">회사소개</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">문의하기</Link></li>
                <li><Link href="/careers" className="hover:text-white transition-colors">채용</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">법적 고지</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/terms" className="hover:text-white transition-colors">이용약관</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">개인정보처리방침</Link></li>
                <li><Link href="/cookies" className="hover:text-white transition-colors">쿠키 정책</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-800 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-400">
          <p>&copy; 2024 Workeasy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
