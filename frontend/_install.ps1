Set-Location "d:\proyectos\genlayer\agent_proyect_creator\account_12\ferment\frontend"
npm install *>&1 | Tee-Object -FilePath _install.out
"INSTALL_EXIT $LASTEXITCODE" | Out-File -FilePath _install.done -Encoding utf8
