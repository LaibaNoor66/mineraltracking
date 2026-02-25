import { type BaseMapId, BASE_MAPS } from '../../types/map';
import { Layers } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface BaseMapSelectorProps {
  current: BaseMapId;
  onChange: (id: BaseMapId) => void;
}

export function BaseMapSelector({ current, onChange }: BaseMapSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function click(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', click);
    return () => document.removeEventListener('mousedown', click);
  }, []);

  return (
    <div className="absolute right-3 top-3 z-[1000] flex flex-col items-end gap-2" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-md transition-colors hover:bg-slate-50 ${open ? 'ring-2 ring-indigo-500' : ''}`}
        title="Change base map"
      >
        <Layers size={20} className="text-slate-600" />
      </button>

      {open && (
        <div className="flex w-44 flex-col gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-xl animate-in fade-in zoom-in-95 duration-150">
          <span className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Base Map</span>
          {BASE_MAPS.map((map) => (
            <button
              key={map.id}
              type="button"
              onClick={() => {
                onChange(map.id);
                setOpen(false);
              }}
              className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-semibold transition-all
                ${current === map.id 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-700 hover:bg-slate-100'
                }`}
            >
              {map.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
