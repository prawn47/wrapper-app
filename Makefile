.PHONY: up db seed lint test typecheck

up:
	docker compose up --build

db:
	pnpm prisma migrate dev

seed:
	pnpm prisma db seed

lint:
	pnpm lint

test:
	pnpm test

typecheck:
	pnpm typecheck
