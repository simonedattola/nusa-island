import { CalendarClock, Inbox } from 'lucide-react';
import { WeatherIcon, longDateIt, weekdayIt } from '../../lib/weatherIcons';
import type { AppNotification, CalendarEvent, WeatherBundle } from '../../types';

export function HomeTab({
  now,
  weather,
  nextEvent,
  notifications,
}: {
  now: Date;
  weather: WeatherBundle | null;
  nextEvent: CalendarEvent | null;
  notifications: AppNotification[];
}) {
  const time = now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const unread = notifications.length;

  return (
    <div className="h-full overflow-y-auto nusa-scroll flex flex-col gap-3 text-white/90 pr-0.5">
      <div>
        <div className="text-3xl font-semibold tabular-nums tracking-tight">{time}</div>
        <div className="text-[12px] text-white/55 capitalize mt-0.5">{longDateIt(now)}</div>
      </div>

      {weather && (
        <div className="flex flex-col gap-2">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-white/40">Legnano (MI)</div>
              <div className="flex items-center gap-2 mt-1">
                <WeatherIcon code={weather.now.weatherCode} className="w-6 h-6" />
                <span className="text-2xl font-semibold tabular-nums">{weather.now.temp}°</span>
              </div>
            </div>
            <div className="text-right text-[11px] text-white/45">
              <div>Umidità {weather.now.humidity ?? '—'}%</div>
              <div>Vento {weather.now.wind ?? '—'} km/h</div>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto nusa-scroll pb-1">
            {weather.hourly.slice(0, 8).map((h) => (
              <div key={h.time} className="min-w-[44px] flex flex-col items-center gap-1 text-[10px] text-white/55">
                <span>
                  {new Date(h.time).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <WeatherIcon code={h.weatherCode} className="w-3.5 h-3.5 text-white/80" />
                <span className="text-white/85 tabular-nums">{h.temp}°</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {weather.daily.map((d) => (
              <div key={d.date} className="rounded-2xl border border-white/10 px-2.5 py-2 text-[11px]">
                <div className="text-white/45 capitalize">{weekdayIt(d.date)}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <WeatherIcon code={d.weatherCode} className="w-3.5 h-3.5" />
                  <span className="tabular-nums">
                    {d.max}° / {d.min}°
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-white/10 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-white/45">
            <CalendarClock className="w-3.5 h-3.5" /> Prossimo evento
          </div>
          <div className="mt-1 text-[12px] line-clamp-2">
            {nextEvent ? (
              <>
                <div className="font-medium">{nextEvent.title}</div>
                <div className="text-white/45 text-[11px]">
                  {new Date(nextEvent.start).toLocaleString('it-IT', {
                    weekday: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                    day: 'numeric',
                    month: 'short',
                  })}
                </div>
              </>
            ) : (
              <span className="text-white/40">Nessun evento in agenda</span>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-white/45">
            <Inbox className="w-3.5 h-3.5" /> Notifiche
          </div>
          <div className="mt-1 text-[12px]">
            <span className="font-semibold tabular-nums">{unread}</span>{' '}
            <span className="text-white/45">non lette</span>
            {notifications[0] && (
              <div className="text-[11px] text-white/55 line-clamp-2 mt-1">
                {notifications[0].app}: {notifications[0].title}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
