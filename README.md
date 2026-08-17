# Noteful — Modern Real-Time Notes & Workspace App

Noteful is a premium, state-of-the-art notes management application featuring workspace directories, real-time sync with Socket.IO, advanced search filters, import/export actions, and secure Clerk authentication.

---

## 🚀 Features

- **Contextual Workspaces**: Create folder directories and organize notes by dragging and dropping notes into folders.
- **Real-Time Sync**: Changes to notes or workspaces instantly propagate across all open tabs and active sessions.
- **Import & Export**:
  - Export notes as **Markdown (.md)** or **JSON (.json)** blocks.
  - Import notes directly by uploading `.md`, `.json`, or `.txt` files.
- **Advanced Search & Filters**: Search notes by query strings, folder selection, pin status, and date ranges.
- **Modern Responsive Design**: Stunning glassmorphism accents, tailored HSL color palettes, dark-mode styling, and sleek layout support for mobile, tablet, and desktop screens.

---

## 🛠️ Tech Stack

- **Client**: React, TipTap Editor, Tailwind CSS, Lucide icons, TanStack React Query, Socket.IO Client.
- **Server**: Node.js, Express, Sequelize ORM, MySQL, Socket.IO, Clerk Authentication SDK, Express Validator.
- **Quality & Testing**: Jest (Frontend), Mocha & Sinon (Backend), ESLint, Prettier, SonarQube.

---

## ⚙️ Setup & Configuration

### Prerequisites
- Node.js (v18+)
- MySQL database (or Docker installed to run the preconfigured container)

### 1. Environment Configuration

#### Backend Env (`server/.env`)
Create a `.env` file in the `server` folder based on `server/.env.example`:
```ini
PORT=5000
NODE_ENV=development
DATABASE_URL=mysql://root:rootpassword@127.5.0.1:3306/notes_app
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

#### Frontend Env (`client/.env`)
Create a `.env` file in the `client` folder:
```ini
VITE_API_URL=http://localhost:5000/api/v1
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

---

## 🏃 Running locally

### 1. Start Database and Quality Services
Run Docker Compose from the project root (`NotesApp/`) to boot up MySQL and SonarQube:
```bash
docker-compose up -d
```

### 2. Start Backend Server
Navigate to the `server` directory, install packages, and start the development server:
```bash
cd server
npm install
npm run dev
```

### 3. Start Frontend Client
Navigate to the `client` directory, install packages, and start the Vite client:
```bash
cd ../client
npm install
npm run dev
```

---

## 🧪 Testing Guide

### Running Backend API Tests (Mocha + Sinon)
To run unit and integration tests for database services, route validators, and controllers:
```bash
cd server
npm run test
```

### Running Frontend Component Tests (Jest + React Testing Library)
To run frontend components test suites in JSDOM environments:
```bash
cd client
npm run test
```

---

## 🔍 Quality Scans (SonarQube)

1. Ensure the SonarQube container is active: `docker-compose up -d`.
2. Access the dashboard at `http://localhost:9000` (default login: `admin` / `admin`).
3. Run your configured local sonar-scanner:
   ```bash
   sonar-scanner -Dsonar.projectKey=Noteful -Dsonar.sources=. -Dsonar.host.url=http://localhost:9000 -Dsonar.login=your_generated_token
   ```
