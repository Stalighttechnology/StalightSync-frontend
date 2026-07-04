import * as React from "react";
import dayjs from "dayjs";
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════════
    1. DATE-TIME PICKER (WITH TIME SELECTORS)
   ══════════════════════════════════════════════════════════════════ */
interface DateTimePickerProps {
  value: string; // "YYYY-MM-DDTHH:mm" format or empty
  onChange: (value: string) => void;
  min?: string;  // "YYYY-MM-DDTHH:mm" format or empty
  placeholder?: string;
  hasError?: boolean;
  className?: string;
}

export function DateTimePicker({
  value,
  onChange,
  min,
  placeholder = "Select date & time",
  hasError = false,
  className,
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const currentDate = value ? dayjs(value) : null;
  const [viewDate, setViewDate] = React.useState(() => {
    if (value) return dayjs(value);
    if (min) return dayjs(min);
    return dayjs();
  });

  const [hour, setHour] = React.useState(() => {
    if (currentDate) {
      const h = currentDate.hour();
      return h === 0 ? 12 : h > 12 ? h - 12 : h;
    }
    return 12;
  });
  const [minute, setMinute] = React.useState(() => {
    return currentDate ? currentDate.minute() : 0;
  });
  const [ampm, setAmpm] = React.useState<"AM" | "PM">(() => {
    if (currentDate) {
      return currentDate.hour() >= 12 ? "PM" : "AM";
    }
    return "PM";
  });

  React.useEffect(() => {
    if (value) {
      const parsed = dayjs(value);
      setViewDate(parsed);
      const h = parsed.hour();
      setHour(h === 0 ? 12 : h > 12 ? h - 12 : h);
      setMinute(parsed.minute());
      setAmpm(h >= 12 ? "PM" : "AM");
    }
  }, [value]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const startOfMonth = viewDate.startOf("month");
  const daysInMonth = viewDate.daysInMonth();
  const startDayOfWeek = startOfMonth.day();

  const handlePrevMonth = () => {
    setViewDate(viewDate.subtract(1, "month"));
  };

  const handleNextMonth = () => {
    setViewDate(viewDate.add(1, "month"));
  };

  const get24Hour = (h: number, period: "AM" | "PM") => {
    if (period === "AM") {
      return h === 12 ? 0 : h;
    } else {
      return h === 12 ? 12 : h + 12;
    }
  };

  const minParsed = min ? dayjs(min) : null;
  const minHour24 = minParsed ? minParsed.hour() : 0;
  const minMinute = minParsed ? minParsed.minute() : 0;

  const isToday = currentDate && minParsed
    ? currentDate.isSame(minParsed, "day")
    : false;

  const handleSelectDay = (day: number) => {
    const target24Hour = get24Hour(hour, ampm);
    const selected = viewDate.date(day).hour(target24Hour).minute(minute).second(0).millisecond(0);
    
    if (minParsed) {
      if (selected.isBefore(minParsed)) {
        onChange(minParsed.format("YYYY-MM-DDTHH:mm"));
        return;
      }
    }
    onChange(selected.format("YYYY-MM-DDTHH:mm"));
  };

  const handleTimeChange = (newHour: number, newMin: number, newAmpm: "AM" | "PM") => {
    setHour(newHour);
    setMinute(newMin);
    setAmpm(newAmpm);

    const baseDate = currentDate || dayjs();
    const target24Hour = get24Hour(newHour, newAmpm);
    const selected = baseDate.hour(target24Hour).minute(newMin).second(0).millisecond(0);

    if (minParsed) {
      if (selected.isBefore(minParsed)) {
        onChange(minParsed.format("YYYY-MM-DDTHH:mm"));
        return;
      }
    }
    onChange(selected.format("YYYY-MM-DDTHH:mm"));
  };

  const daysArray: (number | null)[] = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(i);
  }
  while (daysArray.length < 42) {
    daysArray.push(null);
  }

  const isHourDisabled = (h: number) => {
    if (!isToday || !minParsed) return false;
    const h24 = get24Hour(h, ampm);
    return h24 < minHour24;
  };

  const isMinuteDisabled = (m: number) => {
    if (!isToday || !minParsed) return false;
    const currentHour24 = get24Hour(hour, ampm);
    if (currentHour24 > minHour24) return false;
    if (currentHour24 === minHour24) {
      return m < minMinute;
    }
    return true;
  };

  const displayString = currentDate ? currentDate.format("DD-MM-YYYY hh:mm A") : "";

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full h-10 px-3.5 rounded-xl text-sm font-medium flex items-center justify-between text-left transition-all duration-200 outline-none select-none",
          "bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100",
          isOpen && "ring-2 ring-[#9333ea]/30 border-[#9333ea]",
          hasError && "border-red-400 dark:border-red-500 bg-red-50/40 dark:bg-red-950/20"
        )}
      >
        <span className={cn(!displayString && "text-slate-400 dark:text-slate-500")}>
          {displayString || placeholder}
        </span>
        <CalendarIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
      </button>

      {isOpen && (
        <div className="absolute z-[100] mt-1 p-2.5 w-[230px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl animate-in fade-in-50 zoom-in-95 left-0">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
              {viewDate.format("MMMM YYYY")}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[8px] font-extrabold text-slate-400 dark:text-slate-500 mb-1 uppercase tracking-wider">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2 text-center">
            {daysArray.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-6 w-6" />;
              }

              const isSelected = currentDate ? currentDate.date() === day && currentDate.month() === viewDate.month() && currentDate.year() === viewDate.year() : false;
              const cellDate = viewDate.date(day);
              const isPast = minParsed ? cellDate.isBefore(minParsed.startOf("day")) : false;

              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleSelectDay(day)}
                  className={cn(
                    "h-6 w-6 text-[10px] font-bold rounded-md flex items-center justify-center transition-all",
                    isSelected
                      ? "bg-[#9333ea] text-white shadow-sm"
                      : isPast
                      ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex items-center justify-between gap-1">
            <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <Clock className="w-3 h-3 text-[#9333ea]" /> Time
            </span>
            <div className="flex items-center gap-1">
              <select
                value={hour}
                onChange={(e) => handleTimeChange(parseInt(e.target.value, 10), minute, ampm)}
                className="px-1 py-0.5 text-[11px] font-bold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#9333ea]"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h} disabled={isHourDisabled(h)}>
                    {h.toString().padStart(2, "0")}
                  </option>
                ))}
              </select>

              <span className="text-slate-400 font-bold text-xs">:</span>

              <select
                value={minute}
                onChange={(e) => handleTimeChange(hour, parseInt(e.target.value, 10), ampm)}
                className="px-1 py-0.5 text-[11px] font-bold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#9333ea]"
              >
                {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                  <option key={m} value={m} disabled={isMinuteDisabled(m)}>
                    {m.toString().padStart(2, "0")}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  const newAmpm = ampm === "AM" ? "PM" : "AM";
                  handleTimeChange(hour, minute, newAmpm);
                }}
                className="px-1.5 py-0.5 text-[10px] font-extrabold rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[#9333ea] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                {ampm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
    2. DATE-ONLY PICKER (SHADCN CALENDAR WITH CLEAR & TODAY ACTIONS)
   ══════════════════════════════════════════════════════════════════ */
interface DatePickerProps {
  value: string; // "YYYY-MM-DD" format or empty
  onChange: (value: string) => void;
  min?: string;  // "YYYY-MM-DD" format or empty
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  alignRight?: boolean;
}

export function DatePicker({
  value,
  onChange,
  min,
  placeholder = "Pick a date",
  disabled = false,
  className,
  alignRight = false,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const currentDate = value ? dayjs(value) : null;
  const [viewDate, setViewDate] = React.useState(() => {
    if (value) return dayjs(value);
    if (min) return dayjs(min);
    return dayjs();
  });

  React.useEffect(() => {
    if (value) {
      setViewDate(dayjs(value));
    }
  }, [value]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const startOfMonth = viewDate.startOf("month");
  const daysInMonth = viewDate.daysInMonth();
  const startDayOfWeek = startOfMonth.day();

  const handlePrevMonth = () => {
    setViewDate(viewDate.subtract(1, "month"));
  };

  const handleNextMonth = () => {
    setViewDate(viewDate.add(1, "month"));
  };

  const handleSelectDay = (day: number) => {
    const selected = viewDate.date(day);
    if (min) {
      const minLimit = dayjs(min).startOf("day");
      if (selected.isBefore(minLimit)) {
        onChange(minLimit.format("YYYY-MM-DD"));
        setIsOpen(false);
        return;
      }
    }
    onChange(selected.format("YYYY-MM-DD"));
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = dayjs();
    if (min) {
      const minLimit = dayjs(min).startOf("day");
      if (today.isBefore(minLimit)) {
        onChange(minLimit.format("YYYY-MM-DD"));
        setIsOpen(false);
        return;
      }
    }
    onChange(today.format("YYYY-MM-DD"));
    setIsOpen(false);
  };

  const daysArray: (number | null)[] = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(i);
  }
  while (daysArray.length < 42) {
    daysArray.push(null);
  }

  const displayString = currentDate ? currentDate.format("DD-MM-YYYY") : "";
  const minLimitDate = min ? dayjs(min).startOf("day") : null;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full h-11 px-3.5 rounded-lg text-sm font-normal flex items-center justify-between text-left transition-all duration-200 outline-none select-none",
          "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100",
          isOpen && "ring-2 ring-purple-600/20 border-purple-600",
          disabled && "bg-gray-50 dark:bg-slate-800/40 text-gray-500 cursor-not-allowed opacity-50"
        )}
      >
        <span className={cn(!displayString && "text-gray-400 dark:text-gray-500")}>
          {displayString || placeholder}
        </span>
        <CalendarIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
      </button>

      {isOpen && !disabled && (
        <div className={`absolute z-[100] mt-1 p-2.5 w-[230px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl animate-in fade-in-50 zoom-in-95 ${alignRight ? 'right-0' : 'left-0'}`}>
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
              {viewDate.format("MMMM YYYY")}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[8px] font-extrabold text-slate-400 dark:text-slate-500 mb-1 uppercase tracking-wider">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2 text-center">
            {daysArray.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-6 w-6" />;
              }

              const isSelected = currentDate ? currentDate.date() === day && currentDate.month() === viewDate.month() && currentDate.year() === viewDate.year() : false;
              const cellDate = viewDate.date(day);
              const isPast = minLimitDate ? cellDate.isBefore(minLimitDate) : false;

              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleSelectDay(day)}
                  className={cn(
                    "h-6 w-6 text-[10px] font-bold rounded-md flex items-center justify-center transition-all",
                    isSelected
                      ? "bg-purple-600 text-white shadow-sm"
                      : isPast
                      ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex items-center justify-between text-[10px] font-bold">
            <button
              type="button"
              onClick={handleClear}
              className="text-purple-600 dark:text-purple-400 hover:underline"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="text-purple-600 dark:text-purple-400 hover:underline"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
