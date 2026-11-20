' Inicia el vigilante sin ventana. Lo usa la tarea programada "Vigilante SanitHelp" (scripts/instalar-vigilante.ps1).
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
WScript.Quit sh.Run("cmd /c npm run vigilar >> scripts\.trabajo\vigilante-salida.log 2>&1", 0, True)
