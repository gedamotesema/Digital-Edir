# ============================================
# EDIR PLATFORM - DEVELOPMENT AUTOMATION
# ============================================

.PHONY: help install build test lint clean deploy

# Colors for terminal output
BLUE := \033[36m
GREEN := \033[32m
YELLOW := \033[33m
RED := \033[31m
NC := \033[0m # No Color

help: ## Display this help message
	@echo "$(GREEN)Edir Platform - Development Commands$(NC)"
	@echo "====================================="
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "$(BLUE)%-20s$(NC) %s\n", $$1, $$2}'

# ============================================
# LOCAL DEVELOPMENT
# ============================================

dev-up: ## Start all services with Docker Compose
	@echo "$(GREEN)Starting development environment...$(NC)"
	docker-compose up -d --build
	@echo "$(GREEN)Services started:$(NC)"
	@echo "  Frontend: http://localhost"
	@echo "  Backend API: http://localhost:5000"
	@echo "  MongoDB: localhost:27017"
	@echo "  Redis: localhost:6379"

dev-down: ## Stop all services
	@echo "$(YELLOW)Stopping development environment...$(NC)"
	docker-compose down

dev-logs: ## View logs from all services
	docker-compose logs -f

dev-backend-logs: ## View backend logs only
	docker-compose logs -f backend

dev-shell: ## Open shell in backend container
	docker-compose exec backend sh

dev-db-shell: ## Open MongoDB shell
	docker-compose exec mongodb mongosh -u admin -p development-password --authenticationDatabase admin

# ============================================
# INSTALLATION
# ============================================

install: ## Install dependencies for all projects
	@echo "$(GREEN)Installing backend dependencies...$(NC)"
	cd backend && npm install
	@echo "$(GREEN)Installing frontend dependencies...$(NC)"
	cd frontend && npm install

# ============================================
# BUILDING
# ============================================

build-backend: ## Build backend TypeScript
	cd backend && npm run build

build-frontend: ## Build frontend for production
	cd frontend && npm run build

build: build-backend build-frontend ## Build all projects

# ============================================
# TESTING
# ============================================

test-backend: ## Run backend unit tests
	cd backend && npm run test

test-frontend: ## Run frontend unit tests
	cd frontend && npm run test

test: test-backend test-frontend ## Run all unit tests

test-coverage: ## Run tests with coverage reports
	cd backend && npm run test:coverage
	cd frontend && npm run test:coverage

# ============================================
# CODE QUALITY
# ============================================

lint-backend: ## Lint backend code
	cd backend && npm run lint

lint-frontend: ## Lint frontend code
	cd frontend && npm run lint

lint: lint-backend lint-frontend ## Lint all code

format: ## Format all code with Prettier
	cd backend && npm run format
	cd frontend && npm run format

# ============================================
# SECURITY
# ============================================

security-audit: ## Run security audit on dependencies
	cd backend && npm audit
	cd frontend && npm audit

security-fix: ## Fix security vulnerabilities
	cd backend && npm audit fix
	cd frontend && npm audit fix

# ============================================
# DATABASE OPERATIONS
# ============================================

db-seed: ## Seed database with sample data
	cd backend && npm run db:seed

db-migrate: ## Run database migrations
	cd backend && npm run db:migrate

db-backup: ## Create database backup
	@echo "$(GREEN)Creating database backup...$(NC)"
	mkdir -p backups
	docker-compose exec -T mongodb mongodump --archive > backups/edir-$(shell date +%Y%m%d-%H%M%S).archive

db-restore: ## Restore database from backup (specify BACKUP_FILE)
	@echo "$(GREEN)Restoring database from $(BACKUP_FILE)...$(NC)"
	docker-compose exec -T mongodb mongorestore --archive < $(BACKUP_FILE)

# ============================================
# DEPLOYMENT
# ============================================

docker-build: ## Build all Docker images
	docker-compose build

docker-push: ## Push Docker images to registry
	@echo "$(YELLOW)Configure AWS ECR login first$(NC)"

# ============================================
# CLEANUP
# ============================================

clean: ## Remove all containers, volumes, and build artifacts
	@echo "$(RED)Cleaning up...$(NC)"
	docker-compose down -v --remove-orphans
	docker system prune -f
	rm -rf backend/dist frontend/dist backend/logs
	find . -name "node_modules" -type d -exec rm -rf {} + 2>/dev/null || true
	find . -name ".turbo" -type d -exec rm -rf {} + 2>/dev/null || true
	find . -name "coverage" -type d -exec rm -rf {} + 2>/dev/null || true

# ============================================
# UTILITIES
# ============================================

generate-api-docs: ## Generate OpenAPI documentation
	cd backend && npm run docs:generate

ssl-local: ## Generate local SSL certificates for HTTPS development
	mkdir -p certs
	openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
		-keyout certs/localhost.key \
		-out certs/localhost.crt \
		-subj "/C=ET/ST=Addis Ababa/L=Addis Ababa/O=Edir Platform/CN=localhost"
	@echo "$(GREEN)Local certificates generated.$(NC)"
