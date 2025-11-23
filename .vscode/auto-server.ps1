# VS Code Auto Server Script
# This script starts the development server when VS Code opens and stops it when VS Code closes

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("start", "stop")]
    [string]$Action
)

$ProjectPath = "d:\ANIIRA PROJECTS\Wholesale online web"

function Start-DevServer {
    Write-Host "Starting development server..." -ForegroundColor Green
    
    # Change to project directory
    Set-Location $ProjectPath
    
    # Check if server is already running
    $existingProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
        $_.ProcessName -eq "node" -and 
        (Get-WmiObject Win32_Process -Filter "ProcessId = $($_.Id)").CommandLine -like "*npm run dev*"
    }
    
    if ($existingProcess) {
        Write-Host "Development server is already running (PID: $($existingProcess.Id))" -ForegroundColor Yellow
        return
    }
    
    # Start the development server in background
    $process = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -WindowStyle Hidden -PassThru
    
    if ($process) {
        Write-Host "Development server started successfully (PID: $($process.Id))" -ForegroundColor Green
        
        # Save PID to file for later reference
        $process.Id | Out-File -FilePath "$ProjectPath\.vscode\dev-server.pid" -Force
    } else {
        Write-Host "Failed to start development server" -ForegroundColor Red
    }
}

function Stop-DevServer {
    Write-Host "Stopping development server..." -ForegroundColor Yellow
    
    # Try to read PID from file
    $pidFile = "$ProjectPath\.vscode\dev-server.pid"
    if (Test-Path $pidFile) {
        $pid = Get-Content $pidFile -ErrorAction SilentlyContinue
        if ($pid) {
            try {
                $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
                if ($process) {
                    $process.Kill()
                    Write-Host "Development server stopped (PID: $pid)" -ForegroundColor Green
                }
            } catch {
                Write-Host "Process with PID $pid not found" -ForegroundColor Yellow
            }
        }
        Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
    }
    
    # Fallback: Kill all node processes running npm dev
    $devProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
        try {
            $cmdLine = (Get-WmiObject Win32_Process -Filter "ProcessId = $($_.Id)").CommandLine
            return $cmdLine -like "*npm run dev*" -or $cmdLine -like "*next dev*"
        } catch {
            return $false
        }
    }
    
    foreach ($process in $devProcesses) {
        try {
            $process.Kill()
            Write-Host "Killed development server process (PID: $($process.Id))" -ForegroundColor Green
        } catch {
            Write-Host "Failed to kill process (PID: $($process.Id))" -ForegroundColor Red
        }
    }
    
    if (-not $devProcesses) {
        Write-Host "No development server processes found" -ForegroundColor Gray
    }
}

# Execute the requested action
switch ($Action) {
    "start" { Start-DevServer }
    "stop" { Stop-DevServer }
}