@echo off
echo Demarrage de WIDE V3 sur http://localhost:8080 ...
start http://localhost:8080
node "%~dp0serve.js"
