param()
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path "$PSScriptRoot\..").Path
$offline = Join-Path $root 'offline'
$tools = Join-Path $root 'tools'
New-Item -ItemType Directory -Force -Path $tools | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tools 'node') | Out-Null

function Install-Node(){
  $nodeZip = Get-ChildItem -ErrorAction SilentlyContinue -Path (Join-Path $offline 'node') -Filter *.zip | Select-Object -First 1
  if($nodeZip){
    Expand-Archive -Path $nodeZip.FullName -DestinationPath (Join-Path $tools 'node') -Force
    $exes = Get-ChildItem -Recurse -Path (Join-Path $tools 'node') -Filter node.exe | Select-Object -First 1
    if($exes){ Copy-Item $exes.FullName (Join-Path $tools 'node\node.exe') -Force }
  }
}

function Install-Python(){
  $pyDir = Join-Path $offline 'python'
  $pyExe = Get-ChildItem -ErrorAction SilentlyContinue -Path $pyDir -Filter *.exe | Select-Object -First 1
  if($pyExe){ Start-Process -Wait -FilePath $pyExe.FullName -ArgumentList '/quiet','InstallAllUsers=1','PrependPath=1','Include_pip=1' } else {
    $pyZip = Get-ChildItem -ErrorAction SilentlyContinue -Path $pyDir -Filter *embed*.zip | Select-Object -First 1
    if($pyZip){
      $dest = Join-Path $tools 'python'
      New-Item -ItemType Directory -Force -Path $dest | Out-Null
      Expand-Archive -Path $pyZip.FullName -DestinationPath $dest -Force
    }
  }
}

function Install-Ollama(){
  $olDir = Join-Path $offline 'ollama'
  $olExe = Get-ChildItem -ErrorAction SilentlyContinue -Path $olDir -Filter *.exe | Select-Object -First 1
  if($olExe){ Start-Process -Wait -FilePath $olExe.FullName -ArgumentList '/S' }
  $ollamaExe = "$env:ProgramFiles\Ollama\ollama.exe"
  if(Test-Path $ollamaExe){
    Start-Process -FilePath $ollamaExe -ArgumentList 'serve' -WindowStyle Hidden
    Start-Sleep -Seconds 2
    $modelDir = Join-Path (Join-Path $offline 'models') 'qwen3_0.6b'
    $modelfile = Join-Path $modelDir 'Modelfile'
    if(Test-Path $modelfile){ 
      & $ollamaExe create 'qwen3:0.6b' -f $modelfile
      
      # 执行ollama run qwen3:0.6b以注册模型到服务
      Write-Host "正在运行模型以注册到Ollama服务..."
      Write-Host "注意: 这可能需要几分钟时间，请耐心等待..."
      try {
        & $ollamaExe run 'qwen3:0.6b' '你好'
        Write-Host "✅ 模型已成功注册到Ollama服务"
      } catch {
        Write-Host "⚠️ 模型注册可能未完成，但模型已安装"
      }
    }
  }
}

Install-Node
Install-Python
Install-Ollama

$shortcutPath = Join-Path $([Environment]::GetFolderPath('Desktop')) 'SOP快捷启动.lnk'
$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($shortcutPath)
$sc.TargetPath = 'powershell.exe'
$sc.Arguments = "-NoExit -ExecutionPolicy Bypass -File `"$root\scripts\start_app.ps1`""
$sc.WorkingDirectory = $root
$sc.IconLocation = (Join-Path $root 'public\favicon.ico')
$sc.Save()
Write-Host 'Done'