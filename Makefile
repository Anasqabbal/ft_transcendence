
DOCKER_COMPOSE := $(shell if docker compose version >/dev/null 2>&1; then echo "docker compose"; \
	elif command -v docker-compose >/dev/null 2>&1; then echo "docker-compose"; \
	else echo "docker-compose"; fi)

PROJECT_NAME = ft_transcendence

all:
	$(DOCKER_COMPOSE) -p $(PROJECT_NAME) --profile monitoring up -d --build
	@echo "All services started (with monitoring)"

build:
	$(DOCKER_COMPOSE) -p $(PROJECT_NAME) --profile monitoring build

up:
	$(DOCKER_COMPOSE) -p $(PROJECT_NAME) --profile monitoring up -d

down:
	$(DOCKER_COMPOSE) -p $(PROJECT_NAME) --profile monitoring down

clean:
	$(DOCKER_COMPOSE) -p $(PROJECT_NAME) --profile monitoring down -v --remove-orphans

prune:
	docker system prune -a

fclean: clean prune

re: down all
