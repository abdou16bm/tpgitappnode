** start app

cd tpgitappnode
npm install 
npm run dev

### Job trigger time:
for /f %%d in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set TS=%%d
 echo Job successfully done on %DATE% %TIME% > "D:\log\log_%TS%.txt"