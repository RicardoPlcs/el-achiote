@echo off
chcp 65001 >nul
title El Achiote
cd /d "%~dp0"
set "PATH=%ProgramFiles%\nodejs;%PATH%"
set "NG_CLI_ANALYTICS=false"

echo.
echo === 1 de 3: Node.js ===
call :revisar
if not errorlevel 1 goto dependencias

where winget >nul 2>nul
if errorlevel 1 goto sinwinget
echo Falta Node.js o es una version antigua. Instalando la version LTS oficial...
echo Windows te va a pedir permiso: elige Si.
winget install --exact --id OpenJS.NodeJS.LTS --source winget
call :revisar
if errorlevel 1 goto fallonode

:dependencias
for /f "delims=" %%v in ('node -v') do echo Node.js %%v listo.
echo.
echo === 2 de 3: Librerias del proyecto ===
call npm install --no-audit --no-fund
if errorlevel 1 goto fallonpm

echo.
echo === 3 de 3: Abrir la pagina ===
echo Se abrira en http://localhost:4200
echo No cierres esta ventana mientras uses la pagina. Para detenerla: Ctrl + C.
echo.
call npm start -- --open
pause
exit /b

:revisar
node -e "const [a,b,c]=process.versions.node.split('.').map(Number);process.exit(a>=26||(a===24&&b>=15)||(a===22&&(b>22||(b===22&&c>=3)))?0:1)" >nul 2>nul
exit /b

:sinwinget
echo Esta computadora no tiene winget. Descarga Node.js LTS desde https://nodejs.org
echo instalalo y vuelve a abrir este archivo.
pause
exit /b 1

:fallonode
echo.
echo Node.js no quedo listo. Si la instalacion si termino, reinicia la
echo computadora y vuelve a abrir este archivo. Si no, copia lo que dice arriba.
pause
exit /b 1

:fallonpm
echo.
echo No se pudieron instalar las librerias. Revisa tu internet y vuelve a intentarlo.
pause
exit /b 1
