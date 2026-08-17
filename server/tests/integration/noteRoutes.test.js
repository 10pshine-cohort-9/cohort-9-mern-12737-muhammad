process.env.CLERK_PUBLISHABLE_KEY = 'pk_test_ZW5hYmxlZC1naWJib24tODguY2xlcmsuYWNjb3VudHMuZGV2JA';
process.env.CLERK_SECRET_KEY = 'sk_test_123';

const { expect } = require('chai');
const request = require('supertest');
const sinon = require('sinon');

// Require auth middleware first so we can stub it before the app initializes
const authMiddleware = require('../../src/middleware/auth');

describe('Note Routes Integration Tests', () => {
  let app, requireAuthStub, requireDbUserStub, noteService;

  beforeEach(() => {
    // Stub the authentication middlewares to bypass Clerk validation during integration testing
    requireAuthStub = sinon.stub(authMiddleware, 'requireAuth').callsFake((req, res, next) => {
      req.auth = { userId: 'clerk_test_123' };
      next();
    });
    
    requireDbUserStub = sinon.stub(authMiddleware, 'requireDbUser').callsFake((req, res, next) => {
      req.userId = 1;
      req.dbUser = { id: 1, clerkId: 'clerk_test_123' };
      next();
    });

    // Require app and noteService now that middlewares are stubbed
    app = require('../../src/app');
    noteService = require('../../src/services/noteService');
  });

  afterEach(() => {
    sinon.restore();
    // Clear node cache of app to ensure clean stubbing in other tests
    delete require.cache[require.resolve('../../src/app')];
  });

  describe('GET /api/v1/notes', () => {
    it('should retrieve user notes', async () => {
      const mockNotes = [{ id: 1, title: 'Integration Test Note', content: 'content' }];
      const getNotesStub = sinon.stub(noteService, 'getNotes').resolves(mockNotes);

      const res = await request(app)
        .get('/api/v1/notes')
        .expect(200);

      expect(res.body.success).to.be.true;
      expect(res.body.data).to.deep.equal(mockNotes);
      expect(getNotesStub.calledOnceWith(1)).to.be.true;
    });
  });

  describe('POST /api/v1/notes', () => {
    it('should create a new note', async () => {
      const noteInput = { title: 'Create Route Note', content: 'test content' };
      const mockCreated = { id: 2, userId: 1, ...noteInput, isPinned: false };
      const createNoteStub = sinon.stub(noteService, 'createNote').resolves(mockCreated);

      const res = await request(app)
        .post('/api/v1/notes')
        .send(noteInput)
        .expect(201);

      expect(res.body.success).to.be.true;
      expect(res.body.data).to.deep.equal(mockCreated);
      expect(createNoteStub.calledOnceWith(1, { title: 'Create Route Note', content: 'test content', isPinned: undefined, folderId: undefined })).to.be.true;
    });

    it('should fail with 400 if title is missing', async () => {
      const res = await request(app)
        .post('/api/v1/notes')
        .send({ content: 'no title' })
        .expect(400);

      expect(res.body.success).to.be.false;
      expect(res.body.error).to.equal('Title is required');
    });
  });
});
