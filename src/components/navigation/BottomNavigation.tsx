'use client';

import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { Calendar, MessageSquare, BookOpen, User, Home } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavItemProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  isActive: boolean;
}

function NavItem({ href, icon: Icon, label, isActive }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center py-2 px-3 min-h-[44px] transition-colors duration-200",
        isActive
          ? "text-[#FF6B2C]"
          : "text-gray-500 hover:text-gray-700"
      )}
    >
      <Icon className={cn("w-5 h-5 mb-1", isActive ? "text-[#FF6B2C]" : "text-gray-500")} />
      <span className="text-xs font-medium">{label}</span>
    </Link>
  );
}

export function BottomNavigation() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const pathname = usePathname();

  // 인증되지 않은 사용자는 하단 네비게이션을 표시하지 않음
  if (!user) {
    return null;
  }

  // 본사 사용자는 하단 네비게이션 대신 데스크톱 네비게이션 사용
  if (profile?.role === 'hq') {
    return null;
  }

  const navItems = [
    {
      href: '/',
      icon: Home,
      label: '홈',
      show: true,
    },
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

  const filteredItems = navItems.filter(item => item.show);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 md:hidden">
      <div className="flex justify-around">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href));
          
          return (
            <NavItem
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
