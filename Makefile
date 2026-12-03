COMPOSE := docker compose

.PHONY: help setup up down restart status logs smoke db-ui

help:
	@echo "make setup    Create .env from .env.example with a random JWT secret"
	@echo "make up       Build and start everything"
	@echo "make down     Stop containers (data is preserved)"
	@echo "make logs     Follow logs"
	@echo "make smoke    Run the API smoke test against the running stack"
	@echo "make db-ui    Start the CloudBeaver database UI on :8978"

setup:
	@test -f .env || (cp .env.example .env && sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$$(openssl rand -hex 32)|" .env && echo "Created .env - now set ADMIN_PASSWORD and POSTGRES_PASSWORD")

up:
	$(COMPOSE) up -d --build
	@$(COMPOSE) ps
	@echo ""
	@echo "App: http://localhost:3001"

down:
	$(COMPOSE) down

restart: down up

status:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs -f

smoke:
	@set -a; . ./.env; set +a; sh scripts/smoke-test.sh

db-ui:
	$(COMPOSE) --profile tools up -d cloudbeaver
