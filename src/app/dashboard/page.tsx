'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { useQueryClient } from '@tanstack/react-query';
import { useDashboardStats } from '@/features/dashboard/hooks/useDashboardStats';
import { useActivities } from '@/features/dashboard/hooks/useActivities';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, MessageSquare, Settings, Plus, AlertTriangle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile, isLoading, refetch, error: profileError } = useProfile();
  const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats();
  const { data: activities, isLoading: activitiesLoading, error: activitiesError } = useActivities();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);


  useEffect(() => {
    console.log('Dashboard useEffect triggered:', { user: !!user, profile, isLoading, isCreatingProfile, profileError });
    
    // Set a timeout for loading
    const timeoutId = setTimeout(() => {
      if (isLoading) {
        console.log('Profile loading timeout, forcing refresh');
        setLoadingTimeout(true);
        refetch();
      }
    }, 10000); // 10 seconds timeout

    if (isLoading && !loadingTimeout) {
      console.log('Profile is still loading, waiting...');
      return;
    }

    // Clear timeout if component unmounts or loading completes
    return () => clearTimeout(timeoutId);

    if (!user) {
      console.log('No user found, redirecting to login');
      router.replace('/auth/login');
      return;
    }

    console.log('User found:', user.id);
    console.log('Profile data:', profile);

    // If profile doesn't exist, try to create one
    if (!profile && !isCreatingProfile) {
      console.log('No profile found, attempting to create profile');
      setIsCreatingProfile(true);
      setError(null);
      
      // Add a small delay to ensure we're not in a race condition
      setTimeout(() => {
        fetch('/api/auth/finalize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        })
        .then(async response => {
          console.log('Finalize API response status:', response.status);
          const responseData = await response.text();
          console.log('Finalize API response data:', responseData);
          
          if (response.ok) {
            console.log('Profile created successfully, invalidating profile query');
            // Invalidate and refetch profile data instead of reloading
            await queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
            await refetch();
            setIsCreatingProfile(false);
          } else {
            console.log('Failed to create profile, status:', response.status);
            try {
              const errorData = JSON.parse(responseData);
              setError(`프로필 생성에 실패했습니다: ${errorData.error || '알 수 없는 오류'}`);
            } catch {
              setError(`프로필 생성에 실패했습니다. (${response.status}) 다시 시도해주세요.`);
            }
            setIsCreatingProfile(false);
          }
        })
        .catch(error => {
          console.error('Error creating profile:', error);
          setError('프로필 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
          setIsCreatingProfile(false);
        });
      }, 100);
      return;
    }

    // If we have a profile but no store_id for manager, redirect to schedule
    if (profile && profile.role === 'manager' && !profile.store_id) {
      console.log('Manager without store, redirecting to schedule');
      router.replace('/schedule/calendar');
      return;
    }

    // Handle profile error
    if (profileError) {
      console.error('Profile error:', profileError);
      setError('프로필 정보를 불러오는 중 오류가 발생했습니다. 다시 시도해주세요.');
    }

    // Handle stats error
    if (statsError) {
      console.error('Stats error:', statsError);
      // Don't set error state for stats, just log it
    }

    // Handle activities error
    if (activitiesError) {
      console.error('Activities error:', activitiesError);
      // Don't set error state for activities, just log it
    }
  }, [user, profile, isLoading, router, isCreatingProfile, queryClient, refetch, profileError, loadingTimeout, statsError, activitiesError]);

  // Show error message if there's an error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="flex items-center mb-2">
              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-xs">!</span>
              </div>
              <h3 className="text-red-800 font-medium">오류가 발생했습니다</h3>
            </div>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
          <button
            onClick={() => {
              setError(null);
              setIsCreatingProfile(false);
              window.location.reload();
            }}
            className="bg-[#FF6B2C] hover:bg-[#e35f27] text-white px-4 py-2 rounded-lg text-sm"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }



  // Show loading state
  if ((isLoading && !loadingTimeout) || isCreatingProfile || statsLoading || activitiesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2C] mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            {isCreatingProfile ? '프로필 생성 중...' : '로딩 중...'}
          </p>
        </div>
      </div>
    );
  }

  // Show dashboard content
  if (profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
                <p className="text-sm text-gray-600">
                  안녕하세요, {profile.full_name || user?.email}님
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Badge variant={profile.role === 'manager' ? 'default' : 'secondary'}>
                  {profile.role === 'manager' ? '매니저' : profile.role === 'staff' ? '직원' : '본사'}
                </Badge>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
                    queryClient.invalidateQueries({ queryKey: ['dashboard-activities'] });
                  }}
                  disabled={statsLoading || activitiesLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${(statsLoading || activitiesLoading) ? 'animate-spin' : ''}`} />
                  새로고침
                </Button>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  설정
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">오늘 근무</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
                             <CardContent>
                 <div className="text-2xl font-bold">
                   {statsLoading ? (
                     <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
                   ) : (
                     `${stats?.todayShifts ?? 0}명`
                   )}
                 </div>
                 <p className="text-xs text-muted-foreground">
                   오늘 근무 인원
                 </p>
               </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">대기 요청</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
                             <CardContent>
                 <div className="text-2xl font-bold">
                   {statsLoading ? (
                     <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
                   ) : (
                     `${stats?.pendingRequests ?? 0}건`
                   )}
                 </div>
                 <p className="text-xs text-muted-foreground">
                   교대 요청 대기 중
                 </p>
               </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">총 직원</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
                             <CardContent>
                 <div className="text-2xl font-bold">
                   {statsLoading ? (
                     <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
                   ) : (
                     `${stats?.totalStaff ?? 0}명`
                   )}
                 </div>
                 <p className="text-xs text-muted-foreground">
                   활성 직원 수
                 </p>
               </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">새 메시지</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
                             <CardContent>
                 <div className="text-2xl font-bold">
                   {statsLoading ? (
                     <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
                   ) : (
                     `${stats?.unreadMessages ?? 0}개`
                   )}
                 </div>
                 <p className="text-xs text-muted-foreground">
                   읽지 않은 메시지
                 </p>
               </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>빠른 액션</CardTitle>
                <CardDescription>
                  자주 사용하는 기능에 빠르게 접근하세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Button asChild className="h-20 flex-col">
                    <Link href="/schedule/manage">
                      <Calendar className="h-6 w-6 mb-2" />
                      스케줄 관리
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-20 flex-col">
                    <Link href="/chat/channels">
                      <MessageSquare className="h-6 w-6 mb-2" />
                      채팅
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-20 flex-col">
                    <Link href="/onboarding/materials">
                      <Users className="h-6 w-6 mb-2" />
                      교육 자료
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-20 flex-col">
                    <Link href="/manager/invite">
                      <Plus className="h-6 w-6 mb-2" />
                      직원 초대
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>최근 활동</CardTitle>
                <CardDescription>
                  최근 발생한 주요 활동들을 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities && activities.length > 0 ? (
                    activities.slice(0, 5).map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-4">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.type === 'shift_request' ? 'bg-yellow-500' :
                          activity.type === 'shift_approved' ? 'bg-green-500' :
                          activity.type === 'material_uploaded' ? 'bg-blue-500' :
                          'bg-gray-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(activity.timestamp).toLocaleString('ko-KR', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">최근 활동이 없습니다</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Role-specific content */}
          {profile.role === 'manager' && (
            <Card>
              <CardHeader>
                <CardTitle>매니저 전용</CardTitle>
                <CardDescription>
                  매장 관리에 필요한 추가 기능들
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button asChild variant="outline" className="h-16 flex-col">
                    <Link href="/schedule/manage/pending">
                      <AlertTriangle className="h-5 w-5 mb-1" />
                      대기 요청 관리
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-16 flex-col">
                    <Link href="/onboarding/upload">
                      <Plus className="h-5 w-5 mb-1" />
                      교육 자료 업로드
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-16 flex-col">
                    <Link href="/profile/edit">
                      <Settings className="h-5 w-5 mb-1" />
                      매장 설정
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {profile.role === 'hq' && (
            <Card>
              <CardHeader>
                <CardTitle>본사 관리</CardTitle>
                <CardDescription>
                  전체 매장 현황 및 관리 기능
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button asChild variant="outline" className="h-16 flex-col">
                    <Link href="/dashboard/overview">
                      <Users className="h-5 w-5 mb-1" />
                      전체 현황
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-16 flex-col">
                    <Link href="/dashboard/stores">
                      <Calendar className="h-5 w-5 mb-1" />
                      매장별 현황
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-16 flex-col">
                    <Link href="/dashboard/reports">
                      <MessageSquare className="h-5 w-5 mb-1" />
                      리포트
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // Fallback loading
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2C] mx-auto mb-4"></div>
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    </div>
  );
}
