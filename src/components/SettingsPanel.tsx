import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { nusa } from '../lib/nusa';
import type { AppSettings } from '../types';

export function SettingsPanel({
  settings,
  onClose,
  onChange,
}: {
  settings: AppSettings;
  onClose: () => void;
  onChange: (s: AppSettings) => void;
}) {
  const [icalUrl, setIcalUrl] = useState(settings.icalUrl);
  const [bridge, setBridge] = useState<{ ip: string; port: number; url: string } | null>(null);

  useEffect(() => {
    nusa().getBridgeInfo().then(setBridge);
  }, []);

  const save = async (partial: Partial<AppSettings>) => {
    const next = await nusa().updateSettings(partial);
    onChange(next as AppSettings);
  };

  return (
    <div className="absolute inset-0 z-20 rounded-[28px] bg-black/95 border border-white/10 p-4 text-white/90 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="text-[14px] font-semibold">Impostazioni</div>
        <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto nusa-scroll space-y-4 text-[12px]">
        <label className="flex items-center justify-between gap-3">
          <div>
            <div className="font-medium">Stile notch MacBook</div>
            <div className="text-white/40">y = 0 invece della pillola flottante (y = 6)</div>
          </div>
          <input
            type="checkbox"
            checked={settings.notchStyle}
            onChange={(e) => save({ notchStyle: e.target.checked, yOffset: e.target.checked ? 0 : 6 })}
          />
        </label>

        <label className="flex items-center justify-between gap-3">
          <div>
            <div className="font-medium">Blocca espansione</div>
            <div className="text-white/40">Resta aperta quando il mouse esce</div>
          </div>
          <input
            type="checkbox"
            checked={settings.pinnedExpanded}
            onChange={(e) => save({ pinnedExpanded: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between gap-3">
          <div>
            <div className="font-medium">Avvia con Windows</div>
            <div className="text-white/40">Login item all&apos;avvio</div>
          </div>
          <input
            type="checkbox"
            checked={settings.launchAtStartup}
            onChange={(e) => save({ launchAtStartup: e.target.checked })}
          />
        </label>

        <div>
          <div className="font-medium mb-1">URL iCal Google Calendar (segreto)</div>
          <input
            value={icalUrl}
            onChange={(e) => setIcalUrl(e.target.value)}
            placeholder="https://calendar.google.com/calendar/ical/…/basic.ics"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-[11px] outline-none"
          />
          <button
            className="mt-1.5 text-[11px] px-3 py-1.5 rounded-full bg-white text-black"
            onClick={() => save({ icalUrl })}
          >
            Salva URL calendario
          </button>
        </div>

        <div className="rounded-2xl border border-white/10 p-3">
          <div className="font-medium">Ponte iPhone Wi‑Fi</div>
          <div className="text-white/45 mt-1">
            POST JSON {'{ "text": "…" }'} su{' '}
            <span className="text-white/80 selectable">{bridge?.url || '…'}</span>
          </div>
          <div className="mt-2 text-white/55">
            IP locale PC: <span className="text-white font-medium">{bridge?.ip || '—'}</span> · porta{' '}
            {bridge?.port || 3847}
          </div>
        </div>
      </div>
    </div>
  );
}
