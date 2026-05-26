# EdirApp - Production Ready

A complete digital management system for **Edir** — traditional Ethiopian community-based mutual aid associations. This full-stack application manages members, tracks monthly contributions, handles funeral case disbursements, and provides comprehensive financial reporting.

---

## 🚀 Quick Start (Development)

### Prerequisites
- Node.js 18+ (LTS recommended)
- MongoDB 5.0+ (local or Atlas)
- npm or yarn

### Clone & Setup

```bash
# Clone repository
git clone <repository-url>
cd edirapp

# Install all dependencies
npm run install:all

# Or install manually:
cd backend && npm install
cd ../frontend && npm install
cd ../mobile && npm install
```

### Environment Setup

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Frontend
cd ../frontend
cp .env.example .env
# VITE_API_URL is pre-configured for localhost:5000

# Mobile
cd ../mobile
cp .env.example .env
```

### Start Development Servers

```bash
# Terminal 1 - Backend (from edirapp/backend)
npm run dev

# Terminal 2 - Frontend (from edirapp/frontend)
npm run dev

# Terminal 3 - Mobile (from edirapp/mobile) - optional
npm start
```

- **Backend API**: http://localhost:5000/api
- **Frontend Web**: http://localhost:5173
- **API Documentation**: http://localhost:5000/api/docs

---

## 📦 Production Deployment

### 1. Backend Deployment (Node.js + MongoDB)

#### Option A: VPS/Cloud Server (Ubuntu)

```bash
# 1. Prepare server
sudo apt update && sudo apt upgrade -y
sudo apt install -y nodejs npm nginx mongodb

# 2. Clone and build
git clone <repository-url>
cd edirapp/backend
npm ci --production
npm run build

# 3. Environment
cp .env.example .env
nano .env  # Configure production values

# 4. Setup PM2 process manager
sudo npm install -g pm2
pm2 start dist/server.js --name "edirapp-backend"
pm2 startup
pm2 save

# 5. Configure Nginx reverse proxy
sudo nano /etc/nginx/sites-available/edirapp
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/edirapp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 6. SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

#### Option B: MongoDB Atlas (Recommended for Production)

```bash
# In .env, replace local MongoDB with Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/edirapp?retryWrites=true&w=majority
```

### 2. Frontend Deployment (Static Build)

```bash
cd edirapp/frontend

# Update environment for production
# .env
VITE_API_URL=https://api.yourdomain.com/api

# Build
npm run build

# Deploy dist/ folder to:
# - Netlify: Drag & drop dist/ folder
# - Vercel: vercel --prod
# - AWS S3 + CloudFront
# - GitHub Pages
```

#### Netlify Deployment
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

#### Vercel Deployment
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### 3. Mobile App Build (React Native / Expo)

```bash
cd edirapp/mobile

# iOS Build (requires Mac + Xcode)
npx expo prebuild --platform ios
cd ios && pod install && cd ..
npx expo run:ios --configuration Release

# Android Build
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk

# Or use EAS Build (recommended)
npx eas build --platform ios
npx eas build --platform android
```

---

## 🔐 Security Checklist

Before going to production, verify:

- [ ] `JWT_SECRET` is a cryptographically secure random string (64+ chars)
- [ ] `NODE_ENV=production` is set
- [ ] MongoDB is not exposed to the internet (use Atlas or VPC)
- [ ] Rate limiting is enabled (already configured)
- [ ] Helmet security headers are active (already configured)
- [ ] CORS is restricted to your frontend domain only
- [ ] SSL/TLS certificates are installed
- [ ] API keys and secrets are not committed to git
- [ ] `.env` file is in `.gitignore`

---

## 📊 Environment Variables Reference

### Backend (.env)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 5000 | Server port |
| `NODE_ENV` | Yes | - | `development` or `production` |
| `MONGODB_URI` | Yes | - | MongoDB connection string |
| `JWT_SECRET` | Yes | - | Secret for JWT signing |
| `JWT_EXPIRES_IN` | No | 7d | JWT token expiration |
| `FRONTEND_URL` | Yes | - | Allowed CORS origin(s) |
| `RATE_LIMIT_MAX` | No | 100 | Max requests per 15 min |

### Frontend (.env)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | Yes | - | Backend API base URL |
| `VITE_APP_NAME` | No | EdirApp | App name |

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend linting
cd frontend
npm run lint

# Build verification
cd frontend
npm run build
```

---

## 📱 Features

### Web Application
- ✅ **Dashboard** - Real-time financial overview with charts
- ✅ **Member Management** - CRUD operations with pagination
- ✅ **Contribution Tracking** - Record monthly payments with history
- ✅ **Funeral Case Management** - Track cases and disbursements
- ✅ **Attendance System** - Mark member attendance for events
- ✅ **Financial Reports** - Analytics and summaries
- ✅ **Notifications** - In-app notification system
- ✅ **User Profile** - Account management

### Mobile Application
- All web features plus:
- Offline capability (coming in v2)
- Push notifications
- Biometric authentication

---

## 🏗️ Architecture

```
edirapp/
├── backend/           # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── services/      # Business logic
│   │   ├── repositories/  # Data access layer
│   │   ├── models/        # Mongoose schemas
│   │   ├── domain/        # Domain entities
│   │   ├── middleware/    # Auth, validation, errors
│   │   └── validation/    # Zod schemas
│   └── tests/
├── frontend/        # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/         # Route components
│   │   ├── components/    # Reusable UI
│   │   ├── layouts/       # Page layouts
│   │   └── api/           # API client
│   └── dist/            # Production build
└── mobile/          # React Native + Expo
    └── src/
        ├── screens/       # Screen components
        ├── navigation/    # React Navigation
        └── store/         # Zustand state
```

---

## 📚 API Documentation

Interactive API documentation is available at:
- **Development**: http://localhost:5000/api/docs
- **Production**: https://api.yourdomain.com/api/docs

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/members` | List members (paginated) |
| POST | `/api/members` | Create member |
| GET | `/api/contributions` | List contributions |
| POST | `/api/contributions` | Record payment |
| GET | `/api/cases` | List funeral cases |
| POST | `/api/cases` | Create case |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/reports/summary` | Financial reports |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

ISC License - See LICENSE file for details

---

## 🆘 Support

For support, email support@edirapp.com or join our community discussion.

---

## 🙏 Acknowledgments

- Ethiopian Edir communities for inspiring this project
- Contributors and testers
- Open source libraries that made this possible

---

**EdirApp - Empowering Communities Through Technology** 🇪🇹
