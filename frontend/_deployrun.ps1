Set-Location "d:\proyectos\genlayer\agent_proyect_creator\account_12\ferment\frontend"
node _deploy.mjs "d:\proyectos\genlayer\agent_proyect_creator\.env" *>&1 | Tee-Object -FilePath _deploylog.out
"DEPLOY_PROC_EXIT $LASTEXITCODE" | Out-File -FilePath _deploy.done -Encoding utf8
