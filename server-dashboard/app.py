from flask import Flask, render_template, jsonify, request
import json
import os
import time
import datetime

app = Flask(__name__)

# 时间戳转换为datetime的过滤器
@app.template_filter('timestamp_to_datetime')
def timestamp_to_datetime(timestamp):
    try:
        return datetime.datetime.fromtimestamp(timestamp / 1000).strftime('%Y-%m-%d %H:%M:%S')
    except Exception:
        return 'Invalid Date'

# 数据文件路径
DATA_DIR = '../data'
USERS_FILE = os.path.join(DATA_DIR, 'users.json')
DB_FILE = os.path.join(DATA_DIR, 'sop.db')
LOGS_FILE = os.path.join(DATA_DIR, 'logs.json')

# 读取用户数据
def read_users():
    try:
        with open(USERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return []
    except json.JSONDecodeError:
        return []

# 读取数据库数据
def read_db():
    try:
        with open(DB_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"users": [], "user_data": []}
    except json.JSONDecodeError:
        return {"users": [], "user_data": []}

# 读取日志数据
def read_logs(page=1, per_page=20, level=None, operation=None, user_id=None):
    try:
        if os.path.exists(LOGS_FILE):
            with open(LOGS_FILE, 'r', encoding='utf-8') as f:
                logs = json.load(f)
        else:
            return []
    except json.JSONDecodeError:
        return []
    
    # 过滤日志
    filtered_logs = logs
    
    if level and level != 'all':
        filtered_logs = [log for log in filtered_logs if log.get('level') == level]
    
    if operation and operation != 'all':
        filtered_logs = [log for log in filtered_logs if log.get('operation') == operation]
    
    if user_id:
        filtered_logs = [log for log in filtered_logs if str(log.get('userId')) == user_id]
    
    # 分页
    total = len(filtered_logs)
    start = (page - 1) * per_page
    end = start + per_page
    paginated_logs = filtered_logs[start:end]
    
    return paginated_logs, total

# 首页 - 系统概览
@app.route('/')
def index():
    users = read_users()
    db_data = read_db()
    logs, total_logs = read_logs()
    
    # 统计信息
    stats = {
        "total_users": len(users),
        "db_users": len(db_data.get("users", [])),
        "db_records": len(db_data.get("user_data", [])),
        "total_logs": total_logs,
        "last_updated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    
    return render_template('index.html', stats=stats)

# 用户数据页面
@app.route('/users')
def users():
    users = read_users()
    db_users = read_db().get("users", [])
    current_user_data = None
    
    # 获取查询的用户名
    username = request.args.get('username')
    if username:
        # 在JSON用户数据中查找用户
        user = next((user for user in users if user['username'] == username), None)
        if user:
            current_user_data = user
            # 获取用户的同步数据
            db_data = read_db().get("user_data", [])
            user_data = [data for data in db_data if data.get('userId') == user['id']]
            
            # 按模块组织数据
            sync_data = {}
            if user_data:
                # 这里简单处理，实际可以根据数据内容更智能地分组
                sync_data['数据模块'] = user_data
            
            current_user_data['sync_data'] = sync_data
        else:
            # 在数据库用户数据中查找
            user = next((user for user in db_users if user['username'] == username), None)
            if user:
                current_user_data = user
    
    return render_template('users.html', users=users, db_users=db_users, current_user_data=current_user_data)

# 系统数据页面
@app.route('/data')
def data():
    db_data = read_db()
    user_data = db_data.get("user_data", [])
    
    # 按用户分组数据
    user_data_by_user = {}
    for record in user_data:
        user_id = record.get("userId")
        if user_id not in user_data_by_user:
            user_data_by_user[user_id] = []
        user_data_by_user[user_id].append(record)
    
    return render_template('data.html', user_data_by_user=user_data_by_user)

# 获取单条日志详情
@app.route('/api/log/<log_id>')
def get_log(log_id):
    try:
        if os.path.exists(LOGS_FILE):
            with open(LOGS_FILE, 'r', encoding='utf-8') as f:
                logs = json.load(f)
        else:
            return jsonify({"error": "日志不存在"}), 404
    except json.JSONDecodeError:
        return jsonify({"error": "日志文件格式错误"}), 500
    
    # 查找指定ID的日志
    log = next((log for log in logs if log['id'] == log_id), None)
    if not log:
        return jsonify({"error": "日志不存在"}), 404
    
    return jsonify(log)

# 日志页面
@app.route('/logs')
def logs():
    # 获取分页和过滤参数
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    level = request.args.get('level', 'all')
    operation = request.args.get('operation', 'all')
    user_id = request.args.get('user_id', '')
    
    # 从logs.json文件中读取日志
    logs, total_logs = read_logs(page, per_page, level, operation, user_id)
    
    return render_template('logs.html', logs=logs, page=page, per_page=per_page, total_logs=total_logs, 
                          level=level, operation=operation, user_id=user_id)

# API - 获取所有日志
@app.route('/api/logs')
def api_logs():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    level = request.args.get('level', 'all')
    operation = request.args.get('operation', 'all')
    user_id = request.args.get('user_id', '')
    
    logs, total = read_logs(page, per_page, level, operation, user_id)
    return jsonify({"logs": logs, "total": total, "page": page, "per_page": per_page})

# API - 获取所有用户数据
@app.route('/api/users')
def api_users():
    return jsonify(read_users())

# API - 获取数据库数据
@app.route('/api/db')
def api_db():
    return jsonify(read_db())

# API - 健康检查
@app.route('/api/health')
def api_health():
    return jsonify({"status": "ok", "timestamp": int(time.time())})

# 下载日志数据
@app.route('/download/log/<log_id>')
def download_log(log_id):
    # 直接读取所有日志（不使用分页）
    try:
        if os.path.exists(LOGS_FILE):
            with open(LOGS_FILE, 'r', encoding='utf-8') as f:
                all_logs = json.load(f)
        else:
            all_logs = []
    except json.JSONDecodeError:
        all_logs = []
    
    # 查找指定ID的日志
    log = next((log for log in all_logs if log['id'] == log_id), None)
    
    if not log:
        # 如果找不到日志，返回404
        return jsonify({"error": "日志不存在"}), 404
    
    # 获取下载格式，默认为json
    download_format = request.args.get('format', 'json')
    
    if download_format == 'json':
        # 生成JSON响应
        response = app.response_class(
            response=json.dumps(log, indent=2, ensure_ascii=False),
            status=200,
            mimetype='application/json'
        )
        response.headers['Content-Disposition'] = f'attachment; filename=log_{log_id}.json'
        return response
    else:
        # 生成文本响应
        log_text = f"日志ID: {log['id']}\n"
        log_text += f"时间: {datetime.datetime.fromtimestamp(log['timestamp'] / 1000).strftime('%Y-%m-%d %H:%M:%S')}\n"
        log_text += f"操作: {log['operation']}\n"
        log_text += f"路径: {log['path']}\n"
        log_text += f"状态: {log['result']}\n"
        log_text += f"耗时: {log['duration']} ms\n"
        log_text += f"IP: {log['ip']}\n"
        log_text += f"用户代理: {log['userAgent']}\n\n"
        
        # 添加请求信息
        if 'request' in log:
            log_text += "请求信息:\n"
            log_text += f"方法: {log['request']['method']}\n"
            log_text += f"路径: {log['request']['path']}\n\n"
            
            if 'query' in log['request'] and log['request']['query']:
                log_text += "GET参数:\n"
                for key, value in log['request']['query'].items():
                    log_text += f"  {key}: {value}\n"
                log_text += "\n"
            
            if 'body' in log['request'] and log['request']['body']:
                log_text += "POST数据:\n"
                log_text += json.dumps(log['request']['body'], indent=2, ensure_ascii=False) + "\n\n"
        
        # 添加响应信息
        if 'response' in log:
            log_text += "响应信息:\n"
            log_text += f"状态码: {log['response']['statusCode']}\n"
            log_text += f"响应大小: {log['response']['size']} bytes\n"
        
        response = app.response_class(
            response=log_text,
            status=200,
            mimetype='text/plain'
        )
        response.headers['Content-Disposition'] = f'attachment; filename=log_{log_id}.txt'
        return response

if __name__ == '__main__':
    # 确保数据目录存在
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
    
    # 启动应用，监听所有接口
    app.run(host='0.0.0.0', port=5000, debug=True)
