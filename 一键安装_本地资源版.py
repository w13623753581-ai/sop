#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SOP智能系统一键安装脚本 (本地资源版)
优先使用本地已有资源，避免不必要的下载
"""

import os
import sys
import subprocess
import shutil
import time
import webbrowser
import json
from pathlib import Path

# 设置控制台输出编码
if sys.platform == 'win32':
    import ctypes
    kernel32 = ctypes.windll.kernel32
    kernel32.SetConsoleOutputCP(936)  # 设置为GBK编码

# 检查并安装Python依赖
def check_and_install_python_dependencies():
    """检查并安装Python依赖"""
    print("\n[检查] Python依赖包")
    
    # 获取Python可执行文件的目录
    python_dir = os.path.dirname(sys.executable)
    pip_path = os.path.join(python_dir, "Scripts", "pip.exe")
    
    # 检查pip是否可用
    if os.path.exists(pip_path):
        print(f"✅ pip已安装: {pip_path}")
    else:
        print("❌ pip未安装，正在安装...")
        try:
            print("  执行命令: python -m ensurepip")
            result = subprocess.run([sys.executable, "-m", "ensurepip"], 
                                  capture_output=True, text=True, check=True)
            print(f"  安装输出: {result.stdout}")
            if result.stderr:
                print(f"  警告信息: {result.stderr}")
            print("✅ pip安装成功")
            # 重新检查pip路径
            pip_path = os.path.join(python_dir, "Scripts", "pip.exe")
        except subprocess.CalledProcessError as e:
            print(f"❌ pip安装失败: {e}")
            print(f"  错误输出: {e.stderr}")
            return False
    
    # 读取requirements.txt文件
    requirements_file = os.path.join(os.getcwd(), "requirements.txt")
    if not os.path.exists(requirements_file):
        print("⚠️ 未找到requirements.txt文件，跳过Python依赖安装")
        return True
    
    # 读取依赖列表
    try:
        with open(requirements_file, "r", encoding="utf-8") as f:
            requirements = f.read().strip().split("\n")
            requirements = [req.strip() for req in requirements if req.strip() and not req.startswith("#")]
        print(f"  找到 {len(requirements)} 个依赖项")
    except Exception as e:
        print(f"❌ 读取requirements.txt失败: {str(e)}")
        return False
    
    # 检查每个依赖是否已安装
    missing_deps = []
    for req in requirements:
        # 提取包名（去掉版本号）
        package_name = req.split(">=")[0].split("==")[0].split(">")[0].split("<")[0].strip()
        
        # 特殊处理一些包的导入名称
        import_name = package_name
        if package_name.lower() == "pillow":
            import_name = "PIL"  # Pillow的导入名是PIL
        
        try:
            __import__(import_name)
            print(f"✅ {package_name} 已安装")
        except ImportError:
            missing_deps.append(req)
            print(f"❌ {package_name} 未安装")
    
    # 安装缺失的依赖
    if missing_deps:
        print(f"\n[安装] 正在安装 {len(missing_deps)} 个缺失的Python依赖:")
        for dep in missing_deps:
            print(f"  - {dep}")
        
        # 尝试使用本地离线包
        offline_python_dir = os.path.join(os.getcwd(), "offline", "python")
        if os.path.exists(offline_python_dir):
            print("\n尝试使用本地Python离线包...")
            
            for dep in missing_deps:
                package_name = dep.split(">=")[0].split("==")[0].split(">")[0].split("<")[0].strip()
                local_package = os.path.join(offline_python_dir, f"{package_name}.whl")
                
                if os.path.exists(local_package):
                    print(f"\n[安装] 使用本地包安装 {package_name}")
                    print(f"  包路径: {local_package}")
                    print(f"  执行命令: pip install \"{local_package}\"")
                    
                    try:
                        # 使用实时输出显示安装过程
                        process = subprocess.Popen(
                            [sys.executable, "-m", "pip", "install", "--verbose", local_package],
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,
                            universal_newlines=True,
                            bufsize=1
                        )
                        
                        # 实时显示输出
                        for line in iter(process.stdout.readline, ''):
                            print(f"  {line.strip()}")
                        
                        process.wait()
                        
                        if process.returncode == 0:
                            print(f"✅ {package_name} 本地包安装成功")
                        else:
                            print(f"❌ {package_name} 本地包安装失败，返回码: {process.returncode}")
                            # 尝试从网络安装
                            print(f"\n[安装] 尝试从网络安装 {package_name}")
                            print(f"  执行命令: pip install --verbose \"{dep}\"")
                            
                            network_process = subprocess.Popen(
                                [sys.executable, "-m", "pip", "install", "--verbose", dep],
                                stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT,
                                universal_newlines=True,
                                bufsize=1
                            )
                            
                            for line in iter(network_process.stdout.readline, ''):
                                print(f"  {line.strip()}")
                            
                            network_process.wait()
                            
                            if network_process.returncode == 0:
                                print(f"✅ {package_name} 网络安装成功")
                            else:
                                print(f"❌ {package_name} 网络安装失败，返回码: {network_process.returncode}")
                                return False
                    except Exception as e:
                        print(f"❌ 安装 {package_name} 时发生异常: {str(e)}")
                        return False
                else:
                    print(f"\n[安装] 未找到本地包: {local_package}，尝试从网络安装")
                    print(f"  执行命令: pip install --verbose \"{dep}\"")
                    
                    try:
                        process = subprocess.Popen(
                            [sys.executable, "-m", "pip", "install", "--verbose", dep],
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,
                            universal_newlines=True,
                            bufsize=1
                        )
                        
                        for line in iter(process.stdout.readline, ''):
                            print(f"  {line.strip()}")
                        
                        process.wait()
                        
                        if process.returncode == 0:
                            print(f"✅ {dep} 网络安装成功")
                        else:
                            print(f"❌ {dep} 网络安装失败，返回码: {process.returncode}")
                            return False
                    except Exception as e:
                        print(f"❌ 安装 {dep} 时发生异常: {str(e)}")
                        return False
        else:
            print("\n未找到本地Python离线包，尝试从网络安装...")
            
            for dep in missing_deps:
                print(f"\n[安装] 从网络安装 {dep}")
                print(f"  执行命令: pip install --verbose \"{dep}\"")
                
                try:
                    process = subprocess.Popen(
                        [sys.executable, "-m", "pip", "install", "--verbose", dep],
                        stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT,
                        universal_newlines=True,
                        bufsize=1
                    )
                    
                    for line in iter(process.stdout.readline, ''):
                        print(f"  {line.strip()}")
                    
                    process.wait()
                    
                    if process.returncode == 0:
                        print(f"✅ {dep} 网络安装成功")
                    else:
                        print(f"❌ {dep} 网络安装失败，返回码: {process.returncode}")
                        return False
                except Exception as e:
                    print(f"❌ 安装 {dep} 时发生异常: {str(e)}")
                    return False
    
    print("\n✅ 所有Python依赖已安装完成")
    return True

def check_and_install_nodejs_dependencies():
    """检查并安装Node.js依赖"""
    print("\n[检查] Node.js依赖")
    
    # 获取Node.js和NPM的绝对路径
    node_path = None
    npm_path = None
    
    # 尝试从PATH中获取node
    try:
        result = subprocess.run(
            "where node", 
            shell=True, 
            capture_output=True, 
            text=True,
            encoding='gbk' if sys.platform == 'win32' else 'utf-8'
        )
        if result.returncode == 0:
            node_path = result.stdout.strip().split('\n')[0]
            print(f"[信息] 找到Node.js路径: {node_path}")
    except:
        pass
    
    # 如果PATH中没有找到，尝试本地安装目录
    if not node_path or not os.path.exists(node_path):
        local_node_dir = os.path.join(os.getcwd(), "node", "node-v20.18.0-win-x64")
        local_node_path = os.path.join(local_node_dir, "node.exe")
        if os.path.exists(local_node_path):
            node_path = local_node_path
            print(f"[信息] 使用本地Node.js路径: {node_path}")
        else:
            print("[警告] 未找到Node.js，请先运行安装程序")
            return False
    
    # 检查Node.js版本
    try:
        result = subprocess.run(
            f'"{node_path}" --version', 
            shell=True, 
            capture_output=True, 
            text=True,
            encoding='gbk' if sys.platform == 'win32' else 'utf-8'
        )
        
        if result.returncode != 0:
            print(f"[错误] Node.js版本检查失败: {result.stderr}")
            return False
        
        print(f"Node.js版本: {result.stdout.strip()}")
    except Exception as e:
        print(f"[错误] 检查Node.js版本时出错: {e}")
        return False
    
    # 获取npm路径
    node_dir = os.path.dirname(node_path)
    npm_path = os.path.join(node_dir, "npm.cmd")
    
    # 如果npm.cmd不存在，尝试npm
    if not os.path.exists(npm_path):
        npm_path = os.path.join(node_dir, "npm")
    
    # 如果本地没有npm，尝试从PATH获取
    if not os.path.exists(npm_path):
        try:
            result = subprocess.run(
                "where npm", 
                shell=True, 
                capture_output=True, 
                text=True,
                encoding='gbk' if sys.platform == 'win32' else 'utf-8'
            )
            if result.returncode == 0:
                npm_path = result.stdout.strip().split('\n')[0]
                print(f"[信息] 找到npm路径: {npm_path}")
        except:
            pass
    
    if not npm_path or not os.path.exists(npm_path):
        print("[警告] 未找到npm，请先运行安装程序")
        return False
    
    # 检查npm版本
    try:
        result = subprocess.run(
            f'"{npm_path}" --version', 
            shell=True, 
            capture_output=True, 
            text=True,
            encoding='gbk' if sys.platform == 'win32' else 'utf-8'
        )
        
        if result.returncode != 0:
            print(f"[错误] npm版本检查失败: {result.stderr}")
            return False
        
        print(f"npm版本: {result.stdout.strip()}")
    except Exception as e:
        print(f"[错误] 检查npm版本时出错: {e}")
        return False
    
    # 保存路径到全局变量
    global NODE_PATH, NPM_PATH
    NODE_PATH = node_path
    NPM_PATH = npm_path
    
    # 检查node_modules目录
    if not os.path.exists("node_modules"):
        print("未找到node_modules目录，正在安装Node.js依赖...")
        try:
            # 使用绝对路径的npm
            process = subprocess.Popen(
                [npm_path, "install", "--verbose"],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                universal_newlines=True
            )
            
            # 实时显示输出
            for line in iter(process.stdout.readline, ''):
                print(line.rstrip())
            
            process.wait()
            
            if process.returncode != 0:
                print(f"[错误] npm install失败，退出码: {process.returncode}")
                return False
            
            print("Node.js依赖安装完成")
            return True
        except Exception as e:
            print(f"[错误] 安装Node.js依赖时出错: {e}")
            return False
    
    print("Node.js依赖已安装")
    return True
    
    # 读取requirements.txt文件
    requirements_file = os.path.join(os.getcwd(), "requirements.txt")
    if not os.path.exists(requirements_file):
        print("⚠️ 未找到requirements.txt文件，跳过Python依赖安装")
        return True
    
    # 读取依赖列表
    try:
        with open(requirements_file, "r", encoding="utf-8") as f:
            requirements = f.read().strip().split("\n")
            requirements = [req.strip() for req in requirements if req.strip() and not req.startswith("#")]
        print(f"  找到 {len(requirements)} 个依赖项")
    except Exception as e:
        print(f"❌ 读取requirements.txt失败: {str(e)}")
        return False
    
    # 检查每个依赖是否已安装
    missing_deps = []
    for req in requirements:
        # 提取包名（去掉版本号）
        package_name = req.split(">=")[0].split("==")[0].split(">")[0].split("<")[0].strip()
        
        try:
            __import__(package_name)
            print(f"✅ {package_name} 已安装")
        except ImportError:
            missing_deps.append(req)
            print(f"❌ {package_name} 未安装")
    
    # 安装缺失的依赖
    if missing_deps:
        print(f"\n[安装] 正在安装 {len(missing_deps)} 个缺失的Python依赖:")
        for dep in missing_deps:
            print(f"  - {dep}")
        
        # 尝试使用本地离线包
        offline_python_dir = os.path.join(os.getcwd(), "offline", "python")
        if os.path.exists(offline_python_dir):
            print("\n尝试使用本地Python离线包...")
            
            for dep in missing_deps:
                package_name = dep.split(">=")[0].split("==")[0].split(">")[0].split("<")[0].strip()
                local_package = os.path.join(offline_python_dir, f"{package_name}.whl")
                
                if os.path.exists(local_package):
                    print(f"\n[安装] 使用本地包安装 {package_name}")
                    print(f"  包路径: {local_package}")
                    print(f"  执行命令: pip install \"{local_package}\"")
                    
                    try:
                        # 使用实时输出显示安装过程
                        process = subprocess.Popen(
                            [sys.executable, "-m", "pip", "install", "--verbose", local_package],
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,
                            universal_newlines=True,
                            bufsize=1
                        )
                        
                        # 实时显示输出
                        for line in iter(process.stdout.readline, ''):
                            print(f"  {line.strip()}")
                        
                        process.wait()
                        
                        if process.returncode == 0:
                            print(f"✅ {package_name} 本地包安装成功")
                        else:
                            print(f"❌ {package_name} 本地包安装失败，返回码: {process.returncode}")
                            # 尝试从网络安装
                            print(f"\n[安装] 尝试从网络安装 {package_name}")
                            print(f"  执行命令: pip install --verbose \"{dep}\"")
                            
                            network_process = subprocess.Popen(
                                [sys.executable, "-m", "pip", "install", "--verbose", dep],
                                stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT,
                                universal_newlines=True,
                                bufsize=1
                            )
                            
                            for line in iter(network_process.stdout.readline, ''):
                                print(f"  {line.strip()}")
                            
                            network_process.wait()
                            
                            if network_process.returncode == 0:
                                print(f"✅ {package_name} 网络安装成功")
                            else:
                                print(f"❌ {package_name} 网络安装失败，返回码: {network_process.returncode}")
                                return False
                    except Exception as e:
                        print(f"❌ 安装 {package_name} 时发生异常: {str(e)}")
                        return False
                else:
                    print(f"\n[安装] 未找到本地包: {local_package}，尝试从网络安装")
                    print(f"  执行命令: pip install --verbose \"{dep}\"")
                    
                    try:
                        process = subprocess.Popen(
                            [sys.executable, "-m", "pip", "install", "--verbose", dep],
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,
                            universal_newlines=True,
                            bufsize=1
                        )
                        
                        for line in iter(process.stdout.readline, ''):
                            print(f"  {line.strip()}")
                        
                        process.wait()
                        
                        if process.returncode == 0:
                            print(f"✅ {package_name} 网络安装成功")
                        else:
                            print(f"❌ {package_name} 网络安装失败，返回码: {process.returncode}")
                            return False
                    except Exception as e:
                        print(f"❌ 安装 {package_name} 时发生异常: {str(e)}")
                        return False
        else:
            print("\n未找到本地Python离线包目录，从网络安装所有依赖...")
            
            for dep in missing_deps:
                package_name = dep.split(">=")[0].split("==")[0].split(">")[0].split("<")[0].strip()
                print(f"\n[安装] 从网络安装 {package_name}")
                print(f"  执行命令: pip install --verbose \"{dep}\"")
                
                try:
                    process = subprocess.Popen(
                        [sys.executable, "-m", "pip", "install", "--verbose", dep],
                        stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT,
                        universal_newlines=True,
                        bufsize=1
                    )
                    
                    for line in iter(process.stdout.readline, ''):
                        print(f"  {line.strip()}")
                    
                    process.wait()
                    
                    if process.returncode == 0:
                        print(f"✅ {package_name} 网络安装成功")
                    else:
                        print(f"❌ {package_name} 网络安装失败，返回码: {process.returncode}")
                        return False
                except Exception as e:
                    print(f"❌ 安装 {package_name} 时发生异常: {str(e)}")
                    return False
        
        print("\n✅ 所有Python依赖安装完成")
    else:
        print("✅ 所有Python依赖已满足")
    
    return True

def print_banner():
    """打印安装横幅"""
    print("=" * 60)
    print("       SOP智能系统 - 一键安装程序 (本地资源版)")
    print("=" * 60)
    print("本程序将使用本地资源完成以下组件的安装：")
    print("1. Node.js 运行环境 (本地离线包)")
    print("2. 项目依赖包 (本地已有)")
    print("3. Web应用程序 (本地构建)")
    print("4. Ollama AI服务 (本地离线包)")
    print("5. AI模型文件 (本地离线包)")
    print("6. 桌面快捷方式")
    print("=" * 60)

def check_admin():
    """检查是否具有管理员权限"""
    try:
        return ctypes.windll.shell32.IsUserAnAdmin() != 0 if sys.platform == 'win32' else os.geteuid() == 0
    except:
        return False

def run_as_admin():
    """以管理员身份重新运行脚本"""
    if sys.platform == 'win32':
        ctypes.windll.shell32.ShellExecuteW(
            None, "runas", sys.executable, " ".join(sys.argv), None, 1
        )
    else:
        # Linux/Mac系统使用sudo
        os.execvp("sudo", ["sudo"] + sys.argv)

def set_permanent_env_var(name, value):
    """设置永久环境变量"""
    try:
        if sys.platform == 'win32':
            # Windows系统
            import winreg
            
            # 先尝试设置用户环境变量（不需要管理员权限）
            try:
                key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_ALL_ACCESS)
                
                # 如果是PATH变量，需要先读取现有值并合并
                if name == "PATH":
                    try:
                        current_value, _ = winreg.QueryValueEx(key, "PATH")
                        # 分割现有路径
                        current_paths = current_value.split(os.pathsep) if current_value else []
                        new_paths = value.split(os.pathsep)
                        
                        # 合并路径，避免重复
                        for path in new_paths:
                            if path not in current_paths:
                                current_paths.insert(0, path)  # 新路径添加到前面
                        
                        # 重新组合路径
                        value = os.pathsep.join(current_paths)
                        print(f"[调试] 合并后的PATH: {value}")
                    except FileNotFoundError:
                        # 如果PATH不存在，直接使用提供的值
                        pass
                
                winreg.SetValueEx(key, name, 0, winreg.REG_EXPAND_SZ, value)
                winreg.CloseKey(key)
                env_type = "用户"
                print(f"✅ 环境变量 {name} 已设置为: {value} ({env_type}级别)")
            except Exception as e:
                print(f"❌ 设置用户环境变量失败: {str(e)}")
                return False
            
            # 如果是PATH变量，也尝试设置系统环境变量（需要管理员权限）
            if name == "PATH":
                try:
                    # 获取当前系统PATH
                    sys_key = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, "SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment", 0, winreg.KEY_READ)
                    sys_path, _ = winreg.QueryValueEx(sys_key, "PATH")
                    winreg.CloseKey(sys_key)
                    
                    # 检查是否已包含我们的路径
                    new_paths = value.split(os.pathsep)
                    sys_paths = sys_path.split(os.pathsep) if sys_path else []
                    
                    # 检查是否有新路径不在系统PATH中
                    need_update = False
                    for path in new_paths:
                        if path not in sys_paths:
                            need_update = True
                            break
                    
                    if need_update:
                        # 尝试以写入权限打开系统环境变量
                        try:
                            sys_key = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, "SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment", 0, winreg.KEY_ALL_ACCESS)
                            
                            # 合并路径
                            for path in new_paths:
                                if path not in sys_paths:
                                    sys_paths.insert(0, path)  # 新路径添加到前面
                            
                            new_sys_path = os.pathsep.join(sys_paths)
                            winreg.SetValueEx(sys_key, "PATH", 0, winreg.REG_EXPAND_SZ, new_sys_path)
                            winreg.CloseKey(sys_key)
                            print(f"✅ 环境变量 {name} 已添加到系统级别")
                            env_type = "系统和用户"
                        except Exception as e:
                            print(f"⚠️ 无法设置系统环境变量 (可能需要管理员权限): {str(e)}")
                            print("⚠️ 仅设置了用户环境变量，某些程序可能无法找到Node.js")
                    else:
                        print("✅ 所有路径已存在于系统环境变量中")
                except Exception as e:
                    print(f"⚠️ 无法读取系统环境变量: {str(e)}")
            
            # 通知系统环境变量已更改
            try:
                HWND_BROADCAST = 0xFFFF
                WM_SETTINGCHANGE = 0x1A
                SMTO_ABORTIFHUNG = 0x0002
                result = ctypes.c_long()
                ctypes.windll.user32.SendMessageTimeoutW(
                    HWND_BROADCAST, WM_SETTINGCHANGE, 0, "Environment", 
                    SMTO_ABORTIFHUNG, 5000, ctypes.byref(result)
                )
            except Exception as e:
                print(f"⚠️ 通知系统环境变量更改失败: {str(e)}")
            
            # 对于PATH变量，提供额外说明
            if name == "PATH":
                print("⚠️ 注意: PATH环境变量更改可能需要重启命令提示符或重新登录才能完全生效")
                print("当前脚本会话已更新PATH，可以继续使用")
            
            return True
        else:
            # Linux/Mac系统
            with open(os.path.expanduser("~/.bashrc"), "a") as f:
                f.write(f'\nexport {name}="{value}"\n')
            with open(os.path.expanduser("~/.profile"), "a") as f:
                f.write(f'\nexport {name}="{value}"\n')
            print(f"✅ 环境变量 {name} 已添加到 ~/.bashrc 和 ~/.profile")
            return True
    except Exception as e:
        print(f"❌ 设置环境变量失败: {str(e)}")
        return False

def run_command(command, description="", show_progress=False, ignore_warnings=False, timeout=300):
    """执行命令并显示进度"""
    print(f"\n[正在执行] {description}")
    print(f"命令: {command}")
    
    try:
        if show_progress:
            # 对于需要显示进度的命令，使用实时输出
            print("=" * 50)
            process = subprocess.Popen(
                command, 
                shell=True, 
                stdout=subprocess.PIPE, 
                stderr=subprocess.STDOUT,
                text=True,
                encoding='gbk' if sys.platform == 'win32' else 'utf-8',
                bufsize=1,
                universal_newlines=True
            )
            
            # 实时显示输出
            warning_count = 0
            error_count = 0
            for line in iter(process.stdout.readline, ''):
                line = line.rstrip()
                if ignore_warnings and ("WARN" in line.upper() or "WARNING" in line.upper()):
                    warning_count += 1
                    # 每收到10个警告显示一次计数
                    if warning_count % 10 == 1:
                        print(f"[已忽略 {warning_count} 个警告...]")
                elif "ERR" in line.upper() or "ERROR" in line.upper() or "FAILED" in line.upper():
                    error_count += 1
                    print(f"❌ {line}")
                else:
                    print(line)
            
            # 等待进程完成，设置超时
            try:
                process.wait(timeout=timeout)
            except subprocess.TimeoutExpired:
                process.kill()
                print(f"\n⚠️ 命令执行超时 ({timeout}秒)，已终止进程")
                print("=" * 50)
                return False
            
            if process.returncode == 0:
                print("=" * 50)
                if ignore_warnings and warning_count > 0:
                    print(f"[成功] {description} (已忽略 {warning_count} 个警告)")
                else:
                    print(f"[成功] {description}")
                return True
            else:
                print("=" * 50)
                print(f"[失败] {description} (返回代码: {process.returncode})")
                return False
        else:
            # 对于普通命令，使用原来的方式
            result = subprocess.run(
                command, 
                shell=True, 
                capture_output=True, 
                text=True,
                encoding='gbk' if sys.platform == 'win32' else 'utf-8',
                timeout=timeout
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
    except subprocess.TimeoutExpired:
        print(f"\n⚠️ 命令执行超时 ({timeout}秒)")
        return False
    except Exception as e:
        print(f"[错误] 执行命令时发生异常: {str(e)}")
        return False

def install_nodejs():
    """安装Node.js (使用本地离线包)"""
    print("\n[步骤 1/6] 安装Node.js运行环境 (本地离线包)")
    
    node_installer = os.path.join(os.getcwd(), "offline", "node", "node-v20.18.0-win-x64.zip")
    node_dir = os.path.join(os.getcwd(), "node")
    node_bin = os.path.join(node_dir, "node-v20.18.0-win-x64")
    node_exe = os.path.join(node_bin, "node.exe")
    
    # 首先检查本地是否已解压Node.js
    if os.path.exists(node_exe):
        print(f"✅ 检测到Node.js已解压到: {node_bin}")
        
        # 添加到当前会话的PATH
        os.environ["PATH"] = node_bin + os.pathsep + os.environ.get("PATH", "")
        
        # 验证Node.js版本
        try:
            result = subprocess.run([node_exe, "--version"], capture_output=True, text=True)
            if result.returncode == 0:
                print(f"✅ 本地Node.js版本: {result.stdout.strip()}")
                
                # 设置永久环境变量
                current_path = os.environ.get("PATH", "")
                if node_bin not in current_path:
                    # 获取当前用户PATH
                    try:
                        import winreg
                        key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_READ)
                        user_path, _ = winreg.QueryValueEx(key, "PATH")
                        winreg.CloseKey(key)
                        
                        # 检查用户PATH中是否已包含node_bin
                        if node_bin not in user_path:
                            new_user_path = node_bin + os.pathsep + user_path
                            if set_permanent_env_var("PATH", new_user_path):
                                print("✅ Node.js路径已永久添加到用户环境变量")
                            else:
                                print("⚠️ 无法自动设置永久环境变量，但当前会话已可用")
                        else:
                            print("✅ Node.js路径已在用户环境变量中")
                    except Exception as e:
                        # 如果无法读取用户PATH，尝试设置整个PATH
                        new_path = node_bin + os.pathsep + current_path
                        if set_permanent_env_var("PATH", new_path):
                            print("✅ Node.js路径已永久添加到系统环境变量")
                        else:
                            print("⚠️ 无法自动设置永久环境变量，但当前会话已可用")
                
                return True
            else:
                print(f"❌ 本地Node.js无法正常运行: {result.stderr}")
        except Exception as e:
            print(f"❌ 检查本地Node.js版本时出错: {e}")
    
    # 检查系统PATH中是否有Node.js
    if run_command("node --version", "检查Node.js版本"):
        print("✅ 系统PATH中已找到Node.js，跳过安装步骤")
        return True
    
    # 检查本地离线安装包
    if not os.path.exists(node_installer):
        print(f"❌ 未找到离线Node.js安装包: {node_installer}")
        return False
    
    print(f"✅ 找到离线Node.js安装包: {node_installer}")
    
    # 创建node目录
    os.makedirs(node_dir, exist_ok=True)
    
    # 解压Node.js
    print("正在解压Node.js，请稍候...")
    if run_command(f"powershell -Command \"Expand-Archive -Path '{node_installer}' -DestinationPath '{node_dir}' -Force\"", "解压Node.js"):
        # 验证解压结果
        if os.path.exists(node_exe):
            print(f"✅ Node.js解压成功: {node_exe}")
            
            # 添加到当前会话的PATH
            os.environ["PATH"] = node_bin + os.pathsep + os.environ.get("PATH", "")
            
            # 设置永久环境变量 - 只添加node_bin路径，而不是整个PATH
            current_path = os.environ.get("PATH", "")
            if node_bin not in current_path:
                # 获取当前用户PATH
                try:
                    import winreg
                    key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_READ)
                    user_path, _ = winreg.QueryValueEx(key, "PATH")
                    winreg.CloseKey(key)
                    
                    # 检查用户PATH中是否已包含node_bin
                    if node_bin not in user_path:
                        new_user_path = node_bin + os.pathsep + user_path
                        if set_permanent_env_var("PATH", new_user_path):
                            print("✅ Node.js路径已永久添加到用户环境变量")
                        else:
                            print("⚠️ 无法自动设置永久环境变量，但当前会话已可用")
                    else:
                        print("✅ Node.js路径已在用户环境变量中")
                except Exception as e:
                    # 如果无法读取用户PATH，尝试设置整个PATH
                    new_path = node_bin + os.pathsep + current_path
                    if set_permanent_env_var("PATH", new_path):
                        print("✅ Node.js路径已永久添加到系统环境变量")
                    else:
                        print("⚠️ 无法自动设置永久环境变量，但当前会话已可用")
            
            # 验证安装
            try:
                result = subprocess.run([node_exe, "--version"], capture_output=True, text=True)
                if result.returncode == 0:
                    print(f"✅ Node.js安装成功，版本: {result.stdout.strip()}")
                    return True
                else:
                    print(f"❌ Node.js安装后无法正常运行: {result.stderr}")
                    return False
            except Exception as e:
                print(f"❌ 验证Node.js安装时出错: {e}")
                return False
        else:
            print(f"❌ Node.js解压后未找到可执行文件: {node_exe}")
            return False
    else:
        print("❌ Node.js解压失败")
        return False

def install_dependencies():
    """安装项目依赖 (使用本地已有资源)"""
    print("\n[步骤 2/6] 安装项目依赖包 (使用本地已有资源)")
    
    # 检查package.json是否存在
    if not os.path.exists("package.json"):
        print("❌ 错误: 未找到package.json文件")
        return False
    
    # 检查node_modules是否已存在
    node_modules_dir = os.path.join(os.getcwd(), "node_modules")
    if os.path.exists(node_modules_dir) and os.path.isdir(node_modules_dir):
        print("✅ 检测到node_modules目录已存在，依赖已安装")
        return True
    
    print("⚠️ 未检测到node_modules目录，将尝试安装依赖")
    
    # 检查npm是否可用，如果不可用，尝试使用本地安装的Node.js
    node_bin = None
    if not run_command("npm --version", "检查npm版本"):
        # 尝试使用本地安装的Node.js
        local_node_bin = os.path.join(os.getcwd(), "node", "node-v20.18.0-win-x64")
        if os.path.exists(local_node_bin):
            node_bin = os.path.join(local_node_bin, "npm.cmd")
            if os.path.exists(node_bin):
                print(f"✅ 使用本地npm: {node_bin}")
            else:
                print("❌ 未找到本地npm命令")
                return False
        else:
            print("❌ 未找到本地Node.js安装")
            return False
    
    # 安装依赖
    npm_cmd = f'"{node_bin}"' if node_bin else "npm"
    
    print("\n开始安装npm依赖包，这可能需要几分钟时间，请耐心等待...")
    print("=" * 50)
    print("安装进度将实时显示在下方:")
    print("=" * 50)
    
    # 使用npm install --verbose获取更详细的输出，但过滤警告，增加超时时间
    return run_command(f"{npm_cmd} install --verbose", "安装npm依赖包", show_progress=True, ignore_warnings=True, timeout=600)

def build_web_app():
    """构建Web应用程序 (使用本地资源)"""
    print("\n[步骤 3/6] 构建Web应用程序 (使用本地资源)")
    
    # 检查是否有构建脚本
    try:
        with open("package.json", "r", encoding="utf-8") as f:
            package_content = f.read()
            if '"build"' not in package_content:
                print("⚠️ 未找到构建脚本，跳过构建步骤")
                return True
    except:
        print("❌ 读取package.json失败")
        return False
    
    # 检查是否已有构建输出
    build_dir = os.path.join(os.getcwd(), "dist")
    if os.path.exists(build_dir) and os.path.isdir(build_dir):
        print("✅ 检测到构建输出目录已存在，跳过构建步骤")
        return True
    
    # 检查npm是否可用，如果不可用，尝试使用本地安装的Node.js
    npm_cmd = None
    
    # 首先尝试系统PATH中的npm
    if run_command("npm --version", "检查npm版本"):
        npm_cmd = "npm"
        print("✅ 使用系统PATH中的npm")
    else:
        # 尝试使用本地安装的Node.js
        local_node_bin = os.path.join(os.getcwd(), "node", "node-v20.18.0-win-x64")
        local_npm = os.path.join(local_node_bin, "npm.cmd")
        
        if os.path.exists(local_npm):
            npm_cmd = f'"{local_npm}"'
            print(f"✅ 使用本地npm: {local_npm}")
        else:
            print("❌ 未找到npm命令，无法构建Web应用")
            print("请确保Node.js已正确安装或解压")
            return False
    
    # 执行构建
    print("\n开始构建Web应用程序，这可能需要几分钟时间，请耐心等待...")
    print("=" * 50)
    print("构建进度将实时显示在下方:")
    print("=" * 50)
    return run_command(f"{npm_cmd} run build", "构建Web应用程序", show_progress=True, timeout=600)

def get_ollama_path():
    """获取Ollama默认安装路径"""
    # Windows系统下Ollama的默认安装路径
    ollama_paths = [
        os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "Ollama", "ollama.exe"),
        os.path.join(os.environ.get("PROGRAMFILES", "C:\\Program Files"), "Ollama", "ollama.exe"),
        os.path.join(os.environ.get("PROGRAMFILES(X86)", "C:\\Program Files (x86)"), "Ollama", "ollama.exe"),
        os.path.join(os.getcwd(), "Ollama", "ollama.exe")  # 备选：当前目录下的Ollama
    ]
    
    for path in ollama_paths:
        if os.path.exists(path):
            return path
    
    return None

def run_ollama_command(command, description="", show_progress=False, ignore_warnings=False, timeout=300):
    """执行Ollama命令，使用默认安装路径"""
    # 获取Ollama路径
    ollama_path = get_ollama_path()
    
    if not ollama_path:
        print(f"❌ 未找到Ollama安装路径，请确保Ollama已正确安装")
        return False
    
    # 构建完整命令
    full_command = f'"{ollama_path}" {command}'
    
    # 调用run_command执行命令
    return run_command(full_command, description, show_progress, ignore_warnings, timeout)

def install_ollama():
    """安装Ollama AI服务 (使用本地离线包)"""
    print("\n[步骤 4/6] 安装Ollama AI服务 (本地离线包)")
    
    # 检查Ollama是否已安装 - 使用默认路径检查
    ollama_path = get_ollama_path()
    if ollama_path:
        print(f"✅ 检测到Ollama已安装: {ollama_path}")
        return True
    
    # 检查本地离线安装包
    ollama_installer = os.path.join(os.getcwd(), "offline", "ollama", "OllamaSetup.exe")
    if not os.path.exists(ollama_installer):
        print(f"❌ 未找到离线Ollama安装包: {ollama_installer}")
        return False
    
    print(f"✅ 找到离线Ollama安装包: {ollama_installer}")
    
    print("开始安装Ollama...")
    result = run_command(f'start /wait "" "{ollama_installer}"', "安装Ollama", timeout=300)
    if result:
        # 等待Ollama服务启动
        print("等待Ollama服务启动...")
        time.sleep(5)
        
        # 再次检查Ollama是否安装成功
        ollama_path = get_ollama_path()
        if ollama_path:
            print(f"✅ Ollama安装成功: {ollama_path}")
            return True
        else:
            print("❌ Ollama安装后未找到可执行文件")
            return False
    else:
        print("❌ Ollama安装失败")
        return False

def download_ai_models():
    """配置AI模型 (使用本地离线包)"""
    print("\n[步骤 5/6] 配置AI模型 (本地离线包)")
    
    # 检查本地离线模型
    offline_model_dir = os.path.join(os.getcwd(), "offline", "models", "qwen3_0.6b")
    if not os.path.exists(offline_model_dir):
        print(f"❌ 未找到离线AI模型目录: {offline_model_dir}")
        return False
    
    print(f"✅ 找到离线AI模型目录: {offline_model_dir}")
    
    # 创建Ollama模型目录
    ollama_models_dir = os.path.join(os.path.expanduser("~"), ".ollama", "models")
    os.makedirs(ollama_models_dir, exist_ok=True)
    
    # 复制模型文件
    target_model_dir = os.path.join(ollama_models_dir, "blobs")
    os.makedirs(target_model_dir, exist_ok=True)
    
    # 复制模型文件
    model_file = os.path.join(offline_model_dir, "qwen3-0_6b-instruct-q8_0.gguf")
    if os.path.exists(model_file):
        try:
            # 生成模型文件的SHA256哈希值
            import hashlib
            with open(model_file, 'rb') as f:
                file_hash = hashlib.sha256(f.read()).hexdigest()
            
            # 创建目标文件路径
            target_file = os.path.join(target_model_dir, f"sha256-{file_hash}")
            
            # 复制文件
            shutil.copy2(model_file, target_file)
            print(f"✅ 离线AI模型复制成功: {target_file}")
            
            # 创建模型清单文件
            manifest_file = os.path.join(ollama_models_dir, "manifests", "registry.ollama.ai", "library")
            os.makedirs(manifest_file, exist_ok=True)
            
            model_manifest_dir = os.path.join(manifest_file, "qwen3")
            os.makedirs(model_manifest_dir, exist_ok=True)
            
            # 创建模型清单
            manifest = {
                "schemaVersion": 2,
                "mediaType": "application/vnd.ollama.image.model",
                "config": {
                    "mediaType": "application/vnd.ollama.image.config",
                    "size": 1234
                },
                "layers": [
                    {
                        "mediaType": "application/vnd.ollama.image.layer",
                        "digest": f"sha256:{file_hash}",
                        "size": os.path.getsize(model_file)
                    }
                ]
            }
            
            # 写入清单文件
            with open(os.path.join(model_manifest_dir, "0.6b"), "w") as f:
                json.dump(manifest, f, indent=2)
            
            print("✅ AI模型配置完成")
            
            # 使用Modelfile创建模型
            modelfile = os.path.join(offline_model_dir, "Modelfile")
            if os.path.exists(modelfile):
                print("正在使用Modelfile创建模型...")
                result = run_ollama_command(f'create qwen3:0.6b -f "{modelfile}"', "创建模型")
                if result:
                    print("✅ 模型创建成功")
                    
                    # 执行ollama run qwen3:0.6b以注册模型到服务
                    print("正在运行模型以注册到Ollama服务...")
                    print("注意: 这可能需要几分钟时间，请耐心等待...")
                    result = run_ollama_command('run qwen3:0.6b "你好"', "注册模型", timeout=300)
                    if result:
                        print("✅ 模型已成功注册到Ollama服务")
                    else:
                        print("⚠️ 模型注册可能未完成，但模型已安装")
                else:
                    print("❌ 模型创建失败")
                    return False
            else:
                print(f"❌ 未找到Modelfile: {modelfile}")
                return False
            
            return True
        except Exception as e:
            print(f"❌ 复制离线模型失败: {str(e)}")
            return False
    else:
        print(f"❌ 未找到离线模型文件: {model_file}")
        return False

def create_desktop_shortcut():
    """创建桌面快捷方式"""
    print("\n[步骤 6/6] 创建桌面快捷方式")
    
    try:
        # 获取桌面路径
        desktop = os.path.join(os.path.expanduser("~"), "Desktop")
        
        # 源文件路径
        source_file = os.path.join(os.getcwd(), "快速启动服务器.py")
        
        # 目标文件路径
        target_file = os.path.join(desktop, "SOP智能系统.py")
        
        # 复制文件到桌面
        shutil.copy2(source_file, target_file)
        
        print("✅ 桌面快捷方式创建成功")
        return True
    except Exception as e:
        print(f"❌ 创建桌面快捷方式失败: {str(e)}")
        return False

def main():
    """主函数"""
    try:
        print_banner()
        
        # 首先检查并安装Python依赖
        if not check_and_install_python_dependencies():
            print("\n❌ Python依赖安装失败，安装程序终止")
            input("按任意键退出...")
            return
        
        # 检查管理员权限，如果没有则自动提权
        if not check_admin():
            print("检测到非管理员权限，正在自动提权...")
            print("如果弹出UAC提示，请点击'是'以继续安装")
            time.sleep(2)
            run_as_admin()
            return
        
        print("✅ 已获取管理员权限")
        
        # 确认安装
        confirm = input("\n是否继续使用本地资源进行安装? (y/n): ")
        if confirm.lower() not in ['y', 'yes', '是']:
            print("安装已取消")
            input("\n按回车键退出...")
            return
        
        # 执行安装步骤
        steps = [
            ("Node.js安装", install_nodejs),
            ("项目依赖安装", install_dependencies),
            ("Web应用构建", build_web_app),
            ("Ollama安装", install_ollama),
            ("AI模型配置", download_ai_models),
            ("桌面快捷方式创建", create_desktop_shortcut)
        ]
        
        success_count = 0
        node_installed = False
        failed_steps = []
        
        for step_name, step_func in steps:
            result = step_func()
            if result:
                success_count += 1
                if step_name == "Node.js安装":
                    node_installed = True
            else:
                failed_steps.append(step_name)
                print(f"⚠️ 警告: {step_name}失败，但将继续执行其他步骤")
                
                # 如果Node.js安装失败，询问是否继续
                if step_name == "Node.js安装" and not node_installed:
                    continue_install = input("\nNode.js安装失败，是否继续安装其他组件? (y/n): ")
                    if continue_install.lower() not in ['y', 'yes', '是']:
                        print("安装已取消")
                        input("\n按回车键退出...")
                        return
        
        # 安装完成
        print("\n" + "=" * 60)
        
        # 检查是否所有步骤都成功
        if success_count == len(steps):
            print(f"🎉 所有组件安装成功!")
            print("您现在可以运行 '快速启动服务器.py' 来启动应用程序")
        elif len(failed_steps) == 0:
            # 如果没有失败步骤，说明所有组件都已安装
            print(f"✅ 所有组件已安装或配置完成!")
            print("您现在可以运行 '快速启动服务器.py' 来启动应用程序")
        else:
            print(f"安装完成! 成功步骤: {success_count}/{len(steps)}")
            print(f"失败步骤: {', '.join(failed_steps)}")
            
            # 根据失败的步骤提供具体建议
            if "项目依赖安装" in failed_steps:
                print("\n项目依赖安装失败建议:")
                print("1. 检查package.json文件是否存在")
                print("2. 尝试手动运行: npm install")
                print("3. 清理node_modules目录后重试")
            
            if "Web应用构建" in failed_steps:
                print("\nWeb应用构建失败建议:")
                print("1. 确保项目依赖安装成功")
                print("2. 尝试手动运行: npm run build")
            
            if "Ollama安装" in failed_steps:
                print("\nOllama安装失败建议:")
                print("1. 检查是否有足够的磁盘空间")
                print("2. 手动运行离线安装包")
            
            if "AI模型配置" in failed_steps:
                print("\nAI模型配置失败建议:")
                print("1. 检查离线模型文件是否存在")
                print("2. 确保Ollama服务正常运行")
                
            # 如果Node.js未安装，提供额外提示
            if not node_installed:
                print("\n重要提示: Node.js未安装成功，这可能会影响应用程序的正常运行")
                print("请手动安装Node.js后重新运行此脚本")
        
        print("=" * 60)
        
        # 询问是否立即启动
        if success_count >= 4:  # 至少核心组件安装成功
            start = input("\n是否立即启动SOP智能系统? (y/n): ")
            if start.lower() in ['y', 'yes', '是']:
                try:
                    os.system("python 快速启动服务器.py")
                except Exception as e:
                    print(f"启动失败: {str(e)}")
                    print("请手动运行 '快速启动服务器.py'")
        else:
            print("⚠️ 核心组件安装不足，建议先解决安装问题")
        
        print("\n感谢使用SOP智能系统!")
        
    except KeyboardInterrupt:
        print("\n\n安装被用户中断")
    except Exception as e:
        print(f"\n安装过程中发生错误: {str(e)}")
        import traceback
        traceback.print_exc()
    
    # 确保脚本执行完毕后不退出
    print("\n" + "=" * 60)
    print("🎉 安装脚本执行完毕!")
    print("=" * 60)
    print("现在您可以:")
    print("1. 查看上面的安装结果")
    print("2. 运行 '快速启动服务器.py' 启动SOP智能系统")
    print("3. 按回车键退出此窗口")
    print("4. 或者直接关闭此窗口")
    print("=" * 60)
    input("\n按回车键退出...")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n安装被用户中断")
    except Exception as e:
        print(f"\n安装过程中发生错误: {str(e)}")
        import traceback
        traceback.print_exc()
    
    # 确保脚本执行完毕后不退出
    print("\n" + "=" * 60)
    print("安装脚本执行完毕!")
    print("=" * 60)
    input("\n按回车键退出...")