'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatTime } from '../utils/calendar';
import { Clock, User, Calendar, X } from 'lucide-react';
import type { Shift } from '../types';

interface ShiftDetailModalProps {
  date: Date | null;
  shifts: Shift[];
  isOpen: boolean;
  onClose: () => void;
}

export function ShiftDetailModal({ 
  date, 
  shifts, 
  isOpen, 
  onClose 
}: ShiftDetailModalProps) {
  if (!date) return null;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled':
        return '정상 근무';
      case 'swap_requested':
        return '교대 요청';
      case 'swap_approved':
        return '교대 승인';
      case 'off':
        return '휴무';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-[#FF6B2C] text-white';
      case 'swap_requested':
        return 'bg-[#F59E0B] text-white';
      case 'swap_approved':
        return 'bg-[#10B981] text-white';
      case 'off':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#FF6B2C]" />
            {formatDate(date)}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {shifts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600">이 날은 근무 일정이 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {shifts.map((shift) => (
                <div 
                  key={shift.id} 
                  className="border rounded-lg p-4 bg-white"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#FF6B2C]" />
                      <span className="font-medium">
                        {formatTime(new Date(shift.start_time))} - {formatTime(new Date(shift.end_time))}
                      </span>
                    </div>
                    <Badge className={getStatusColor(shift.status)}>
                      {getStatusLabel(shift.status)}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User className="w-4 h-4" />
                    <span>담당자: {shift.user_id}</span>
                  </div>
                  
                  {shift.status === 'swap_requested' && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-sm text-yellow-800">
                        교대 요청이 대기 중입니다.
                      </p>
                    </div>
                  )}
                  
                  {shift.status === 'swap_approved' && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                      <p className="text-sm text-green-800">
                        교대가 승인되었습니다.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          
          <div className="flex justify-end pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              닫기
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
