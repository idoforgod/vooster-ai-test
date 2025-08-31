'use client';

const weekdays = ['월', '화', '수', '목', '금', '토', '일'];

export function WeekdayHeader() {
  return (
    <div className="grid grid-cols-7 bg-gray-50 border-b">
      {weekdays.map((day, index) => (
        <div
          key={day}
          className="p-3 text-center text-sm font-medium text-gray-700"
          role="columnheader"
          aria-label={`${day}요일`}
        >
          <span className={index === 5 ? 'text-red-600' : index === 6 ? 'text-red-600' : ''}>
            {day}
          </span>
        </div>
      ))}
    </div>
  );
}
