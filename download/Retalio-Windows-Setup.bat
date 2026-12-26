@echo off
title Retalio Windows Setup
cd /d "%~dp0"
echo Retalio Windows app download ho rahi hai, intezar karein...
if not exist RetalioApp mkdir RetalioApp
cd RetalioApp
curl -L -o Retalio-Windows.zip.part00 https://arslanmuhammad6670-alt.github.io/retalio/download/Retalio-Windows.zip.part00
curl -L -o Retalio-Windows.zip.part01 https://arslanmuhammad6670-alt.github.io/retalio/download/Retalio-Windows.zip.part01
curl -L -o Retalio-Windows.zip.part02 https://arslanmuhammad6670-alt.github.io/retalio/download/Retalio-Windows.zip.part02
echo Files jod raha hoon...
copy /b Retalio-Windows.zip.part00+Retalio-Windows.zip.part01+Retalio-Windows.zip.part02 Retalio-Windows.zip >nul
echo App khol raha hoon...
tar -xf Retalio-Windows.zip
del Retalio-Windows.zip.part00 Retalio-Windows.zip.part01 Retalio-Windows.zip.part02 Retalio-Windows.zip
echo Ho gaya! Retalio chal raha hai.
start "" "Retalio-win32-x64\Retalio.exe"
