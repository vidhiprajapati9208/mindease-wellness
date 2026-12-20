# MindEase Wellness System 💙
**Full-Stack Mental Health & Online Wellness Platform (MERN Stack)**

A modern, responsive, and secure digital wellness ecosystem designed to connect patients with certified therapists, streamline appointment booking, provide psychoeducational resources, and offer immediate interactive chatbot support.

---

## 🌟 Key Features & Modules

1. **User Management & Authentication**:
   - Secure registration & login with **JWT** and **bcrypt** password hashing.
   - Dual role support: **Admin / Clinic Staff** and **Patient**.
   - Session persistence and role-based route access.

2. **Therapist Catalog & Discovery**:
   - Searchable and filterable directory of certified clinical psychologists and social workers.
   - Full practitioner profiles including years of experience, credentials, specializations, and bios.

3. **Multi-Step Appointment Booking System**:
   - **Step 1: Basic Details** (Patient name, contact, reason for consultation).
   - **Step 2: Schedule & Practitioner** (Select doctor, preferred date, time slot, and session mode).
   - **Step 3: Confirmation** (Review summary and instant scheduling with unique appointment IDs).

4. **Clinic Staff & Patient Dashboard**:
   - **Live Metric Counters**: Patients Today, In Session, Waiting Room, Providers Active.
   - **Detailed Patient Roster**: Status lifecycle tracking (*Upcoming*, *In Session*, *Completed*).
   - **Add Patient Modal**: Quickly register new patients directly into the clinical roster.
   - **Master Weekly Schedule Modal**: Monday to Friday comprehensive schedule breakdown.

5. **Wellness Blog & Psychoeducation Library**:
   - Categorized articles (Anxiety & Stress, Burnout, Personal Growth, Relationships).
   - Searchable library with read-time estimates and therapist authors.
   - Interactive article reader modal.
   - Newsletter subscription form.

6. **MindEase AI Assistant (Chatbot)**:
   - Interactive floating assistant with compassionate replies, quick actions, and direct page routing.

7. **Contact & Location Services**:
   - Direct communication form, office hours, and embedded interactive map.

---

## 💻 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, Axios, React Router 6.
- **Backend**: Node.js, Express.js, RESTful API architecture.
- **Database**: MongoDB & Mongoose ODM (with auto-seeder and resilient connection fallback).
- **Security**: JWT (stateless bearer tokens), bcryptjs password encryption.

---

## ⚡ Quick Start Guide

### 1. Install Dependencies
Run from the root directory:
```bash
npm run install-all
```
*(Or install in both folders: `cd server && npm install` then `cd ../client && npm install`)*

### 2. Environment Setup
1. Copy `server/.env.example` to `server/.env` and configure `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and SMTP settings (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`).
2. Copy `client/.env.example` to `client/.env` (`VITE_API_URL=/api` locally).
3. Initialize your first admin account from env vars:
   ```bash
   cd server
   npm run seed:admin
   ```

### 3. Run Locally
From the root directory:
```bash
npm run dev
```
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## 🔐 Role & Onboarding Architecture

- **Patients**: Publicly register via `/register`, verify email using a 6-digit 15-minute OTP, browse approved therapists, and book/manage sessions.
- **Doctors & Clinic Staff**: Invited directly by an **Admin** under Dashboard -> **Manage Team**. Invited members activate their own password via a 24-hour email link (`/accept-invite`).
- **Doctor Public Approval**: Newly invited doctors remain hidden from public listings and bookings until explicitly approved by an Admin.

---

## 🚀 Deployment Order (Render + Vercel)

1. **Deploy Backend on Render (`server/`):**
   - Root Directory: `server` | Build Command: `npm install` | Start Command: `npm start`
   - Set Environment Variables on Render:
     - `NODE_ENV=production`
     - `MONGO_URI=<your-mongodb-atlas-uri>`
     - `JWT_SECRET=<strong-random-64-char-secret>`
     - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
     - `ADMIN_EMAIL=<your-real-admin-email>`
     - `ADMIN_PASSWORD=<strong-admin-password>`
     - `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`
   - Run `npm run seed:admin` once in the Render Shell (or locally against `MONGO_URI`).
2. **Deploy Frontend on Vercel (`client/`):**
   - Root Directory: `client` | Build Command: `npm run build` | Output Directory: `dist`
   - Set Environment Variable on Vercel:
     - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
3. **Verify CORS:** Ensure `CLIENT_URL` on Render matches the exact Vercel production URL (`https://...vercel.app`, no trailing slash) so cross-site `httpOnly` cookies (`SameSite=None; Secure`) work seamlessly.
