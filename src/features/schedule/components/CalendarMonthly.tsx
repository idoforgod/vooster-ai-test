'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { addMonths, isSameDay } from 'date-fns';
import { useAuth } from '@/features/auth/auth-context';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { fetchShiftsForMonth, subscribeShifts } from '../api';
import { buildMonthGrid, getDayStatus, isSameDate } from '../utils/calendar';
import { CalendarHeader } from './CalendarHeader';
import { WeekdayHeader } from './WeekdayHeader';
import { DayCell } from './DayCell';
import { ShiftDetailModal } from './ShiftDetailModal';
import type { Shift } from '../types';

export function CalendarMonthly() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 월 그리드 생성
  const grid = useMemo(() => buildMonthGrid(currentDate), [currentDate]);
  
  // 현재 월의 시작과 끝 날짜
  const { start, end } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const start = new Date(year, month, 1, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59);
    return { start, end };
  }, [currentDate]);

  // 역할과 매장/사용자 ID 결정
  const role = profile?.role || 'staff';
  const storeId = profile?.store_id;
  const userId = user?.id;

  // 스케줄 데이터 조회
  const { data: shifts = [], isLoading, error } = useQuery({
    queryKey: ['shifts', role, storeId, userId, start.toISOString(), end.toISOString()],
    queryFn: () => fetchShiftsForMonth({
      storeId: role === 'manager' ? storeId : undefined,
      userId: role === 'staff' ? userId : undefined,
      year: currentDate.getFullYear(),
      month: currentDate.getMonth(),
    }),
    enabled: !!user && !!profile,
    staleTime: 5 * 60 * 1000, // 5분
  });

  // 실시간 구독
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeShifts(
      () => {
        // 새로운 스케줄이 추가되면 쿼리 무효화
        window.location.reload();
      },
      () => {
        // 스케줄이 업데이트되면 쿼리 무효화
        window.location.reload();
      },
      () => {
        // 스케줄이 삭제되면 쿼리 무효화
        window.location.reload();
      }
    );

    return unsubscribe;
  }, [user]);

  // 네비게이션 핸들러
  const handlePrevMonth = () => {
    setCurrentDate(addMonths(currentDate, -1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // 날짜 선택 핸들러
  const handleDatePress = (date: Date) => {
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  const handleDateLongPress = (date: Date) => {
    // 향후 교대 요청 기능을 위한 자리
    console.log('Long press on date:', date);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDate(null);
  };

  // 선택된 날짜의 스케줄 필터링
  const selectedDateShifts = useMemo(() => {
    if (!selectedDate) return [];
    return shifts.filter(shift => {
      const start = new Date(shift.start_time);
      return isSameDay(start, selectedDate);
    });
  }, [selectedDate, shifts]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2C] mx-auto mb-4"></div>
            <p className="text-muted-foreground">스케줄을 불러오는 중...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-4">스케줄을 불러오는데 실패했습니다.</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-[#FF6B2C] text-white px-4 py-2 rounded-lg"
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CalendarHeader
        currentDate={currentDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
      />
      
      <WeekdayHeader />
      
      <div 
        className="grid grid-cols-7 bg-white"
        role="grid"
        aria-label={`${currentDate.getFullYear()}년 ${currentDate.getMonth() + 1}월 캘린더`}
      >
        {grid.map((date) => {
          const status = getDayStatus(date, shifts);
          const isToday = isSameDate(date, new Date());
          const isCurrentMonth = date.getMonth() === currentDate.getMonth();
          
          return (
            <DayCell
              key={date.toISOString()}
              date={date}
              status={status}
              isToday={isToday}
              isCurrentMonth={isCurrentMonth}
              onPress={() => handleDatePress(date)}
              onLongPress={() => handleDateLongPress(date)}
            />
          );
        })}
      </div>
      
      <ShiftDetailModal
        date={selectedDate}
        shifts={selectedDateShifts}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
