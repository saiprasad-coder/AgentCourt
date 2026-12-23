@echo off
setlocal
cd /d "%~dp0"
node setup-local.cjs || exit /b 1
cd backend
call npm.cmd ci || exit /b 1
call npm.cmd run prisma:generate || exit /b 1
call npm.cmd run db:setup || exit /b 1
call npm.cmd run build || exit /b 1
cd ..\frontend
call npm.cmd ci || exit /b 1
call npm.cmd run build || exit /b 1
cd ..
start "AgentCourt backend" /D "%~dp0backend" cmd /k npm.cmd start
start "AgentCourt frontend" /D "%~dp0frontend" cmd /k npm.cmd start
echo Open http://localhost:3000 when both servers are ready.
