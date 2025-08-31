'use client';

import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { Calendar, MessageSquare, BookOpen, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface TabItemProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  isActive: boolean;
}

function TabItem({ href, icon: Icon, label, isActive }: TabItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center justify-center px-4 py-3 min-h-[44px] transition-colors duration-200 border-b-2",
        isActive
          ? "text-[#FF6B2C] border-[#FF6B2C]"
          : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
      )}
    >
      <Icon className={cn("w-4 h-4 mr-2", isActive ? "text-[#FF6B2C]" : "text-gray-500")} />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}

export function TopTabNavigation() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const pathname = usePathname();

  // 인증되지 않은 사용자는 탭 네비게이션을 표시하지 않음
  if (!user) {
    return null;
  }

  // 본사 사용자는 탭 네비게이션 대신 데스크톱 네비게이션 사용
  if (profile?.role === 'hq') {
    return null;
  }

  const tabItems = [
    {
      href: '/schedule/calendar',
      icon: Calendar,
      label: '스케줄',
      show: true,
    },
    {
      href: '/chat/channels',
      icon: MessageSquare,
      label: '채팅',
      show: true,
    },
    {
      href: '/onboarding/materials',
      icon: BookOpen,
      label: '교육',
      show: true,
    },
    {
      href: '/profile/edit',
      icon: User,
      label: '프로필',
      show: true,
    },
  ];

  const filteredItems = tabItems.filter(item => item.show);

  // 현재 경로가 탭 네비게이션과 관련이 없는 경우 표시하지 않음
  const shouldShow = filteredItems.some(item => 
    pathname === item.href || pathname.startsWith(item.href)
  );

  if (!shouldShow) {
    return null;
  }

  return (
    <nav className="sticky top-16 z-40 bg-white border-b border-gray-200 md:hidden">
      <div className="flex justify-around">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || 
            (item.href !== '/schedule/calendar' && pathname.startsWith(item.href));
          
          return (
            <TabItem
              key={item.href}
              href={item.href}
              icon={Icon}
              label={item.label}
              isActive={isActive}
            />
          );
        })}
      </div>
    </nav>
  );
}
