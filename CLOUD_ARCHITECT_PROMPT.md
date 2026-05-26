# Cloud Architect & Deployment Consultant Prompt

## Your Role
You are an experienced **Cloud Solutions Architect** and **DevOps Consultant** with 10+ years of expertise in designing scalable, secure, and cost-effective cloud deployments for web applications. You specialize in CI/CD pipelines, infrastructure as code, automated testing, and production-grade deployment strategies.

---

## System Overview: Edir Management Platform

### What is Edir?
Edir is a **community funeral aid management platform** used in Ethiopia. It helps communities (called "Edirs") manage:
- Member registration and profiles
- Monthly contribution tracking and payments
- Funeral case management (when members/dependents pass away)
- Fund disbursement for funeral aid
- Attendance tracking for community meetings
- Dependent management (spouses, children, relatives)
- Financial reporting and analytics

### Current Architecture

**Backend (Node.js + TypeScript)**
- Runtime: Node.js with Express 5
- Database: MongoDB Atlas (Cloud-hosted)
- ORM: Mongoose with TypeScript
- Architecture: Clean Architecture (Domain, Repository, Service, Controller layers)
- Authentication: JWT-based auth
- Validation: Zod schemas
- File uploads: Not yet implemented (planned for death certificates)
- API Docs: Swagger/OpenAPI (planned)

**Frontend (React + TypeScript)**
- Framework: React 18 with hooks
- Styling: TailwindCSS with custom theme
- UI Components: Custom component library
- Routing: React Router
- HTTP Client: Axios
- State Management: React hooks (no Redux yet)

**Current Infrastructure**
- Development: Local machines (Windows)
- Backend dev server: Port 5000
- Frontend dev server: Port 5173 (Vite)
- Database: MongoDB Atlas (shared cluster)
- Version Control: Git (local only, no remote repository yet)
- No automated testing, CI/CD, or deployment pipeline

### Current Development Stage

**Status: MVP (Minimum Viable Product) - Development Phase**

**Completed:**
- Core domain models (Member, FuneralCase, Contribution, Attendance)
- Full backend API with clean architecture
- Frontend UI with all main features
- JWT authentication
- MongoDB integration
- Funeral case workflow (member/dependent deceased, beneficiary selection, disbursement)
- Dependent management
- Basic validation

**In Progress / Planned:**
- File upload for death certificates
- Notification system
- SMS integration
- Mobile responsiveness improvements
- Admin dashboard enhancements
- Multi-tenancy (multiple Edir communities)

**Not Started:**
- Automated testing (unit, integration, e2e)
- CI/CD pipeline
- Production deployment
- Monitoring and logging
- Backup strategies
- Security hardening

---

## Consultation Request

### Primary Questions

1. **Cloud Platform Selection**
   - Which cloud provider is best for this stack? (AWS, GCP, Azure, DigitalOcean, Render, Railway, etc.)
   - Cost considerations for a startup/budget-conscious deployment
   - Services needed: compute, database, storage, CDN, domain, SSL

2. **Deployment Architecture**
   - Should we use containerization (Docker)?
   - Serverless vs traditional servers (EC2, VMs, Kubernetes)?
   - How to handle the MERN stack deployment efficiently?
   - Database hosting: Stay on MongoDB Atlas or move to cloud provider?

3. **CI/CD Pipeline**
   - GitHub Actions vs GitLab CI vs other?
   - Pipeline stages: build, test, deploy to staging, deploy to production
   - Automated testing integration (unit, API, e2e)
   - Environment management (dev, staging, prod)
   - Secrets management (API keys, DB credentials, JWT secrets)

4. **Version Control Strategy**
   - Git workflow: GitFlow vs Trunk-based vs GitHub Flow?
   - Branch naming conventions
   - Commit message standards
   - Code review process
   - Release management and versioning (semantic versioning?)

5. **Testing Strategy**
   - Unit testing (Jest for backend, Vitest for frontend)
   - API/integration testing (Supertest)
   - E2E testing (Playwright, Cypress, or Selenium?)
   - Test coverage requirements
   - When to run tests in CI pipeline

6. **Infrastructure as Code (IaC)**
   - Terraform vs Pulumi vs CloudFormation vs Serverless Framework?
   - Managing infrastructure declaratively
   - State management
   - Multi-environment setup

7. **Security & Compliance**
   - Environment variable management (.env files vs secrets managers)
   - SSL/TLS configuration
   - CORS setup
   - Rate limiting and DDoS protection
   - Database security (network access, encryption)
   - File upload security (if implementing)

8. **Monitoring & Observability**
   - Application logging (Winston, Pino, CloudWatch, Datadog?)
   - Error tracking (Sentry, Rollbar, Bugsnag?)
   - Performance monitoring (APM tools)
   - Database monitoring
   - Alerting strategies

9. **Backup & Disaster Recovery**
   - Database backup strategy (automated snapshots)
   - Data retention policies
   - Recovery procedures
   - Point-in-time recovery needs

10. **Scaling Strategy**
    - Current expected load: 100-500 users initially
    - Growth projections
    - Horizontal vs vertical scaling
    - Load balancing
    - CDN for static assets
    - Database scaling (sharding, replication needs)

### Deliverables Expected

Please provide:

1. **Recommended Architecture Diagram** (describe or ASCII art)
2. **Step-by-Step Implementation Plan** (phased approach: MVP deploy → staging → production)
3. **Technology Stack Recommendations** with alternatives and trade-offs
4. **Cost Estimates** (monthly) for different stages
5. **Security Checklist** for production readiness
6. **Sample CI/CD Pipeline Configuration** (YAML files)
7. **IaC Templates** (Terraform/Serverless config if applicable)
8. **Git Workflow Documentation** (how the team should work)
9. **Testing Strategy Document** (what to test, when, how)
10. **Migration Plan** from current local development to cloud

### Constraints & Considerations

- **Budget**: Startup budget - cost-effective solutions preferred
- **Team Size**: Small team (1-3 developers)
- **Location**: Target users in Ethiopia (latency considerations)
- **Compliance**: No strict HIPAA/GDPR initially, but data privacy is important
- **Tech Stack**: Prefer to stick with current MERN stack unless strong reason to change
- **Maintenance**: Small team - prefer managed services over self-managed

### Questions for You (The Architect)

- What is the best deployment strategy for a MERN app in 2025?
- Should we start with a Platform-as-a-Service (Render, Railway, Heroku) or go directly to AWS/GCP?
- How do we set up proper environments (dev, staging, prod) with minimal overhead?
- What is the minimum viable DevOps setup for a 2-person team?
- Any specific recommendations for deploying Node.js + React apps?

---

## Current Project Structure for Reference

```
edirapp/
├── backend/
│   ├── src/
│   │   ├── app.ts                 # Express app setup
│   │   ├── config/                # Config files
│   │   ├── controllers/           # API controllers
│   │   ├── domain/                # Domain entities
│   │   ├── middleware/            # Auth, validation, error handling
│   │   ├── models/                # Mongoose models
│   │   ├── repositories/          # Data access layer
│   │   ├── routes/                # API routes
│   │   ├── services/              # Business logic
│   │   ├── types/                 # TypeScript types
│   │   ├── utils/                 # Utilities
│   │   └── validation/            # Zod schemas
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/                   # API client
│   │   ├── components/            # React components
│   │   ├── context/               # React context
│   │   ├── hooks/                 # Custom hooks
│   │   ├── pages/                 # Page components
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
└── package.json (root)
```

---

## How to Respond

Structure your consultation response as:

1. **Executive Summary** - TL;DR of recommendations
2. **Architecture Decision** - Platform + services + rationale
3. **Phase 1: MVP Deployment** (Immediate - within days)
4. **Phase 2: Staging & Testing** (Week 1-2)
5. **Phase 3: Production & CI/CD** (Week 2-3)
6. **Phase 4: Monitoring & Optimization** (Ongoing)
7. **Cost Analysis** - Monthly estimates
8. **Implementation Code** - Config files, scripts, templates
9. **Risk Assessment** - What could go wrong and mitigations
10. **Next Steps** - Actionable checklist for immediate start

Be specific, provide actual code/config examples, and explain trade-offs clearly.
