import React, { useState, useEffect, useRef } from 'react';
import './PageAgentControlPanel.css';
import { pageAgentService } from '../services/PageAgentService';

const PageAgentControlPanel: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true); // 默认显示
  const [command, setCommand] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [results, setResults] = useState<Array<{ command: string; result: any; error?: string }>>([]);
  
  // 拖动相关状态
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  // 执行自然语言命令
  const executeCommand = async () => {
    if (!command.trim() || isExecuting) return;
    
    setIsExecuting(true);
    
    try {
      const result = await pageAgentService.execute(command);
      
      setResults(prev => [
        { 
          command, 
          result: result.result, 
          error: result.error 
        }, 
        ...prev
      ]);
      
      // 清空输入框
      setCommand('');
    } catch (error) {
      setResults(prev => [
        { 
          command, 
          result: null, 
          error: error instanceof Error ? error.message : String(error) 
        }, 
        ...prev
      ]);
    } finally {
      setIsExecuting(false);
    }
  };

  // 处理键盘事件，按下Enter键执行命令
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isExecuting) {
      executeCommand();
    }
  };

  // 拖动开始
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  // 拖动中
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      // 添加事件冒泡阻止，避免影响其他组件
      e.stopPropagation();
      
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      
      // 限制窗口在视口内
      const maxX = window.innerWidth - (windowRef.current?.offsetWidth || 400);
      const maxY = window.innerHeight - (windowRef.current?.offsetHeight || 300);
      
      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    };

    const handleMouseUp = (e: MouseEvent) => {
      e.stopPropagation();
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseup', handleMouseUp, { passive: true });
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  // 清空结果
  const clearResults = () => {
    setResults([]);
  };

  return (
    <div 
      ref={windowRef}
      className={`page-agent-control-panel ${isVisible ? 'visible' : 'hidden'} ${isDragging ? 'dragging' : ''}`}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`
      }}
    >
      <div 
        className="panel-header"
        onMouseDown={handleMouseDown}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <h3>🤖 PageAgent 控制面板</h3>
        <div className="panel-controls">
          <button 
            onClick={() => setIsVisible(!isVisible)} 
            className="control-button toggle"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {isVisible ? '隐藏' : '显示'}
          </button>
        </div>
      </div>
      
      {isVisible && (
        <div className="panel-content">
          <div className="command-input-section">
            <div className="input-container">
              <input
                type="text"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入自然语言命令，例如：点击登录按钮，滚动到页面底部..."
                className="command-input"
                disabled={isExecuting}
              />
              <button
                onClick={executeCommand}
                className="execute-button"
                disabled={isExecuting || !command.trim()}
              >
                {isExecuting ? '执行中...' : '执行'}
              </button>
            </div>
          </div>
          
          <div className="results-section">
            <div className="results-header">
              <h4>执行结果</h4>
              <button 
                onClick={clearResults} 
                className="control-button clear"
              >
                清空
              </button>
            </div>
            <div className="results-content">
              {results.length === 0 ? (
                <div className="no-results">暂无执行结果</div>
              ) : (
                <div className="results-list">
                  {results.map((item, index) => (
                    <div key={index} className={`result-item ${item.error ? 'error' : 'success'}`}>
                      <div className="result-command">
                        <strong>命令:</strong> {item.command}
                      </div>
                      {item.error ? (
                        <div className="result-error">
                          <strong>错误:</strong> {item.error}
                        </div>
                      ) : (
                        <div className="result-output">
                          <strong>结果:</strong>
                          <pre>{JSON.stringify(item.result, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageAgentControlPanel;
