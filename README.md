# Consultancy Portal

A full-stack job consultancy platform with Role-Based Access Control (RBAC) and automated job expiry. This version uses a **Local JSON File Database**, making it fully self-contained without needing MongoDB.

## 🚀 Features
- **3 User Roles**: Admin, HR, and Job Seeker (Student).
- **RBAC**: Secure routes and APIs restricted by role.
- **Auto-Expiring Jobs**: Jobs automatically delete themselves after the set expiry time using a custom backend scheduler.
- **Admin Dashboard**: Manage recruiters (HR), job seekers, and monitor all platform activity.
- **HR Dashboard**: Create and manage job postings with precise expiry control and applicant tracking.
- **Student Dashboard**: Search jobs, manage professional profile, and track applications.
- **JSON Database**: No external database setup required. Data is stored in `server/data/*.json`.
- **Premium UI**: Clean, professional design with a corporate color palette.

## 🛠 Tech Stack
- **Frontend**: React (Vite), Lucide-Icons, Axios, Vanilla CSS.
- **Backend**: Node.js, Express, Node-Cron (Scheduler).
- **Storage**: Local JSON File System (Simulating MongoDB/Mongoose).
- **Auth**: JWT (JSON Web Tokens) with Bcrypt password hashing.

## 🏃 How to Run

### 1. Prerequisites
- Node.js installed on your system.

### 2. Backend Setup
```bash
cd server
npm install
npm start
```
The server will run on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The application will be available at `http://localhost:5173`.

### 4. Initial Setup
The **first user** to register on the platform will automatically be granted the **Admin** role.
1. Register an account (becomes Admin).
2. Use Admin Dashboard to create **HR Manager** accounts.
3. Other users who register normally will be **Job Seekers**.

