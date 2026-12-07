import { Bell, Bot, Mail, MessageCircle, Music2 } from 'lucide-react';
import type { PeekPayload } from '../types';

function iconFor(p: PeekPayload) {
  const k = p.icon || p.kind || p.app.toLowerCase();
  if (k.includes('music')) return <Music2 className="w-4 h-4 text-nusa-green" />;
  if (k.includes('whatsapp')) return <MessageCircle className="w-4 h-4 text-[#25D366]" />;
  if (k.includes('gmail') || k.includes('mail')) return <Mail className="w-4 h-4 text-[#EA4335]" />;
  if (k.includes('grok')) return <Bot className="w-4 h-4 text-white" />;
  return <Bell className="w-4 h-4 text-nusa-accent" />;
}

export function PeekView({ peek }: { peek: PeekPayload }) {
  const line = `${peek.app} · ${peek.title}${peek.body ? ` — ${peek.body}` : ''}`;
  return (
    <div className="w-full h-full px-3.5 flex items-center gap-2.5 overflow-hidden">
      <div className="shrink-0">{iconFor(peek)}</div>
      <div className="overflow-hidden flex-1 min-w-0">
        <div className="text-[12px] text-white/90 truncate" title={line}>
          <span className="text-white/55">{peek.app}</span>
          <span className="text-white/35"> · </span>
          <span className="font-medium">{peek.title}</span>
          {peek.body ? <span className="text-white/60"> — {peek.body}</span> : null}
        </div>
      </div>
    </div>
  );
}
