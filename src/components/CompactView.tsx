import { WeatherIcon } from '../lib/weatherIcons';
import type { MediaInfo, TimerState, WeatherBundle } from '../types';
import { MicroEQ } from './MicroEQ';

function fmt(msLeft: number) {
  const s = Math.max(0, Math.ceil(msLeft / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function CompactView({
  clock,
  weather,
  media,
  activeTimer,
  unread,
  now,
}: {
  clock: string;
  weather: WeatherBundle | null;
  media: MediaInfo | null;
  activeTimer: TimerState | null;
  unread: number;
  now: number;
}) {
  const center = (() => {
    if (activeTimer) {
      return (
        <span className="text-[11px] font-semibold tabular-nums text-nusa-accent tracking-wide">
          {fmt(activeTimer.endsAt - now)}
        </span>
      );
    }
    if (media?.playing && media.title) {
      return <MicroEQ active />;
    }
    return (
      <span className="relative flex h-2 w-2">
        {unread > 0 ? (
          <>
            <span className="absolute inline-flex h-full w-full rounded-full bg-nusa-red opacity-60 animate-ping" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-nusa-red" />
          </>
        ) : (
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white/35" />
        )}
      </span>
    );
  })();

  return (
    <div className="w-full h-full px-3.5 flex items-center justify-between gap-2 text-white/90">
      <span className="text-[12px] font-medium tabular-nums tracking-tight w-[42px]">{clock}</span>
      <div className="flex-1 flex items-center justify-center">{center}</div>
      <div className="flex items-center gap-1 text-[11px] text-white/80 min-w-[52px] justify-end">
        {weather ? (
          <>
            <WeatherIcon code={weather.now.weatherCode} className="w-3.5 h-3.5 opacity-90" />
            <span className="tabular-nums">{weather.now.temp}°</span>
          </>
        ) : (
          <span className="text-white/40">--°</span>
        )}
        {unread > 0 && (
          <span className="ml-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-nusa-red text-[9px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </div>
    </div>
  );
}
