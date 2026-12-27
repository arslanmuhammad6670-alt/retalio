Unicode True
!include "MUI2.nsh"
Name "Retalio"
OutFile "Retalio-Windows.exe"
InstallDir "$LOCALAPPDATA\Programs\Retalio"
InstallDirRegKey HKCU "Software\Retalio" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "1.3.7.0"
VIAddVersionKey "ProductName" "Retalio"
VIAddVersionKey "FileDescription" "Retalio Setup — Smart Shop Management"
VIAddVersionKey "CompanyName" "Muhammad Arslan"
VIAddVersionKey "FileVersion" "1.3.7"

!define MUI_ICON "desktop-build\icon.ico"
!define MUI_UNICON "desktop-build\icon.ico"
!define MUI_ABORTWARNING

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Retalio.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Retalio abhi chalao"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Retalio" SecMain
  SetOutPath "$INSTDIR"
  File /r "dist-exe\win-unpacked\*.*"
  File "desktop-build\icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\Retalio" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "DisplayName" "Retalio"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "DisplayVersion" "1.3.7"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "Publisher" "Muhammad Arslan"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio" "NoRepair" 1
  CreateShortcut "$DESKTOP\Retalio.lnk" "$INSTDIR\Retalio.exe" "" "$INSTDIR\icon.ico" 0
  CreateDirectory "$SMPROGRAMS\Retalio"
  CreateShortcut "$SMPROGRAMS\Retalio\Retalio.lnk" "$INSTDIR\Retalio.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortcut "$SMPROGRAMS\Retalio\Uninstall Retalio.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\icon.ico" 0
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Retalio.lnk"
  RMDir /r "$SMPROGRAMS\Retalio"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Retalio"
  DeleteRegKey HKCU "Software\Retalio"
SectionEnd
