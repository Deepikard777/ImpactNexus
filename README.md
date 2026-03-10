# ImpactNexus | TaxTwin AI Engine 🚀

> **Enterprise Financial & Indian Income Tax Intelligence Platform (FY 2024-25)**  
> Built with Next.js 15 App Router, TypeScript, Tailwind CSS, Recharts, and Google Gemini AI.

---

## 📌 Overview

**ImpactNexus** is a full-stack, enterprise-grade tax intelligence platform designed for Indian Income Tax planning (FY 2024-25). It empowers taxpayers to compare tax regimes, discover unused deduction claims under Section 80, scan Form-16 documents via OCR, and receive instant AI-driven financial advice.

The entire application runs on a **100% unified Next.js App Router architecture**, serving both the responsive client interface and native API routes with zero external backend dependencies.

---

## ✨ Key Features

- **⚡ Old vs. New Regime Simulator**: Automated calculation comparing Old and New Tax Regimes for FY 2024-25, highlighting the optimal choice and net annual savings.
- **🤖 Google Gemini AI Advisor**: Conversational tax intelligence engine integrated with Google Gemini API (`gemini-2.5-flash`), featuring structured follow-up prompt chips and domain knowledge.
- **📄 Document OCR Scanner**: Upload Form-16 PDFs, investment receipts, or rent slips to extract key financial fields (Gross Salary, TDS, 80C claims, HRA).
- **📊 Interactive Financial Analytics**: High-density Recharts bar charts and pie graphs visualizing tax liabilities and deduction distributions.
- **🛡️ Enterprise Monochrome UI**: Minimalist, high-contrast dark theme (`#050505`) with selective vibrant color accents for financial price numbers and charts (strictly eliminating blue and purple).
- **🔒 Production Resilience**: Integrated React Error Boundaries, client/server input validation, and local fallback engines for offline or demo environments.

---

## 🛠️ Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router, TypeScript, React Server & Client Components) |
| **AI Integration** | [Google Gemini API](https://aistudio.google.com/) (`@google/genai`) |
| **Styling & Design** | [Tailwind CSS](https://tailwindcss.com/), Custom Glassmorphism & Enterprise Tokens |
| **Data Visualization**| [Recharts](https://recharts.org/) |
| **Icons & UI** | [Lucide React](https://lucide.dev/), React Dropzone |
| **Deployment** | [Vercel](https://vercel.com/) Ready (`vercel.json`) |

---

## 📂 Project Structure

```
ImpactNexus/
├── frontend/                     # Next.js 15 Full-Stack Application
│   ├── app/                      # App Router Views & Native API Routes
│   │   ├── api/                  # Native Next.js Backend API Routes
│   │   │   ├── chat/             # Google Gemini AI Endpoint (/api/chat)
│   │   │   ├── deductions/       # Tax Deductions Analyzer (/api/deductions)
│   │   │   ├── documents/        # OCR Parser Endpoint (/api/documents)
│   │   │   ├── profile/          # User Profile State (/api/profile)
│   │   │   └── simulation/       # Tax Calculator Engine (/api/simulation)
│   │   ├── globals.css           # Enterprise Dark Monochrome Design Tokens
│   │   ├── layout.tsx            # Root HTML Layout & Font Imports
│   │   └── page.tsx              # Main Entry Dashboard Page
│   ├── src/                      # Client Application Logic
│   │   ├── api/                  # Axios Client (/api relative routes)
│   │   ├── components/           # Enterprise React UI Components
│   │   │   ├── AppShell.tsx      # Sidebar, Header & Navigation Frame
│   │   │   ├── ChatAssistant.tsx # Gemini AI Chat Interface
│   │   │   ├── DocumentUpload.tsx# OCR File Upload & Dropzone
│   │   │   ├── ErrorBoundary.tsx # Production Error Boundary
│   │   │   ├── ProfileForm.tsx   # Financial Inputs Editor
│   │   │   └── TaxDashboard.tsx  # Key Metrics & Recharts Graphs
│   │   └── types/                # TypeScript Interfaces
│   ├── .env.example              # Environment Variables Template
│   ├── .env.local                # Local Dev Secret Settings
│   ├── next.config.mjs           # Next.js ES Module Configuration
│   ├── package.json              # Project Dependencies
│   ├── tailwind.config.js        # Monochrome Enterprise Theme Setup
│   └── vercel.json               # Vercel Deployment Configuration
├── .gitignore                    # Git Ignore Patterns (.next, node_modules)
└── README.md                     # Documentation
```

---

## 🔑 Environment Variables Setup

Create a `.env.local` file inside the `frontend/` directory:

```env
# Google Gemini API Key (Get from https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

*Note: If `GEMINI_API_KEY` is not provided, the platform automatically utilizes a local structured Tax Intelligence fallback engine for uninterrupted demo functionality.*

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js `18.x` or higher
- npm / yarn / pnpm

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser to access ImpactNexus.

---

## 🌐 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/simulation` | `POST` | Computes Old vs. New Tax Regime liabilities and savings for FY 2024-25. |
| `/api/chat` | `POST` | Streams tax advice from Google Gemini AI with follow-up questions. |
| `/api/deductions` | `GET` | Retrieves section-wise tax exemption limits (80C, 80D, 80CCD, HRA). |
| `/api/profile` | `GET` / `POST` | Reads or updates user financial inputs and salary parameters. |
| `/api/documents` | `POST` | Parses uploaded Form-16 PDFs and receipts into structured fields. |

---

## ☁️ Deploying to Vercel

1. Push your code to your GitHub repository.
2. Log into [Vercel](https://vercel.com/) and click **Add New** → **Project**.
3. Import your **ImpactNexus** repository.
4. Set **Root Directory** to `frontend`.
5. Add `GEMINI_API_KEY` under **Environment Variables**.
6. Click **Deploy**!

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
