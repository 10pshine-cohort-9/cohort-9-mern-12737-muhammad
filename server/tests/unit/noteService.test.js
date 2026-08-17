const { expect } = require('chai');
const sinon = require('sinon');
const { Note } = require('../../src/models');
const noteService = require('../../src/services/noteService');

describe('NoteService Unit Tests', () => {
  let findAllStub, findOneStub, createStub;

  afterEach(() => {
    sinon.restore();
  });

  describe('getNotes', () => {
    it('should return all notes for a specific user ordered by pinned status', async () => {
      const mockNotes = [
        { id: 1, userId: 10, title: 'Pinned Note', isPinned: true },
        { id: 2, userId: 10, title: 'Normal Note', isPinned: false },
      ];

      findAllStub = sinon.stub(Note, 'findAll').resolves(mockNotes);

      const result = await noteService.getNotes(10);
      
      expect(result).to.deep.equal(mockNotes);
      expect(findAllStub.calledOnce).to.be.true;
      
      const callArgs = findAllStub.firstCall.args[0];
      expect(callArgs.where.userId).to.equal(10);
      expect(callArgs.order[0]).to.deep.equal(['isPinned', 'DESC']);
    });
  });

  describe('getNoteById', () => {
    it('should return a note if found', async () => {
      const mockNote = { id: 1, userId: 10, title: 'A Note' };
      findOneStub = sinon.stub(Note, 'findOne').resolves(mockNote);

      const result = await noteService.getNoteById(10, 1);
      
      expect(result).to.deep.equal(mockNote);
      expect(findOneStub.calledOnce).to.be.true;
    });

    it('should throw a 404 error if note not found', async () => {
      findOneStub = sinon.stub(Note, 'findOne').resolves(null);

      try {
        await noteService.getNoteById(10, 99);
        throw new Error('Test failed: Error was not thrown');
      } catch (err) {
        expect(err.message).to.equal('Note not found');
        expect(err.statusCode).to.equal(404);
      }
    });
  });

  describe('createNote', () => {
    it('should create and return a new note', async () => {
      const noteInput = { title: 'New Note', content: 'Some content', isPinned: false };
      const createdNote = { id: 5, userId: 10, ...noteInput };
      
      createStub = sinon.stub(Note, 'create').resolves(createdNote);

      const result = await noteService.createNote(10, noteInput);
      
      expect(result).to.deep.equal(createdNote);
      expect(createStub.calledOnce).to.be.true;
    });
  });
});
