import { useState } from 'react';
import { Link2, Plus, Trash2 } from 'lucide-react';
import type { ResourceLink } from '../../types';
import { createId } from '../../lib/dates';
import { getUrlHostname, normalizeUrl } from '../../lib/links';

interface LinksEditorProps {
  links: ResourceLink[];
  onChange: (next: ResourceLink[]) => void;
}

export function LinksEditor({ links, onChange }: LinksEditorProps) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');

  const handleAdd = () => {
    const normalized = normalizeUrl(url);
    if (!normalized) return;
    const finalLabel = label.trim() || getUrlHostname(normalized);
    onChange([
      ...links,
      {
        id: createId('lnk'),
        label: finalLabel,
        url: normalized,
      },
    ]);
    setLabel('');
    setUrl('');
  };

  const handleRemove = (id: string) => {
    onChange(links.filter((l) => l.id !== id));
  };

  return (
    <div className="border border-[#2F333B] bg-[#16181C] p-4">
      <div className="flex items-center justify-between mb-2.5">
        <label className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E]">
          <Link2 className="h-3 w-3" />
          Links de acceso rápido ({links.length})
        </label>
        <span className="font-mono text-[10px] text-[#6E7582]">
          Nombre opcional
        </span>
      </div>

      {links.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {links.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2.5 bg-[#22252B] border border-[#2F333B] px-3 py-1.5 text-xs"
            >
              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#8B929E]" />
              <div className="min-w-0 flex-1">
                <span className="font-medium text-[#F4F4F5]">{item.label}</span>
                <span className="ml-2 font-mono text-[10px] text-[#8B929E] truncate">
                  {getUrlHostname(item.url)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                className="p-1 text-[#8B929E] hover:text-[#D89999] cursor-pointer"
                aria-label="Quitar link"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Nombre (ej: Docs, Repo...)"
          className="sm:col-span-4 border border-[#353A44] bg-[#1C1E23] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
        />
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="https://... o dominio.com"
          className="sm:col-span-6 border border-[#353A44] bg-[#1C1E23] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1 border border-[#353A44] bg-[#22252B] px-3 py-2 font-mono text-[11px] font-semibold text-[#F4F4F5] hover:border-[#6E7582] transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Añadir
        </button>
      </div>
    </div>
  );
}
