'use client';

import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { getCellClass } from '../utils/calendar';
import type { DayStatus } from '../types';

interface DayCellProps {
  date: Date;
  status: DayStatus;
  isToday: boolean;
  isCurrentMonth: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

export function DayCell({ 
  date, 
  status, 
  isToday, 
  isCurrentMonth, 
  onPress, 
  onLongPress 
}: DayCellProps) {
  const cellClass = getCellClass(status.kind, isToday);
  const dayNumber = format(date, 'd');
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  
  const getStatusLabel = () => {
    switch (status.kind) {
      case 'work':
        return '근무';
      case 'swap_req':
        return '교대요청';
      case 'swap_ok':
        return '교대승인';
      default:
        return '';
    }
  };

  const getStatusColor = () => {
    switch (status.kind) {
      case 'work':
        return 'bg-[#FF6B2C] text-white';
      case 'swap_req':
        return 'bg-[#F59E0B] text-white';
      case 'swap_ok':
        return 'bg-[#10B981] text-white';
      default:
        return '';
    }
  };

  return (
    <div
      role="gridcell"
      aria-selected={isToday}
      aria-label={`${format(date, 'yyyy년 M월 d일', { locale: ko })} ${getStatusLabel()}`}
      className={`${cellClass} ${
        !isCurrentMonth ? 'opacity-40' : ''
      } ${
        isWeekend ? 'text-red-600' : ''
      } cursor-pointer select-none`}
      onClick={onPress}
      onTouchStart={() => {
        const timer = setTimeout(onLongPress, 500);
        const cleanup = () => clearTimeout(timer);
        document.addEventListener('touchend', cleanup, { once: true });
        document.addEventListener('touchmove', cleanup, { once: true });
      }}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPress();
        }
      }}
    >
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-start">
          <span className={`text-sm font-medium ${
            isToday ? 'font-bold' : ''
          }`}>
            {dayNumber}
          </span>
          {status.kind !== 'off' && (
            <Badge 
              variant="secondary" 
              className={`text-xs px-1 py-0.5 ${getStatusColor()}`}
            >
              {status.shifts.length}
            </Badge>
          )}
        </div>
        
        {status.kind === 'swap_req' && (
          <div className="mt-1">
            <div className="w-2 h-2 bg-[#F59E0B] rounded-full mx-auto"></div>
          </div>
        )}
        
        {status.kind === 'swap_ok' && (
          <div className="mt-1">
            <div className="w-2 h-2 bg-[#10B981] rounded-full mx-auto"></div>
          </div>
        )}
      </div>
    </div>
  );
}
