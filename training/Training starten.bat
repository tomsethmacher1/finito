@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Bitte zuerst Node.js von https://nodejs.org installieren. & pause & exit /b)
:menu
echo.
echo  Finito Bot-Training
echo  1  Alles neu trainieren (etwa 70 Minuten)
echo  2  Nur Kampf, alle Stufen (etwa 30 Minuten)
echo  3  Nur eine Strategie (etwa 20 Minuten)
echo  4  Pruefen, ohne etwas zu aendern
echo  5  Pruefen und bessere Netze uebernehmen
echo  6  Ende
set /p w=Auswahl: 
if "%w%"=="1" node train.mjs alles --weiter --min 10
if "%w%"=="2" node train.mjs kampf --weiter --min 10
if "%w%"=="3" goto strat
if "%w%"=="4" node train.mjs test --spiele 80
if "%w%"=="5" node train.mjs uebernehmen --spiele 80
if "%w%"=="6" exit /b
goto menu
:strat
set /p m=Modus (dm, tdm, zone oder sd): 
node train.mjs strategie --modus %m% --weiter --min 20
goto menu
