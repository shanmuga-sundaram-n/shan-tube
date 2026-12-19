#!/usr/bin/env bash
# archify inventory: read-only, prints file:line leads for the facts the skill documents.
# Usage: inventory.sh [root]   (default: current dir). Output is a lead list, not proof: read the files.
set -u
root="${1:-.}"; cd "$root" || exit 1
skip='node_modules|dist|build|\.git|\.next|coverage|\.venv|vendor|target|__pycache__|\.gstack|openspec/changes/archive'
src='\.(js|jsx|ts|tsx|mjs|cjs|py|go|rs|java|kt|rb|php|cs|sql|prisma)$'
files() { find . -type f 2>/dev/null | grep -Ev "/($skip)(/|$)" | grep -E "$1"; }
g() { files "$src" | grep -Ev '(\.test\.|\.spec\.|_test\.|/tests?/|__tests__)' | xargs grep -nE "$1" 2>/dev/null | head -"${2:-60}"; }
h() { printf '\n## %s\n' "$1"; }

h "Manifests"; files '(^|/)(package\.json|pyproject\.toml|requirements\.txt|go\.mod|Cargo\.toml|pom\.xml|build\.gradle|Gemfile|composer\.json|Dockerfile|docker-compose\.ya?ml)$'
h "Size by top-level dir (source files / lines)"
for d in $(ls -d */ 2>/dev/null | tr -d / | grep -Ev "^($skip)$"); do
  n=$(cd "$d" && find . -type f 2>/dev/null | grep -Ev "/($skip)(/|$)" | grep -E "$src" | wc -l | tr -d ' ')
  [ "$n" -gt 0 ] && printf '%s\t%s files\t%s lines\n' "$d" "$n" "$(cd "$d" && find . -type f | grep -Ev "/($skip)(/|$)" | grep -E "$src" | xargs cat 2>/dev/null | wc -l | tr -d ' ')"
done
h "Entry points / scripts"; files '(^|/)(main|index|server|app|cli|__main__)\.(js|jsx|ts|tsx|py|go|rs)$'; grep -nE '"(dev|start|build|test)"\s*:' $(files '(^|/)package\.json$') 2>/dev/null
h "HTTP routes"; g "(app|router|server|fastify|express)\.(get|post|put|patch|delete|all|route)\(|@(Get|Post|Put|Patch|Delete|RequestMapping)|@app\.(get|post|put|delete|route)|<Route |path=\"/|r\.(GET|POST|PUT|DELETE)\(" 120
h "Schema / migrations"; files '(migrations?|schema|prisma)/|\.sql$|schema\.prisma$'; g "CREATE TABLE|CREATE INDEX|ALTER TABLE|createTable|@Entity|models\.Model|class .*\(Base\)" 60
h "Env / config reads"; g "process\.env|\benv\.[A-Z][A-Z_]{2,}|import\.meta\.env|os\.environ|os\.Getenv|getenv\(|dotenv|--env-file" 40; files '(^|/)\.env(\.example)?$'
h "Outbound HTTP / external services"; g "fetch\(|axios|https?://[a-zA-Z0-9.-]+\.(com|org|io|net|dev)|googleapis|requests\.(get|post)|http\.(Get|Post)" 50
h "Storage / queues / timers"; g "new Database\(|better-sqlite3|sqlite|postgres|mysql|mongodb|redis|localStorage|sessionStorage|setInterval|cron|queue" 40
h "Tests"; files '(\.test\.|\.spec\.|_test\.|/tests?/|__tests__)'
h "Auth / security hooks"; g "requireAuth|authenticate|jwt|bearer|cors|helmet|rateLimit|bind|listen\(" 30
h "TODO / FIXME / HACK"; g "TODO|FIXME|HACK|XXX" 30
