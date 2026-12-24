IMAGE ?= ghcr.io/imranfarooq-dev/leo-next
TAG ?= latest

.DEFAULT_GOAL := help

.PHONY: help
help:
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-16s\033[0m %s\n", $$1, $$2}'

.PHONY: build
build: ## Build the production Docker image
	IMAGE=$(IMAGE) TAG=$(TAG) ./scripts/build.sh

.PHONY: up
up: ## Build and start the stack in the background
	docker compose up -d --build

.PHONY: down
down: ## Stop and remove the stack
	docker compose down

.PHONY: logs
logs: ## Follow the web service logs
	docker compose logs -f web

.PHONY: ps
ps: ## Show stack status
	docker compose ps

.PHONY: config
config: ## Validate the compose configuration
	docker compose config

.PHONY: health
health: ## Poll the health endpoint until it returns 200
	./scripts/healthcheck.sh

.PHONY: deploy
deploy: ## Pull the latest image and restart the stack
	./scripts/deploy.sh

.PHONY: push
push: ## Push the built image to the registry
	docker push $(IMAGE):$(TAG)
