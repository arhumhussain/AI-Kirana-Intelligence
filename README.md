# AI-Kirana-Intelligence (AKI)

AKI (AI-Kirana-Intelligence) is an intelligent, modern dashboard and management system designed for Kirana stores (local grocery stores) and retail businesses. It provides powerful features for inventory management, sales tracking, supplier management, and AI-driven insights to help store owners optimize their operations, reduce dead stock, and maximize revenue.

The project consists of a Python FastAPI backend and a React (Vite) frontend with a beautiful, modern UI using TailwindCSS and shadcn/ui.

---

## 🚀 Features

- **Smart Dashboard**: Real-time overview of revenue, sales count, active products, and dead stock alerts with beautiful visualizations.
- **AI Chat Assistant**: Built-in AI assistant to answer questions about your inventory, sales, and store operations.
- **Inventory Management**: Track stock levels, pricing, and product statuses.
- **Sales & Revenue Tracking**: Interactive charts showing revenue trends and top-performing products.
- **User & Role Management**: Secure authentication with role-based access control (Admin, Staff, etc.).
- **Modern UI**: Highly polished, responsive, and glassmorphic user interface.

---

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database Migrations**: Alembic
- **AI/LLM**: RAG-based intelligent chatbot

### Frontend
- **Framework**: React + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **State/Data Fetching**: React Query, Wouter (Routing)
- **Charts**: Recharts
- **Package Manager**: pnpm

---

## ⚙️ Local Development Setup

Follow these steps to get the project running on your local machine.

### 1. Backend Setup

The backend is a FastAPI application located in the `Backend` directory.

1. **Navigate to the Backend directory:**
   ```bash
   cd Backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements-api.txt
   ```
   *(Note: If you are running background workers, you may also need to install `requirements-worker.txt`)*

5. **Set up Environment Variables:**
   Copy the example environment file and update it with your credentials:
   ```bash
   cp .env.example .env
   ```

6. **Run Database Migrations (if applicable):**
   ```bash
   alembic upgrade head
   ```

7. **Start the API Server:**
   ```bash
   python -m uvicorn app.main:app --reload
   ```
   The backend will typically start on `http://127.0.0.1:8000`. You can view the interactive API docs at `http://127.0.0.1:8000/docs`.

---

### 2. Frontend Setup

The frontend is a modern React application built with Vite, located in the `Frontend/aki-dashboard` directory.

1. **Navigate to the Frontend directory:**
   ```bash
   cd Frontend/aki-dashboard
   ```

2. **Install dependencies:**
   This project uses `pnpm`. If you don't have it installed, you can install it via `npm install -g pnpm`.
   ```bash
   pnpm install
   ```

3. **Configure Environment Variables:**
   Ensure your frontend knows where the backend is running. If there is a `.env` file, ensure `VITE_API_BASE` points to your backend URL (e.g., `http://127.0.0.1:8000/api/v1`).

4. **Start the Development Server:**
   ```bash
   pnpm dev
   ```
   The frontend will start and usually be accessible at `http://localhost:5173` (or the port specified in your terminal).
