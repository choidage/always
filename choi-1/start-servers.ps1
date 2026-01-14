# PowerShell Script to Start MomFlow Servers in choi-1
# Usage: .\start-servers.ps1

$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$backendDir = Join-Path $projectRoot "backend"
$frontendDir = Join-Path $projectRoot "frontend"

$Info = @{ ForegroundColor = 'Cyan' }
$Success = @{ ForegroundColor = 'Green' }
$ErrorMsg = @{ ForegroundColor = 'Red' }

Write-Host "🚀 Starting MomFlow Servers..." @Info

# Start Backend
Write-Host "📡 Starting Backend (Python)..." @Info
if (Test-Path $backendDir) {
    Push-Location $backendDir
    try {
        # Check if venv exists and use its python
        $venvPython = Join-Path $backendDir "venv\Scripts\python.exe"
        if (Test-Path $venvPython) {
            Write-Host "   Using venv Python: $venvPython"
            Start-Process -FilePath $venvPython -ArgumentList "run.py" -WorkingDirectory $backendDir -NoNewWindow
        }
        else {
            Write-Host "   venv python not found, using system python..."
            Start-Process -FilePath "python" -ArgumentList "run.py" -WorkingDirectory $backendDir -NoNewWindow
        }
        Write-Host "   Backend command sent."
    }
    catch {
        Write-Host "❌ Failed to start Backend: $_" @ErrorMsg
    }
    Pop-Location
}
else {
    Write-Host "❌ Backend directory not found at $backendDir" @ErrorMsg
}

# Start Frontend
Write-Host "🎨 Starting Frontend (Vite)..." @Info
if (Test-Path $frontendDir) {
    Push-Location $frontendDir
    try {
        # Start npm run dev
        Start-Process -FilePath "npm.cmd" -ArgumentList "run dev" -WorkingDirectory $frontendDir -NoNewWindow
        Write-Host "   Frontend command sent."
    }
    catch {
        Write-Host "❌ Failed to start Frontend: $_" @ErrorMsg
    }
    Pop-Location
}
else {
    Write-Host "❌ Frontend directory not found at $frontendDir" @ErrorMsg
}

Write-Host "`n✅ Startup commands executed. Check console output for details." @Success
Write-Host "   Backend: http://localhost:8000/docs"
Write-Host "   Frontend: http://localhost:5173"
