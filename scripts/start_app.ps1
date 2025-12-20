param()
# 改为Continue，避免错误时立即退出
$ErrorActionPreference = 'Continue'
$root = (Resolve-Path "$PSScriptRoot\..").Path

# 添加标题
$Host.UI.RawUI.WindowTitle = "SOP智能系统"

# 添加无限循环，确保服务器不会关闭
$keepRunning = $true

try {
    function KillPort($port){
      try {
        $conns = Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -eq $port }
        if($conns){
          ($conns | Select-Object -ExpandProperty OwningProcess | Sort-Object -Unique) | ForEach-Object { try { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue } catch {} }
        }
      } catch {
        Write-Host "清理端口时出错: $_" -ForegroundColor Yellow
      }
    }

    function Ensure-Ollama(){
      $pf = ${env:ProgramFiles}
      $pf86 = ${env:ProgramFiles(x86)}
      $candidates = @(
        (Join-Path $pf 'Ollama\ollama.exe'),
        (Join-Path $pf86 'Ollama\ollama.exe')
      )
      $exe = $null
      foreach($c in $candidates){ if(Test-Path $c){ $exe = $c; break } }
      if($exe){
        $running = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like 'ollama*' }
        if(-not $running){ 
          Write-Host '正在启动Ollama服务...'
          Start-Process -FilePath $exe -ArgumentList 'serve' -WindowStyle Hidden 
          Start-Sleep -Seconds 3
        }
      } else {
        Write-Warning '未找到Ollama，AI功能可能不可用'
      }
    }

    # 清理端口
    KillPort 5173

    # 确保Ollama运行
    Ensure-Ollama

    # 检查Node.js
    $nodeLocal = Join-Path $root 'tools\node\node.exe'
    $nodeExe = 'node'
    if(Test-Path $nodeLocal){ 
      $nodeExe = $nodeLocal 
      Write-Host '使用本地Node.js'
    } else {
      try {
        $nodeVersion = & $nodeExe --version 2>$null
        if($LASTEXITCODE -ne 0) {
          Write-Host '未找到Node.js，尝试使用备用方案...' -ForegroundColor Yellow
          $nodeExe = $null
        } else {
          Write-Host "使用系统Node.js: $nodeVersion"
        }
      } catch {
        Write-Host '未找到Node.js，尝试使用备用方案...' -ForegroundColor Yellow
        $nodeExe = $null
      }
    }

    # 检查依赖
    $packageJson = Join-Path $root 'package.json'
    $nodeModules = Join-Path $root 'node_modules'
    if(-not (Test-Path $packageJson)) {
      Write-Host '未找到package.json，尝试使用预构建版本...' -ForegroundColor Yellow
    }

    if($nodeExe -and -not (Test-Path $nodeModules)) {
      Write-Host '正在安装依赖...'
      Push-Location $root
      try {
        & $nodeExe npm install
        if($LASTEXITCODE -ne 0) {
          Write-Host '依赖安装失败，尝试使用预构建版本...' -ForegroundColor Yellow
        }
      } catch {
        Write-Host '依赖安装出错，尝试使用预构建版本...' -ForegroundColor Yellow
      } finally {
        Pop-Location
      }
    }

    # 启动应用
    $viteJs = Join-Path $root 'node_modules\vite\bin\vite.js'
    if((Test-Path $viteJs) -and $nodeExe){
      Write-Host '正在启动SOP智能系统开发服务器 (端口5173)'
      Write-Host '请保持此窗口打开，关闭窗口将停止服务'
      Write-Host '浏览器将自动打开 http://localhost:5173'
      
      # 延迟打开浏览器，确保服务器已启动
      Start-Job -ScriptBlock {
        Start-Sleep -Seconds 5
        Start-Process "http://localhost:5173"
      } | Out-Null
      
      Push-Location $root
      try {
        # 启动服务器并等待
        & $nodeExe $viteJs --port 5173 --host
      } catch {
        Write-Host "服务器启动出错: $_" -ForegroundColor Red
        Write-Host "尝试使用备用方案..." -ForegroundColor Yellow
      } finally {
        Pop-Location
      }
    } else {
      $distDir = Join-Path $root 'dist'
      if(Test-Path $distDir){
        Write-Host '正在启动SOP智能系统预览服务器 (端口5173)'
        Write-Host '请保持此窗口打开，关闭窗口将停止服务'
        Write-Host '浏览器将自动打开 http://localhost:5173'
        
        # 延迟打开浏览器，确保服务器已启动
        Start-Job -ScriptBlock {
          Start-Sleep -Seconds 3
          Start-Process "http://localhost:5173"
        } | Out-Null
        
        Push-Location $distDir
        try {
          # 尝试使用Python启动服务器
          $pythonExe = Get-Command python -ErrorAction SilentlyContinue
          if($pythonExe){
            & python -m http.server 5173
          } else {
            # 尝试使用vite preview
            $viteCmd = Get-Command vite -ErrorAction SilentlyContinue
            if($viteCmd){
              & vite preview --port 5173 --host
            } else {
              Write-Host '无法启动预览：缺少python或vite命令' -ForegroundColor Red
              Write-Host '请安装Node.js或Python后重试' -ForegroundColor Yellow
              
              # 保持窗口打开，不让用户误以为程序已关闭
              while($keepRunning) {
                Write-Host "按Ctrl+C退出..." -ForegroundColor Yellow
                Start-Sleep -Seconds 10
              }
            }
          }
        } catch {
          Write-Host "预览服务器启动出错: $_" -ForegroundColor Red
          
          # 保持窗口打开，不让用户误以为程序已关闭
          while($keepRunning) {
            Write-Host "按Ctrl+C退出..." -ForegroundColor Yellow
            Start-Sleep -Seconds 10
          }
        } finally {
          Pop-Location
        }
      } else {
        Write-Host '未找到vite.js或dist目录，无法启动应用' -ForegroundColor Red
        Write-Host '请确保已正确安装应用' -ForegroundColor Yellow
        
        # 保持窗口打开，不让用户误以为程序已关闭
        while($keepRunning) {
          Write-Host "按Ctrl+C退出..." -ForegroundColor Yellow
          Start-Sleep -Seconds 10
        }
      }
    }
} catch {
  Write-Host "启动过程中发生未处理的错误: $_" -ForegroundColor Red
  Write-Host "请检查安装是否完整" -ForegroundColor Yellow
  
  # 保持窗口打开，不让用户误以为程序已关闭
  while($keepRunning) {
    Write-Host "按Ctrl+C退出..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
  }
}