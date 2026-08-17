const noteService = require('../services/noteService');

const getNotes = async (req, res, next) => {
  try {
    const notes = await noteService.getNotes(req.userId);
    res.status(200).json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
};

const getNoteById = async (req, res, next) => {
  try {
    const note = await noteService.getNoteById(req.userId, req.params.id);
    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

const createNote = async (req, res, next) => {
  try {
    const { title, content, isPinned, folderId } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }
    const note = await noteService.createNote(req.userId, { title, content, isPinned, folderId });
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('notes_changed', { action: 'create', noteId: note.id });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const { title, content, isPinned, folderId } = req.body;
    const note = await noteService.updateNote(req.userId, req.params.id, { title, content, isPinned, folderId });
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('notes_changed', { action: 'update', noteId: note.id });

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    await noteService.deleteNote(req.userId, req.params.id);
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('notes_changed', { action: 'delete', noteId: req.params.id });

    res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const htmlToMarkdown = (html) => {
  if (!html) return '';
  return html
    .replace(/<h1>(.*?)<\/h1>/gi, '# $1\n\n')
    .replace(/<h2>(.*?)<\/h2>/gi, '## $1\n\n')
    .replace(/<h3>(.*?)<\/h3>/gi, '### $1\n\n')
    .replace(/<p>(.*?)<\/p>/gi, '$1\n\n')
    .replace(/<strong>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<b>(.*?)<\/b>/gi, '**$1**')
    .replace(/<em>(.*?)<\/em>/gi, '*$1*')
    .replace(/<i>(.*?)<\/i>/gi, '*$1*')
    .replace(/<code>(.*?)<\/code>/gi, '`$1`')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');
};

const markdownToHtml = (markdown) => {
  if (!markdown) return '';
  let html = markdown;
  html = html
    .replace(/^# (.*?)$/gm, '<h1>$1</h1>')
    .replace(/^## (.*?)$/gm, '<h2>$1</h2>')
    .replace(/^### (.*?)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>');
    
  const blocks = html.split(/\n\n+/);
  const wrapped = blocks.map(block => {
    const trimmed = block.trim();
    if (trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol')) {
      return trimmed;
    }
    return `<p>${trimmed.replace(/\n/g, '<br/>')}</p>`;
  });
  return wrapped.join('');
};

const searchNotes = async (req, res, next) => {
  try {
    const { q, folderId, isPinned, startDate, endDate } = req.query;
    const notes = await noteService.searchNotes(req.userId, q || '', { folderId, isPinned, startDate, endDate });
    res.status(200).json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
};

const exportNote = async (req, res, next) => {
  try {
    const note = await noteService.getNoteById(req.userId, req.params.id);
    const format = req.query.format || 'json';
    
    if (format === 'markdown') {
      const markdownContent = `# ${note.title}\n\n${htmlToMarkdown(note.content)}`;
      res.setHeader('Content-Type', 'text/markdown');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(note.title || 'note')}.md"`);
      return res.status(200).send(markdownContent);
    }
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(note.title || 'note')}.json"`);
    return res.status(200).json(note);
  } catch (error) {
    next(error);
  }
};

const importNote = async (req, res, next) => {
  try {
    const { filename, content, format, folderId } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, error: 'Content is required for import' });
    }
    
    let title = filename ? filename.replace(/\.[^/.]+$/, "") : 'Imported Note';
    let htmlContent = '';
    
    if (format === 'markdown') {
      htmlContent = markdownToHtml(content);
    } else if (format === 'json') {
      try {
        const parsed = typeof content === 'object' ? content : JSON.parse(content);
        title = parsed.title || title;
        htmlContent = parsed.content || '';
      } catch (err) {
        return res.status(400).json({ success: false, error: 'Invalid JSON content structure' });
      }
    } else {
      htmlContent = content;
    }
    
    const note = await noteService.createNote(req.userId, {
      title,
      content: htmlContent,
      folderId: folderId ? Number(folderId) : null
    });
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('notes_changed', { action: 'import', noteId: note.id });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  searchNotes,
  exportNote,
  importNote,
};
