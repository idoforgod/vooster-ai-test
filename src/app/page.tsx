'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { Calendar, Clock, Users, MessageSquare, Plus, AlertTriangle, CheckCircle, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function Home() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const searchParams = useSearchParams();
  const forbidden = searchParams.get('forbidden') === '1';

  // 비로그인 사용자를 위한 랜딩 페이지
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="p-5 md:p-8">
          {forbidden && (
            <div className="mt-3 rounded-md border border-red-300 bg-red-50 text-red-700 px-3 py-2 text-sm">
              접근 권한이 없습니다.
            </div>
          )}
        </div>
        <main className="flex-1 flex flex-col items-center justify-center p-6">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tighter text-center">
            일정 관리, 교대 요청, 채팅까지 한 번에
          </h1>
          <p className="text-base md:text-lg text-muted-foreground mt-3 text-center max-w-xl">
            Workeasy로 매장 운영을 더 빠르고 쉽게. 모바일 우선 PWA로 즉시 시작하세요.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Button asChild className="bg-[#FF6B2C] hover:bg-[#e35f27] rounded-full px-6">
              <Link href="/auth/signup">시작하기</Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="rounded-full px-6 border border-[#15C5B3] text-[#15C5B3]"
            >
              <Link href="/auth/login">로그인</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // 로그인 사용자를 위한 대시보드
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 space-y-6">
        {/* 환영 메시지 */}
        <div className="bg-gradient-to-r from-[#FF6B2C] to-[#e35f27] rounded-lg p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            안녕하세요, {profile?.full_name || '사용자'}님!
          </h1>
          <p className="text-white/90">
            오늘도 편리한 근무 관리로 시작해보세요.
          </p>
        </div>

        {/* 오늘의 근무 요약 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#FF6B2C]" />
              오늘의 근무
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-[#F1F5F9] rounded-lg">
                <Clock className="w-8 h-8 text-[#FF6B2C] mx-auto mb-2" />
                <p className="text-sm text-gray-600">근무 시간</p>
                <p className="text-lg font-semibold text-[#1E293B]">09:00 - 17:00</p>
              </div>
              <div className="text-center p-4 bg-[#F1F5F9] rounded-lg">
                <Users className="w-8 h-8 text-[#15C5B3] mx-auto mb-2" />
                <p className="text-sm text-gray-600">함께 근무</p>
                <p className="text-lg font-semibold text-[#1E293B]">3명</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 빠른 액션 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#FF6B2C]" />
              빠른 액션
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {profile?.role === 'manager' ? (
                <>
                  <Button asChild className="h-12 bg-[#FF6B2C] hover:bg-[#e35f27]">
                    <Link href="/schedule/manage" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      스케줄 관리
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-12 border-[#15C5B3] text-[#15C5B3]">
                    <Link href="/chat/channels" className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      채팅
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild className="h-12 bg-[#FF6B2C] hover:bg-[#e35f27]">
                    <Link href="/schedule/request" className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      교대 요청
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-12 border-[#15C5B3] text-[#15C5B3]">
                    <Link href="/schedule/calendar" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      스케줄 확인
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 최근 알림 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#FF6B2C]" />
              최근 알림
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-800">교대 요청이 승인되었습니다</p>
                  <p className="text-xs text-green-600">2시간 전</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-800">새로운 공지사항이 있습니다</p>
                  <p className="text-xs text-blue-600">1일 전</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 교대 요청 현황 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
              교대 요청 현황
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-[#F59E0B] text-[#F59E0B]">
                  대기중
                </Badge>
                <span className="text-sm text-gray-600">1건</span>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/schedule/request">자세히 보기</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 구독 업그레이드 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FF6B2C]" />
              Workeasy Pro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                더 많은 기능과 무제한 사용을 위해 Pro로 업그레이드하세요.
              </p>
              <div className="flex items-center justify-between">
                <div className="text-lg font-semibold text-[#FF6B2C]">
                  ₩29,000/월
                </div>
                <Button asChild size="sm" className="bg-[#FF6B2C] hover:bg-[#e35f27]">
                  <Link href="/payment">업그레이드</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
