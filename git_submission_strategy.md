# 10Pearls Shine — Week-by-Week Staging & Commit Strategy

This guide ensures your code compiles and runs successfully at the end of each weekly phase, avoiding unresolved import errors on GitHub (crucial for passing **CodeRabbit** automatic PR reviews).

---

## 🛠️ Step 1: Clean Up Week 1 Scaffolding

Since `server.js` was updated to correct the startup launcher, run these commands to commit and push this final scaffolding fix to GitHub:

```bash
# Verify you are in the repository directory and on the correct branch
cd c:/Users/mhashirabdullah/Desktop/10pearlShine/cohort-9-mern-12737-muhammad
git checkout feat/scaffolding

# Stage the corrected server.js file
git add server/server.js

# Commit and push
git commit -m "fix(scaffold): configure server entrypoint to start http listener"
git push origin feat/scaffolding
```

*Now you can open and merge the Pull Request on GitHub safely.*

---

## 📅 Future Weeks: File-by-File Copy and Commit Checklists

For each week, you will checkout a new branch, copy the specified files from `NotesApp/` to your repository clone directory, and commit them.

### 🔐 Week 2: Auth & Database (feat/auth-db)
*Run these commands at the start of Week 2:*
```bash
git checkout main
git pull origin main
git checkout -b feat/auth-db
```
**Copy Commands**:
```bash
# Copy database configs and models
cp ../NotesApp/server/src/config/database.js server/src/config/
cp -r ../NotesApp/server/src/models/ server/src/

# Copy auth middlewares and configurations
cp ../NotesApp/server/src/config/logger.js server/src/config/
cp ../NotesApp/server/src/middleware/auth.js server/src/middleware/
cp ../NotesApp/server/src/routes/userRoutes.js server/src/routes/
cp ../NotesApp/server/src/controllers/userController.js server/src/controllers/
cp ../NotesApp/server/src/services/userService.js server/src/services/

# Copy frontend auth wrapper components
mkdir -p client/src/components/auth
cp -r ../NotesApp/client/src/components/auth/ client/src/components/
```

**Required Edits to scaffolding (uncommenting auth/db configurations)**:
1. Inside `server/server.js`:
   Replace the contents with the completed version from `../NotesApp/server/server.js` (which connects to Sequelize and hooks up Socket.IO).
2. Inside `server/src/app.js`:
   Replace the contents with the completed version from `../NotesApp/server/src/app.js` (which mounts Clerk middleware and imports the request logger).

**Git Commands**:
```bash
git add .
git commit -m "feat(db): configure Sequelize connection and define schema models"
git push origin feat/auth-db
```

---

### 🔌 Week 3: Backend CRUD API (feat/api-crud)
*Run these commands at the start of Week 3:*
```bash
git checkout main
git pull origin main
git checkout -b feat/api-crud
```
**Copy Commands**:
```bash
# Copy notes and folders logic
cp ../NotesApp/server/src/controllers/noteController.js server/src/controllers/
cp ../NotesApp/server/src/controllers/folderController.js server/src/controllers/
cp ../NotesApp/server/src/services/noteService.js server/src/services/
cp ../NotesApp/server/src/services/folderService.js server/src/services/
cp ../NotesApp/server/src/routes/noteRoutes.js server/src/routes/
cp ../NotesApp/server/src/routes/folderRoutes.js server/src/routes/
cp ../NotesApp/server/src/middleware/validators.js server/src/middleware/
cp ../NotesApp/server/src/middleware/errorHandler.js server/src/middleware/
cp ../NotesApp/server/src/middleware/requestLogger.js server/src/middleware/
```

**Required Edits**:
1. Mount the note and folder routes inside `server/src/app.js` by uncommenting:
   - `const noteRoutes = require('./routes/noteRoutes');`
   - `const folderRoutes = require('./routes/folderRoutes');`
   - `app.use('/api/v1/notes', noteRoutes);`
   - `app.use('/api/v1/folders', folderRoutes);`

**Git Commands**:
```bash
git add .
git commit -m "feat(api): implement notes and folders CRUD router endpoints"
git push origin feat/api-crud
```

---

### 💻 Week 4: Frontend UI Pages (feat/frontend-ui)
*Run these commands at the start of Week 4:*
```bash
git checkout main
git pull origin main
git checkout -b feat/frontend-ui
```
**Copy Commands**:
```bash
# Copy pages, UI helpers, state libraries, and api clients
cp -r ../NotesApp/client/src/components/ client/src/
cp -r ../NotesApp/client/src/pages/ client/src/
cp -r ../NotesApp/client/src/services/ client/src/
cp -r ../NotesApp/client/src/lib/ client/src/
```

**Required Edits**:
1. Replace your simple skeleton template inside `client/src/App.jsx` with the completed routing and layout version from `../NotesApp/client/src/App.jsx`.

**Git Commands**:
```bash
git add .
git commit -m "feat(ui): build notes dashboard grids and TipTap text canvas"
git push origin feat/frontend-ui
```

---

### 🧪 Week 5: QA Testing & Scan Rules (feat/testing-qa)
*Run these commands at the start of Week 5:*
```bash
git checkout main
git pull origin main
git checkout -b feat/testing-qa
```
**Copy Commands**:
```bash
# Copy tests and configurations
cp -r ../NotesApp/server/tests/ server/
cp -r ../NotesApp/client/src/__tests__/ client/src/
cp -r ../NotesApp/client/src/__mocks__/ client/src/
cp ../NotesApp/client/jest.config.cjs client/
cp ../NotesApp/client/jest.setup.js client/
cp ../NotesApp/client/babel.config.json client/
cp ../NotesApp/sonar-project.properties .
cp ../NotesApp/.eslintrc.json .
cp ../NotesApp/.prettierrc .
```

**Git Commands**:
```bash
git add .
git commit -m "test(qa): add unit and integration test coverage with Sonar configs"
git push origin feat/testing-qa
```

---

### 🧠 Week 6: AI Features & Sockets Sync (feat/ai-realtime)
*Run these commands at the start of Week 6:*
```bash
git checkout main
git pull origin main
git checkout -b feat/ai-realtime
```
**Copy Commands**:
```bash
# Copy Socket IO and advanced search logic
cp ../NotesApp/client/src/hooks/useSocketSync.js client/src/hooks/
cp ../NotesApp/server/src/services/socketService.js server/src/services/
```

**Required Edits**:
1. Ensure Socket.IO server configurations are uncommented and fully restored inside `server/server.js`.

**Git Commands**:
```bash
git add .
git commit -m "feat(realtime): add Socket.IO sync layer and AI features"
git push origin feat/ai-realtime
```
