# EdirApp - Project Overview

## What is EdirApp?

**EdirApp** is a digital management system for **Edir** — traditional Ethiopian community-based mutual aid associations where members pool monthly contributions to support each other during hardships, primarily funeral expenses.

The platform digitizes member management, contribution tracking, funeral case disbursements, and financial reporting for Edir organizations.

---

## Tech Stacks

| Layer | Technology |
|-------|------------|
| **Backend** | Node.js + Express + TypeScript + MongoDB (Mongoose) |
| **Frontend** | React 19 + TypeScript + Vite + Tailwind CSS + React Router |
| **Mobile** | React Native + Expo + TypeScript + React Navigation + Zustand |
| **Authentication** | JWT (jsonwebtoken) + bcryptjs |
| **Testing** | Jest + Supertest + mongodb-memory-server |

---

## Architecture

The backend follows a **layered architecture** with clear separation of concerns:

```
Controllers → Services → Repositories → Models (Mongoose) → MongoDB
```

### Key Architectural Decisions

- **Domain Layer**: Pure TypeScript classes (`/domain/*.ts`) separate business logic from persistence
- **Repository Pattern**: Data access abstracted (e.g., `MemberRepository`, `ContributionRepository`)
- **Dependency Injection**: Services injected into controllers via constructor
- **Clean Separation**: No direct database access from controllers

---

## Domain Models

| Entity | Description |
|--------|-------------|
| **Edir** | The mutual aid organization (name, location, contact, default monthly contribution amount, currency) |
| **User** | Authentication credentials (email, password hash, role: admin/member) |
| **Member** | Edir members with personal info, membership status, join date |
| **Contribution** | Monthly payment records (amount, month/year, payment method, status) |
| **FuneralCase** | Funeral events with deceased info, date, status, disbursement amount |
| **Attendance** | Tracks which members attended specific funeral cases |
| **Notification** | In-app notifications for members (payments due, case updates) |

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | JWT login |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | List all members |
| POST | `/api/members` | Create member |
| GET | `/api/members/:id` | Get member details |
| PATCH | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Delete member |
| GET | `/api/profile` | Get current user profile |

### Contributions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contributions` | Record payment |
| GET | `/api/contributions` | Get all contributions |
| GET | `/api/contributions/member/:memberId` | Get member's contributions |
| DELETE | `/api/contributions/:id` | Delete contribution |
| GET | `/api/dashboard/stats` | Dashboard statistics |

### Funeral Cases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cases` | List funeral cases |
| POST | `/api/cases` | Create funeral case |
| GET | `/api/cases/:id` | Get case details |
| PATCH | `/api/cases/:id/disburse` | Disburse funds |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance` | Get attendance by date |
| GET | `/api/attendance/member/:memberId` | Get member's attendance |

### Notifications & Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get my notifications |
| PATCH | `/api/notifications/:id/read` | Mark notification read |
| GET | `/api/reports/summary` | Financial summary |
| GET | `/api/reports/health` | System health check |

---

## Project Structure

```
edirapp/
├── backend/                    # Express API
│   ├── src/
│   │   ├── app.ts              # Main Express app with routes
│   │   ├── server.ts           # Server entry point
│   │   ├── controllers/        # 7 controllers (Auth, Member, Contribution, etc.)
│   │   ├── services/           # 8 services (business logic)
│   │   ├── repositories/       # 7 repositories (data access)
│   │   ├── models/             # 7 Mongoose models
│   │   ├── domain/             # 5 domain entities (pure TypeScript classes)
│   │   ├── middleware/         # Auth middleware + ErrorHandler
│   │   └── __tests__/          # Jest test suites
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # React Web App
│   ├── src/
│   │   ├── pages/              # 4 pages: Welcome, Login, Register, Dashboard
│   │   ├── components/         # Reusable UI components
│   │   ├── layouts/            # Layout components
│   │   ├── api/                # API client
│   │   ├── App.tsx             # Main app with routing
│   │   └── main.tsx            # Entry point
│   ├── package.json
│   └── vite.config.ts
│
└── mobile/                     # React Native Mobile App
    ├── src/
    │   ├── screens/            # 18+ screens
    │   │   ├── Auth: LoginScreen, SignUpScreen
    │   │   ├── Dashboard: DashboardScreen
    │   │   ├── Members: MemberListScreen, AddMemberScreen, EditMemberScreen
    │   │   ├── Payments: AddPaymentScreen, ContributionTrackingScreen
    │   │   ├── Cases: FuneralCaseListScreen, CaseDetailsScreen, AddCaseScreen
    │   │   ├── Reports: AnalyticsScreen, ReportsScreen
    │   │   └── Other: AttendanceScreen, NotificationsScreen, SettingsScreen, ProfileScreen
    │   ├── navigation/         # RootNavigator (React Navigation)
    │   ├── components/         # Reusable UI (Button, Card, Input, MemberForm)
    │   ├── store/              # Zustand state management
    │   └── App.tsx             # App entry point
    ├── package.json
    └── app.json                # Expo configuration
```

---

## Strengths

1. **Clean Architecture**: Proper separation of concerns with domain/repository/service layers
2. **Full-Stack TypeScript**: Type safety across backend, frontend, and mobile
3. **Multi-Platform**: Web + Mobile (iOS/Android) with shared REST API
4. **Modern Tooling**: Vite, ES modules, latest React/React Native versions
5. **Test Coverage**: Jest tests with in-memory MongoDB
6. **Secure Auth**: JWT-based authentication with protected routes
7. **State Management**: Zustand on mobile for lightweight, modern state handling

---

## Areas for Improvement

| Area | Recommendation |
|------|----------------|
| **API Documentation** | Add Swagger/OpenAPI specs for API documentation |
| **Input Validation** | Implement Zod/Joi for request validation |
| **Rate Limiting** | Add express-rate-limit for API protection |
| **Pagination** | Implement pagination for list endpoints (performance) |
| **Soft Deletes** | Use soft deletes instead of hard deletes for data retention |
| **Audit Logging** | Add audit trails for financial transactions |
| **Database Indexing** | Add indexes on frequently queried fields |
| **Error Handling** | More granular error responses with error codes |
| **Environment Management** | Use environment variables more consistently |
| **Offline Support** | Add offline capabilities to mobile app |

---

## Getting Started

### Backend
```bash
cd backend
npm install
npm run dev        # Development mode with hot reload
npm run test       # Run Jest tests
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # Vite dev server
npm run build      # Production build
```

### Mobile
```bash
cd mobile
npm install
npm start          # Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS (macOS only)
```

---

## Key Files

| File | Purpose |
|------|---------|
| `backend/src/app.ts` | Main Express app with all route definitions |
| `backend/src/server.ts` | Server bootstrap |
| `backend/src/middleware/auth.ts` | JWT authentication middleware |
| `frontend/src/App.tsx` | React Router setup |
| `mobile/src/navigation/RootNavigator.tsx` | Mobile navigation stack |
| `mobile/App.tsx` | Expo app entry point |

---

*Generated on May 7, 2026*
