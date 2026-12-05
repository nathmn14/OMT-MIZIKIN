# Launch script for FastAPI backend
# Activate virtual environment, set env var to disable SQLAlchemy Cython extension, and start uvicorn without reload.

# Activate the virtual environment
$activateScript = Join-Path -Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "env\Scripts\Activate.ps1"
if (Test-Path $activateScript) {
    . $activateScript
}
else {
    Write-Error "Activation script not found: $activateScript"
    exit 1
}

# Ensure the environment variable is set for the current process and child processes
$Env:SQLALCHEMY_DISABLE_CYTHON = "1"
Write-Host "SQLALCHEMY_DISABLE_CYTHON=$Env:SQLALCHEMY_DISABLE_CYTHON"
# Quick sanity check – import sqlalchemy
python - <<EOF
import os, sqlalchemy, sys
print('env inside python:', os.getenv('SQLALCHEMY_DISABLE_CYTHON'))
print('sqlalchemy version', sqlalchemy.__version__)
EOF
python -c "import os, sqlalchemy, sys; print('env inside python:', os.getenv('SQLALCHEMY_DISABLE_CYTHON')); print('sqlalchemy version', sqlalchemy.__version__)"

# Start uvicorn (no reload to keep env var in child process)
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
# Start server using python -m uvicorn (inherits env and sitecustomize)
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000