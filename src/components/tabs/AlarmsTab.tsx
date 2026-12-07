import { BellRing, Plus, Timer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { AlarmItem, ReminderItem, TimerState } from '../../types';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AlarmsTab({
  timers,
  alarms,
  reminders,
  now,
  onTimers,
  onAlarms,
  onReminders,
}: {
  timers: TimerState[];
  alarms: AlarmItem[];
  reminders: ReminderItem[];
  now: number;
  onTimers: (t: TimerState[]) => void;
  onAlarms: (a: AlarmItem[]) => void;
  onReminders: (r: ReminderItem[]) => void;
}) {
  const [customMin, setCustomMin] = useState(10);
  const [alarmH, setAlarmH] = useState(7);
  const [alarmM, setAlarmM] = useState(30);
  const [reminderText, setReminderText] = useState('');

  const startTimer = (minutes: number, label: string, kind: TimerState['kind'] = 'timer') => {
    const totalMs = minutes * 60_000;
    onTimers([
      {
        id: uid(),
        label,
        endsAt: Date.now() + totalMs,
        totalMs,
        kind,
      },
      ...timers,
    ]);
  };

  const addAlarm = () => {
    onAlarms([
      {
        id: uid(),
        label: `Sveglia ${alarmH.toString().padStart(2, '0')}:${alarmM.toString().padStart(2, '0')}`,
        hour: alarmH,
        minute: alarmM,
        enabled: true,
        days: [1, 2, 3, 4, 5],
      },
      ...alarms,
    ]);
  };

  const addReminder = () => {
    if (!reminderText.trim()) return;
    onReminders([
      {
        id: uid(),
        text: reminderText.trim(),
        at: new Date(Date.now() + 60 * 60_000).toISOString(),
        done: false,
      },
      ...reminders,
    ]);
    setReminderText('');
  };

  return (
    <div className="h-full overflow-y-auto nusa-scroll space-y-3 text-white/90">
      <section>
        <div className="text-[11px] uppercase tracking-wider text-white/40 mb-1.5 flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5" /> Timer rapidi
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { m: 5, l: '5 min' },
            { m: 15, l: '15 min' },
            { m: 25, l: 'Pomodoro 25m' },
          ].map((t) => (
            <button
              key={t.m}
              onClick={() => startTimer(t.m, t.l, t.m === 25 ? 'pomodoro' : 'timer')}
              className="text-[11px] px-2.5 py-1.5 rounded-full border border-white/15 hover:bg-white/10"
            >
              {t.l}
            </button>
          ))}
          <div className="flex items-center gap-1 ml-1">
            <input
              type="number"
              min={1}
              max={180}
              value={customMin}
              onChange={(e) => setCustomMin(Number(e.target.value) || 1)}
              className="w-14 bg-white/5 border border-white/15 rounded-full px-2 py-1 text-[11px] outline-none"
            />
            <button
              onClick={() => startTimer(customMin, `${customMin} min`)}
              className="text-[11px] px-2.5 py-1.5 rounded-full bg-white text-black"
            >
              Avvia
            </button>
          </div>
        </div>
        <div className="mt-2 space-y-1">
          {timers.map((t) => {
            const left = Math.max(0, t.endsAt - now);
            const s = Math.ceil(left / 1000);
            const mm = Math.floor(s / 60);
            const ss = s % 60;
            return (
              <div key={t.id} className="flex items-center justify-between rounded-2xl border border-white/10 px-3 py-2">
                <div>
                  <div className="text-[12px]">{t.label}</div>
                  <div className="text-[11px] text-nusa-accent tabular-nums">
                    {mm}:{ss.toString().padStart(2, '0')}
                  </div>
                </div>
                <button onClick={() => onTimers(timers.filter((x) => x.id !== t.id))}>
                  <Trash2 className="w-3.5 h-3.5 text-white/40" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="text-[11px] uppercase tracking-wider text-white/40 mb-1.5 flex items-center gap-1.5">
          <BellRing className="w-3.5 h-3.5" /> Sveglie
        </div>
        <div className="flex items-center gap-1.5 mb-2">
          <input
            type="number"
            min={0}
            max={23}
            value={alarmH}
            onChange={(e) => setAlarmH(Number(e.target.value))}
            className="w-12 bg-white/5 border border-white/15 rounded-full px-2 py-1 text-[11px] outline-none"
          />
          <span>:</span>
          <input
            type="number"
            min={0}
            max={59}
            value={alarmM}
            onChange={(e) => setAlarmM(Number(e.target.value))}
            className="w-12 bg-white/5 border border-white/15 rounded-full px-2 py-1 text-[11px] outline-none"
          />
          <button onClick={addAlarm} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-full bg-white text-black">
            <Plus className="w-3 h-3" /> Aggiungi
          </button>
        </div>
        {alarms.map((a) => (
          <div key={a.id} className="flex items-center justify-between rounded-2xl border border-white/10 px-3 py-2 mb-1">
            <div className="text-[12px] tabular-nums">
              {a.hour.toString().padStart(2, '0')}:{a.minute.toString().padStart(2, '0')} · {a.label}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  onAlarms(alarms.map((x) => (x.id === a.id ? { ...x, enabled: !x.enabled } : x)))
                }
                className={`text-[10px] px-2 py-0.5 rounded-full border ${
                  a.enabled ? 'border-nusa-green text-nusa-green' : 'border-white/20 text-white/40'
                }`}
              >
                {a.enabled ? 'ON' : 'OFF'}
              </button>
              <button onClick={() => onAlarms(alarms.filter((x) => x.id !== a.id))}>
                <Trash2 className="w-3.5 h-3.5 text-white/40" />
              </button>
            </div>
          </div>
        ))}
      </section>

      <section>
        <div className="text-[11px] uppercase tracking-wider text-white/40 mb-1.5">Promemoria</div>
        <div className="flex gap-1.5 mb-2">
          <input
            value={reminderText}
            onChange={(e) => setReminderText(e.target.value)}
            placeholder="Ricorda di…"
            className="flex-1 bg-white/5 border border-white/15 rounded-full px-3 py-1.5 text-[11px] outline-none"
          />
          <button onClick={addReminder} className="text-[11px] px-2.5 py-1.5 rounded-full bg-white text-black">
            Salva
          </button>
        </div>
        {reminders.map((r) => (
          <div key={r.id} className="flex items-center justify-between rounded-2xl border border-white/10 px-3 py-2 mb-1">
            <button
              className={`text-[12px] text-left ${r.done ? 'line-through text-white/35' : ''}`}
              onClick={() =>
                onReminders(reminders.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)))
              }
            >
              {r.text}
            </button>
            <button onClick={() => onReminders(reminders.filter((x) => x.id !== r.id))}>
              <Trash2 className="w-3.5 h-3.5 text-white/40" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
