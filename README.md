# 🚀 TalentHub: Enterprise-Grade Talent SaaS

> **A high-performance, multi-tenant SaaS platform unifying the entire recruitment lifecycle—from sourcing to placement.**

![TalentHub Banner](./images/admin_dashboard.png)

---

## 1️⃣ Project Overview

**TalentHub** solves the fragmentation in modern recruitment by providing a single, unified environment where organizations can manage their entire talent pool. Unlike traditional ATS (applicant tracking systems) that are siloed and clunky, TalentHub provides a modern, high-performance interface with advanced automation capabilities built-in.

### 🌍 Real-World Problem Strategy
- **Fragmentation**: Recruiters currently juggle 5+ tools (LinkedIn, Zoom, Excel, Email, ATS). TalentHub consolidates this into **one**.
- **Data Isolation**: In a multi-tenant environment, ensuring no data leakage between competing agencies is critical.
- **Speed**: Traditional platforms are slow. TalentHub is built on the Edge for sub-100ms interactions.

### 🌟 Key Features
- **Multi-Tenant Architecture**: Complete data isolation with sub-domain support (`tenant.talenthub.com`).
- **Intelligent Matching**: Advanced scoring algorithms to match candidates to job descriptions instantly.
- **Integrated Video Interviews**: Embedded Jitsi Meet with secure, server-signed JWT tokens.
- **Role-Based Access Control (RBAC)**: Distinct portals for System Admins, Tenant Admins, Recruiters, and Seekers.
- **Automated Workflows**: "Kanban-style" pipeline movements trigger automated emails and status updates.
- **Global Payments**: Integrated Razorpay for handling subscription tiers and one-off placement fees.

### 🛠️ Built With

<div align="center">

![Next.js](https://img.shields.io/badge/next.js-%23000000.svg?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-02042B?style=for-the-badge&logo=razorpay&logoColor=3395FF)
![Jitsi Meet](https://img.shields.io/badge/Jitsi_Meet-17212D?style=for-the-badge&logo=jitsi&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)

</div>

---

## 2️⃣ System Architecture

TalentHub employs a **Stateless, Edge-First Architecture** to maximize scalability and performance.

```ascii
                                      [CDN / Edge Network]
                                              │
       +--------------------------------------+--------------------------------------+
       │                                      │                                      │
[Client: Admin Portal]              [Client: Seeker Portal]                 [Client: Recruiter]
       │                                      │                                      │
       └───────────────────┬──────────────────┴──────────────────┬───────────────────┘
                           │ (HTTPS / JSON / Server Actions)     │
                           ▼                                     ▼
                  +----------------+                    +-----------------+
                  |   Middleware   | ──────────────────▶|   Auth Service  |
                  | (Tenant Check) |                    | (Supabase Auth) |
                  +-------┬--------+                    +-----------------+
                          │
                          ▼
            +---------------------------+
            |    Next.js App Server     |
            | (Stateless Logic Layer)   |
            +-------------┬-------------+
                          │
          +---------------┴---------------+
          │                               │
          ▼                               ▼
+-------------------+           +-------------------+
|   Drizzle ORM     |           |  External Services|
| (Type-Safe Query) |           | - Jitsi (Video)   |
+---------┬---------+           | - Razorpay (Pay)  |
          │                     | - AI                |
          ▼                     +-------------------+
+-------------------+
|    PostgreSQL     |
| (Supabase DB)     |
+-------------------+
```

### 🧱 Architectural Decisions
- **Statelessness**: We avoid sticky sessions. Auth state is handled via JWT/Session tokens validated at the Edge.
- **Separation of Concerns**:
  - **Frontend**: Pure React Server Components (RSC) for data fetching, Client Components for interactivity.
  - **Backend**: Next.js Server Actions act as the API layer, keeping logic close to the data source.
  - **Database**: PostgreSQL with Row-Level Security (RLS) ensures tenants can strictly only access their own data.

---

## 3️⃣ Folder & Code Structure

The project follows a feature-driven monolithic structure within `src/` to ensure maintainability.

```bash
src/
├── app/                        # Next.js App Router (File-System Routing)
│   ├── api/                    # Webhooks & External REST endpoints
│   ├── auth/                   # Authentication Pages (Login, Register)
│   ├── dashboard/              # Protected Application Routes
│   │   ├── admin/              # System Admin Module
│   │   ├── recruiter/          # Recruiter Workflows
│   │   ├── seeker/             # Candidate Portal
│   │   └── actions.ts          # Core Server Actions (Business Logic)
│   └── (marketing)/            # Public-facing Landing Pages
├── components/                 # Component Library (Atomic Design)
│   ├── dashboard/              # Complex Business Components (e.g., Charts, Kanban)
│   ├── ui/                     # Primitive UI Elements (Buttons, Inputs)
│   └── common/                 # Shared Layouts (Sidebars, Headers)
├── lib/                        # Core Utilities & Configuration
│   ├── db/                     # Drizzle Schema & Migrations
│   ├── supabase/               # Supabase Clients (Server/Client/Middleware)
│   └── auth.ts                 # Auth Session Management
├── types/                      # TypeScript Definitions & Zod Schemas
└── middleware.ts               # Global Request Interceptor (Auth & Multi-tenancy)
```

---

## 4️⃣ Application Workflow

### 🔄 Request Lifecycle

```mermaid
graph TD
    A[User Action] -->|Click Apply| B(Middleware)
    B -->|Validate Session| C{Auth?}
    C -->|No| D[Redirect Login]
    C -->|Yes| E{Tenant Check}
    E -->|Valid| F[Server Action: applyToJob]
    E -->|Invalid| G[404 Not Found]
    F -->|Zod Validation| H{Input Valid?}
    H -->|No| I[Return Error]
    H -->|Yes| J[RBAC Check]
    J -->|Authorized| K[(Drizzle/DB)]
    K -->|Insert| L[Trigger Notifications]
    L -->|Email/In-App| M[UI Optimistic Update]
```

1. **User Action**: A user clicks "Apply" on a job posting.
2. **Middleware Interception**: 
   - Checks if the user has a valid session token.
   - Resolves the `tenant_id` from the subdomain or URL.
3. **Server Action**: `applyToJob(jobId)` is invoked on the server.
4. **Validation**: `Zod` schema validates the input payload.
5. **Authorization**: `requireUser()` confirms the user is a `candidate` and hasn't already applied.
6. **Database Write**: A new record is inserted into `applications` table via Drizzle.
7. **Side Effects**: An email notification is queued for the recruiter.
8. **Response**: UI optimistic update usually occurs immediately, followed by the server confirmation.

---

## 5️⃣ Core Business Logic

### 🧠 Advanced Skill Matching
The platform scores candidates dynamically. When a job is viewed:
1. Fetch `job.skills` (e.g., `['React', 'Node.js', 'AWS']`).
2. Fetch `candidate.skills`.
3. Compute **Jaccard Similarity Index** or simple intersection percentage.
4. If `score > threshold`, automatic recommendation is generated.

### 📹 Secure Video Interviews
We use a **Token-Based Security** model for Jitsi meetings:
- **Room Name**: Generated as `[tenant_id]-[interview_id]` to prevent collisions.
- **JWT Generation**: The server signs a JWT payload including `moderator: true/false` using the `JITSI_APP_SECRET`.
- **Logic**: Only the scheduled interviewer gets moderator rights; candidates are guests.

### 💬 Real-Time Messaging Infrastructure
The platform features a built-in chat system for enhanced engagement:
- **Architecture**: Powered by Supabase Realtime (PostgreSQL replication).
- **Security**: Messages are scoped to `tenant_id` and participants via RLS.
- **Features**: Read receipts (`is_read`), typing indicators, and historical persistence.

### 💰 Financial Auditing & Subscriptions
TalentHub handles complex monetization flows:
- **Tenant Subscriptions**: Managed via Razorpay Subscriptions API with webhook synchronization.
- **Placement Fees**: One-off payments triggered upon successful candidate hiring.
- **Audit Logs**: All transaction attempts are recorded in `payment_records` for compliance.

---

## 6️⃣ Authentication & Authorization

TalentHub uses a hybrid **NextAuth + Supabase** strategy.

- **Authentication**: Handled by Supabase Auth (GoTrue).
- **Session**: Managed via encrypted cookies.
- **RBAC**: User roles (`system`, `admin`, `recruiter`, `candidate`, `hr_admin`) are stored in the `profiles` table.

### 🔐 Security Measures
- **RLS (Row Level Security)**: Database policies enforced at the Postgres level prevents cross-tenant data access.
- **Middleware Protection**: Routes are protected at the edge (e.g., `/dashboard/admin` redirects non-admins immediately).

---

## 7️⃣ API Documentation

### Key Server Actions (`src/app/dashboard/actions.ts`)

These actions are effectively our internal API, callable directly from the frontend.

| Function | Validated Roles | Description |
|----------|-----------------|-------------|
| `getInterviewToken(room)` | Participant | Generates a signed JWT for video rooms. |
| `updateSeekerProfile(data)` | Candidate | Updates bio, resume, and skills. |
| `createJob(data)` | Recruiter, Admin | Posts a new job opening (validates limits). |
| `processPayment(orderId)` | System | Verifies Razorpay signature and upgrades plan. |

### REST Endpoints (`src/app/api/`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/webhooks/razorpay` | Handles asynchronous payment success/failure events. |
| `GET` | `/api/user/me` | Returns the current user's profile and permissions. |
| `POST` | `/api/upload` | Secure file upload (Resume/Avatar) to Supabase Storage. |

---

## 8️⃣ Environment Variables

Create a `.env.local` file in the root directory.

```dotenv
# Database Connection (Supabase Transaction Pool)
DATABASE_URL="postgres://postgres.xxx:[password]@aws-0-region.pooler.supabase.com:6543/postgres"

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."

# Payments (Razorpay)
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="..."

# Video Conferencing (Jitsi)
JITSI_APP_ID="vpaas-magic-cookie..."
JITSI_APP_SECRET="..."

# Email Service (SMTP)
SMTP_HOST="smtp.example.com"
SMTP_USER="apikey"
SMTP_PASS="..."
```

---

## 9️⃣ Installation & Setup

### Prerequisites
- **Node.js**: v20.10.0 or higher.
- **Package Manager**: NPM or PNPM.
- **Database**: A Supabase project (Free Tier works).

### 🛠️ Setup Guide

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-username/talenthub.git
   cd talenthub
   ```

2. **Install Dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Configure Environment**
   Duplicate `.env.example` to `.env.local` and fill in your API keys.

4. **Initialize Database Schema**
   Push the Drizzle schema to your Supabase Postgres instance.
   ```bash
   npx drizzle-kit push
   ```

5. **Seed Initial Data (Optional)**
   ```bash
   npm run seed
   ```

---

## 🔟 Running & Testing

### Development Server
```bash
npm run dev
# Opens http://localhost:3000
```

### Testing
We use **Playwright** for End-to-End (E2E) testing and **Jest** for unit tests.

```bash
# Run Unit Tests
npm test

# Run E2E Tests
npx playwright test
```

### Linting
```bash
npm run lint
```

---

## 1️⃣1️⃣ Error Handling & Logging

- **Client-Side**: We use `Sonner` toasts for user-facing feedback (Success/Error).
- **Server-Side**: All Server Actions are wrapped in `try/catch` blocks.
- **Logging**: Errors are logged to the console (development) or sent to a monitoring service (production) with context (User ID, Tenant ID).

---

## 1️⃣2️⃣ Scalability & Performance

- **Edge Caching**: Static assets and public pages are cached at the Edge (Vercel Network).
- **Database Indexing**: High-traffic columns (`tenant_id`, `email`, `status`) are indexed in Postgres.
- **Optimistic UI**: React `useOptimistic` hook provides instant feedback before server confirmation.
- **Lazy Loading**: Heavy components (Charts, Video Player) are loaded dynamically using `next/dynamic`.

---

## 1️⃣3️⃣ Security Considerations

- **XSS Protection**: React automatically escapes content. We treat all user HTML as unsafe using `dompurify` where rich text is needed.
- **CSRF**: Next.js Server Actions automatically handle CSRF protection.
- **Input Validation**: `Zod` schemas validate every single input field on the server before processing.

---

## 1️⃣4️⃣ Future Improvements / Roadmap

- [ ] **Mobile Application**: Native Flutter app for Candidates.
- [ ] **Resume Parsing**: Automatically extract skills/experience from PDF resumes.
- [ ] **Advanced Analytics**: Cohort analysis for Recruiter performance.
- [ ] **SSO Integration**: SAML/OIDC support for Enterprise tenants.

---

## 1️⃣5️⃣ Contribution Guidelines

We welcome contributions! Please follow these steps:

1. **Fork** the repository.
2. **Create a Branch** for your feature (`git checkout -b feature/amazing-feature`).
3. **Commit** your changes using Conventional Commits (`git commit -m 'feat: add amazing feature'`).
4. **Push** to the branch (`git push origin feature/amazing-feature`).
5. **Open a Pull Request**.

---

## 1️⃣6️⃣ License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.

---

### 📸 Gallery

| | |
|:-------------------------:|:-------------------------:|
| ![Recruiter Dashboard](./images/recruiter_dashboard.png) <br> **Recruiter Portal** | ![Seeker Dashboard](./images/seeker_dashboard.png) <br> **Candidate Experience** |
| ![Chat](./images/chat_ui.png) <br> **Real-Time Chat** | ![Pricing](./images/pricing_page.png) <br> **Subscription Plans** |
| ![Jobs](./images/jobs_portal_user.png) <br> **Job Discovery** | ![Admin](./images/admin_dashboard.png) <br> **Admin Controls** |

---


