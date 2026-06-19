Set-Location "d:\proyectos\genlayer\agent_proyect_creator\account_12\ferment\frontend"
npm run build *>&1 | Tee-Object -FilePath _build.out
"BUILD_EXIT $LASTEXITCODE" | Out-File -FilePath _build.done -Encoding utf8
