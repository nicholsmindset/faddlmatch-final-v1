# Faddl MVP - Faith-Centered Matrimonial Platform

**Find Your Halal Life Partner**  
A respectful, Islamic matrimonial platform designed for divorced and widowed Muslims in Singapore seeking meaningful remarriage with family involvement and Islamic values at the center.

## Project Overview

Faddl is a faith-guided platform built especially for widowed and divorced Muslims seeking a second chance at companionship. We prioritise dignity, privacy, and genuine connection — no swiping, no pressure.

### Core Features
- ✅ **Faith-Centered Matching:** Question-based compatibility over superficial swiping
- ✅ **Privacy-First Design:** Blurred photos until mutual interest
- ✅ **Wali Involvement:** Optional family guardian participation
- ✅ **Islamic Values:** Built with Islamic principles and cultural sensitivity
- ✅ **Three-Tier Membership:** Niyyah (Free), Sabr ($18), Tawakkul ($23)

## Architecture

### Technology Stack
- **Frontend:** React 18 + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express.js + PostgreSQL + Redis
- **Infrastructure:** AWS (Lambda, ECS, RDS, S3, CloudFront)
- **Authentication:** JWT + AWS Cognito
- **Real-time:** WebSocket for secure messaging

### Project Structure
```
faddl-mvp/
├── frontend/          # React application
├── backend/           # Node.js microservices
├── shared/           # Shared types and utilities
├── docs/             # Documentation
├── scripts/          # Build and deployment scripts
└── .github/          # CI/CD workflows
```

## Development Setup

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- Docker and Docker Compose
- AWS CLI (for deployment)

### Quick Start
```bash
# Clone and setup
git clone <repo-url>
cd faddl-mvp

# Install dependencies
npm run install:all

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start development servers
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/faddl_dev
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-jwt-secret
AWS_COGNITO_USER_POOL_ID=your-cognito-pool-id

# File Storage
AWS_S3_BUCKET=faddl-user-photos
AWS_REGION=ap-southeast-1

# Payment Processing
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# Email Service
SENDGRID_API_KEY=your-sendgrid-key
```

## Development Workflow

### MVP Development Phases

**Phase 1: Foundation (Weeks 1-2)**
- [x] Project setup and infrastructure
- [ ] User authentication system
- [ ] Basic profile management
- [ ] Database schema implementation

**Phase 2: Core Features (Weeks 3-4)**
- [ ] Profile creation with psychoanalysis
- [ ] Photo upload and blurring system
- [ ] Basic matching and discovery
- [ ] Interest expression functionality

**Phase 3: Communication (Weeks 5-6)**
- [ ] Secure messaging system
- [ ] Wali involvement features
- [ ] Notification system
- [ ] Privacy controls

### API Documentation
- **Base URL:** `http://localhost:3000/api/v1`
- **Authentication:** Bearer JWT tokens
- **API Docs:** Available at `/api-docs` when running locally

### Database Migrations
```bash
# Run migrations
npm run db:migrate

# Seed development data
npm run db:seed

# Reset database
npm run db:reset
```

## Islamic Compliance Features

### Cultural Sensitivity
- Prayer time awareness in notifications
- Islamic calendar integration
- Respectful communication templates
- Halal content moderation

### Privacy & Modesty
- Default photo blurring
- Gradual information disclosure
- Family involvement options
- Conservative interaction design

## Deployment

### Local Development
```bash
# Start all services
docker-compose up -d

# Stop services
docker-compose down
```

### Staging Deployment
```bash
# Deploy to staging
npm run deploy:staging
```

### Production Deployment
```bash
# Deploy to production
npm run deploy:production
```

## Testing Strategy

### Test Coverage
- Unit tests for business logic
- Integration tests for APIs
- E2E tests for user journeys
- Security testing for sensitive operations

### Cultural Testing
- Islamic values compliance verification
- Privacy feature validation
- Family involvement workflows
- Accessibility testing

## Contributing

### Code Standards
- TypeScript for type safety
- ESLint + Prettier for code formatting
- Conventional commits for git messages
- Test coverage minimum 80%

### Islamic Values Guidelines
- All features must respect Islamic principles
- Privacy-first approach in all implementations
- Family involvement considerations
- Cultural sensitivity in UI/UX

## Support & Community

### Getting Help
- GitHub Issues for bug reports
- Discord community for discussions
- Email support for sensitive matters

### Cultural Sensitivity
This project serves the Muslim community with deep respect for Islamic values, family traditions, and cultural sensitivities. All contributors are expected to maintain this standard of respect and understanding.

---

**"And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has put love and mercy between your hearts."** - Quran 30:21

*Building technology that serves faith, family, and community.*