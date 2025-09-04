'use client';

import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { getSiteUrl } from '@/lib/site-url';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export function HeroSection() {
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

  const handleKakaoLogin = () => {
    toast({
      title: '준비 중',
      description: '카카오 로그인은 곧 제공됩니다.',
    });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-teal-50 px-4 py-20">
      <div className="max-w-6xl mx-auto text-center">
        {/* Skip to content link for accessibility */}
        <a 
          href="#features" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-white px-4 py-2 rounded-md shadow-lg z-50"
        >
          본문으로 건너뛰기
        </a>

        <div className="space-y-8">
          {/* Hero Title */}
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
              교대근무 걱정 없는
              <br />
              <span className="text-[#FF6B2C]">매장 운영</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
              작고 바쁜 매장을 위한 스케줄·교대·소통을 한 번에 해결하는 
              <br className="hidden md:block" />
              모바일 중심 스케줄 SaaS
            </p>
          </div>

          {/* Hero Illustration */}
          <div className="flex justify-center">
            <div className="w-64 h-64 md:w-80 md:h-80 bg-gradient-to-br from-[#FF6B2C] to-[#15C5B3] rounded-3xl flex items-center justify-center shadow-2xl">
              <div className="text-6xl md:text-8xl">📱</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto">
            <Button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full sm:w-auto bg-[#FF6B2C] hover:bg-[#e35f27] text-white px-8 py-3 text-lg font-semibold"
            >
              {isLoading ? '로그인 중...' : 'Google로 시작하기'}
            </Button>
            <Button
              onClick={handleKakaoLogin}
              variant="outline"
              className="w-full sm:w-auto border-[#15C5B3] text-[#15C5B3] hover:bg-[#15C5B3] hover:text-white px-8 py-3 text-lg font-semibold"
            >
              Kakao로 시작하기
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="pt-8">
            <p className="text-sm text-gray-500 mb-4">이미 많은 매장에서 사용 중</p>
            <div className="flex justify-center items-center space-x-8 opacity-60">
              <div className="text-2xl font-bold text-gray-400">100+</div>
              <div className="text-2xl font-bold text-gray-400">매장</div>
              <div className="text-2xl font-bold text-gray-400">500+</div>
              <div className="text-2xl font-bold text-gray-400">사용자</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
