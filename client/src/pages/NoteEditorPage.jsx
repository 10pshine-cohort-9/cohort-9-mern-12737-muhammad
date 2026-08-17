import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
  ArrowLeft, Bold, Italic, Strikethrough, Code,
  Heading1, Heading2, List, ListOrdered, Undo, Redo, Save, Loader2, Check
} from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';

const NoteEditorPage = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [isDirty, setIsDirty] = useState(false);

  // Fetch the specific note details
  const { data: noteResponse, isLoading, isError } = useQuery({
    queryKey: ['note', id],
    queryFn: async () => {
      const res = await api.get(`/notes/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const note = noteResponse?.data;

  // Initialize TipTap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Write your thoughts here...',
      }),
    ],
    content: '',
    onUpdate: ({ editor }) => {
      setIsDirty(true);
    },
  });

  // Load note content into editor and state once fetched
  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      if (editor && editor.getHTML() !== note.content) {
        editor.commands.setContent(note.content || '');
      }
      setIsDirty(false);
    }
  }, [note, editor]);

  // Update Note mutation
  const updateNoteMutation = useMutation({
    mutationFn: async ({ title, content }) => {
      const res = await api.put(`/notes/${id}`, { title, content });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['note', id]);
      queryClient.invalidateQueries(['notes']);
      setIsDirty(false);
      toast.success('Changes saved');
    },
    onError: () => {
      toast.error('Failed to save note changes');
    },
  });

  const handleExport = async (format) => {
    try {
      const response = await api.get(`/notes/${id}/export`, {
        params: { format },
        responseType: format === 'json' ? 'json' : 'text'
      });

      const data = response.data;
      const fileData = format === 'json' ? JSON.stringify(data, null, 2) : data;
      const mimeType = format === 'json' ? 'application/json' : 'text/markdown';
      const fileExtension = format === 'json' ? 'json' : 'md';

      const blob = new Blob([fileData], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title || 'note'}.${fileExtension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success(`Note exported as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error('Failed to export note');
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    updateNoteMutation.mutate({
      title,
      content: editor ? editor.getHTML() : '',
    });
  };

  const getSaveStatus = () => {
    if (updateNoteMutation.isPending) {
      return 'Saving...';
    }
    if (isDirty) {
      return <span className="text-[#285CCC] animate-pulse">Unsaved changes</span>;
    }
    return (
      <span className="text-[#3f6469] font-bold flex items-center gap-1.5">
        <Check className="w-4 h-4 text-[#3f6469]" strokeWidth={2.5} />
        Saved
      </span>
    );
  };


  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] bg-[#FCFBF7] text-[#1A1C21]">
        <Loader2 className="w-8 h-8 animate-spin text-[#285CCC] mb-4" />
        <p className="font-display text-xs font-bold text-[#6B8B90] uppercase tracking-widest">LOADING NOTE PAYLOAD...</p>
      </div>
    );
  }

  if (isError || !note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] bg-[#FCFBF7] text-[#1A1C21] text-center px-6">
        <h3 className="font-display text-2xl font-bold text-[#ba1a1a]">Note Not Found</h3>
        <p className="font-body text-sm text-[#6B8B90] mt-2 max-w-sm">The note you are trying to view does not exist or you do not have permission.</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#285CCC] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#285CCC]/95"
        >
          <ArrowLeft className="w-4.5 h-4.5" /> Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-canvas text-ink min-h-screen py-8 px-6 lg:px-12">
      <div className="mx-auto max-w-4xl">

        {/* Editor Controls Header */}
        <div className="flex items-center justify-between border-b border-ink/40 pb-5 mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#D1D5DB] px-3.5 py-2 sm:px-5 sm:py-2 text-xs sm:text-sm font-bold text-[#1A1C21] hover:bg-[#FFF2BD]/30 hover:border-[#1A1C21]/20 transition-all shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#285CCC]" strokeWidth={2.5} />
            <span className="inline sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Dashboard</span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-xs font-semibold text-[#6B8B90]">
              {getSaveStatus()}
            </span>

            <button
              onClick={() => handleExport('markdown')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] px-3.5 py-2 text-xs font-bold text-[#1A1C21] hover:bg-[#FFF2BD]/30 hover:border-[#1A1C21]/20 transition-all shadow-xs"
            >
              Export Markdown
            </button>
            <button
              onClick={() => handleExport('json')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] px-3.5 py-2 text-xs font-bold text-[#1A1C21] hover:bg-[#FFF2BD]/30 hover:border-[#1A1C21]/20 transition-all shadow-xs"
            >
              Export JSON
            </button>

            <button
              onClick={handleSave}
              disabled={updateNoteMutation.isPending || (!isDirty && title === note.title)}
              className="inline-flex items-center gap-2 rounded-full bg-[#285CCC] px-4.5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#285CCC]/95 disabled:opacity-40 transition-all shadow-sm"
            >
              {updateNoteMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Display Title Input */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Document Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setIsDirty(true);
            }}
            className="w-full font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-ink bg-transparent focus:outline-none border-b border-ink/80 hover:border-[#D1D5DB] focus:border-[#285CCC] py-2.5 transition-all"
            />
        </div>

        {/* Custom TipTap Toolbar */}
        {editor && (
          <div className="flex flex-wrap gap-1.5 items-center bg-white p-2 rounded-2xl border border-[#E5E7EB] mb-5 select-none shadow-[0_4px_15px_rgba(0,0,0,0.02)]">
            <button
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('bold') ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Bold"
            >
              <Bold className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('italic') ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Italic"
            >
              <Italic className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('strike') ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Strikethrough"
            >
              <Strikethrough className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('code') ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Inline Code"
            >
              <Code className="w-4 h-4" strokeWidth={2.5} />
            </button>

            <div className="w-px h-6 bg-[#E5E7EB] mx-1.5" />

            <button
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('heading', { level: 1 }) ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Heading 1"
            >
              <Heading1 className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('heading', { level: 2 }) ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" strokeWidth={2.5} />
            </button>

            <div className="w-px h-6 bg-[#E5E7EB] mx-1.5" />

            <button
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('bulletList') ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Bullet List"
            >
              <List className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`p-2 rounded-xl transition-all ${editor.isActive('orderedList') ? 'bg-[#285CCC] text-white' : 'hover:bg-[#FFF2BD]/40 text-[#1A1C21]/80'}`}
              title="Ordered List"
            >
              <ListOrdered className="w-4 h-4" strokeWidth={2.5} />
            </button>

            <div className="w-px h-6 bg-[#E5E7EB] mx-1.5" />

            <button
              onClick={() => editor.chain().undo().run()}
              disabled={!editor.can().undo()}
              className="p-2 rounded-xl text-[#1A1C21]/80 hover:bg-[#FFF2BD]/40 disabled:opacity-30 transition-all"
              title="Undo"
            >
              <Undo className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => editor.chain().redo().run()}
              disabled={!editor.can().redo()}
              className="p-2 rounded-xl text-[#1A1C21]/80 hover:bg-[#FFF2BD]/40 disabled:opacity-30 transition-all"
              title="Redo"
            >
              <Redo className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* TipTap Editor Container */}
        <div className="border border-[#E5E7EB] rounded-3xl bg-white min-h-[440px] p-6 md:p-8 focus-within:border-[#285CCC] focus-within:ring-2 focus-within:ring-[#285CCC]/10 transition-all shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
          <EditorContent editor={editor} className="prose prose-sm max-w-none focus:outline-none min-h-[400px] font-body text-[#1A1C21]" />
        </div>

      </div>
    </div>
  );
};

export default NoteEditorPage;
