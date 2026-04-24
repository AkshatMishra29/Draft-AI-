<div align="center">
  <h1>🧠 NoteWise (Draft_ai)</h1>
  <p><strong>A Next-Generation AI-Powered Knowledge Management System</strong></p>
  <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=googlebard&logoColor=white" alt="Gemini" />
</div>

<br />

## 🌟 Overview

**NoteWise** (internally known as *Draft_ai*) is a highly sophisticated, full-stack web application designed for seamless note-taking, augmented with powerful Retrieval-Augmented Generation (RAG) and generative AI capabilities. Built with a responsive React frontend and an asynchronous FastAPI backend, NoteWise automatically formats, categorizes, and embeds your notes, allowing you to intuitively chat with your personal knowledge base.

## ✨ Key Features

- **🤖 AI-Powered Formatting**: Write raw ideas and let Google Gemini seamlessly format them into perfect Markdown structure in real-time.
- **📚 RAG-Based Chat Assistant**: Chat natively with your knowledge base. The application automatically generates embeddings for every note you write and uses vector search to fetch context-relevant answers.
- **📝 Split-Screen Markdown Editor**: A beautiful, real-time split editor allowing you to write on the left and see the rendered Markdown instantly on the right.
- **📂 Deep Categorization & Search**: Intuitively search your library with lightning speed using intelligent full-text queries and tags.
- **📥 Robust Export System**: Export any of your notes dynamically into styled **PDF**, **Microsoft Word (DOCX)**, or raw **Markdown** files with proper layout configurations.
- **🔐 Secure Login UI**: Features a beautiful, animated frontend authentication interface complete with state retention.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: TailwindCSS 4
- **State Management**: Zustand
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Markdown Parsing**: React Markdown + Remark GFM

### Backend
- **Framework**: FastAPI
- **Database**: MongoDB (Motor / Asynchronous Driver)
- **AI Integration**: Google GenAI SDK (Gemini)
- **Document Exporting**: ReportLab (PDF), Python-Docx (Word), Markdown2
- **Environment**: Uvicorn, Python 3.10+

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python 3.10+
- A running MongoDB instance (Local or Atlas)
- Google Gemini API Key

### 1. Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Setup environment variables by creating a `.env` file:
   ```env
   MONGO_URI=mongodb://localhost:27017
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
5. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *The API will be available at `http://localhost:8000/api`*

### 2. Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The application will run locally, usually accessible at `http://localhost:5173`*

*(Note: The Vite config is configured to proxy `/api` calls directly to `http://localhost:8000`)*

---

## 📁 Project Structure

```text
Draft_ai/
│
├── backend/
│   ├── main.py              # FastAPI Application Entry
│   ├── database.py          # MongoDB Async Connection
│   ├── models/              # Pydantic Data Models
│   ├── routes/              # API Endpoints (notes, categories, ai, export, rag)
│   ├── services/            # Business Logic (embeddings, export formatting, gemini wrappers)
│   └── requirements.txt     # Python Dependencies
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js       # Proxy configurations
    └── src/
        ├── api/             # Axios API wrappers
        ├── components/      # Reusable UI (Navbar, NoteCard, ExportDropdown, ConfirmModal)
        ├── pages/           # Route views (Library, SplitEditor, NoteView, Login)
        ├── store/           # Zustand State (useNoteStore.js)
        ├── index.css        # Global CSS / Tailwind directives
        └── main.jsx         # React DOM Entry
```

---

## 🎨 UI/UX Highlights
- **Fluid Animations**: Smooth fade-in, backdrop-blur modals, and custom interactive dropdowns.
- **Polished Reading Experience**: Note reading views mimic premium publishing platforms with reading time calculators and skeleton loaders.
- **Data Safety**: Protective custom confirmation dialogs to prevent accidental note deletions.

---

## 🤝 Contributing
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

<div align="center">
  <p>Built with ❤️ using React, FastAPI, and Google Gemini.</p>
</div>
