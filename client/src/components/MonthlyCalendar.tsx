import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Bookmark,
  ExternalLink,
  Flame,
} from 'lucide-react';
import { CommunityEvent } from '../types';

interface MonthlyCalendarProps {
  events: CommunityEvent[];
  savedIds: string[];
  onToggleBookmark: (id: string) => void;
  onViewDetails: (event: CommunityEvent) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getChicagoDateKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }); // YYYY-MM-DD
}

function getChicagoTimeLabel(dateStr?: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return d
    .toLocaleTimeString('en-US', {
      timeZone: 'America/Chicago',
      hour: 'numeric',
      minute: '2-digit',
    })
    .replace(':00 ', '')
    .replace(' PM', 'p')
    .replace(' AM', 'a');
}

function getEventPillStyle(event: CommunityEvent): string {
  const p = (event.platform || '').toUpperCase();
  const cats = event.categories || [];
  if (cats.includes('Shabbat') || cats.includes('Holiday')) {
    return 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200/80';
  }
  if (p === 'PARTIFUL') {
    return 'bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200/80';
  }
  if (p === 'HEYLO') {
    return 'bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-200/80';
  }
  if (p === 'CHABAD') {
    return 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-200/80';
  }
  return 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200/80';
}

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  events,
  savedIds,
  onToggleBookmark,
  onViewDetails,
}) => {
  const todayKey = useMemo(() => getChicagoDateKey(new Date()), []);

  // Default to the upcoming active month (if today is near end of month >= 28th, open the upcoming month so full slate is front and center)
  const initialMonthDate = useMemo(() => {
    const chicagoNowStr = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
    const now = new Date(chicagoNowStr);
    if (now.getDate() >= 28) {
      return new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }, []);

  const [currentMonth, setCurrentMonth] = useState<Date>(initialMonthDate);
  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayKey);

  // Bucket events by Chicago YYYY-MM-DD
  const eventsByDay = useMemo(() => {
    const map = new Map<string, CommunityEvent[]>();
    for (const evt of events) {
      if (!evt.eventDate) continue;
      const key = getChicagoDateKey(evt.eventDate);
      if (!key) continue;
      const arr = map.get(key) || [];
      arr.push(evt);
      map.set(key, arr);
    }
    return map;
  }, [events]);

  // Build 35 or 42 day cells for the Sunday-Saturday month grid
  const calendarCells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay(); // 0 = Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells: Array<{
      date: Date;
      dateKey: string;
      dayNum: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isFriday: boolean;
      dayEvents: CommunityEvent[];
    }> = [];

    for (let i = 0; i < totalCells; i++) {
      const cellDate = new Date(year, month, 1 - startOffset + i);
      const y = cellDate.getFullYear();
      const m = String(cellDate.getMonth() + 1).padStart(2, '0');
      const d = String(cellDate.getDate()).padStart(2, '0');
      const dateKey = `${y}-${m}-${d}`;
      cells.push({
        date: cellDate,
        dateKey,
        dayNum: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month,
        isToday: dateKey === todayKey,
        isFriday: cellDate.getDay() === 5,
        dayEvents: eventsByDay.get(dateKey) || [],
      });
    }
    return cells;
  }, [currentMonth, eventsByDay, todayKey]);

  const monthEventCount = useMemo(() => {
    const prefix = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
    let count = 0;
    for (const [k, list] of eventsByDay.entries()) {
      if (k.startsWith(prefix)) count += list.length;
    }
    return count;
  }, [currentMonth, eventsByDay]);

  const selectedDayEvents = eventsByDay.get(selectedDayKey) || [];
  const selectedDayLabel = useMemo(() => {
    const [y, m, d] = selectedDayKey.split('-').map(Number);
    if (!y || !m || !d) return selectedDayKey;
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDayKey]);

  const goPrevMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };
  const goNextMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };
  const goToday = () => {
    const chicagoNowStr = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
    const now = new Date(chicagoNowStr);
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDayKey(todayKey);
  };

  return (
    <div className="space-y-4">
      {/* Calendar Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Month Header Controls */}
        <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                {MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {monthEventCount} {monthEventCount === 1 ? 'gathering' : 'gatherings'} scheduled this month
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goToday}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition shadow-2xs"
            >
              Today
            </button>
            <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden">
              <button
                type="button"
                onClick={goPrevMonth}
                className="p-1.5 hover:bg-slate-100 text-slate-600 transition"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-slate-200" />
              <button
                type="button"
                onClick={goNextMonth}
                className="p-1.5 hover:bg-slate-100 text-slate-600 transition"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Day of Week Strip */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/40">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 border-b border-slate-100">
          {calendarCells.map((cell) => {
            const isSelected = cell.dateKey === selectedDayKey;
            const visibleEvents = cell.dayEvents.slice(0, 3);
            const overflowCount = cell.dayEvents.length - visibleEvents.length;

            return (
              <div
                key={cell.dateKey}
                onClick={() => setSelectedDayKey(cell.dateKey)}
                className={`min-h-[68px] sm:min-h-[112px] p-1 sm:p-1.5 transition cursor-pointer flex flex-col ${
                  isSelected
                    ? 'bg-emerald-50/50 ring-2 ring-inset ring-emerald-500/70 z-10'
                    : cell.isCurrentMonth
                    ? 'bg-white hover:bg-slate-50/80'
                    : 'bg-slate-50/40 text-slate-400 hover:bg-slate-50'
                }`}
              >
                {/* Day Number Header */}
                <div className="flex items-center justify-between mb-1 px-0.5">
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[11px] sm:text-xs font-bold ${
                      cell.isToday
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : isSelected
                        ? 'bg-emerald-100 text-emerald-900'
                        : cell.isCurrentMonth
                        ? 'text-slate-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                  {cell.isFriday && cell.isCurrentMonth && (
                    <span title="Shabbat Friday" className="hidden sm:inline-flex items-center text-amber-500">
                      <Flame className="w-3 h-3 fill-amber-400" />
                    </span>
                  )}
                  {cell.dayEvents.length > 0 && (
                    <span className="sm:hidden px-1 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-extrabold">
                      {cell.dayEvents.length}
                    </span>
                  )}
                </div>

                {/* Desktop Event Chips */}
                <div className="hidden sm:flex flex-col gap-1 flex-1 overflow-hidden">
                  {visibleEvents.map((evt) => {
                    const timeLbl = getChicagoTimeLabel(evt.eventDate);
                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDayKey(cell.dateKey);
                          onViewDetails(evt);
                        }}
                        className={`w-full text-left px-1.5 py-0.5 rounded-md border text-[10px] leading-tight font-semibold truncate transition ${getEventPillStyle(evt)}`}
                        title={`${timeLbl ? `${timeLbl} • ` : ''}${evt.title}`}
                      >
                        {timeLbl && <span className="font-bold mr-1 opacity-80">{timeLbl}</span>}
                        <span>{evt.title}</span>
                      </button>
                    );
                  })}
                  {overflowCount > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDayKey(cell.dateKey);
                      }}
                      className="text-left px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 hover:text-emerald-900"
                    >
                      +{overflowCount} more
                    </button>
                  )}
                </div>

                {/* Mobile Dots Preview */}
                {cell.dayEvents.length > 0 && (
                  <div className="flex sm:hidden flex-wrap gap-0.5 mt-auto pt-1 px-0.5">
                    {cell.dayEvents.slice(0, 4).map((evt) => (
                      <span
                        key={evt.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          (evt.categories || []).includes('Shabbat') || (evt.categories || []).includes('Holiday')
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda Details Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Selected Day Schedule
            </span>
            <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
              {selectedDayLabel}
            </h4>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {selectedDayEvents.length} {selectedDayEvents.length === 1 ? 'Event' : 'Events'}
          </span>
        </div>

        {selectedDayEvents.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No events matching your current filters on {selectedDayLabel}. Click another highlighted day on the calendar above.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {selectedDayEvents.map((evt) => {
              const isBookmarked = savedIds.includes(evt.id);
              const timeStr = evt.eventDate
                ? new Date(evt.eventDate).toLocaleTimeString('en-US', {
                    timeZone: 'America/Chicago',
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                : '';
              return (
                <div
                  key={evt.id}
                  onClick={() => onViewDetails(evt)}
                  className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50/40 hover:bg-white transition cursor-pointer flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700">
                      {timeStr && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {timeStr}
                        </span>
                      )}
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600 truncate">
                        {evt.organization || evt.hostName || evt.sourceName || 'Community Host'}
                      </span>
                    </div>
                    <h5 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2">
                      {evt.title}
                    </h5>
                    {evt.location && (
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0 text-slate-400" />
                        <span className="truncate">{evt.location}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(evt.id);
                      }}
                      className={`p-1.5 rounded-lg border transition ${
                        isBookmarked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                      title={isBookmarked ? 'Remove from My Plan' : 'Save to My Plan'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-emerald-600' : ''}`} />
                    </button>
                    <a
                      href={evt.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-emerald-700 transition"
                      title="Open RSVP / Event Link"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
