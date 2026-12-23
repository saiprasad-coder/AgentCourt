$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (!(Test-Path "./backend/.env")) {
    $secret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    @("JWT_SECRET=$secret", "DATABASE_URL=file:./dev.db", "PORT=5000", "EVIDENCE_DIR=uploads", "ALLOW_EXTERNAL_LOG_ANALYSIS=false") | Set-Content -Encoding ascii "./backend/.env"
}
Push-Location backend
npm ci
if ($LASTEXITCODE -ne 0) { throw "Backend dependency install failed" }
npx prisma generate
if ($LASTEXITCODE -ne 0) { throw "Prisma generation failed" }
npm run db:setup
if ($LASTEXITCODE -ne 0) { throw "Database initialization failed" }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Backend build failed" }
Pop-Location
Push-Location frontend
npm ci
if ($LASTEXITCODE -ne 0) { throw "Frontend dependency install failed" }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Frontend build failed" }
Pop-Location
Start-Process powershell -ArgumentList '-NoExit','-Command','npm start' -WorkingDirectory (Join-Path $PSScriptRoot "backend")
Start-Process powershell -ArgumentList '-NoExit','-Command','npm start' -WorkingDirectory (Join-Path $PSScriptRoot "frontend")
Write-Host "Open http://localhost:3000 after both servers are ready."
