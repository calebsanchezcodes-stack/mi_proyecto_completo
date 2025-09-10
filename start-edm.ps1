# ---------------- CONFIGURACIÓN ----------------
$pythonPath = "C:\Users\caleb\AppData\Local\Programs\Python\Python313\python.exe"
$backendPath = "$PSScriptRoot\backend"
$frontendPath = "$PSScriptRoot\frontend"

# ---------------- INICIAR BACKEND ----------------
Write-Host "Activando entorno virtual y ejecutando backend..."
Set-Location $backendPath

# Crear entorno virtual si no existe
if (!(Test-Path ".\venv")) {
    & $pythonPath -m venv venv
}

# Activar entorno virtual
& .\venv\Scripts\activate

# Instalar dependencias si no existen
if (!(Test-Path "Lib\site-packages\fastapi")) {
    pip install -r requirements.txt
}

# Ejecutar backend en nueva ventana
Start-Process $pythonPath -ArgumentList "server.py"

# ---------------- INICIAR FRONTEND ----------------
Write-Host "Ejecutando frontend..."
Set-Location $frontendPath

# Instalar dependencias ignorando conflictos
npm install --legacy-peer-deps

# Ejecutar frontend en nueva ventana
Start-Process "npm" -ArgumentList "start"

# ---------------- MENSAJE FINAL ----------------
Write-Host "ED&M está corriendo. Backend: http://localhost:8000 , Frontend: http://localhost:3000"
