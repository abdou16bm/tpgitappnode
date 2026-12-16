## start app
```bash
cd tpgitappnode
npm install 
npm run dev
```
### Job trigger time:
echo Job successfully done on %DATE% %TIME% >> "D:\log\logjob6_v2.txt"

### Add Gitleaks job : to find secret
 1. run Getleaks docker image

### Add OSV-Scanner
 1. create package-lock.json:
 ```bash
npm install --package-lock-only
```
 2. run ghcr.io/google/osv-scanner docker image:
```bash
docker run --rm -v "%WORKSPACE%:/src" ghcr.io/google/osv-scanner:v2.3.8 scan --recursive --format json --output-file "/src/osv-dependency-report.json"
      /src || set "OSV_EXIT=%ERRORLEVEL%"
```
### Architecture DevOps Diagram
![Architecture DevOps Diagram](ArchitectureDevOpsDiagram.png)








### script jenkins

set PM2=C:\Users\username\AppData\Roaming\npm\pm2.cmd

robocopy "%WORKSPACE%" C:\serveurs\serveur1dev192.16.10.256\var\www\app1 /E /MIR /XD node_modules .git /XF package-lock.json
if %ERRORLEVEL% GEQ 8 exit /b %ERRORLEVEL% 

cd "C:\serveurs\serveur1dev192.16.10.256\var\www\app1"
call npm install
if errorlevel 1 exit /b 1

call "%PM2%" restart app1

ping -n 11 127.0.0.1 >nul
curl -f -sS -o nul http://localhost:3000/
if errorlevel 1 (git -C "%WORKSPACE%" checkout -f %GIT_PREVIOUS_SUCCESSFUL_COMMIT% && robocopy "%WORKSPACE%" C:\serveurs\serveur1dev192.16.10.256\var\www\app1 /E /MIR /XD node_modules .git /XF package-lock.json & call npm install & call "%PM2%" restart app1 & exit /b 1)


exit /b 0



rem scp "%WORKSPACE%" user1@192.234.76.87:/var/www/app1  
rem rsync"%WORKSPACE%" user1@192.234.76.87:/var/www/app1  
