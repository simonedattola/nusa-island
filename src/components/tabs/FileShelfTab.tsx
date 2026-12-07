import { ExternalLink, FolderOpen, Sparkles, Trash2 } from 'lucide-react';
import { nusa } from '../../lib/nusa';
import type { ShelfFile } from '../../types';

function fmtSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function FileShelfTab({
  files,
  onChange,
}: {
  files: ShelfFile[];
  onChange: (files: ShelfFile[]) => void;
}) {
  const remove = (id: string) => onChange(files.filter((f) => f.id !== id));

  const askGrok = async (f: ShelfFile) => {
    await nusa().writeClipboard(`File: ${f.name}\nPath: ${f.path}`);
  };

  return (
    <div className="h-full flex flex-col gap-2 text-white/90">
      <div className="text-[12px] text-white/50">
        Trascina file sulla pillola per parcheggiarli. Trascina fuori o apri.
      </div>
      <div className="flex-1 overflow-y-auto nusa-scroll space-y-1.5">
        {files.length === 0 && (
          <div className="h-full min-h-[120px] rounded-2xl border border-dashed border-white/15 flex items-center justify-center text-[12px] text-white/35">
            Shelf vuoto — drop qui i file
          </div>
        )}
        {files.map((f) => (
          <div
            key={f.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/uri-list', `file:///${f.path.replace(/\\/g, '/')}`);
              e.dataTransfer.setData('text/plain', f.path);
              e.dataTransfer.effectAllowed = 'copyMove';
            }}
            className="flex items-center gap-2 rounded-2xl border border-white/10 px-3 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium truncate">{f.name}</div>
              <div className="text-[10px] text-white/40 truncate">
                {fmtSize(f.size)} · {f.path}
              </div>
            </div>
            <button
              className="p-1.5 rounded-full hover:bg-white/10"
              title="Apri"
              onClick={() => nusa().openPath(f.path)}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              className="p-1.5 rounded-full hover:bg-white/10"
              title="Mostra in cartella"
              onClick={() => nusa().showItemInFolder(f.path)}
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </button>
            <button
              className="p-1.5 rounded-full hover:bg-white/10"
              title="Chiedi a Grok"
              onClick={() => askGrok(f)}
            >
              <Sparkles className="w-3.5 h-3.5 text-nusa-accent" />
              <span className="sr-only">Chiedi a Grok</span>
            </button>
            <button className="p-1.5 rounded-full hover:bg-white/10" onClick={() => remove(f.id)}>
              <Trash2 className="w-3.5 h-3.5 text-nusa-red" />
            </button>
          </div>
        ))}
      </div>
      {files.length > 0 && (
        <button
          onClick={() => askGrok(files[0])}
          className="self-start inline-flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-full border border-white/15 hover:bg-white/10"
        >
          <Sparkles className="w-3.5 h-3.5" /> Chiedi a Grok
        </button>
      )}
    </div>
  );
}
