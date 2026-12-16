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