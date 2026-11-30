import React, { useState, useMemo } from 'react';
import { storageService } from '../services/storageService';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  Lock,
  CheckCircle2,
} from 'lucide-react';

interface AvailabilityCalendarProps {
  listingId: string;
  startDate: string;
  endDate: string;
  onSelectRange: (start: string, end: string) => void;
}

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  listingId,
  startDate,
  endDate,
  onSelectRange,
}) => {
  const [currentMonthDate, setCurrentMonthDate] = useState(() => new Date());
  const [hoverDate, setHoverDate] = useState<string | null>(null);

  // Get booked ranges for this equipment
  const bookedRanges = useMemo(() => {
    return storageService.getListingBookedRanges(listingId);
  }, [listingId]);

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const formatDateStr = (y: number, m: number, d: number): string => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  // Check if a specific day is booked
  const isDayBooked = (dateStr: string): boolean => {
    const dayTime = new Date(`${dateStr}T12:00:00`).getTime();
    return bookedRanges.some((range) => {
      const s = new Date(range.startDate.split('T')[0] + 'T00:00:00').getTime();
      const e = new Date(range.endDate.split('T')[0] + 'T23:59:59').getTime();
      return dayTime >= s && dayTime <= e;
    });
  };

  const isDayPast = (dateStr: string): boolean => {
    const today = new Date().toISOString().split('T')[0];
    return dateStr < today;
  };

  const handleDayClick = (dateStr: string) => {
    if (isDayPast(dateStr) || isDayBooked(dateStr)) return;

    if (!startDate || (startDate && endDate)) {
      // Start a new selection
      onSelectRange(dateStr, '');
    } else if (startDate && !endDate) {
      if (dateStr < startDate) {
        // clicked before current start date, reset start
        onSelectRange(dateStr, '');
      } else {
        // Check if any date in between is booked
        const sTime = new Date(startDate).getTime();
        const eTime = new Date(dateStr).getTime();
        const conflict = bookedRanges.some((range) => {
          const rs = new Date(range.startDate.split('T')[0]).getTime();
          const re = new Date(range.endDate.split('T')[0]).getTime();
          return Math.max(sTime, rs) <= Math.min(eTime, re);
        });

        if (conflict) {
          alert('Cannot select this date range: this equipment has an existing reservation on an intermediate date.');
          return;
        }

        onSelectRange(startDate, dateStr);
      }
    }
  };

  // Conflict warning status
  const hasSelectedConflict = useMemo(() => {
    if (!startDate || !endDate) return false;
    return storageService.checkBookingConflict(
      listingId,
      `${startDate}T00:00:00`,
      `${endDate}T23:59:59`
    );
  }, [listingId, startDate, endDate]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
      {/* Calendar Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-brand-600" />
          <h4 className="text-xs font-bold text-navy-900">
            {monthNames[month]} {year}
          </h4>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Days of week header */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400">
        <div>Su</div>
        <div>Mo</div>
        <div>Tu</div>
        <div>We</div>
        <div>Th</div>
        <div>Fr</div>
        <div>Sa</div>
      </div>

      {/* Grid of days */}
      <div className="grid grid-cols-7 gap-1">
        {/* Leading empty cells */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="h-8" />
        ))}

        {/* Days in month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const dateStr = formatDateStr(year, month, dayNum);
          const past = isDayPast(dateStr);
          const booked = isDayBooked(dateStr);
          const isStart = startDate === dateStr;
          const isEnd = endDate === dateStr;
          const inRange =
            startDate &&
            endDate &&
            dateStr > startDate &&
            dateStr < endDate;

          let btnClass = 'h-8 rounded-lg text-xs font-semibold flex items-center justify-center relative transition ';

          if (past) {
            btnClass += 'text-slate-300 cursor-not-allowed';
          } else if (booked) {
            btnClass += 'bg-rose-50 text-rose-400 cursor-not-allowed line-through border border-rose-100';
          } else if (isStart || isEnd) {
            btnClass += 'bg-brand-600 text-white font-bold shadow-xs';
          } else if (inRange) {
            btnClass += 'bg-brand-50 text-brand-800 font-bold';
          } else {
            btnClass += 'text-slate-700 hover:bg-slate-100 hover:text-navy-900 cursor-pointer';
          }

          return (
            <button
              key={dateStr}
              type="button"
              disabled={past || booked}
              onClick={() => handleDayClick(dateStr)}
              onMouseEnter={() => setHoverDate(dateStr)}
              onMouseLeave={() => setHoverDate(null)}
              className={btnClass}
              title={booked ? 'Already reserved' : dateStr}
            >
              <span>{dayNum}</span>
              {booked && (
                <Lock className="w-2.5 h-2.5 text-rose-400 absolute top-0.5 right-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend & Conflict Notice */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Available</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-300" />
            <span>Reserved</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-600" />
            <span>Selected</span>
          </span>
        </div>

        <span className="text-[11px] font-medium text-slate-600">
          {startDate && endDate ? (
            <span>
              {new Date(startDate).toLocaleDateString([], { month: 'short', day: 'numeric' })} -{' '}
              {new Date(endDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </span>
          ) : startDate ? (
            <span>Select return date</span>
          ) : (
            <span>Click to select dates</span>
          )}
        </span>
      </div>

      {hasSelectedConflict && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>Dates overlap an existing reservation. Please pick alternative dates.</span>
        </div>
      )}
    </div>
  );
};