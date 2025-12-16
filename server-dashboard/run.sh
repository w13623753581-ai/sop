#!/bin/bash

echo "启动服务器可视化仪表盘..."

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "错误: 未找到Python。请先安装Python 3.8或更高版本。"
    exit 1
fi

# 安装依赖
echo "安装依赖..."
pip3 install -r requirements.txt

# 启动应用
echo "启动应用..."
python3 app.py