const { expect } = require('chai');
const sinon = require('sinon');
const noteService = require('../../src/services/noteService');
const noteController = require('../../src/controllers/noteController');

describe('NoteController Unit Tests', () => {
  let req, res, next, getNotesStub, createNoteStub;

  beforeEach(() => {
    req = {
      userId: 10,
      body: {},
      params: {},
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
    };
    next = sinon.stub();
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getNotes', () => {
    it('should return notes data with 200 status', async () => {
      const mockNotes = [{ id: 1, title: 'Note 1' }];
      getNotesStub = sinon.stub(noteService, 'getNotes').resolves(mockNotes);

      await noteController.getNotes(req, res, next);

      expect(getNotesStub.calledOnceWith(10)).to.be.true;
      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith({ success: true, data: mockNotes })).to.be.true;
      expect(next.called).to.be.false;
    });

    it('should call next with error when service throws', async () => {
      const error = new Error('Database down');
      getNotesStub = sinon.stub(noteService, 'getNotes').rejects(error);

      await noteController.getNotes(req, res, next);

      expect(next.calledOnceWith(error)).to.be.true;
      expect(res.json.called).to.be.false;
    });
  });

  describe('createNote', () => {
    it('should create a note and return 201 status', async () => {
      req.body = { title: 'Test Note', content: 'Content' };
      const mockCreated = { id: 1, title: 'Test Note', content: 'Content', userId: 10 };
      createNoteStub = sinon.stub(noteService, 'createNote').resolves(mockCreated);

      await noteController.createNote(req, res, next);

      expect(createNoteStub.calledOnceWith(10, { title: 'Test Note', content: 'Content', isPinned: undefined, folderId: undefined })).to.be.true;
      expect(res.status.calledWith(201)).to.be.true;
      expect(res.json.calledWith({ success: true, data: mockCreated })).to.be.true;
    });

    it('should return 400 status if title is missing', async () => {
      req.body = { content: 'Content without title' };

      await noteController.createNote(req, res, next);

      expect(res.status.calledWith(400)).to.be.true;
      expect(res.json.calledWith({ success: false, error: 'Title is required' })).to.be.true;
    });
  });
});
