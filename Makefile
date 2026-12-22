.DEFAULT_GOAL := help

TEXTBOOK_PDF := book/Vol1-JavaScript-Coding-and-Node.pdf book/Vol2-React-and-Frontend.pdf book/Vol3-System-Design-and-Architecture.pdf book/Vol4-Applied-AI-and-Agents.pdf
PRD_PDF      := book/Career-Prep-PRD.pdf

SOURCE_FILES := \
	PRD.md \
	profile/resume-profile.json \
	scripts/build-textbook.mjs \
	scripts/book-parts.mjs \
	scripts/build-question-bank.mjs \
	scripts/sync-profile-and-tags.mjs \
	$(wildcard JS/*.md JS/*.js) \
	$(wildcard react/*.md) \
	$(wildcard nodejs/*.md nodejs/*.js) \
	$(wildcard aws/*.md) \
	$(wildcard system-design/*.md) \
	$(wildcard staff-architect-forge/*.md) \
	$(wildcard staff-architect-forge/*/*.md staff-architect-forge/*/*.js staff-architect-forge/*/*.ts staff-architect-forge/*/*.py)

.PHONY: help setup test sync pdf book vol watch read list clean

help: ## Show available interview atlas commands
	@echo ""
	@echo "Full Stack & AI Architect Atlas (architect-atlas)"
	@echo "-------------------------------------------------"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-10s %s\n", $$1, $$2}'
	@echo ""

setup: ## Initialize .env, install npm dependencies, and activate Git hooks
	@test -f .env || cp .env.example .env
	git config core.hooksPath .githooks
	chmod +x .githooks/pre-commit .githooks/pre-push
	npm install
	@node -v && python3 --version

test: ## Run all 79 JS, Node.js, TypeScript & Python test suites
	npm test

sync: ## Sync resume profile, version tags (v2027.x), and read headers
	npm run sync:resume

$(TEXTBOOK_PDF) $(PRD_PDF): $(SOURCE_FILES)
	npm run build:book

pdf: $(TEXTBOOK_PDF) ## Rebuild the 4 volume PDFs, full HTML & PRD PDF only if any source changed

book: ## Force-rebuild the 4 volume PDFs, full HTML & PRD PDF unconditionally
	npm run build:book

vol: ## Rebuild one volume only (usage: make vol N=1)
	@test -n "$(N)" || (echo "Usage: make vol N=1" && exit 1)
	node scripts/build-textbook.mjs --skip-archive --vol=$(N)

watch: ## Watch repo files and auto-rebuild PDFs whenever anything changes
	node scripts/watch-and-build.mjs

list: ## Show 2027 reading progress & last-read dates across all chapters
	npm run mark:read -- --list

read: ## Mark a file read today (usage: make read FILE=react/01)
	@test -n "$(FILE)" || (echo "Usage: make read FILE=react/01" && exit 1)
	npm run mark:read -- $(FILE)

clean: ## Remove generated intermediate HTML files in book/
	rm -f book/*.html
