# Edir Platform — Agent Handoff Document

> **Purpose:** This document is a complete, accurate handoff to enable a new agent to continue development on this project without any context loss.

---

## 1. What This Project Is

**Edir Platform** is a full-stack digital management system for **Edir** — traditional Ethiopian community-based mutual aid associations (like a funeral/burial fund society). The system is run by an **admin** (the Edir leader) who manages:

- **Members** — people contributing monthly fees
- **Contributions** — monthly payment tracking per member
- **Funeral Cases** — when a member or their dependent dies, a case is opened and funds are disbursed
- **Attendance** — meeting attendance records
- **Reports** — financial summaries and health metrics
- **Notifications** — in-app notifications

---

## 2. Tech Stack

### Backend
- **Runtime:** Node.js 20 with TypeScript (`"type": "module"` — pure ESM)
- **Framework:** Express 5 (note: Express 5 has breaking changes vs Express 4 — no `next()` auto-wrapping, `req.query` is read-only, etc.)
- **Database:** MongoDB Atlas via Mongoose 9
- **Auth:** JWT (`jsonwebtoken`) stored in localStorage on frontend, sent as `Bearer` token
- **Validation:** Zod (`zod`)
- **Security:** Helmet, CORS, express-rate-limit
- **Architecture:** Clean Architecture — Domain → Repository → Service → Controller
- **API Docs:** Swagger UI at `/api/docs`
- **Process Manager (prod):** PM2 with `ecosystem.config.js` in cluster mode
- **Testing:** Jest 30 + ts-jest + Supertest + MongoDB Memory Server

### Frontend
- **Framework:** React 19 + TypeScript (Vite 8)
- **Router:** React Router DOM v7
- **HTTP Client:** Axios (`src/api/client.ts`) — auto-attaches JWT from localStorage
- **Styling:** TailwindCSS 3
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Testing:** Vitest 2 + Testing Library + Playwright 1.49

---

## 3. Project Directory Structure

```
c:\Users\geda\Desktop\edirapp\
│
├── .env.example                   # Root env template — COPY to backend/.env and frontend/.env
├── .gitignore
├── docker-compose.yml             # Local dev: MongoDB + Redis + backend + frontend
├── Makefile                       # make dev-up | make test | make build | make clean
├── AGENT_HANDOFF.md               # This file
├── Edir_Platform_DevOps_Guide.md  # Full DevOps blueprint (reference document)
│
├── .github/
│   └── workflows/
│       ├── ci.yml                 # CI: runs on PR/push to main/develop
│       ├── deploy-staging.yml     # Auto-deploy to staging on push to develop
│       └── deploy-production.yml  # Manual-approved deploy on GitHub Release
│
├── infrastructure/
│   ├── terraform/
│   │   ├── main.tf                # AWS: VPC, EC2, S3, IAM, Security Groups
│   │   └── variables.tf           # Terraform variables (region, env, instance type, etc.)
│   └── scripts/
│       └── setup-ec2.sh           # EC2 init script: Node.js, PM2, Nginx, CloudWatch, fail2ban
│
├── docs/
│   └── TESTING.md                 # Complete testing guide
│
├── backend/
│   ├── src/
│   │   ├── app.ts                 # Express app setup — routes, middleware, DI wiring
│   │   ├── server.ts              # HTTP server bootstrap, MongoDB connect
│   │   ├── config/swagger.ts      # Swagger spec config
│   │   ├── domain/                # Pure domain entities (no DB coupling)
│   │   │   ├── Member.ts          # Member class + MemberStatus enum + Dependent interface
│   │   │   ├── FuneralCase.ts     # FuneralCase class + CaseStatus enum
│   │   │   ├── Contribution.ts
│   │   │   ├── User.ts            # User class + UserRole enum
│   │   │   └── Edir.ts            # Edir class (the association itself)
│   │   ├── models/                # Mongoose schemas (DB layer)
│   │   │   ├── MemberModel.ts
│   │   │   ├── FuneralCaseModel.ts
│   │   │   ├── ContributionModel.ts
│   │   │   ├── UserModel.ts
│   │   │   ├── EdirModel.ts
│   │   │   └── AttendanceModel.ts
│   │   ├── repositories/          # DB access layer — maps Mongoose docs → domain entities
│   │   │   ├── MemberRepository.ts
│   │   │   ├── FuneralCaseRepository.ts
│   │   │   ├── ContributionRepository.ts
│   │   │   ├── UserRepository.ts
│   │   │   ├── EdirRepository.ts
│   │   │   └── AttendanceRepository.ts
│   │   ├── services/              # Business logic layer
│   │   │   ├── AuthService.ts
│   │   │   ├── MemberService.ts
│   │   │   ├── FuneralCaseService.ts
│   │   │   ├── ContributionService.ts
│   │   │   ├── AttendanceService.ts
│   │   │   ├── NotificationService.ts
│   │   │   └── ReportingService.ts
│   │   ├── controllers/           # HTTP request handlers
│   │   │   ├── AuthController.ts
│   │   │   ├── MemberController.ts
│   │   │   ├── FuneralCaseController.ts
│   │   │   ├── ContributionController.ts
│   │   │   ├── AttendanceController.ts
│   │   │   ├── NotificationController.ts
│   │   │   └── ReportingController.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts            # JWT auth middleware — populates req.user
│   │   │   ├── validate.ts        # Zod validation middleware (validateBody, validateQuery)
│   │   │   └── ErrorHandler.ts    # Global error handler
│   │   ├── validation/
│   │   │   └── schemas.ts         # All Zod schemas (registerSchema, memberSchema, funeralCaseSchema, etc.)
│   │   └── types/
│   │       └── express.d.ts       # Augments Express Request with req.user
│   ├── tests/
│   │   ├── setup.ts               # Jest setup: MongoMemoryServer, global test utils
│   │   ├── types.d.ts             # Global test type declarations
│   │   ├── unit/
│   │   │   ├── domain/
│   │   │   │   ├── Member.test.ts
│   │   │   │   └── FuneralCase.test.ts
│   │   │   └── services/
│   │   │       ├── MemberService.test.ts
│   │   │       ├── FuneralCaseService.test.ts
│   │   │       └── AuthService.test.ts
│   │   ├── integration/
│   │   │   └── api/
│   │   │       ├── members.api.test.ts
│   │   │       └── auth.api.test.ts
│   │   └── e2e/                   # (placeholder — backend E2E not yet written)
│   ├── Dockerfile                 # Multi-stage build: deps → build → prod
│   ├── ecosystem.config.js        # PM2: cluster mode, logs, restart policy
│   ├── jest.config.cjs            # Jest config with ts-jest ESM preset
│   ├── package.json
│   └── tsconfig.json              # rootDir: src, outDir: dist, excludes tests/
│
└── frontend/
    ├── src/
    │   ├── App.tsx                # Router + ProtectedRoute guard (reads token from localStorage)
    │   ├── main.tsx               # React DOM render entry
    │   ├── index.css              # Tailwind base
    │   ├── api/
    │   │   └── client.ts          # Axios instance — baseURL from VITE_API_URL, auto JWT header
    │   ├── pages/
    │   │   ├── Welcome.tsx        # Landing page (public)
    │   │   ├── Login.tsx          # POST /api/auth/login → saves token to localStorage
    │   │   ├── Register.tsx       # POST /api/auth/register → creates Edir + admin user
    │   │   ├── Dashboard.tsx      # GET /api/dashboard/stats
    │   │   ├── Members.tsx        # GET /api/members (paginated list)
    │   │   ├── AddMember.tsx      # POST /api/members
    │   │   ├── EditMember.tsx     # PATCH /api/members/:id
    │   │   ├── Profile.tsx        # GET /api/profile + dependent management
    │   │   ├── Contributions.tsx  # GET /api/contributions
    │   │   ├── AddContribution.tsx # POST /api/contributions
    │   │   ├── FuneralCases.tsx   # GET /api/cases
    │   │   ├── AddFuneralCase.tsx # POST /api/cases (supports MEMBER or DEPENDENT deceased)
    │   │   ├── CaseDetails.tsx    # GET /api/cases/:id + PATCH /api/cases/:id/disburse
    │   │   ├── Attendance.tsx     # GET + POST /api/attendance
    │   │   ├── Reports.tsx        # GET /api/reports/summary + /api/reports/health
    │   │   └── Notifications.tsx  # GET /api/notifications
    │   ├── layouts/
    │   │   └── Layout.tsx         # Sidebar navigation wrapper for protected pages
    │   └── components/            # (currently minimal — shared UI components go here)
    ├── tests/
    │   ├── setup.ts               # Vitest setup: jsdom, localStorage mock, matchMedia mock
    │   ├── unit/
    │   │   ├── components/
    │   │   │   ├── Button.test.tsx
    │   │   │   └── Input.test.tsx
    │   │   ├── hooks/
    │   │   │   └── useAuth.test.ts
    │   │   └── utils/
    │   │       ├── formatters.test.ts
    │   │       └── validators.test.ts
    │   └── e2e/
    │       ├── auth.spec.ts       # Playwright: register, login, logout, invalid creds
    │       ├── members.spec.ts    # Playwright: list, add, search, edit
    │       └── funeral-cases.spec.ts # Playwright: create, disburse, filter
    ├── Dockerfile                 # Multi-stage: build → nginx serve
    ├── nginx.conf                 # Nginx: proxy /api → backend, serve SPA, security headers
    ├── playwright.config.ts       # Playwright: chromium + firefox + webkit + mobile
    ├── vitest.config.ts           # Vitest: jsdom env, globals, setup file, coverage v8
    ├── package.json
    └── tsconfig.json
```

---

## 4. Key API Routes

All protected routes require: `Authorization: Bearer <token>`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create Edir + admin user |
| POST | `/api/auth/login` | No | Returns JWT token |
| GET | `/api/health` | No | Health check |
| GET | `/api/profile` | Yes | Logged-in user's member profile |
| GET | `/api/members` | Yes | Paginated members list |
| POST | `/api/members` | Yes | Create member |
| GET | `/api/members/:id` | Yes | Get member by ID |
| PATCH | `/api/members/:id` | Yes | Update member |
| DELETE | `/api/members/:id` | Yes | Delete member |
| POST | `/api/members/:id/dependents` | Yes | Add dependent to member |
| DELETE | `/api/members/:id/dependents/:index` | Yes | Remove dependent |
| POST | `/api/contributions` | Yes | Record contribution payment |
| GET | `/api/contributions` | Yes | All contributions for Edir |
| GET | `/api/contributions/member/:memberId` | Yes | Member-specific contributions |
| GET | `/api/dashboard/stats` | Yes | Dashboard metrics |
| DELETE | `/api/contributions/:id` | Yes | Delete contribution |
| GET | `/api/cases` | Yes | All funeral cases |
| POST | `/api/cases` | Yes | Open new funeral case |
| GET | `/api/cases/:id` | Yes | Get case details |
| PATCH | `/api/cases/:id/disburse` | Yes | Disburse funds for a case |
| POST | `/api/attendance` | Yes | Mark attendance |
| GET | `/api/attendance` | Yes | Get attendance by date |
| GET | `/api/attendance/member/:memberId` | Yes | Member's attendance history |
| GET | `/api/reports/summary` | Yes | Financial summary report |
| GET | `/api/reports/health` | Yes | Edir health metrics |
| GET | `/api/notifications` | Yes | User notifications |
| PATCH | `/api/notifications/:id/read` | Yes | Mark notification as read |

---

## 5. Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://root:12345@cluster0.zqw1e.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. How to Run Locally

```bash
# Terminal 1 — Backend
cd backend
npm run dev        # Starts on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev        # Starts on http://localhost:5173

# OR using Docker Compose (from root)
make dev-up        # Starts MongoDB + Redis + backend + frontend
make dev-logs      # View logs
make dev-down      # Stop everything
```

---

## 7. How to Run Tests

```bash
# Backend
cd backend
npm test                   # All tests
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests only
npm run test:coverage      # With coverage report

# Frontend
cd frontend
npm test                   # Vitest unit tests
npm run test:e2e           # Playwright E2E (requires dev server running)
npm run test:e2e:ui        # Playwright with browser UI
npm run test:coverage      # With coverage

# All from root
make test
```

---

## 8. Important Domain Logic Notes

### Funeral Cases
- `deceasedType` can be `'MEMBER'` or `'DEPENDENT'`
- When `DEPENDENT`, `deceasedDependentId` is a **string** (not ObjectId) in the format `"memberId_dep_0"` (memberId + underscore + dependent array index)
- `deceasedDependentId` is stored as a plain `String` in MongoDB (not ObjectId ref)
- Disbursements are embedded in the case document as an array: `{ amount, description, paymentMethod, date }`
- `paymentMethod` values: `'cash'`, `'bank_transfer'`, `'mobile_money'`

### Member
- `dependents` is an embedded array on the Member document — not a separate collection
- Each dependent has: `name`, `dob?`, `relationship`, `relationshipComment?`, `phone?`
- `monthlyContribution` is NOT on the Member domain entity — it's derived from Contribution records

### Auth
- On register: creates Edir → creates User (ADMIN role) → creates Member profile → links User.memberId = Member.id
- JWT payload: `{ id, email, role, edirId, memberId }`
- Auth middleware sets `req.user` with above fields
- All data is **scoped by `edirId`** — every query filters by the logged-in user's Edir

### Express 5 Specifics
- `req.query` is **read-only** — use `req.validatedQuery` after validation middleware
- Error handling: controllers catch errors internally, do NOT pass to `next()`
- Route handlers must be `(req, res)` not `(req, res, next)` unless explicitly needed

---

## 9. Known Limitations / Not Yet Done

- `src/utils/` folder is empty — `formatters.ts` and `validators.ts` referenced in tests **do not exist yet** and need to be created
- `src/hooks/useAuth.ts` referenced in tests **does not exist yet** — auth state is currently managed inline in each page component
- `src/components/Button.tsx` and `src/components/Input.tsx` referenced in tests **do not exist yet** — only a `components/` folder exists
- The `FuneralCase` domain entity is missing `canDisburse()`, `disburse()`, `close()` methods (tests assume these exist but they aren't on the current entity)
- The `Member` domain entity is missing `canReceiveAid()`, `calculateTotalContributions()`, `monthlyContribution` field (tests assume these exist)
- Backend unit tests for `MemberService` and `FuneralCaseService` assume method signatures on the services (e.g. `memberService.deleteMember(id, edirId)`) — verify against actual implementation before running
- No `src/hooks/` directory exists in frontend yet
- Playwright E2E tests will only pass once a dev server is running against a real test database
- Terraform infrastructure has **not been deployed** — it is local IaC code only
- GitHub Actions CI/CD has **not been connected** to any real AWS/GitHub secrets yet

---

## 10. Pending / Next Steps (suggested)

1. **Create missing frontend utilities:**
   - `frontend/src/utils/formatters.ts` — `formatCurrency`, `formatDate`, `formatPhoneNumber`, `truncateText`
   - `frontend/src/utils/validators.ts` — `isValidEmail`, `isValidPhone`, `isValidAmount`, `isRequired`

2. **Create shared frontend components:**
   - `frontend/src/components/Button.tsx`
   - `frontend/src/components/Input.tsx`

3. **Create `useAuth` hook:**
   - `frontend/src/hooks/useAuth.ts` — centralize auth state (currently spread across pages)

4. **Extend domain entities to match tests:**
   - Add `canDisburse()`, `disburse()`, `close()` to `FuneralCase`
   - Add `canReceiveAid()`, `calculateTotalContributions()` to `Member`

5. **Run and fix tests** — some tests may fail due to signature mismatches; verify and align

6. **Connect CI/CD** — add GitHub secrets for AWS deployment when ready

7. **Deploy infrastructure** — run `terraform init && terraform apply` in `infrastructure/terraform/`

---

## 11. Useful Commands Cheatsheet

```bash
# Start dev servers
cd backend && npm run dev
cd frontend && npm run dev

# Build for production
cd backend && npm run build
cd frontend && npm run build

# Run all tests
make test

# Lint (TypeScript check)
cd backend && npm run lint

# Security audit
cd backend && npm audit
cd frontend && npm audit

# Docker local environment
make dev-up
make dev-down
make dev-logs

# See all available make commands
make help
```

---

*Last updated by previous agent session — May 26, 2026*
