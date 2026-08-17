import React from 'react';
import { Pin, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const stripHtml = (html) => {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

const NoteCard = ({ note, onPinToggle, onDelete }) => {
  const previewText = stripHtml(note.content);
  const formattedDate = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className={`group relative flex flex-col justify-between rounded-2xl border p-6 transition-all duration-200 ${
      note.isPinned 
        ? 'border-primary/30 bg-primary/5 hover:border-primary/50' 
        : 'border-zinc-800 bg-[#121214] hover:border-zinc-700'
    }`}>
      
      {/* Pin & Actions header */}
      <div className="flex items-start justify-between gap-4 mb-2">
        <Link to={`/notes/${note.id}`} className="flex-1">
          <h4 className="font-display text-lg font-medium text-white group-hover:text-primary transition-colors duration-150 line-clamp-1">
            {note.title || 'Untitled Note'}
          </h4>
        </Link>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPinToggle(note.id, !note.isPinned)}
            className={`p-1.5 rounded-sm transition-colors ${
              note.isPinned 
                ? 'text-primary hover:bg-primary/10' 
                : 'text-slate hover:text-white hover:bg-zinc-800'
            }`}
            title={note.isPinned ? 'Unpin note' : 'Pin note'}
          >
            <Pin className="w-3.5 h-3.5" fill={note.isPinned ? 'currentColor' : 'none'} />
          </button>
          
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this note?')) {
                onDelete(note.id);
              }
            }}
            className="p-1.5 rounded-sm text-slate hover:text-error hover:bg-error/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
            title="Delete note"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content Preview */}
      <Link to={`/notes/${note.id}`} className="flex-1 block mb-6">
        <p className="font-body text-sm text-slate line-clamp-3 leading-[1.6]">
          {previewText || <span className="italic text-slate/40">No content</span>}
        </p>
      </Link>

      {/* Footer Info */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4 mt-auto">
        <span className="font-mono text-xs text-slate tracking-wider uppercase">
          {formattedDate}
        </span>
        {note.isPinned && (
          <span className="font-mono text-[10px] bg-primary text-black font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wider scale-90">
            PINNED
          </span>
        )}
      </div>
    </div>
  );
};

export default NoteCard;
