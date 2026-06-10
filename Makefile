ifneq (,$(wildcard ./.env))
    include .env
    export
endif

.PHONY: help up down restart logs ps test shell-backend shell-db run-local-backend run-local-frontend

help:
	@echo "Available commands:"
	@echo "  make up             - Start ALL services (DB, Backend, Frontend) in Docker"
	@echo "  make down           - Stop all services"
	@echo "  make restart        - Restart all services"
	@echo "  make build          - Rebuild all Docker images"
	@echo "  make logs           - Follow all logs"
	@echo "  make ps             - List running containers"
	@echo "  make test           - Run backend tests (locally)"
	@echo "  make shell-backend  - Open a shell in the backend container"
	@echo "  make shell-db       - Open a MySQL shell in the database container"

up:
	@echo "------------------------------------------------------"
	@echo "🚀 Starting POS System..."
	@echo "🌐 Frontend:  http://localhost:$(FRONTEND_EXTERNAL_PORT)"
	@echo "📑 Swagger:   http://localhost:$(API_EXTERNAL_PORT)/api-docs"
	@echo "🗄️  Database:  localhost:$(MYSQL_EXTERNAL_PORT)"
	@echo "------------------------------------------------------"
	docker-compose up --build

down:
	docker-compose down

restart:
	docker-compose restart

build:
	docker-compose build

logs:
	docker-compose logs -f

ps:
	docker-compose ps

test:
	cd backend && npm test

shell-backend:
	docker-compose exec backend sh

shell-db:
	docker-compose exec db mysql -u root -prootpassword pos_system

run-local-backend:
	cd backend && npm start

run-local-frontend:
	cd frontend && npm run dev
