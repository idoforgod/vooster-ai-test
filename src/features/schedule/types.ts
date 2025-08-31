export type ShiftStatus = 'scheduled' | 'off' | 'swap_requested' | 'swap_approved';

export interface Shift {
  id: string;
  store_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  status: ShiftStatus;
  created_at: string;
  updated_at: string;
}

export interface DayStatus {
  kind: 'today' | 'off' | 'work' | 'swap_req' | 'swap_ok';
  shifts: Shift[];
}

export interface CalendarDay {
  date: Date;
  status: DayStatus;
  isToday: boolean;
  isCurrentMonth: boolean;
}
