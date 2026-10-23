import React, { useState, useRef, useEffect } from 'react';
import { Contact, ThemeName } from '../types';
import { Users, Plus, Search, Trash2, MoreVertical, Sparkles } from 'lucide-react';

interface ContactListProps {
  contacts: Contact[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  isOpen: boolean;
  onClose: () => void;
  theme?: ThemeName;
}

export const ContactList: React.FC<ContactListProps> = ({
  contacts,
  activeId,
  onSelect,
  onDelete,
  onAdd,
  isOpen,
  onClose,
}) => {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const longPressTimerRef = useRef<number | null>(null);

  const handleLongPressStart = (id: string) => {
    longPressTimerRef.current = window.setTimeout(() => {
      onDelete(id);
    }, 2000);
  };

  const handleLongPressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleClickOutside = () => setMenuOpenId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.notes && c.notes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[45] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-[280px] bg-white/[0.03] backdrop-blur-2xl border-r border-white/10
          transition-transform duration-300 cubic-bezier(0.2, 0.8, 0.2, 1) lg:relative lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          flex flex-col h-full select-none shadow-[4px_0_24px_rgba(0,0,0,0.25)]
        `}
      >
        {/* Rail Header with Specular Rim */}
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between shrink-0 relative">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-inner">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-100 tracking-wide block">
                Relationships
              </span>
              <span className="text-[10px] text-slate-400">
                {contacts.length} {contacts.length === 1 ? 'profile' : 'profiles'} active
              </span>
            </div>
          </div>

          <button
            onClick={onAdd}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-slate-100 transition-all active:scale-95 shadow-sm"
            title="Add new contact"
            aria-label="Add contact"
          >
            <Plus className="w-4 h-4 text-sky-400" />
          </button>
        </div>

        {/* Search with Glass Inset */}
        <div className="p-3 border-b border-white/10">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts..."
              className="w-full h-8 bg-black/25 backdrop-blur-md border border-white/10 rounded-xl pl-9 pr-7 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50 shadow-inner transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-xs text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Contact rows list */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs leading-relaxed">
              {contacts.length === 0
                ? 'No contacts added yet. Click + to create your first profile.'
                : 'No matching contacts.'}
            </div>
          ) : (
            filtered.map((contact) => {
              const isSelected = activeId === contact.id;
              const stageLabel = (contact.relationshipStage || 'talking').replace('_', ' ');

              return (
                <div key={contact.id} className="relative group">
                  <button
                    onClick={() => {
                      onSelect(contact.id);
                      onClose();
                    }}
                    onMouseDown={() => handleLongPressStart(contact.id)}
                    onMouseUp={handleLongPressEnd}
                    onMouseLeave={handleLongPressEnd}
                    onTouchStart={() => handleLongPressStart(contact.id)}
                    onTouchEnd={handleLongPressEnd}
                    className={`
                      w-full h-14 px-3 rounded-xl text-left flex items-center gap-3 transition-all relative border
                      ${
                        isSelected
                          ? 'bg-white/[0.08] border-sky-400/30 text-slate-100 shadow-[0_4px_16px_rgba(56,189,248,0.12),inset_0_1px_1px_rgba(255,255,255,0.2)]'
                          : 'bg-white/[0.02] border-transparent hover:border-white/10 hover:bg-white/[0.05] text-slate-300'
                      }
                    `}
                  >
                    {/* Active Accent Indicator */}
                    {isSelected && (
                      <div className="absolute left-1 top-2 bottom-2 w-1 rounded-full bg-gradient-to-b from-sky-400 to-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                    )}

                    {/* Gradient Avatar Circle */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500/20 via-purple-500/20 to-pink-500/20 border border-white/20 flex items-center justify-center font-bold text-xs text-slate-100 shrink-0 shadow-inner">
                      {contact.name.charAt(0).toUpperCase()}
                    </div>

                    {/* Metadata */}
                    <div className="flex-1 min-w-0 pr-5">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-xs truncate font-semibold ${isSelected ? 'text-slate-100' : 'text-slate-200'}`}>
                          {contact.name}
                        </span>
                        <span className="text-[10px] tabular-nums font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20 shrink-0">
                          {contact.stats?.interestLevel || 50}% vibe
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate capitalize">
                        {stageLabel} • {contact.platform || 'whatsapp'}
                      </div>
                    </div>
                  </button>

                  {/* Context menu trigger */}
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpenId(menuOpenId === contact.id ? null : contact.id);
                      }}
                      className="p-1 text-slate-400 hover:text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Options"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {menuOpenId === contact.id && (
                      <div
                        className="absolute right-6 top-0 bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-xl p-1 z-[60] shadow-2xl whitespace-nowrap animate-in fade-in"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            onDelete(contact.id);
                            setMenuOpenId(null);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Contact
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rail Footer */}
        <div className="h-11 px-4 border-t border-white/10 flex items-center justify-between shrink-0 text-[10px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-slate-300">Live AI Engine</span>
          </div>
          <span className="text-slate-400 font-mono flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sky-400" />
            Gemini 2.5
          </span>
        </div>
      </aside>
    </>
  );
};
