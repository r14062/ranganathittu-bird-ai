@echo off
REM One-time setup on Windows. Needs Python 3.10-3.12 from python.org (tick "Add Python to PATH").
cd /d "%~dp0"
python -m venv .venv || goto :err
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt || goto :err
echo.
set /p IMG="Install the photo-identification model too (about 1 GB download)? [Y/n] "
if /i not "%IMG%"=="n" (
  pip install torch --index-url https://download.pytorch.org/whl/cpu
  pip install -r requirements-image.txt
)
echo Downloading licensed bird photos and recordings (needs internet, once)...
python scripts\fetch_media.py
echo.
echo Setup complete. Start the app with start.bat
pause
exit /b 0
:err
echo Setup failed - see the message above.
pause
