# ─── Infrastructure ──────────────────────────────────────────────────────────

docker_compose('./docker-compose.yml')
dc_resource('db', labels=['infra'])

# ─── App (local Node, full hot reload) ───────────────────────────────────────

local_resource(
  'nuxt',
  serve_cmd='npm run dev',
  deps=[
    'app/',
    'server/',
    'content/',
    'nuxt.config.ts',
    'content.config.ts',
    'package.json',
  ],
  env={
    'DATABASE_URL':           'postgresql://postgres:postgres@localhost:5432/tablespaces',
    'NUXT_SESSION_PASSWORD':  'tablespaces-dev-session-secret-min-32chars',
    'SEED_SECRET':            'dev-seed-secret',
    'NODE_ENV':               'development',
  },
  resource_deps=['db'],
  labels=['app'],
  links=[link('http://localhost:3000', 'tablespaces')],
)
