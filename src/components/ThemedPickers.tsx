import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, Users, Clock, Briefcase } from 'lucide-react';
import type { HourlyPackage } from '../types/booking';

interface ThemedDatePickerProps {
  value: string; // YYYY-MM-DD
  minDate?: string;
  onSelect: (isoDate: string) => void;
  title: string;
}

export const ThemedDatePicker: React.FC<ThemedDatePickerProps> = ({
  value,
  minDate,
  onSelect,
  title,
}) => {
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [viewYear, setViewYear] = useState(() =>
    value ? new Date(`${value}T00:00:00`).getFullYear() : new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(() =>
    value ? new Date(`${value}T00:00:00`).getMonth() : new Date().getMonth()
  );

  const effectiveMin = minDate || todayIso;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayOfMonth }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="w-72 bg-white rounded-xl border border-[#E7E7E7] shadow-2xl overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#0A0A0A] text-white flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">
          {title}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[12px] font-bold min-w-[105px] text-center">{monthLabel}</span>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3">
        <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#737373] mb-1.5">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} />;
            const mm = String(viewMonth + 1).padStart(2, '0');
            const dd = String(day).padStart(2, '0');
            const iso = `${viewYear}-${mm}-${dd}`;
            const isDisabled = iso < effectiveMin;
            const isSelected = iso === value;
            const isToday = iso === todayIso;

            return (
              <button
                key={iso}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelect(iso)}
                className={`h-8 w-8 mx-auto rounded-full text-[12px] font-bold transition-colors flex items-center justify-center ${
                  isDisabled
                    ? 'text-neutral-300 cursor-not-allowed'
                    : isSelected
                    ? 'bg-[#DC2626] text-white shadow-sm cursor-pointer'
                    : isToday
                    ? 'border border-[#DC2626] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer'
                    : 'text-[#0A0A0A] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface ThemedGuestsPickerProps {
  value: number;
  onSelect: (count: number) => void;
}

export const ThemedGuestsPicker: React.FC<ThemedGuestsPickerProps> = ({ value, onSelect }) => {
  const hint =
    value <= 4
      ? 'Fits Hatchback or Sedan'
      : value <= 7
      ? 'Fits SUV or Premium Innova Crysta'
      : 'Fits Force Urbania / Tempo Traveller (12–18 Seater)';

  return (
    <div className="w-64 bg-white rounded-xl border border-[#E7E7E7] shadow-2xl overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#0A0A0A] text-white flex items-center gap-2">
        <Users className="w-3.5 h-3.5 text-[#EF4444]" />
        <span className="text-[11px] font-bold uppercase tracking-wider">Select Passengers</span>
      </div>

      <div className="p-3.5 space-y-3">
        <div className="flex items-center justify-between bg-[#F5F5F5] rounded-xl p-2 border border-[#E5E5E5]">
          <button
            type="button"
            disabled={value <= 1}
            onClick={() => onSelect(Math.max(1, value - 1))}
            aria-label="Decrease guests"
            className="w-8 h-8 rounded-lg bg-white border border-[#E5E5E5] flex items-center justify-center text-[#0A0A0A] hover:border-[#DC2626] disabled:opacity-40 cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <div className="text-center">
            <div className="text-[18px] font-black text-[#0A0A0A] leading-none">{value}</div>
            <div className="text-[10px] font-bold text-[#525252]">
              {value === 1 ? 'Guest' : 'Guests'}
            </div>
          </div>
          <button
            type="button"
            disabled={value >= 18}
            onClick={() => onSelect(Math.min(18, value + 1))}
            aria-label="Increase guests"
            className="w-8 h-8 rounded-lg bg-[#DC2626] text-white flex items-center justify-center hover:bg-[#991B1B] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 4, 6, 8, 12, 15, 18].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onSelect(n)}
              className={`py-1.5 rounded-lg text-[12px] font-bold transition-colors cursor-pointer ${
                value === n
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#F5F5F5] text-[#0A0A0A] hover:bg-[#FEF2F2] hover:text-[#DC2626]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-medium text-[#525252] bg-[#FEF2F2] text-[#991B1B] px-2.5 py-1.5 rounded-lg">
          {hint}
        </div>
      </div>
    </div>
  );
};

interface ThemedTimePickerProps {
  value: string;
  times: string[];
  onSelect: (time: string) => void;
}

function to24Hour(displayTime: string): string {
  const match = displayTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return '06:00';
  let h = Number(match[1]);
  const m = match[2];
  const period = match[3].toUpperCase();
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${m}`;
}

function to12Hour(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const hNum = Number(hStr);
  if (isNaN(hNum) || !mStr) return '06:00 AM';
  const period = hNum >= 12 ? 'PM' : 'AM';
  const h12 = hNum % 12 === 0 ? 12 : hNum % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${period}`;
}

export const ThemedTimePicker: React.FC<ThemedTimePickerProps> = ({ value, times, onSelect }) => {
  return (
    <div className="w-72 bg-white rounded-xl border border-[#E7E7E7] shadow-2xl overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#0A0A0A] text-white flex items-center gap-2">
        <Clock className="w-3.5 h-3.5 text-[#EF4444]" />
        <span className="text-[11px] font-bold uppercase tracking-wider">Pickup Time (IST)</span>
      </div>

      <div className="p-3 space-y-3">
        <div className="bg-[#F5F5F5] rounded-xl p-2.5 border border-[#E5E5E5]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#525252] mb-1">
            Any Preferred Time
          </label>
          <input
            type="time"
            value={to24Hour(value)}
            onChange={(e) => {
              if (e.target.value) {
                onSelect(to12Hour(e.target.value));
              }
            }}
            className="w-full bg-white border border-[#E5E5E5] rounded-lg px-2.5 py-1.5 text-[13px] font-bold text-[#0A0A0A] focus:outline-none focus:border-[#DC2626] cursor-pointer"
          />
        </div>

        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
            Quick Presets
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {times.map((t) => {
              const active = value === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelect(t)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#DC2626] text-white shadow-xs'
                      : 'bg-[#F5F5F5] text-[#0A0A0A] hover:bg-[#FEF2F2] hover:text-[#DC2626]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ThemedPackagePickerProps {
  value: HourlyPackage;
  options: { value: HourlyPackage; label: string; sub: string }[];
  onSelect: (pkg: HourlyPackage) => void;
}

export const ThemedPackagePicker: React.FC<ThemedPackagePickerProps> = ({
  value,
  options,
  onSelect,
}) => {
  return (
    <div className="w-60 bg-white rounded-xl border border-[#E7E7E7] shadow-2xl overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#0A0A0A] text-white flex items-center gap-2">
        <Briefcase className="w-3.5 h-3.5 text-[#EF4444]" />
        <span className="text-[11px] font-bold uppercase tracking-wider">Hourly Package</span>
      </div>
      <div className="p-2 space-y-1">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              className={`w-full px-3 py-2 rounded-lg text-left transition-colors cursor-pointer flex items-center justify-between ${
                active
                  ? 'bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626]'
                  : 'hover:bg-[#F5F5F5] text-[#0A0A0A]'
              }`}
            >
              <span className="text-[13px] font-black">{opt.label}</span>
              <span className="text-[11px] text-[#525252]">{opt.sub}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
