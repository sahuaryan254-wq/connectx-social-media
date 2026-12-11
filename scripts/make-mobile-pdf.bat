@echo off
setlocal
set "HTML_URL=file:///d:/connectx-social-media/docs/ConnectX_Mobile_Report.html"
set "PDF=d:\connectx-social-media\docs\ConnectX_Mobile_Report.pdf"

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    echo Generating mobile-friendly PDF with Microsoft Edge...
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --disable-gpu --print-to-pdf="%PDF%" --no-pdf-header-footer "%HTML_URL%"
) else if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo Generating mobile-friendly PDF with Google Chrome...
    "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless --disable-gpu --print-to-pdf="%PDF%" --no-pdf-header-footer "%HTML_URL%"
) else (
    echo Neither Edge nor Chrome was found at default paths.
    echo Opening HTML report in default browser — press Ctrl+P and Save as PDF.
    start "" "d:\connectx-social-media\docs\ConnectX_Mobile_Report.html"
    pause
    exit /b 1
)

if exist "%PDF%" (
    echo.
    echo [OK] Mobile-readable PDF created: %PDF%
    explorer /select,"%PDF%"
) else (
    echo [ERROR] PDF could not be generated automatically. Opening HTML instead...
    start "" "d:\connectx-social-media\docs\ConnectX_Mobile_Report.html"
)
pause
