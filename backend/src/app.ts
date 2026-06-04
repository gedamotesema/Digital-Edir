import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';
import { UserRepository } from './repositories/UserRepository.js';
import { EdirRepository } from './repositories/EdirRepository.js';
import { MemberRepository } from './repositories/MemberRepository.js';
import { ContributionRepository } from './repositories/ContributionRepository.js';
import { FuneralCaseRepository } from './repositories/FuneralCaseRepository.js';
import { AuthService } from './services/AuthService.js';
import { MemberService } from './services/MemberService.js';
import { ContributionService } from './services/ContributionService.js';
import { FuneralCaseService } from './services/FuneralCaseService.js';
import { AuthController } from './controllers/AuthController.js';
import { MemberController } from './controllers/MemberController.js';
import { ContributionController } from './controllers/ContributionController.js';
import { FuneralCaseController } from './controllers/FuneralCaseController.js';
import { NotificationService } from './services/NotificationService.js';
import { NotificationController } from './controllers/NotificationController.js';
import { AttendanceRepository } from './repositories/AttendanceRepository.js';
import { AttendanceService } from './services/AttendanceService.js';
import { AttendanceController } from './controllers/AttendanceController.js';
import { ReportingService } from './services/ReportingService.js';
import { ReportingController } from './controllers/ReportingController.js';
import { authMiddleware, AuthRequest } from './middleware/auth.js';
import { ErrorHandler } from './middleware/ErrorHandler.js';
import { validateBody, validateQuery } from './middleware/validate.js';
import {
  registerSchema,
  loginSchema,
  memberSchema,
  updateMemberSchema,
  contributionSchema,
  funeralCaseSchema,
  disburseSchema,
  attendanceSchema,
  paginationSchema,
  dependentSchema,
} from './validation/schemas.js';

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
  },
});

app.use(limiter);
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Swagger documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'EdirApp API Documentation',
}));

// Repositories
const userRepository = new UserRepository();
const edirRepository = new EdirRepository();
const memberRepository = new MemberRepository();
const contributionRepository = new ContributionRepository();
const funeralCaseRepository = new FuneralCaseRepository();
const attendanceRepository = new AttendanceRepository();

// Services
const authService = new AuthService(userRepository, edirRepository, memberRepository);
const memberService = new MemberService(memberRepository, contributionRepository);
const notificationService = new NotificationService();
const contributionService = new ContributionService(contributionRepository, notificationService, funeralCaseRepository);
const funeralCaseService = new FuneralCaseService(funeralCaseRepository, memberRepository, contributionRepository);
const attendanceService = new AttendanceService(attendanceRepository);
const reportingService = new ReportingService(contributionRepository, funeralCaseRepository);

// Controllers
const authController = new AuthController(authService);
const memberController = new MemberController(memberService, contributionService);
const contributionController = new ContributionController(contributionService);
const funeralCaseController = new FuneralCaseController(funeralCaseService);
const notificationController = new NotificationController(notificationService);
const attendanceController = new AttendanceController(attendanceService);
const reportingController = new ReportingController(reportingService);

// Routes
app.post('/api/auth/register', authLimiter, validateBody(registerSchema), (req, res) => authController.register(req, res));
app.post('/api/auth/login', authLimiter, validateBody(loginSchema), (req, res) => authController.login(req, res));
// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date(), version: '1.0.0' }));

// API Documentation endpoint (JSON)
app.get('/api/docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});
app.get('/api/profile', authMiddleware, (req, res) => memberController.getProfile(req as AuthRequest, res));

app.get('/api/members', authMiddleware, (req, res) => memberController.getAll(req, res));
app.post('/api/members', authMiddleware, validateBody(memberSchema), (req, res) => memberController.create(req, res));
app.get('/api/members/:id', authMiddleware, (req, res) => memberController.getById(req, res));
app.patch('/api/members/:id', authMiddleware, validateBody(updateMemberSchema), (req, res) => memberController.update(req, res));
app.delete('/api/members/:id', authMiddleware, (req, res) => memberController.delete(req, res));
app.post('/api/members/:id/dependents', authMiddleware, validateBody(dependentSchema), (req, res) => memberController.addDependent(req, res));
app.delete('/api/members/:id/dependents/:index', authMiddleware, (req, res) => memberController.removeDependent(req, res));

app.post('/api/contributions', authMiddleware, validateBody(contributionSchema), (req, res) => contributionController.recordPayment(req, res));
app.get('/api/contributions', authMiddleware, (req, res) => contributionController.getEdirContributions(req, res));
app.get('/api/contributions/member/:memberId', authMiddleware, (req, res) => contributionController.getMemberContributions(req, res));
app.get('/api/dashboard/stats', authMiddleware, (req, res) => contributionController.getDashboardStats(req, res));
app.delete('/api/contributions/:id', authMiddleware, (req, res) => contributionController.delete(req, res));

app.get('/api/cases', authMiddleware, (req, res) => funeralCaseController.getAll(req, res));
app.post('/api/cases', authMiddleware, validateBody(funeralCaseSchema), (req, res) => funeralCaseController.create(req, res));

app.get('/api/notifications', authMiddleware, (req, res) => notificationController.getMyNotifications(req, res));
app.patch('/api/notifications/:id/read', authMiddleware, (req, res) => notificationController.markRead(req, res));
app.get('/api/cases/:id', authMiddleware, (req, res) => funeralCaseController.getById(req, res));
app.patch('/api/cases/:id/disburse', authMiddleware, validateBody(disburseSchema), (req, res) => funeralCaseController.disburse(req, res));

app.post('/api/attendance', authMiddleware, validateBody(attendanceSchema), (req, res) => attendanceController.mark(req, res));
app.get('/api/attendance', authMiddleware, (req, res) => attendanceController.getByDate(req, res));
app.get('/api/attendance/member/:memberId', authMiddleware, (req, res) => attendanceController.getForMember(req, res));

app.get('/api/reports/summary', authMiddleware, (req, res) => reportingController.getFinancialSummary(req, res));
app.get('/api/reports/health', authMiddleware, (req, res) => reportingController.getHealth(req, res));

app.use(ErrorHandler);

export default app;
