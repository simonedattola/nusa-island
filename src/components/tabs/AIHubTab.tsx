import { ClipboardPaste } from 'lucide-react';
import { createElement, useEffect, useRef, useState } from 'react';
import { nusa } from '../../lib/nusa';

const TABS = [
  { id: 'grok', label: 'Grok', url: 'https://grok.com' },
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: 'gmail', label: 'Gmail', url: 'https://mail.google.com' },
  { id: 'whatsapp', label: 'WhatsApp', url: 'https://web.whatsapp.com' },
] as const;

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export function AIHubTab() {
  const [active, setActive] = useState<(typeof TABS)[number]['id']>('grok');
  const webviewRef = useRef<HTMLElement | null>(null);
  const current = TABS.find((t) => t.id === active)!;
  const [inElectron, setInElectron] = useState(false);

  useEffect(() => {
    setInElectron(!!window.nusa);
  }, []);

  useEffect(() => {
    const wv = webviewRef.current;
    if (!wv) return;
    const onDom = () => undefined;
    wv.addEventListener('dom-ready', onDom);
    return () => wv.removeEventListener('dom-ready', onDom);
  }, [active]);

  const pasteNotes = async () => {
    const text = await nusa().getClipboard();
    if (!text) return;
    const wv = webviewRef.current as null | (HTMLElement & { executeJavaScript?: (code: string) => Promise<unknown> });
    if (!wv?.executeJavaScript) {
      await nusa().writeClipboard(text);
      return;
    }
    try {
      await wv.executeJavaScript(
        `(() => {
          const el = document.activeElement;
          if (el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' || el.isContentEditable)) {
            document.execCommand('insertText', false, ${JSON.stringify(text)});
            return true;
          }
          const editable = document.querySelector('[contenteditable="true"], textarea, input');
          if (editable) {
            editable.focus();
            document.execCommand('insertText', false, ${JSON.stringify(text)});
            return true;
          }
          return false;
        })()`,
      );
    } catch {
      await nusa().writeClipboard(text);
    }
  };

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
              active === t.id
                ? 'bg-white text-black border-white'
                : 'border-white/15 text-white/70 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
        <button
          onClick={pasteNotes}
          className="ml-auto inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border border-white/15 text-white/80 hover:bg-white/10"
          title="Incolla gli ultimi appunti nella webview attiva"
        >
          <ClipboardPaste className="w-3 h-3" />
          Invia appunti all&apos;AI
        </button>
      </div>

      <div className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-white/10 bg-black">
        {inElectron
          ? createElement('webview', {
              ref: webviewRef,
              key: current.id,
              src: current.url,
              partition: 'persist:nusa-ai',
              useragent: UA,
              style: { width: '100%', height: '100%', border: 'none' },
              allowpopups: 'true',
            })
          : (
          <div className="h-full flex items-center justify-center text-[12px] text-white/45 p-4 text-center">
            Hub AI disponibile nell&apos;app Electron.
            <br />
            Destinazione: {current.url}
          </div>
        )}
      </div>
    </div>
  );
}
