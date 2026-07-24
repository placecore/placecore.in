# Project Onboarding Guide: Campus Placement Management System

Welcome to the project! This guide provides a comprehensive engineering overview to help you understand the codebase, its architecture, and how data flows through the application.

## 1. High-Level Overview

**Core Purpose:** 
This application is a **Campus Recruitment and Placement Management System**. It digitizes and streamlines the process of managing student placements, company drives, and university notices.

**Target Users & Problem Solved:**
It solves the logistical nightmare of manual placement tracking by providing distinct portals for three types of users:
- **Super Admins:** University officials who manage the overarching system, including onboarded colleges and TPOs.
- **TPOs (Training & Placement Officers):** College officials who manage their student rosters, post placement drives, track applications, and broadcast notices.
- **Students:** Job seekers who view notices, browse placement drives, and submit applications.

## 2. Tech Stack & Architecture

The project is built as a **Single Page Application (SPA)** with a decoupled backend, following a **Client-Server Architecture**.

### **Tech Stack:**
| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19 (Vite), React Router DOM, Tailwind CSS (v4), Axios, Lucide React |
| **Backend** | Node.js, Express.js 5 |
| **Database (BaaS)** | Supabase (PostgreSQL) |
| **Authentication** | JWT (JSON Web Tokens), bcryptjs |
| **Integrations** | SendGrid (Email Notifications), Multer + csv-parser (CSV Bulk Uploads) |

### **Architectural Pattern:**
The backend follows a standard **Layered MVC-like approach** (sans explicit models since the Supabase JS client handles the ORM/Query layer):
- **Routes Layer:** Defines API endpoints and attaches middleware.
- **Middleware Layer:** Intercepts requests for Authentication (JWT validation) and Authorization (Role-based access).
- **Controller Layer:** Contains the core business logic and database interactions via Supabase.

## 3. Project Directory Structure

The codebase is split into two independent repositories/folders: `frontend` and `backend`.

```text
d:\pcore\
├── backend/                  # Express API Server
│   ├── src/
│   │   ├── config/           # Supabase client initialization (supabaseAdmin.js)
│   │   ├── controller/       # Business logic (admin, tpo, student, drive, notice controllers)
│   │   ├── middleware/       # Auth and Role guards (authmiddleware.js, checkRoles.js)
│   │   ├── routes/           # API Routers (adminRoutes, tpoRoutes, studentRoutes, authRoutes)
│   │   └── index.js          # Main Express app entry point & server setup
│   ├── uploads/              # Temporary storage for Multer (e.g., student CSV uploads)
│   └── package.json
│
└── frontend/                 # React SPA (Vite)
    ├── src/
    │   ├── Auth/             # Authentication-related flows (SetPassword.jsx)
    │   ├── Pages/            # Route Views grouped by Role (Student, SuperAdmin, TPO)
    │   ├── components/       # Reusable UI components
    │   ├── services/         # Axios API abstraction layer
    │   ├── App.jsx           # Main React Router setup and ProtectedRoute wrapper
    │   └── main.jsx          # React DOM mounting
    ├── index.html
    └── package.json
```

## 4. Core Features & User Flow

### **User Journeys:**
- **Super Admin Flow:** 
  1. Logs into `/superadmin/login`.
  2. Navigates the Super Admin Dashboard.
  3. Can add/remove **Colleges** and provision accounts for **TPOs**.
- **TPO Flow:** 
  1. Logs into `/tpo/login`. (May need to activate account via email link first).
  2. Navigates to `/tpo/dashboard`.
  3. **Manage Students:** Can add students individually or use a bulk CSV upload.
  4. **Manage Drives:** Can create new placement drives, view active drives, and see a list of student applicants for specific drives.
  5. **Notices:** Can broadcast announcements to students.
- **Student Flow:**
  1. Logs into the default root `/login`.
  2. Enters `/student/dashboard`.
  3. Can view active notices, browse available placement drives, and apply to them.

## 5. API & Routing Map

The API is strictly namespaced by role and resource. All protected routes require a JWT Bearer token and enforce strict role checks.

| Route Prefix | Endpoint | Method | Purpose |
| :--- | :--- | :--- | :--- |
| **`/api/auth`** | `/login`, `/set-password` (Inferred) | POST | Handles authentication and credential setup. |
| **`/api/admin`** | `/get-tpos`, `/get-college` | GET | Fetches lists of TPOs and Colleges. |
| | `/add-tpo`, `/add-college` | POST | Provisions new TPOs and Colleges. |
| | `/delete-tpo/:id`, `/delete-college/:id` | DELETE | Removes records. |
| **`/api/tpo`** | `/get-students`, `/get-drives`, `/get-notices`, `/profile` | GET | Fetches TPO-specific resources. |
| | `/drive-applicants/:drive_id` | GET | Fetches students who applied to a drive. |
| | `/add-student`, `/add-drive`, `/create-notice` | POST | Creates new placement resources. |
| | `/bulk-upload-students` | POST | Accepts CSV file (multipart/form-data) via Multer. |
| | `/edit-profile` | PUT | Updates TPO details. |
| | `/delete-student/:id`, `/delete-drive`, `/delete-notice/:id` | DELETE | Removes placement resources. |
| **`/api/student`**| *(Standard CRUD)* | GET/POST | Routes for fetching drives, notices, and submitting applications. |

## 6. Data & Component Flow

**Example Flow: A TPO creates a new Placement Drive.**
1. **Frontend Component:** The user fills out a form on the `TPODashboard` (React) and clicks submit.
2. **Frontend Service:** An Axios POST request is fired to the backend (`/api/tpo/add-drive`), attaching the JWT in the `Authorization` header.
3. **Backend Route:** Express intercepts the request at `tpoRoutes.js`.
4. **Middleware:** 
   - `verifyToken` decodes the JWT and attaches user data to the request.
   - `checkRole('tpo')` ensures the requester is actually a TPO.
5. **Controller:** The request is passed to `driveController.addDrive`. The controller validates the payload.
6. **Database (Supabase):** The controller uses the Supabase JS client to execute an `INSERT` statement into the `drives` PostgreSQL table.
7. **Response:** Supabase returns success, the controller sends a `200 OK` JSON response back to the client.
8. **Frontend Update:** React receives the success response and updates the UI state to display the newly created drive.

## 7. Setup & Dependencies

To run this project locally, ensure the following environments and configs are properly set up:

### **Critical Environment Variables (`.env`)**
Both `frontend` and `backend` require `.env` files. 

**Backend (`d:\pcore\backend\.env`):**
- `PORT` (e.g., 5000)
- `SUPABASE_URL` (Your Supabase Project URL)
- `SUPABASE_KEY` / `SUPABASE_SERVICE_ROLE_KEY` (Database access)
- `JWT_SECRET` (For signing tokens)
- `SENDGRID_API_KEY` (For sending activation emails)

**Frontend (`d:\pcore\frontend\.env`):**
- `VITE_API_URL` (Should point to the backend URL, e.g., `http://localhost:5000/api`)

### **Running the Project Locally**
1. **Database:** Ensure your Supabase instance is running and the tables (`profiles`, `drives`, `notices`, `colleges`, etc.) are properly structured.
2. **Backend:** 
   ```bash
   cd d:\pcore\backend
   npm install
   npm start # Starts node src/index.js on port 5000
   ```
3. **Frontend:** 
   ```bash
   cd d:\pcore\frontend
   npm install
   npm run dev # Starts Vite Dev Server
   ```
> [!NOTE]
> The backend relies heavily on `multer` to a temporary `uploads/` folder for CSV parsing. Ensure this directory exists and has write permissions.
