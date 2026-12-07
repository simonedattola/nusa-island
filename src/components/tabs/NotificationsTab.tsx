import { Bell, Bot, Mail, MessageCircle, RefreshCw } from 'lucide-react';
import type { AppNotification } from '../../types';

function icon(n: AppNotification) {
  if (n.kind === 'whatsapp') return <MessageCircle className="w-4 h-4 text-[#25D366]" />;
  if (n.kind === 'gmail') return <Mail className="w-4 h-4 text-[#EA4335]" />;
  if (n.kind === 'grok') return <Bot className="w-4 h-4" />;
  return <Bell className="w-4 h-4 text-nusa-accent" />;
}

export function NotificationsTab({
  items,
  onRefresh,
}: {
  items: AppNotification[];
  onRefresh: () => void;
}) {
  return (
    <div className="h-full flex flex-col gap-2 text-white/90">
      <div className="flex items-center justify-between">
        <div className="text-[12px] text-white/50">Notifiche Windows (cronologiche)</div>
        <button onClick={onRefresh} className="p-1.5 rounded-full hover:bg-white/10">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto nusa-scroll space-y-1.5">
        {items.length === 0 && (
          <div className="text-[12px] text-white/40 py-6 text-center">Nessuna notifica</div>
        )}
        {items.map((n) => (
          <div key={n.id} className="flex gap-2.5 rounded-2xl border border-white/10 px-3 py-2.5">
            <div className="mt-0.5">{icon(n)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-white/45">{n.app}</span>
                <span className="text-[10px] text-white/30 tabular-nums">
                  {new Date(n.at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="text-[12px] font-medium truncate">{n.title}</div>
              <div className="text-[11px] text-white/55 line-clamp-2">{n.body}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
