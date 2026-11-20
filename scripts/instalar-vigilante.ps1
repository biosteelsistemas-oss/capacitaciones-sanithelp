# Deja el vigilante siempre activo: tarea programada que lo inicia oculto al iniciar sesión en Windows
# y lo reinicia si se cae.
#
#   powershell -ExecutionPolicy Bypass -File scripts/instalar-vigilante.ps1           instala y arranca (o reinicia)
#   powershell -ExecutionPolicy Bypass -File scripts/instalar-vigilante.ps1 -Quitar   lo detiene y lo quita

param([switch]$Quitar)

$nombre = 'Vigilante SanitHelp'
$pid_ = Join-Path $PSScriptRoot '.trabajo\vigilante.pid'

# Detener la tarea no cierra el node que lanzó: se cierra aparte (también el "npm run vigilar" que lo inició)
Stop-ScheduledTask -TaskName $nombre -ErrorAction SilentlyContinue
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object CommandLine -like '*vigilar*' |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
if (Test-Path $pid_) { Remove-Item $pid_ }

if ($Quitar) {
  Unregister-ScheduledTask -TaskName $nombre -Confirm:$false -ErrorAction SilentlyContinue
  Write-Host "Vigilante detenido y quitado del inicio de Windows."
  return
}

$accion = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "`"$PSScriptRoot\iniciar-vigilante.vbs`""
$inicio = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$config = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
  -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName $nombre -Action $accion -Trigger $inicio -Settings $config -Force | Out-Null
Start-ScheduledTask -TaskName $nombre
Write-Host "Vigilante instalado: arranca solo al iniciar sesion. Registro: scripts\.trabajo\vigilante.log"
