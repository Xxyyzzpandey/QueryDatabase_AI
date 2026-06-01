# AI-Powered Database Orchestration Engine

An enterprise-grade, natural language to database (NL-to-DB) execution pipeline. This system converts human queries into contextually accurate, dialect-pure database operations (PostgreSQL, MySQL, and MongoDB) utilizing LangGraph/StateGraph workflows, an inline security firewall engine, and human-in-the-loop operator authorization for mutating transactions.

---

## 🚀 Core Features

* **Multi-Dialect Code Generation:** Isolated contextual prompt profiles for **PostgreSQL**, **MySQL**, and **MongoDB (Aggregation Pipelines & CRUD JSON)**.
* **Security Firewall Engine:** Case-insensitive query inspection layer (`validateQuerySafety`) that blocks malicious structural operations (`DROP`, `TRUNCATE`, `$eval`) before execution.
* **Zero-Hallucination Boundaries:** Strict schema mapping context boundaries that prevent models from assuming system columns (like `id` or `createdAt`) exist.
* **Human-in-the-Loop Interception:** Intercepts write/mutation configurations (`INSERT`, `UPDATE`, `DELETE`), forcing operator authorization hooks (`APPROVE` / `REJECT`) before firing against master database nodes.
* **Secure Cookie Authentication:** Token-based user sessions managed via cryptographic `HttpOnly` cookie wrappers protecting against XSS and CSRF injection vectors.

---

## 🛠️ Project Architecture & Data Flow

### 1. The Query Pipeline (Read Operations)
User Prompt ➔ `generatorNode` (Schema Enforcement) ➔ `validateQuerySafety` (Firewall) ➔ `executorNode` ➔ Unified JSON Result Data State.

### 2. The Interception Pipeline (Write Operations)
User Mutation Prompt ➔ Detects `WRITE` ➔ Transaction Frozen ➔ Status `REQUIRES_APPROVAL` dispatched to Frontend ➔ Operator Clicks Approve/Reject ➔ Dispatches to `/api/action` ➔ Executed or Rolled Back.

---

## 📦 Tech Stack

* **Frontend:** Next.js (Client Components), TailwindCSS, Lucide React
* **Backend:** Langraph, Node.js, Express,
* **Database Mapping:** Mongoose 
* **AI Orchestration:** Target LLM Inference Engines via Custom Structured Prompts / Graph States

---

## 📊 Workflow Execution Architecture

graph TD
    A[User Prompt] --> B{generatorNode}
    B -->|Intent: READ| C[Firewall Validation]
    B -->|Intent: WRITE| D[Trap Interception: REQUIRES_APPROVAL]
    D -->|Operator Appressed| C
    D -->|Operator Rejected| E[Rollback / Abort State]
    C -->|Pass| F[executorNode]
    C -->|Fail| G[Security Violation Response]
    F --> H[Unified JSON UI State Matrix]

## ⚙️ Environment Variables Configuration

Create a `.env` file in your root server directory and establish the following anchor parameters:


PORT=3002
MONGODB_URI=""
JWT_SECRET=""
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:3002