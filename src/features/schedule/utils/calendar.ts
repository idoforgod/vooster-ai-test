import { addMonths, startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, isToday, startOfWeek, endOfWeek } from 'date-fns';
import { ko } from 'date-fns/locale';
import type { Shift, DayStatus, CalendarDay } from '../types';

export function getMonthRange(year: number, month: number, timezone: string = 'Asia/Seoul') {
  const start = new Date(year, month, 1, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59);
  return { start, end };
}

export function buildMonthGrid(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const startIdx = (first.getDay() + 6) % 7; // ISO week start Monday
  const grid: Date[] = [];
  const start = new Date(first);
  start.setDate(first.getDate() - startIdx);
  
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    grid.push(d);
  }
  
  return grid;
}

export function getDayStatus(date: Date, shifts: Shift[]): DayStatus {
  const dayShifts = shifts.filter(shift => {
    const start = new Date(shift.start_time);
    return isSameDay(start, date);
  });

  if (dayShifts.some(s => s.status === 'swap_requested')) {
    return { kind: 'swap_req', shifts: dayShifts };
  }
  if (dayShifts.some(s => s.status === 'swap_approved')) {
    return { kind: 'swap_ok', shifts: dayShifts };
  }
  if (dayShifts.length > 0) {
    return { kind: 'work', shifts: dayShifts };
  }
  return { kind: 'off', shifts: [] };
}

export function getCellClass(statusKind: string, isToday: boolean): string {
  const base = 'min-h-[44px] p-1 rounded-md transition-colors duration-200';
  const today = isToday ? ' ring-2 ring-[#15C5B3] ring-offset-1' : '';
  
  const statusMap: Record<string, string> = {
    off: ' bg-[#F1F5F9] text-gray-700',
    work: ' bg-[#FF6B2C] text-white',
    swap_req: ' border-2 border-dashed border-[#F59E0B] bg-white',
    swap_ok: ' bg-white relative',
  };
  
  return base + today + (statusMap[statusKind] || '');
}

export function formatMonthYear(date: Date): string {
  return format(date, 'yyyy년 M월', { locale: ko });
}

export function formatTime(date: Date): string {
  return format(date, 'HH:mm');
}

export function formatDate(date: Date): string {
  return format(date, 'M월 d일 (E)', { locale: ko });
}

export function isSameDate(date1: Date, date2: Date): boolean {
  return isSameDay(date1, date2);
}
