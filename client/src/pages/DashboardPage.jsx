import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Loader2, Home, Mic, BookOpen, Settings, Bell,
  Trash2, Pin, Menu, X, FileText,
  Folder, FolderPlus, Edit3, Check, GripVertical, Upload
} from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';
import { UserButton } from '@clerk/clerk-react';

// Helper to extract text from HTML content for preview snippet (XSS-safe, ReDoS-safe)
const getSnippet = (htmlContent) => {
  if (!htmlContent) return 'Empty content...';
  let text = '';
  let inTag = false;
  for (let i = 0; i < htmlContent.length; i++) {
    const char = htmlContent[i];
    if (char === '<') {
      inTag = true;
    } else if (char === '>') {
      inTag = false;
    } else if (!inTag) {
      text += char;
    }
  }
  return text.trim() || 'Empty content...';
};

const DashboardPage = () => {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');

  // Workspace directories states
  const [activeFolderId, setActiveFolderId] = useState(null); // null = All, 'standalone' = No folder, number = folder ID
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  const [draggedOverFolderId, setDraggedOverFolderId] = useState(null);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterPinnedOnly, setFilterPinnedOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Query notes with advanced search filters
  const { data: notesResponse, isLoading, isError } = useQuery({
    queryKey: ['notes', searchQuery, startDate, endDate, filterPinnedOnly],
    queryFn: async () => {
      if (searchQuery || startDate || endDate || filterPinnedOnly) {
        let endpoint = `/notes/search?q=${encodeURIComponent(searchQuery || '')}`;
        if (startDate) endpoint += `&startDate=${encodeURIComponent(startDate)}`;
        if (endDate) endpoint += `&endDate=${encodeURIComponent(endDate)}`;
        if (filterPinnedOnly) endpoint += `&isPinned=true`;
        const res = await api.get(endpoint);
        return res.data;
      }
      const res = await api.get('/notes');
      return res.data;
    },
  });

  const notes = notesResponse?.data || [];

  // Query live folders/directories
  const { data: foldersResponse } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const res = await api.get('/folders');
      return res.data;
    },
  });

  const folders = foldersResponse?.data || [];

  // Create Note mutation
  const createNoteMutation = useMutation({
    mutationFn: async () => {
      const folderId = typeof activeFolderId === 'number' ? activeFolderId : null;
      const res = await api.post('/notes', {
        title: 'Untitled Note',
        content: '',
        folderId
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['notes']);
      queryClient.invalidateQueries(['folders']);
      toast.success('Note created');
      navigate(`/notes/${data.data.id}`);
    },
    onError: () => {
      toast.error('Failed to create note');
    },
  });

  const importNoteMutation = useMutation({
    mutationFn: async ({ filename, content, format }) => {
      const folderId = typeof activeFolderId === 'number' ? activeFolderId : null;
      const res = await api.post('/notes/import', {
        filename,
        content,
        format,
        folderId
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      queryClient.invalidateQueries(['folders']);
      toast.success('Note imported successfully');
    },
    onError: (err) => {
      const errorMsg = err.response?.data?.error || 'Failed to import note';
      toast.error(errorMsg);
    }
  });

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    reader.onload = (event) => {
      const content = event.target?.result;
      if (!content) return;
      
      let format = 'text';
      if (extension === 'json') {
        format = 'json';
      } else if (extension === 'md') {
        format = 'markdown';
      }
      
      importNoteMutation.mutate({
        filename: file.name,
        content,
        format
      });
    };

    reader.readAsText(file);
    e.target.value = '';
  };

  // Delete Note mutation
  const deleteNoteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/notes/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      queryClient.invalidateQueries(['folders']);
      toast.success('Note deleted');
    },
    onError: () => {
      toast.error('Failed to delete note');
    },
  });

  // Pin Toggle mutation
  const pinToggleMutation = useMutation({
    mutationFn: async ({ id, isPinned }) => {
      const res = await api.put(`/notes/${id}`, { isPinned });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
    },
    onError: () => {
      toast.error('Failed to update note status');
    },
  });

  // Folder Mutations
  const createFolderMutation = useMutation({
    mutationFn: async (name) => {
      const res = await api.post('/folders', { name });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['folders']);
      setIsCreatingFolder(false);
      setNewFolderName('');
      toast.success('Workspace folder created');
    },
    onError: () => {
      toast.error('Failed to create folder');
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/folders/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['folders']);
      queryClient.invalidateQueries(['notes']);
      if (activeFolderId === editingFolderId) {
        setActiveFolderId(null);
      }
      toast.success('Workspace folder deleted');
    },
    onError: () => {
      toast.error('Failed to delete folder');
    },
  });

  const renameFolderMutation = useMutation({
    mutationFn: async ({ id, name }) => {
      const res = await api.put(`/folders/${id}`, { name });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['folders']);
      setEditingFolderId(null);
      setEditingFolderName('');
      toast.success('Workspace folder renamed');
    },
    onError: () => {
      toast.error('Failed to rename folder');
    },
  });

  // Drag and Drop Note to Folder mutation
  const moveNoteToFolderMutation = useMutation({
    mutationFn: async ({ noteId, folderId }) => {
      const res = await api.put(`/notes/${noteId}`, { folderId });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      queryClient.invalidateQueries(['folders']);
      toast.success('Note moved successfully');
    },
    onError: () => {
      toast.error('Failed to move note');
    },
  });

  // Filter notes locally based on selected directory / folder
  const filteredNotes = notes.filter((note) => {
    if (activeFolderId === 'standalone') {
      return note.folderId === null;
    }
    if (activeFolderId !== null) {
      return note.folderId === Number(activeFolderId);
    }
    return true;
  });

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const unpinnedNotes = filteredNotes.filter(n => !n.isPinned);


  // Handle Drag/Drop Operations
  const handleDragStart = (e, noteId) => {
    e.dataTransfer.setData('text/plain', noteId);
  };

  const handleDrop = (e, targetFolderId) => {
    e.preventDefault();
    setDraggedOverFolderId(null);
    const noteId = e.dataTransfer.getData('text/plain');
    if (noteId) {
      moveNoteToFolderMutation.mutate({ noteId, folderId: targetFolderId });
    }
  };

  const handleCreateFolderSubmit = (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    createFolderMutation.mutate(newFolderName.trim());
  };

  const handleRenameFolderSubmit = (e, folderId) => {
    e.preventDefault();
    if (!editingFolderName.trim()) return;
    renameFolderMutation.mutate({ id: folderId, name: editingFolderName.trim() });
  };

  const renderNotesList = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-10">
          <Loader2 className="w-7 h-7 animate-spin text-[#285CCC] mb-3" />
          <span className="text-xs font-semibold text-[#6B8B90]">Loading notes...</span>
        </div>
      );
    }
    if (isError) {
      return (
        <div className="text-center py-8 border border-[#ba1a1a]/20 bg-[#ba1a1a]/5 rounded-2xl">
          <p className="text-sm font-semibold text-[#ba1a1a]">Failed to fetch notes</p>
          <p className="text-xs text-[#6B8B90] mt-1">Please check database connection.</p>
        </div>
      );
    }
    if (filteredNotes.length > 0) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {unpinnedNotes.map((note) => (
            <div
              key={note.id}
              draggable
              onDragStart={(e) => handleDragStart(e, note.id)}
              onClick={() => navigate(`/notes/${note.id}`)}
              className="group bg-white rounded-2xl p-5 border border-[#E5E7EB]/60 shadow-[0_4px_15px_rgba(0,0,0,0.01)] hover:shadow-[0_8px_25px_rgba(40,92,204,0.05)] hover:border-[#285CCC]/30 hover:translate-y-[-1px] transition-all duration-300 flex flex-col justify-between min-h-[170px] cursor-pointer relative"
            >
              <div className="absolute left-2.5 top-5 opacity-0 group-hover:opacity-40 transition-opacity cursor-grab">
                <GripVertical className="w-3.5 h-3.5 text-[#1A1C21]" />
              </div>
              <div className="group-hover:pl-2 transition-all">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-[#E5EEFF] flex items-center justify-center shrink-0">
                    <FileText className="w-4.5 h-4.5 text-[#285CCC]" />
                  </div>
                  <span className="text-[10px] font-bold text-[#6B8B90]/70">
                    {new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-display font-bold text-sm text-[#1A1C21] group-hover:text-[#285CCC] transition-colors line-clamp-1">
                    {note.title || 'Untitled Note'}
                  </h4>
                  {note.folderId && (
                    <span className="text-[9px] bg-[#285CCC]/10 text-[#285CCC] px-1.5 py-0.5 rounded-md font-bold max-w-[80px] truncate">
                      {folders.find(f => f.id === note.folderId)?.name}
                    </span>
                  )}
                </div>
                <p className="font-body text-xs text-[#6B8B90] mt-1.5 line-clamp-2 leading-[1.6]">
                  {getSnippet(note.content)}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5E7EB]/40 pt-3 mt-3 opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    pinToggleMutation.mutate({ id: note.id, isPinned: true });
                  }}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-[#285CCC] hover:text-[#1A1C21]"
                >
                  <Pin className="w-3.5 h-3.5" /> Pin note
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Delete this note?')) {
                      deleteNoteMutation.mutate(note.id);
                    }
                  }}
                  className="text-[10px] font-bold text-[#ba1a1a] hover:opacity-85"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-[#E5E7EB]/50">
        <p className="text-sm font-bold text-[#6B8B90]">No notes created in this Workspace folder yet.</p>
        <p className="text-xs text-[#6B8B90]/70 mt-1">Tap the "New Note" button or drag a note here to get started.</p>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#FCFBF7] text-[#1A1C21] font-body relative overflow-hidden">

      {/* LEFT SIDEBAR (Desktop: static, Mobile: sliding drawer) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#FFF2BD] border-r border-[#E5E7EB]/50 px-6 py-8 flex flex-col justify-between transition-transform duration-300 ease-in-out
        lg:static lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="space-y-8 overflow-y-auto max-h-[85vh] pr-1">
          {/* Logo Area */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <svg className="w-7 h-7 text-[#285CCC]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4Z" />
              </svg>
              <span className="font-display font-extrabold text-xl text-[#1A1C21]">Noteful</span>
            </div>
            {/* Close Sidebar Button (Mobile) */}
            <button className="lg:hidden text-[#1A1C21]" onClick={() => setIsSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {/* Profile Navigation inside mobile/tablet sidebar */}
            <div className="lg:hidden mt-3 pt-3 border-t border-[#E5E7EB]/30">
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl hover:bg-white/40 transition-all">
                <UserButton afterSignOutUrl="/" showName appearance={{
                  elements: {
                    userButtonBox: 'flex-row-reverse w-full justify-end gap-3',
                    userButtonAvatarBox: 'w-6 h-6 border border-[#E5E7EB]',
                    userButtonOuterIdentifier: 'text-[#1A1C21]/80 font-bold text-sm hover:text-[#285CCC] transition-colors'
                  }
                }} />
              </div>
            </div>

            {[
              { name: 'Home', icon: Home },
              { name: 'Transcribe', icon: Mic },
              { name: 'My Library', icon: BookOpen },
              { name: 'Settings', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setIsSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-semibold transition-all relative
                    ${isActive
                      ? 'bg-white text-[#285CCC] shadow-[0_4px_15px_rgba(0,0,0,0.02)]'
                      : 'text-[#1A1C21]/75 hover:bg-white/40 hover:text-[#1A1C21]'
                    }
                  `}
                >
                  {/* Left Active Line */}
                  {isActive && (
                    <span className="absolute left-0 top-1/3 bottom-1/3 w-1.5 bg-[#285CCC] rounded-r-full" />
                  )}
                  <Icon className={`w-5 h-5 ${isActive ? 'text-[#285CCC]' : 'text-[#1A1C21]/60'}`} strokeWidth={2.2} />
                  {tab.name}
                </button>
              );
            })}
          </nav>

          {/* Directories / Workspaces Section */}
          <div className="pt-4 border-t border-[#E5E7EB]/40">
            <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-[#6B8B90] uppercase mb-3 px-2">
              <span>Workspaces</span>
              <div className="flex items-center gap-1.5">
                {/* Import Note Icon */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportFile}
                  accept=".json,.md,.txt"
                  className="hidden"
                />
                <button
                  onClick={handleImportClick}
                  className="hover:text-[#285CCC] transition-colors p-1"
                  title="Import note (JSON/Markdown)"
                >
                  <Upload className="w-4 h-4 text-[#1A1C21]/60 hover:text-[#285CCC]" />
                </button>
                {/* Page Icon (Create note) */}
                <button
                  onClick={() => createNoteMutation.mutate()}
                  className="hover:text-[#285CCC] transition-colors p-1"
                  title={typeof activeFolderId === 'number' ? "Create note in this directory" : "Create standalone note"}
                >
                  <FileText className="w-4 h-4 text-[#1A1C21]/60 hover:text-[#285CCC]" />
                </button>
                {/* Directory Icon (Create folder) */}
                <button
                  onClick={() => setIsCreatingFolder(!isCreatingFolder)}
                  className="hover:text-[#285CCC] transition-colors p-1"
                  title="Create workspace folder"
                >
                  <FolderPlus className="w-4 h-4 text-[#1A1C21]/60 hover:text-[#285CCC]" />
                </button>
              </div>
            </div>

            {/* Create Folder Form */}
            {isCreatingFolder && (
              <form onSubmit={handleCreateFolderSubmit} className="mb-3 px-2">
                <input
                  type="text"
                  placeholder="Folder name..."
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#285CCC] transition-all"
                />
                <div className="flex gap-2 justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingFolder(false);
                      setNewFolderName('');
                    }}
                    className="text-[10px] font-bold text-[#6B8B90]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="text-[10px] font-bold text-[#285CCC]"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {/* Workspace Navigation & Drop zones */}
            <div className="space-y-1">

              {/* Standalone Filter / Drop zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDragEnter={() => setDraggedOverFolderId('standalone')}
                onDragLeave={() => setDraggedOverFolderId(null)}
                onDrop={(e) => handleDrop(e, null)}
                onClick={() => {
                  setActiveFolderId('standalone');
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer
                  ${activeFolderId === 'standalone'
                    ? 'bg-white text-[#285CCC]'
                    : 'text-[#1A1C21]/80 hover:bg-white/40'
                  }
                  ${draggedOverFolderId === 'standalone' ? 'bg-[#285CCC]/10 border border-[#285CCC]' : 'border border-transparent'}
                `}
              >
                <FileText className="w-4 h-4 text-[#285CCC]" />
                <span className="flex-1 truncate">Standalone Notes</span>
                <span className="text-[10px] bg-[#1A1C21]/5 text-[#1A1C21]/60 px-2 py-0.5 rounded-md font-semibold">
                  {notes.filter(n => n.folderId === null).length}
                </span>
              </div>

              {/* Show All Filter */}
              <div
                onClick={() => {
                  setActiveFolderId(null);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer
                  ${activeFolderId === null
                    ? 'bg-white text-[#285CCC]'
                    : 'text-[#1A1C21]/80 hover:bg-white/40'
                  }
                `}
              >
                <Folder className="w-4 h-4 text-[#6B8B90]" />
                <span className="flex-1 truncate">All Workspace Notes</span>
                <span className="text-[10px] bg-[#1A1C21]/5 text-[#1A1C21]/60 px-2 py-0.5 rounded-md font-semibold">
                  {notes.length}
                </span>
              </div>

              <div className="h-px bg-[#E5E7EB]/40 my-2" />

              {/* Live folders */}
              {folders.map((folder) => {
                const isEditing = editingFolderId === folder.id;
                const isDraggedOver = draggedOverFolderId === folder.id;
                const isActive = activeFolderId === folder.id;

                return (
                  <div
                    key={folder.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnter={() => setDraggedOverFolderId(folder.id)}
                    onDragLeave={() => setDraggedOverFolderId(null)}
                    onDrop={(e) => handleDrop(e, folder.id)}
                    className={`
                      relative group flex items-center justify-between rounded-xl transition-all cursor-pointer border
                      ${isActive ? 'bg-white text-[#285CCC] border-transparent shadow-xs' : 'text-[#1A1C21]/80 hover:bg-white/40 border-transparent'}
                      ${isDraggedOver ? 'bg-[#285CCC]/10 border-[#285CCC]' : ''}
                    `}
                  >
                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleRenameFolderSubmit(e, folder.id)}
                        className="flex items-center gap-2 p-1.5 w-full"
                      >
                        <input
                          type="text"
                          value={editingFolderName}
                          onChange={(e) => setEditingFolderName(e.target.value)}
                          className="flex-1 px-2 py-1 text-xs border border-[#E5E7EB] rounded-lg bg-white focus:outline-none"
                          autoFocus
                        />
                        <button type="submit" className="text-emerald-600 hover:text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingFolderId(null)}
                          className="text-[#6B8B90] hover:text-[#1A1C21]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <>
                        <div
                          onClick={() => {
                            setActiveFolderId(folder.id);
                            setIsSidebarOpen(false);
                          }}
                          className="flex-1 flex items-center gap-3 px-3 py-2.5 select-none"
                        >
                          <Folder className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#285CCC]' : 'text-[#1A1C21]/60'}`} />
                          <span className="truncate font-semibold text-xs">{folder.name}</span>
                          <span className="text-[10px] bg-[#1A1C21]/5 text-[#1A1C21]/60 px-1.5 py-0.5 rounded-md font-semibold">
                            {folder.notes?.length || 0}
                          </span>
                        </div>

                        {/* Hover options: Rename & Delete */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 pr-2.5 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingFolderId(folder.id);
                              setEditingFolderName(folder.name);
                            }}
                            className="p-1 hover:bg-white/60 rounded-md text-[#6B8B90] hover:text-[#285CCC]"
                            title="Rename folder"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Delete this folder workspace? Notes will not be deleted.')) {
                                deleteFolderMutation.mutate(folder.id);
                              }
                            }}
                            className="p-1 hover:bg-white/60 rounded-md text-[#6B8B90] hover:text-[#ba1a1a]"
                            title="Delete folder"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* OVERLAY FOR MOBILE SIDEBAR */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/15 backdrop-blur-xs lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto px-6 py-8 lg:px-12 lg:py-10">

        {/* Main Content Header */}
        <header className="flex items-center justify-between gap-4 mb-10 pb-4 border-b border-[#E5E7EB]/40">

          {/* Search bar */}
          <div className="flex flex-col gap-3 flex-1 max-w-xl relative">
            <div className="flex items-center gap-2 w-full">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6B8B90]" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-11 pr-5 py-3.5 border border-[#E5E7EB] rounded-2xl bg-white font-body text-sm text-[#1A1C21] placeholder-[#6B8B90]/70 focus:border-[#285CCC] focus:outline-none transition-all shadow-xs"
                />
                {searchInput && (
                  <button
                    onClick={() => {
                      setSearchInput('');
                      setSearchQuery('');
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#6B8B90] hover:text-[#1A1C21]"
                  >
                    Clear
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-3.5 border rounded-2xl text-xs font-bold transition-all shadow-xs shrink-0 ${
                  showFilters
                    ? 'bg-[#285CCC] text-white border-transparent'
                    : 'bg-white text-[#1A1C21]/80 border-[#E5E7EB] hover:bg-[#FFF2BD]/30'
                }`}
              >
                Filters
              </button>
            </div>

            {/* Collapsible Advanced Filters Drawer */}
            {showFilters && (
              <div className="absolute top-[56px] left-0 right-0 z-30 flex flex-wrap gap-4 p-4 bg-[#FCFBF7] border border-[#E5E7EB] rounded-2xl shadow-lg transition-all animate-fadeIn">
                <div className="flex flex-col gap-1 min-w-[120px]">
                  <label className="text-[9px] font-bold text-[#6B8B90] uppercase tracking-wider">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-2.5 py-1.5 border border-[#E5E7EB] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#285CCC] bg-white"
                  />
                </div>
                <div className="flex flex-col gap-1 min-w-[120px]">
                  <label className="text-[9px] font-bold text-[#6B8B90] uppercase tracking-wider">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-2.5 py-1.5 border border-[#E5E7EB] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#285CCC] bg-white"
                  />
                </div>
                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    id="pinned-filter"
                    checked={filterPinnedOnly}
                    onChange={(e) => setFilterPinnedOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-[#E5E7EB] text-[#285CCC] focus:ring-[#285CCC]"
                  />
                  <label htmlFor="pinned-filter" className="text-xs font-bold text-[#1A1C21]/85 select-none cursor-pointer">
                    Pinned Only
                  </label>
                </div>
                <div className="flex items-center pt-4 ml-auto">
                  <button
                    onClick={() => {
                      setStartDate('');
                      setEndDate('');
                      setFilterPinnedOnly(false);
                    }}
                    className="text-xs font-bold text-[#ba1a1a] hover:underline"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button className="relative p-2.5 bg-white border border-[#E5E7EB] rounded-2xl hover:bg-[#FAF8F2] transition-colors shadow-xs">
              <Bell className="w-5 h-5 text-[#1A1C21]/80" strokeWidth={2.2} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#ba1a1a] rounded-full" />
            </button>

            {/* Create Note Pill Button */}
            <button
              onClick={() => createNoteMutation.mutate()}
              disabled={createNoteMutation.isPending}
              className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#285CCC] px-5 py-3 text-sm font-bold text-white hover:bg-[#285CCC]/95 disabled:opacity-50 transition-colors shadow-sm"
            >
              {createNoteMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4.5 h-4.5" />
              )}
              <span>New Note</span>
            </button>

            {/* User Avatar */}
            <div className="hidden lg:block border border-[#E5E7EB] rounded-full p-0.5 shadow-xs bg-white">
              <UserButton afterSignOutUrl="/" appearance={{
                elements: {
                  userButtonAvatarBox: 'w-9 h-9'
                }
              }} />
            </div>

            {/* Hamburger Toggle */}
            <button
              className="lg:hidden p-2.5 bg-white border border-[#E5E7EB] rounded-2xl hover:bg-[#FAF8F2] text-[#1A1C21] transition-colors shadow-xs"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Dashboard Title & Mobile Pencil Button */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl font-extrabold text-[#1A1C21] tracking-tight">Dashboard</h1>
            {activeFolderId !== null && (
              <p className="text-xs text-[#6B8B90] mt-1 font-semibold flex items-center gap-1">
                <Folder className="w-3.5 h-3.5" />
                <span>Viewing workspace: {activeFolderId === 'standalone' ? 'Standalone' : folders.find(f => f.id === activeFolderId)?.name || 'Folder'}</span>
                <button onClick={() => setActiveFolderId(null)} className="text-[#285CCC] hover:underline ml-2">Show all</button>
              </p>
            )}
          </div>

          {/* Circular Pencil Button for Mobile only */}
          <button
            onClick={() => createNoteMutation.mutate()}
            disabled={createNoteMutation.isPending}
            className="md:hidden flex items-center justify-center w-11 h-11 rounded-full bg-[#285CCC] hover:bg-[#285CCC]/95 text-white shadow-md transition-all shrink-0 active:scale-95"
            title="New Note"
          >
            {createNoteMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 20.08a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
              </svg>
            )}
          </button>
        </div>

        {/* Column Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

          {/* LEFT 2/3 COLUMN: Coming Up & Today Lists */}
          <div className="lg:col-span-2 space-y-10">

            {/* Pinned / Coming Up Card Container */}
            <div className="bg-[#FFF2BD]/50 rounded-3xl p-6 border border-[#FFF2BD] shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2 font-display text-lg font-extrabold text-[#1A1C21]">
                  <Pin className="w-5 h-5 text-[#285CCC] fill-current" />
                  <span>Coming up</span>
                </div>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-[#285CCC] hover:underline"
                >
                  View all
                </button>
              </div>

              {/* Pinned Note items */}
              <div className="space-y-4">
                {pinnedNotes.length > 0 ? (
                  pinnedNotes.map((note) => (
                    <div
                      key={note.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, note.id)}
                      onClick={() => navigate(`/notes/${note.id}`)}
                      className="group bg-white rounded-2xl p-5 border border-[#E5E7EB]/50 shadow-xs hover:shadow-md hover:translate-y-[-1px] transition-all duration-300 flex items-start gap-4 cursor-pointer relative"
                    >
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-40 transition-opacity cursor-grab">
                        <GripVertical className="w-4 h-4 text-[#1A1C21]" />
                      </div>
                      <div className="w-10 h-10 rounded-full bg-[#E5EEFF] flex items-center justify-center shrink-0 ml-2 group-hover:ml-4 transition-all">
                        <FileText className="w-5 h-5 text-[#285CCC]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-display font-bold text-sm text-[#1A1C21] group-hover:text-[#285CCC] transition-colors truncate">
                            {note.title || 'Untitled Note'}
                          </h4>
                          {note.folderId && (
                            <span className="text-[9px] bg-[#285CCC]/10 text-[#285CCC] px-1.5 py-0.5 rounded-md font-bold max-w-[80px] truncate">
                              {folders.find(f => f.id === note.folderId)?.name}
                            </span>
                          )}
                        </div>
                        <p className="font-body text-xs text-[#6B8B90] mt-1.5 line-clamp-2 leading-[1.6]">
                          {getSnippet(note.content)}
                        </p>
                        <div className="flex items-center justify-between mt-3 text-[10px] font-semibold text-[#6B8B90]">
                          <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                          <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                pinToggleMutation.mutate({ id: note.id, isPinned: false });
                              }}
                              className="text-[#285CCC] hover:text-[#1A1C21]"
                            >
                              Unpin
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Are you sure you want to delete this note?')) {
                                  deleteNoteMutation.mutate(note.id);
                                }
                              }}
                              className="text-[#ba1a1a] hover:opacity-85"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-2xl p-6 text-center border border-[#E5E7EB]/40">
                    <p className="text-xs font-bold text-[#6B8B90]">No pinned notes in this view</p>
                    <p className="text-[10px] text-[#6B8B90]/70 mt-1">Drag notes here or tap "Pin note" option below to organize</p>
                  </div>
                )}
              </div>
            </div>

            {/* Today List Section */}
            <div className="space-y-6">
              <h2 className="font-display text-xl font-bold text-[#1A1C21]">Today</h2>

              {renderNotesList()}
            </div>

          </div>

          {/* RIGHT COLUMN: Weekly Stats & Tags */}
          <div className="space-y-6">

            {/* WEEKLY SUMMARY CARD */}
            <div className="bg-[#E5EEFF] rounded-3xl p-6 border border-[#285CCC]/5 shadow-[0_4px_20px_rgba(40,92,204,0.02)]">
              <span className="text-[10px] font-bold text-[#6B8B90]/90 tracking-widest uppercase">Weekly Summary</span>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <h3 className="font-display text-4xl font-extrabold text-[#1A1C21]">
                    {isLoading ? '-' : notes.length}
                  </h3>
                  <p className="text-xs font-semibold text-[#6B8B90] mt-1">Notes Created</p>
                </div>
                <div>
                  <h3 className="font-display text-4xl font-extrabold text-[#1A1C21]">3.5h</h3>
                  <p className="text-xs font-semibold text-[#6B8B90] mt-1">Transcribed</p>
                </div>
              </div>
            </div>

            {/* JUMP BACK IN CARD */}
            <div className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
              <span className="text-[10px] font-bold text-[#6B8B90]/90 tracking-widest uppercase">Jump Back In</span>

              <div className="flex flex-wrap gap-2.5 mt-5">
                {[
                  '#UXResearch',
                  '#Q3Planning',
                  '#DesignSystem',
                  '#ClientFeedback',
                ].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="bg-[#E5EEFF] text-[#285CCC] hover:bg-[#285CCC]/10 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};

export default DashboardPage;
