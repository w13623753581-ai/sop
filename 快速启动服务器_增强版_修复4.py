#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SOP项目快速启动服务器脚本 - 增强版修复4
自动检查并安装依赖，启动开发服务器
"""

import os
import sys
import subprocess
import time
import webbrowser
import requests
import shutil

# 全局变量存储Node.js和NPM路径
NODE_PATH = ""
NPM_PATH = ""
NODE_DIR = ""  # 存储Node.js目录路径

def print_banner():
    """打印欢迎横幅"""
    print("=" * 60)
    print("           SOP项目快速启动服务器 - 增强版修复4")
    print("=" * 60)
    print("本脚本将自动检查并安装所需依赖，然后启动开发服务器")
    print("=" * 60)

def check_and_install_dependencies():
    """检查并安装Python依赖"""
    required_packages = ['psutil', 'requests']
    missing_packages = []
    
    # 检查缺少的包
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    # 安装缺少的包
    if missing_packages:
        print(f"检测到缺少依赖: {', '.join(missing_packages)}")
        print("正在安装缺少的依赖...")
        
        for package in missing_packages:
            print(f"正在安装 {package}...")
            try:
                subprocess.check_call([sys.executable, "-m", "pip", "install", package])
                print(f"✓ {package} 安装成功")
            except subprocess.CalledProcessError:
                print(f"✗ {package} 安装失败")
                return False
    
    print("所有Python依赖已就绪")
    return True

def find_nodejs_and_npm():
    """查找Node.js和NPM路径"""
    global NODE_PATH, NPM_PATH, NODE_DIR
    
    # 首先尝试从系统PATH中查找
    node_cmd = shutil.which("node")
    npm_cmd = shutil.which("npm")
    
    if node_cmd and npm_cmd:
        NODE_PATH = node_cmd
        NPM_PATH = npm_cmd
        NODE_DIR = os.path.dirname(NODE_PATH)
        print(f"在系统PATH中找到Node.js: {NODE_PATH}")
        print(f"在系统PATH中找到NPM: {NPM_PATH}")
        return True
    
    # 如果系统PATH中没有，尝试查找本地安装的Node.js
    print("系统PATH中未找到Node.js，尝试查找本地安装...")
    
    # 默认的本地Node.js安装目录
    local_node_dirs = [
        os.path.join(os.getcwd(), "node", "node-v20.18.0-win-x64"),
        os.path.join(os.getcwd(), "node"),
        "C:\\Program Files\\nodejs",
        "C:\\Program Files (x86)\\nodejs"
    ]
    
    for node_dir in local_node_dirs:
        node_path = os.path.join(node_dir, "node.exe")
        npm_path = os.path.join(node_dir, "npm.cmd")
        
        if os.path.exists(node_path) and os.path.exists(npm_path):
            NODE_PATH = os.path.abspath(node_path)
            NPM_PATH = os.path.abspath(npm_path)
            NODE_DIR = os.path.dirname(NODE_PATH)
            print(f"找到本地Node.js: {NODE_PATH}")
            print(f"找到本地NPM: {NPM_PATH}")
            return True
    
    # 如果都没找到，使用默认值
    print("未找到Node.js和NPM，使用默认值")
    NODE_PATH = "node"
    NPM_PATH = "npm"
    NODE_DIR = ""
    return False

def check_nodejs():
    """检查Node.js是否安装"""
    print("\n[检查] Node.js环境")
    
    if not find_nodejs_and_npm():
        print("错误: 未找到Node.js，请先安装Node.js")
        return False
    
    try:
        # 检查Node.js版本
        result = subprocess.run(
            [NODE_PATH, "--version"],
            capture_output=True,
            text=True,
            shell=True
        )
        
        if result.returncode == 0:
            print(f"Node.js版本: {result.stdout.strip()}")
            return True
        else:
            print("无法获取Node.js版本")
            return False
    except Exception as e:
        print(f"检查Node.js时出错: {str(e)}")
        return False

def install_dependencies():
    """安装项目依赖"""
    print("\n[检查] 项目依赖")
    
    # 检查是否存在node_modules目录
    if not os.path.exists("node_modules"):
        print("未找到node_modules目录，正在安装依赖...")
        return run_command(f'"{NPM_PATH}" install', "安装项目依赖")
    
    print("项目依赖已安装")
    return True

def run_command(command, description="", background=False, env_vars=None):
    """执行命令并显示进度"""
    print(f"\n[正在执行] {description}")
    print(f"命令: {command}")
    
    # 设置环境变量
    env = os.environ.copy()
    if env_vars:
        env.update(env_vars)
    
    if background:
        # 后台运行命令
        try:
            if sys.platform == 'win32':
                # Windows下使用START命令在后台运行
                cmd = f'start "" {command}'
                if NODE_DIR:
                    # 如果使用本地Node.js，设置PATH环境变量
                    env["PATH"] = NODE_DIR + ";" + env.get("PATH", "")
                
                subprocess.Popen(
                    cmd,
                    shell=True,
                    env=env,
                    creationflags=subprocess.CREATE_NEW_CONSOLE
                )
            else:
                # Linux/Mac下使用nohup在后台运行
                subprocess.Popen(
                    f'nohup {command} > /dev/null 2>&1 &',
                    shell=True,
                    env=env
                )
            print(f"[成功] {description} (后台运行)")
            return True
        except Exception as e:
            print(f"[错误] 执行命令时发生异常: {str(e)}")
            return False
    else:
        # 前台运行命令
        try:
            result = subprocess.run(
                command, 
                shell=True, 
                capture_output=True, 
                text=True,
                env=env,
                encoding='gbk' if sys.platform == 'win32' else 'utf-8'
            )
            
            if result.returncode == 0:
                print(f"[成功] {description}")
                if result.stdout:
                    print(result.stdout)
                return True
            else:
                print(f"[失败] {description}")
                if result.stderr:
                    print(result.stderr)
                return False
        except Exception as e:
            print(f"[错误] 执行命令时发生异常: {str(e)}")
            return False

def kill_process_on_port(port):
    """关闭占用指定端口的进程"""
    try:
        import psutil
        found_process = False
        
        # 方法1: 尝试使用connections方法
        try:
            for proc in psutil.process_iter(['pid', 'name']):
                try:
                    connections = proc.connections()
                    for conn in connections:
                        if conn.status == 'LISTEN' and conn.laddr.port == port:
                            print(f"发现占用端口{port}的进程: {proc.info['name']} (PID: {proc.info['pid']})")
                            proc.terminate()
                            print(f"已终止进程 {proc.info['pid']}")
                            found_process = True
                            return True
                except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                    pass
        except (AttributeError, psutil.AccessDenied):
            # 如果connections方法不可用，尝试方法2
            pass
        
        # 方法2: 使用netstat命令查找占用端口的进程
        if not found_process:
            try:
                if sys.platform == 'win32':
                    # Windows下使用netstat
                    cmd = f'netstat -ano | findstr ":{port}"'
                    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
                    
                    if result.returncode == 0 and result.stdout:
                        for line in result.stdout.split('\n'):
                            if f':{port}' in line and 'LISTENING' in line:
                                parts = line.split()
                                if len(parts) >= 5:
                                    pid = parts[-1]
                                    print(f"发现占用端口{port}的进程 (PID: {pid})")
                                    subprocess.run(f'taskkill /f /pid {pid}', shell=True)
                                    print(f"已终止进程 {pid}")
                                    return True
                else:
                    # Linux/Mac下使用lsof
                    cmd = f'lsof -i :{port}'
                    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
                    
                    if result.returncode == 0 and result.stdout:
                        lines = result.stdout.split('\n')[1:]  # 跳过标题行
                        for line in lines:
                            if line.strip():
                                parts = line.split()
                                if len(parts) >= 2:
                                    pid = parts[1]
                                    print(f"发现占用端口{port}的进程 (PID: {pid})")
                                    subprocess.run(f'kill -9 {pid}', shell=True)
                                    print(f"已终止进程 {pid}")
                                    return True
            except Exception as e:
                print(f"使用系统命令检查端口占用时出错: {str(e)}")
        
        if not found_process:
            print(f"端口{port}未被占用")
        
        return found_process
    except ImportError:
        print("未安装psutil，无法检查端口占用")
        return False

def wait_for_server(url, timeout=30):
    """等待服务器启动"""
    print(f"等待服务器启动 ({url})...")
    
    start_time = time.time()
    while time.time() - start_time < timeout:
        try:
            response = requests.get(url, timeout=1)
            if response.status_code == 200:
                print("服务器已启动")
                return True
        except:
            pass
        
        time.sleep(1)
        print(".", end="", flush=True)
    
    print("\n等待服务器超时")
    return False

def open_browser(url):
    """打开浏览器"""
    print(f"\n[浏览器] 正在打开 {url}")
    try:
        webbrowser.open(url)
        print("浏览器已打开")
        return True
    except Exception as e:
        print(f"打开浏览器失败: {str(e)}")
        return False

def create_dev_script():
    """创建一个临时的开发服务器启动脚本，确保Node.js路径正确"""
    # 确保使用正确的路径分隔符
    node_dir = NODE_DIR.replace('\\', '\\\\') if NODE_DIR else ""
    
    script_content = f"""@echo off
chcp 936 >nul
title SOP开发服务器

echo 正在启动开发服务器...
echo Node.js路径: {NODE_PATH}
echo NPM路径: {NPM_PATH}

REM 设置Node.js路径到PATH环境变量
{"set PATH=" + node_dir + ";%PATH%" if node_dir else ""}

cd /d "{os.getcwd()}"

"{NPM_PATH}" run dev

pause
"""
    
    script_path = os.path.join(os.getcwd(), "temp_start_dev.bat")
    with open(script_path, "w", encoding="gbk") as f:
        f.write(script_content)
    
    return script_path

def main():
    """主函数"""
    print_banner()
    
    # 检查Python依赖
    print("\n[检查] Python依赖")
    if not check_and_install_dependencies():
        input("\n按回车键退出...")
        return
    
    # 检查环境
    if not check_nodejs():
        input("\n按回车键退出...")
        return
    
    # 安装依赖
    if not install_dependencies():
        input("\n按回车键退出...")
        return
    
    # 关闭占用5173端口的进程
    print("\n[检查] 端口5173状态")
    kill_process_on_port(5173)
    
    # 创建临时启动脚本
    print("\n[准备] 创建启动脚本")
    script_path = create_dev_script()
    
    # 启动开发服务器
    print("\n[启动] 开发服务器")
    print("使用npm run dev命令启动在5173端口...")
    
    try:
        # 启动开发服务器
        if sys.platform == 'win32':
            # Windows下使用START命令启动新的CMD窗口
            subprocess.run(
                f'start "" "{script_path}"',
                shell=True
            )
        
        time.sleep(3)  # 等待服务器启动
        
        # 尝试打开浏览器
        if wait_for_server("http://localhost:5173", timeout=10):
            open_browser("http://localhost:5173")
        
        print("\n开发服务器已启动在 http://localhost:5173")
        print("\n按Ctrl+C或关闭窗口停止服务器...")
        
        # 保持程序运行，直到用户主动退出
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n\n服务器被用户中断")
            
            # 停止Node.js进程
            if sys.platform == 'win32':
                run_command(f'taskkill /f /im "{os.path.basename(NODE_PATH)}"', "停止Node.js进程")
            else:
                run_command("pkill -f node", "停止Node.js进程")
    finally:
        # 清理临时脚本
        if os.path.exists(script_path):
            try:
                os.remove(script_path)
            except:
                pass

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"\n程序运行出错: {str(e)}")
        input("\n按回车键退出...")