'use client';

import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function FloatingActionButton() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);

  // 인증되지 않은 사용자나 본사 사용자는 FAB을 표시하지 않음
  if (!user || profile?.role === 'hq') {
    return null;
  }

  const handleMainAction = () => {
    if (profile?.role === 'manager') {
      // 매니저: 스케줄 생성
      router.push('/schedule/manage');
    } else {
      // 알바생: 교대 요청
      router.push('/schedule/request');
    }
  };

  const handleSecondaryAction = (action: string) => {
    switch (action) {
      case 'chat':
        router.push('/chat/channels');
        break;
      case 'schedule':
        router.push('/schedule/calendar');
        break;
      default:
        break;
    }
    setIsExpanded(false);
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 md:hidden">
      {/* Secondary Actions */}
      {isExpanded && (
        <div className="absolute bottom-16 right-0 space-y-2">
          <Button
            size="sm"
            className="w-12 h-12 rounded-full bg-[#15C5B3] hover:bg-[#13b3a3] shadow-lg"
            onClick={() => handleSecondaryAction('chat')}
          >
            <MessageSquare className="w-5 h-5 text-white" />
          </Button>
          <Button
            size="sm"
            className="w-12 h-12 rounded-full bg-[#C8E651] hover:bg-[#b8d647] shadow-lg"
            onClick={() => handleSecondaryAction('schedule')}
          >
            <Calendar className="w-5 h-5 text-white" />
          </Button>
        </div>
      )}

      {/* Main FAB */}
      <Button
        size="lg"
        className="w-14 h-14 rounded-full bg-[#FF6B2C] hover:bg-[#e35f27] shadow-lg transition-all duration-200"
        onClick={() => {
          if (isExpanded) {
            handleMainAction();
          } else {
            setIsExpanded(true);
          }
        }}
        onBlur={() => {
          // 약간의 지연을 두어 클릭 이벤트가 처리되도록 함
          setTimeout(() => setIsExpanded(false), 100);
        }}
        aria-label={profile?.role === 'manager' ? '스케줄 생성' : '교대 요청'}
      >
        <Plus className={cn("w-6 h-6 transition-transform duration-200", isExpanded && "rotate-45")} />
      </Button>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
