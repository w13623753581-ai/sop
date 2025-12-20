import React, { useState, useEffect } from 'react';
import { Account, Transaction, Asset } from '../types';
import {
  generateFinancialAnalysis,
  TimeRange,
  FinancialAnalysisData,
  analyzeWithAI
} from '../services/financialAnalysisService';
import {
  TrendLineChart,
  AreaChartComponent,
  BarChartComponent,
  PieChartComponent
} from '../components/charts/ChartTypes';
import ImportExportButton from '../components/import-export/ImportExportButton';
import ImportModal from '../components/import-export/ImportModal';
import ExportModal from '../components/import-export/ExportModal';
import { dataManager } from '../core/data/DataManager';
import { FileFormat } from '../components/import-export/ImportExportButton';
import ResetButton from '../components/common/ResetButton';
import {
  Tabs,
  Button,
  Card,
  Table,
  Tag
} from 'antd';
import { useFinanceStore } from '../store/financeStore';
import { AccountForm, TransactionForm, AssetForm } from '../components/financial/FinancialForms';
import './FinanceHubPage.css';

const FinanceHubPage: React.FC = () => {
  // 使用Zustand store管理财务数据
  const {
    accounts,
    transactions,
    assets,
    addAccount,
    updateAccount,
    deleteAccount,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addAsset,
    updateAsset,
    deleteAsset,
    initializeData,
    resetAllData
  } = useFinanceStore();
  
  // 财务分析数据
  const [financialAnalysisData, setFinancialAnalysisData] = useState<FinancialAnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  
  // AI分析数据
  interface AIAnalysisData {
    aiInsights: Array<{
      id: string;
      title: string;
      description: string;
      confidence: number;
    }>;
    aiRecommendations: Array<{
      id: string;
      title: string;
      description: string;
      potentialSavings?: number;
      potentialBenefit?: number;
      implementationDifficulty: 'easy' | 'medium' | 'hard';
    }>;
  }
  const [aiAnalysisData, setAIAnalysisData] = useState<AIAnalysisData | null>(null);
  const [aiLoading, setAILoading] = useState(false);
  
  // 标签页状态
  const [activeTab, setActiveTab] = useState<string>('financial');
  
  // 表单状态（财务管理）
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showAssetForm, setShowAssetForm] = useState(false);
  
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  
  // 导入导出相关状态
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedImportFormat, setSelectedImportFormat] = useState<FileFormat>('json');
  const [selectedExportFormat, setSelectedExportFormat] = useState<FileFormat>('json');
  const [dataTypes, setDataTypes] = useState<string[]>(['financialAccounts', 'financialTransactions', 'assets']);
  const [dataStats, setDataStats] = useState<Record<string, number>>({});
  
  // 初始化数据
  useEffect(() => {
    initializeData();
  }, []);
  
  // 更新数据统计
  useEffect(() => {
    setDataStats({
      financialAccounts: accounts.length,
      financialTransactions: transactions.length,
      assets: assets.length
    });
  }, [accounts, transactions, assets]);
  
  // 处理导入按钮点击
  const handleImportClick = (format: FileFormat) => {
    setSelectedImportFormat(format);
    setImportModalOpen(true);
  };
  
  // 处理导出按钮点击
  const handleExportClick = (format: FileFormat) => {
    setSelectedExportFormat(format);
    setExportModalOpen(true);
  };
  
  // 处理导入完成
  const handleImportComplete = async (result: any) => {
    console.log('财务数据导入完成:', result);
    // 重新初始化数据以获取最新导入的数据
    await initializeData();
  };
  
  // 处理导入
  const handleImport = async (fileContent: string | ArrayBuffer, format: FileFormat, options: any) => {
    return await dataManager.importData(fileContent, format, {
      mode: options.mode,
      validate: options.validate,
      skipExisting: options.skipExisting,
      progressCallback: options.progressCallback
    });
  };
  
  // 处理导出
  const handleExport = async (options: any) => {
    return await dataManager.exportData({
      types: options.types,
      format: options.format,
      scope: options.scope,
      progressCallback: options.progressCallback
    });
  };

  // 生成财务分析数据
  useEffect(() => {
    const generateAnalysis = async () => {
      if (activeTab === 'analytics') {
        setLoading(true);
        try {
          const analysisData = await generateFinancialAnalysis(timeRange);
          setFinancialAnalysisData(analysisData);
          setAIAnalysisData(null);
        } catch (error) {
          console.error('生成财务分析数据失败:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    
    generateAnalysis();
  }, [activeTab, timeRange]);

  // 生成AI分析数据
  useEffect(() => {
    const generateAIAnalysis = async () => {
      if (financialAnalysisData) {
        setAILoading(true);
        try {
          const aiData = await analyzeWithAI(financialAnalysisData);
          // 确保implementationDifficulty是正确的类型
          const processedAIData = {
            ...aiData,
            aiRecommendations: aiData.aiRecommendations.map(rec => ({
              ...rec,
              implementationDifficulty: rec.implementationDifficulty as 'easy' | 'medium' | 'hard'
            }))
          };
          setAIAnalysisData(processedAIData);
        } catch (error) {
          console.error('生成AI分析数据失败:', error);
        } finally {
          setAILoading(false);
        }
      }
    };
    
    generateAIAnalysis();
  }, [financialAnalysisData]);
  
  // 计算财务概览数据
  const calculateFinancialOverview = () => {
    // 计算财务账户总余额
    const financialBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    // 计算资产总金额
    const assetTotal = assets.reduce((sum, asset) => sum + asset.amount, 0);
    
    // 计算总资产（财务账户 + 资产）
    const totalAssets = financialBalance + assetTotal;
    
    // 计算本月收入
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyIncome = transactions
      .filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear && t.nature === 'income';
      })
      .reduce((sum, t) => sum + t.amount, 0);
    
    // 计算本月支出
    const monthlyExpense = transactions
      .filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear && t.nature === 'expense';
      })
      .reduce((sum, t) => sum + t.amount, 0);
    
    // 计算本月结余
    const monthlyBalance = monthlyIncome - monthlyExpense;
    
    // 计算总收益
    const totalYield = assets.reduce((sum, asset) => sum + (asset.amount * asset.yieldRate / 100), 0);
    
    return {
      totalAssets,
      financialBalance,
      assetTotal,
      monthlyIncome,
      monthlyExpense,
      monthlyBalance,
      totalYield
    };
  };
  
  const { totalAssets, financialBalance, assetTotal, monthlyIncome, monthlyExpense, monthlyBalance, totalYield } = calculateFinancialOverview();
  
  // ========== 财务管理功能 ==========
  
  // 创建新账户
  const createNewAccount = (): Account => ({
    id: `account-${Date.now()}`,
    name: '',
    type: 'cash',
    balance: 0,
    lastUpdated: Date.now(),
    createdAt: Date.now()
  });
  
  // 创建新交易
  const createNewTransaction = (): Transaction => ({
    id: `transaction-${Date.now()}`,
    date: Date.now(),
    name: '',
    amount: 0,
    category: '',
    nature: 'expense',
    accountId: accounts[0]?.id || '',
    notes: '',
    tags: [],
    createdAt: Date.now()
  });
  
  // 保存账户
  const saveAccount = async (account: Account) => {
    if (accounts.some(a => a.id === account.id)) {
      updateAccount(account);
    } else {
      addAccount(account);
    }
    setSelectedAccount(null);
    setShowAccountForm(false);
  };
  
  // 更新账户字段
  const updateAccountField = (field: keyof Account, value: Account[keyof Account]) => {
    if (selectedAccount) {
      setSelectedAccount(prev => {
        if (!prev) return null;
        return {
          ...prev,
          [field]: value
        };
      });
    }
  };
  
  // 更新交易字段
  const updateTransactionField = (field: keyof Transaction, value: Transaction[keyof Transaction]) => {
    if (selectedTransaction) {
      setSelectedTransaction(prev => {
        if (!prev) return null;
        return {
          ...prev,
          [field]: value
        };
      });
    }
  };
  
  // 保存交易
  const saveTransaction = async (transaction: Transaction) => {
    if (transactions.some(t => t.id === transaction.id)) {
      updateTransaction(transaction);
    } else {
      addTransaction(transaction);
    }
    setSelectedTransaction(null);
    setShowTransactionForm(false);
  };
  
  // ========== 资产管理功能 ==========
  
  // 处理资产保存
  const handleAssetSave = (asset: Asset) => {
    if (asset.id) {
      updateAsset(asset);
    } else {
      const newAsset: Asset = {
        ...asset,
        id: crypto.randomUUID(),
        lastUpdate: Date.now()
      };
      addAsset(newAsset);
    }
    setShowAssetForm(false);
    setSelectedAsset(null);
  };

  // 删除资产
  const handleDeleteAsset = async (id: string) => {
    deleteAsset(id);
  };

  // 编辑资产
  const handleEditAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowAssetForm(true);
  };

  // 添加资产
  const handleAddAsset = () => {
    setSelectedAsset(null);
    setShowAssetForm(true);
  };
  
  return (
    <div className="finance-hub-page">
      <div className="page-header">
        <h1>财务中心</h1>
        <p>统一管理您的财务和资产</p>
        <div className="mt-4 flex gap-2">
          <ImportExportButton
            operations={['import', 'export']}
            formats={['json', 'csv', 'excel']}
            onImport={handleImportClick}
            onExport={handleExportClick}
            buttonText="财务数据管理"
            className=""
          />
          <ResetButton
            onReset={resetAllData}
            confirmMessage="确定要重置所有财务数据吗？此操作不可撤销。"
            successMessage="财务数据重置成功"
            errorMessage="财务数据重置失败"
          />
        </div>
      </div>
      
      <div className="page-content">
        {/* 统一概览卡片 */}
        <div className="overview-cards">
          <div className="overview-card total-assets">
            <div className="card-header">
              <h3>总资产</h3>
              <span className="card-icon">💰</span>
            </div>
            <div className="card-value">¥{totalAssets.toFixed(2)}</div>
            <div className="card-subtext">
              财务账户: ¥{financialBalance.toFixed(2)} | 资产: ¥{assetTotal.toFixed(2)}
            </div>
          </div>
          
          <div className="overview-card monthly-income">
            <div className="card-header">
              <h3>本月收入</h3>
              <span className="card-icon">📈</span>
            </div>
            <div className="card-value">¥{monthlyIncome.toFixed(2)}</div>
          </div>
          
          <div className="overview-card monthly-expense">
            <div className="card-header">
              <h3>本月支出</h3>
              <span className="card-icon">📉</span>
            </div>
            <div className="card-value">¥{monthlyExpense.toFixed(2)}</div>
          </div>
          
          <div className="overview-card total-yield">
            <div className="card-header">
              <h3>总收益</h3>
              <span className="card-icon">💹</span>
            </div>
            <div className="card-value">¥{totalYield.toFixed(2)}</div>
          </div>
          
          <div className="overview-card monthly-balance">
            <div className="card-header">
              <h3>本月结余</h3>
              <span className="card-icon">💸</span>
            </div>
            <div className={`card-value ${monthlyBalance >= 0 ? 'positive' : 'negative'}`}>
              ¥{monthlyBalance.toFixed(2)}
            </div>
          </div>
        </div>
        
        {/* 使用Ant Design的Tabs组件替换自定义标签页 */}
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={[
            {
              key: 'financial',
              label: '财务管理',
              children: (
                <div className="financial-tab">
                  {/* 账户管理 */}
                  <div className="financial-section">
                    <div className="section-header">
                      <h2>账户管理</h2>
                      <Button 
                        type="primary"
                        onClick={() => {
                          setSelectedAccount(createNewAccount());
                          setShowAccountForm(true);
                        }}
                      >
                        新建账户
                      </Button>
                    </div>
                    
                    <div className="accounts-list">
                      {accounts.length === 0 ? (
                        <div className="empty-state">
                          <h3>暂无账户</h3>
                          <p>点击右上角按钮开始创建第一个账户</p>
                        </div>
                      ) : (
                        accounts.map(account => (
                          <Card key={account.id} className="account-card">
                            <div className="account-header">
                              <div className="account-info">
                                <h3>{account.name}</h3>
                                <div className="account-type">
                                  {account.type === 'yunshanfu' && '云闪付'}
                                  {account.type === 'alipay' && '支付宝'}
                                  {account.type === 'wechat' && '微信'}
                                  {account.type === 'bank' && '银行卡'}
                                  {account.type === 'cash' && '现金'}
                                  {account.type === 'other' && '其他'}
                                </div>
                              </div>
                              <div className="account-balance">
                                ¥{account.balance.toFixed(2)}
                              </div>
                            </div>
                            
                            <div className="account-meta">
                              <span className="last-updated">
                                最后更新: {new Date(account.lastUpdated).toLocaleString()}
                              </span>
                            </div>
                            
                            <div className="account-actions">
                              <Button 
                                type="default" 
                                onClick={() => {
                                  setSelectedAccount(account);
                                  setShowAccountForm(true);
                                }}
                              >
                                编辑
                              </Button>
                              <Button 
                                type="danger" 
                                onClick={() => deleteAccount(account.id)}
                              >
                                删除
                              </Button>
                            </div>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>
                  
                  {/* 交易记录 */}
                  <div className="financial-section">
                    <div className="section-header">
                      <h2>交易记录</h2>
                      <Button 
                        type="primary"
                        onClick={() => {
                          setSelectedTransaction(createNewTransaction());
                          setShowTransactionForm(true);
                        }}
                      >
                        新建交易
                      </Button>
                    </div>
                    
                    <div className="transactions-list">
                      {transactions.length === 0 ? (
                        <div className="empty-state">
                          <h3>暂无交易记录</h3>
                          <p>点击右上角按钮开始添加第一条交易记录</p>
                        </div>
                      ) : (
                        <div className="transactions-table-container">
                          <Table 
                            dataSource={transactions.sort((a, b) => b.date - a.date)}
                            rowKey="id"
                            columns={[
                              {
                                title: '日期',
                                dataIndex: 'date',
                                render: (date: number) => new Date(date).toLocaleDateString()
                              },
                              {
                                title: '账户',
                                dataIndex: 'accountId',
                                render: (accountId: string) => {
                                  const account = accounts.find(a => a.id === accountId);
                                  return account?.name || '未知账户';
                                }
                              },
                              {
                                title: '名称',
                                dataIndex: 'name'
                              },
                              {
                                title: '类别',
                                dataIndex: 'category'
                              },
                              {
                                title: '金额',
                                dataIndex: 'amount',
                                render: (amount: number, record: Transaction) => (
                                  <span className={record.nature === 'income' ? 'income' : 'expense'}>
                                    {record.nature === 'income' ? '+' : '-'}¥{amount.toFixed(2)}
                                  </span>
                                )
                              },
                              {
                                title: '备注',
                                dataIndex: 'notes'
                              },
                              {
                                title: '操作',
                                render: (_, record: Transaction) => (
                                  <div className="actions-column">
                                    <Button 
                                      size="small" 
                                      type="default" 
                                      onClick={() => {
                                        setSelectedTransaction(record);
                                        setShowTransactionForm(true);
                                      }}
                                    >
                                      编辑
                                    </Button>
                                    <Button 
                                      size="small" 
                                      type="danger" 
                                      onClick={() => deleteTransaction(record.id, record.accountId)}
                                    >
                                      删除
                                    </Button>
                                  </div>
                                )
                              }
                            ]}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            },
            {
              key: 'asset',
              label: '资产管理',
              children: (
                <div className="asset-tab">
                  <div className="action-bar">
                    <Button type="primary" onClick={handleAddAsset}>
                      添加资产
                    </Button>
                  </div>

                  <div className="assets-grid">
                    {assets.map(asset => (
                      <Card key={asset.id} className="asset-card">
                        <div className="asset-header">
                          <h3>{asset.name}</h3>
                          <div className="asset-type-badge" data-type={asset.type}>
                            {asset.type}
                          </div>
                        </div>
                        
                        <div className="asset-details">
                          <div className="detail-item">
                            <span className="detail-label">金额:</span>
                            <span className="detail-value">¥{asset.amount.toLocaleString()}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">收益率:</span>
                            <span className="detail-value">{asset.yieldRate}%</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">购买日期:</span>
                            <span className="detail-value">{new Date(asset.purchaseDate).toLocaleDateString()}</span>
                          </div>
                          {asset.tags.length > 0 && (
                            <div className="detail-item">
                              <span className="detail-label">标签:</span>
                              <div className="tags-container">
                                {asset.tags.map((tag, index) => (
                                  <Tag key={index}>{tag}</Tag>
                                ))}
                              </div>
                            </div>
                          )}
                          {asset.notes && (
                            <div className="detail-item">
                              <span className="detail-label">备注:</span>
                              <span className="detail-value">{asset.notes}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="asset-actions">
                          <Button 
                            type="default" 
                            onClick={() => handleEditAsset(asset)}
                          >
                            编辑
                          </Button>
                          <Button 
                            type="danger" 
                            onClick={() => handleDeleteAsset(asset.id)}
                          >
                            删除
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )
            },
            {
              key: 'bills',
              label: '账单记录',
              children: (
                <div className="bills-tab">
                  <div className="financial-section">
                    <div className="section-header">
                      <h2>账单记录</h2>
                      <Button 
                        type="primary"
                        onClick={() => {
                          setSelectedTransaction(createNewTransaction());
                          setShowTransactionForm(true);
                        }}
                      >
                        新建账单
                      </Button>
                    </div>
                    
                    <div className="transactions-list">
                      {transactions.length === 0 ? (
                        <div className="empty-state">
                          <h3>暂无账单记录</h3>
                          <p>点击右上角按钮开始添加第一条账单记录</p>
                        </div>
                      ) : (
                        <div className="transactions-table-container">
                          <Table 
                            dataSource={transactions.sort((a, b) => b.date - a.date)}
                            rowKey="id"
                            columns={[
                              {
                                title: '日期',
                                dataIndex: 'date',
                                render: (date: number) => new Date(date).toLocaleDateString()
                              },
                              {
                                title: '账户',
                                dataIndex: 'accountId',
                                render: (accountId: string) => {
                                  const account = accounts.find(a => a.id === accountId);
                                  return account?.name || '未知账户';
                                }
                              },
                              {
                                title: '名称',
                                dataIndex: 'name'
                              },
                              {
                                title: '类别',
                                dataIndex: 'category'
                              },
                              {
                                title: '金额',
                                dataIndex: 'amount',
                                render: (amount: number, record: Transaction) => (
                                  <span className={record.nature === 'income' ? 'income' : 'expense'}>
                                    {record.nature === 'income' ? '+' : '-'}¥{amount.toFixed(2)}
                                  </span>
                                )
                              },
                              {
                                title: '类型',
                                dataIndex: 'nature',
                                render: (nature: string) => nature === 'income' ? '收入' : '支出'
                              },
                              {
                                title: '备注',
                                dataIndex: 'notes'
                              },
                              {
                                title: '操作',
                                render: (_, record: Transaction) => (
                                  <div className="actions-column">
                                    <Button 
                                      size="small" 
                                      type="default" 
                                      onClick={() => {
                                        setSelectedTransaction(record);
                                        setShowTransactionForm(true);
                                      }}
                                    >
                                      编辑
                                    </Button>
                                    <Button 
                                      size="small" 
                                      type="danger" 
                                      onClick={() => deleteTransaction(record.id, record.accountId)}
                                    >
                                      删除
                                    </Button>
                                  </div>
                                )
                              }
                            ]}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            },
            {
              key: 'analytics',
              label: '数据分析',
              children: (
                <div className="analytics-tab">
                  <div className="analytics-header">
                    <h2>财务数据分析</h2>
                    <div className="time-range-selector">
                      <label>时间范围：</label>
                      <select 
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value as TimeRange)}
                        style={{ width: 120, marginLeft: 8, padding: 4 }}
                      >
                        <option value="week">本周</option>
                        <option value="month">本月</option>
                        <option value="quarter">本季度</option>
                        <option value="year">本年</option>
                      </select>
                    </div>
                  </div>
                  
                  {loading ? (
                    <div className="loading-state">
                      <p>正在生成分析数据...</p>
                    </div>
                  ) : financialAnalysisData ? (
                    <>
                      {/* 财务概览卡片 */}
                      <div className="overview-cards">
                        <Card className="overview-card total-income">
                          <div className="card-header">
                            <h3>总收入</h3>
                            <span className="card-icon">💰</span>
                          </div>
                          <div className="card-value">¥{financialAnalysisData.totalIncome.toFixed(2)}</div>
                        </Card>
                        <Card className="overview-card total-expense">
                          <div className="card-header">
                            <h3>总支出</h3>
                            <span className="card-icon">💸</span>
                          </div>
                          <div className="card-value">¥{financialAnalysisData.totalExpense.toFixed(2)}</div>
                        </Card>
                        <Card className={`overview-card net-income ${financialAnalysisData.netIncome >= 0 ? 'positive' : 'negative'}`}>
                          <div className="card-header">
                            <h3>净收入</h3>
                            <span className="card-icon">📊</span>
                          </div>
                          <div className="card-value">¥{financialAnalysisData.netIncome.toFixed(2)}</div>
                        </Card>
                        <Card className="overview-card savings-rate">
                          <div className="card-header">
                            <h3>储蓄率</h3>
                            <span className="card-icon">📈</span>
                          </div>
                          <div className="card-value">{financialAnalysisData.savingsRate.toFixed(2)}%</div>
                        </Card>
                        <Card className="overview-card health-score">
                          <div className="card-header">
                            <h3>财务健康分数</h3>
                            <span className="card-icon">🏥</span>
                          </div>
                          <div className="card-value">{financialAnalysisData.financialHealthScore}/100</div>
                        </Card>
                      </div>
                      
                      {/* 趋势图表部分 */}
                      <div className="charts-section">
                        <h3>趋势分析</h3>
                        <div className="charts-grid">
                          <div className="chart-item">
                            <TrendLineChart 
                              data={financialAnalysisData.incomeTrend.map(item => ({ date: item.date, value: item.value }))}
                              title="收入趋势"
                              color="#10B981"
                            />
                          </div>
                          <div className="chart-item">
                            <TrendLineChart 
                              data={financialAnalysisData.expenseTrend.map(item => ({ date: item.date, value: item.value }))}
                              title="支出趋势"
                              color="#EF4444"
                            />
                          </div>
                          <div className="chart-item full-width">
                            <AreaChartComponent 
                              data={financialAnalysisData.balanceTrend.map(item => ({ date: item.date, value: item.value }))}
                              title="余额趋势"
                              color="#3B82F6"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* 统计图表部分 */}
                      <div className="charts-section">
                        <h3>统计分析</h3>
                        <div className="charts-grid">
                          <div className="chart-item">
                            <PieChartComponent 
                              data={financialAnalysisData.expenseByCategory.map(item => ({ name: item.name, value: item.value }))}
                              title="支出分类统计"
                            />
                          </div>
                          <div className="chart-item">
                            <PieChartComponent 
                              data={financialAnalysisData.incomeByCategory.map(item => ({ name: item.name, value: item.value }))}
                              title="收入分类统计"
                            />
                          </div>
                          <div className="chart-item">
                            <PieChartComponent 
                              data={financialAnalysisData.assetsByType.map(item => ({ name: item.name, value: item.value }))}
                              title="资产类型分布"
                            />
                          </div>
                          <div className="chart-item full-width">
                            <BarChartComponent 
                              data={financialAnalysisData.expenseByCategory.map(item => ({ name: item.name, value: item.value }))}
                              title="支出分类对比"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* 预测图表部分 */}
                      {financialAnalysisData.incomePrediction.length > 0 && (
                        <div className="charts-section">
                          <h3>预测分析</h3>
                          <div className="charts-grid">
                            <div className="chart-item">
                              <TrendLineChart 
                                data={financialAnalysisData.incomePrediction
                                  .filter(item => item.actual !== undefined)
                                  .map(item => ({ date: item.date, value: item.actual! }))}
                                title="收入预测"
                                color="#10B981"
                                showPrediction
                                predictionData={financialAnalysisData.incomePrediction
                                  .filter(item => item.actual === undefined)
                                  .map(item => ({ date: item.date, value: item.predicted }))}
                              />
                            </div>
                            <div className="chart-item">
                              <TrendLineChart 
                                data={financialAnalysisData.expensePrediction
                                  .filter(item => item.actual !== undefined)
                                  .map(item => ({ date: item.date, value: item.actual! }))}
                                title="支出预测"
                                color="#EF4444"
                                showPrediction
                                predictionData={financialAnalysisData.expensePrediction
                                  .filter(item => item.actual === undefined)
                                  .map(item => ({ date: item.date, value: item.predicted }))}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* 财务健康指标 */}
                      <div className="charts-section">
                        <h3>财务健康指标</h3>
                        <div className="health-indicators-grid">
                          {financialAnalysisData.healthIndicators.map((indicator, index) => (
                            <Card key={index} className={`health-indicator ${indicator.status}`}>
                              <div className="indicator-header">
                                <h4>{indicator.name}</h4>
                                <div className="indicator-status">
                                  {indicator.status === 'excellent' && '优秀'}
                                  {indicator.status === 'good' && '良好'}
                                  {indicator.status === 'average' && '一般'}
                                  {indicator.status === 'poor' && '较差'}
                                </div>
                              </div>
                              <div className="indicator-value">
                                <span className="current-value">{indicator.value.toFixed(2)}</span>
                                <span className="target-value">/ {indicator.target}</span>
                              </div>
                              <div className="indicator-description">
                                {indicator.description}
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                      
                      {/* 财务建议 */}
                      <div className="charts-section">
                        <h3>财务建议</h3>
                        <div className="recommendations-list">
                          {financialAnalysisData.financialRecommendations.map(recommendation => (
                            <Card key={recommendation.id} className={`recommendation-item ${recommendation.priority}`}>
                              <div className="recommendation-header">
                                <h4>{recommendation.title}</h4>
                                <div className="recommendation-meta">
                                  <Tag color={recommendation.priority === 'high' ? 'red' : recommendation.priority === 'medium' ? 'orange' : 'green'}>
                                    {recommendation.priority === 'high' && '高优先级'}
                                    {recommendation.priority === 'medium' && '中优先级'}
                                    {recommendation.priority === 'low' && '低优先级'}
                                  </Tag>
                                  <Tag color={recommendation.impact === 'high' ? 'red' : recommendation.impact === 'medium' ? 'orange' : 'green'}>
                                    {recommendation.impact === 'high' && '高影响'}
                                    {recommendation.impact === 'medium' && '中影响'}
                                    {recommendation.impact === 'low' && '低影响'}
                                  </Tag>
                                </div>
                              </div>
                              <div className="recommendation-description">
                                {recommendation.description}
                              </div>
                              <div className="recommendation-steps">
                                <h5>行动步骤：</h5>
                                <ul>
                                  {recommendation.actionableSteps.map((step, index) => (
                                    <li key={index}>{step}</li>
                                  ))}
                                </ul>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                      
                      {/* AI分析结果 */}
                      <div className="charts-section">
                        <h3>AI财务分析</h3>
                        {aiLoading ? (
                          <div className="loading-state">
                            <p>正在生成AI分析...</p>
                          </div>
                        ) : aiAnalysisData ? (
                          <>
                            {/* AI洞察 */}
                            <div className="ai-insights">
                              <h4>AI洞察</h4>
                              <div className="insights-list">
                                {aiAnalysisData.aiInsights.map((insight) => (
                                  <Card key={insight.id} className="insight-item">
                                    <div className="insight-header">
                                      <h5>{insight.title}</h5>
                                      <div className="insight-confidence">
                                        置信度: {Math.round(insight.confidence * 100)}%
                                      </div>
                                    </div>
                                    <div className="insight-description">
                                      {insight.description}
                                    </div>
                                  </Card>
                                ))}
                              </div>
                            </div>
                            
                            {/* AI建议 */}
                            <div className="ai-recommendations">
                              <h4>AI建议</h4>
                              <div className="recommendations-list">
                                {aiAnalysisData.aiRecommendations.map((recommendation) => (
                                  <Card key={recommendation.id} className="recommendation-item medium">
                                    <div className="recommendation-header">
                                      <h5>{recommendation.title}</h5>
                                      <div className="recommendation-meta">
                                        <Tag color={recommendation.implementationDifficulty === 'easy' ? 'green' : recommendation.implementationDifficulty === 'medium' ? 'orange' : 'red'}>
                                          难度: {recommendation.implementationDifficulty === 'easy' && '简单'}
                                          {recommendation.implementationDifficulty === 'medium' && '中等'}
                                          {recommendation.implementationDifficulty === 'hard' && '困难'}
                                        </Tag>
                                      </div>
                                    </div>
                                    <div className="recommendation-description">
                                      {recommendation.description}
                                    </div>
                                    {recommendation.potentialSavings !== undefined && (
                                      <div className="recommendation-benefit">
                                        预计节省: ¥{recommendation.potentialSavings}
                                      </div>
                                    )}
                                    {recommendation.potentialBenefit !== undefined && (
                                      <div className="recommendation-benefit">
                                        预计收益: {recommendation.potentialBenefit * 100}%
                                      </div>
                                    )}
                                  </Card>
                                ))}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="empty-state">
                            <p>暂无AI分析数据</p>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="empty-state">
                      <h3>暂无分析数据</h3>
                      <p>请先添加一些交易记录，然后再查看分析数据</p>
                    </div>
                  )}
                </div>
              )
            }
          ]}
        />
      </div>
      
      {/* 使用Formik表单组件替换自定义账户表单模态框 */}
      <AccountForm
        isOpen={showAccountForm}
        onClose={() => setShowAccountForm(false)}
        initialValues={selectedAccount as Account}
        onSubmit={saveAccount}
      />
      
      {/* 使用Formik表单组件替换自定义交易表单模态框 */}
      <TransactionForm
        isOpen={showTransactionForm}
        onClose={() => setShowTransactionForm(false)}
        initialValues={selectedTransaction as Transaction}
        onSubmit={saveTransaction}
        accounts={accounts}
      />
      
      {/* 使用Formik表单组件替换自定义资产表单模态框 */}
      <AssetForm
        isOpen={showAssetForm}
        onClose={() => setShowAssetForm(false)}
        initialValues={selectedAsset as Asset}
        onSubmit={handleAssetSave}
      />
      
      {/* 导入模态框 */}
      <ImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        format={selectedImportFormat}
        onImportComplete={handleImportComplete}
        onImport={handleImport}
        dataType="financial"
      />
      
      {/* 导出模态框 */}
      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        defaultFormat={selectedExportFormat}
        dataTypes={dataTypes}
        onExport={handleExport}
        dataStats={dataStats}
        dataTypeLabels={{
          financialAccounts: '财务账户',
          financialTransactions: '交易记录',
          assets: '资产数据'
        }}
      />
    </div>
  );
};

export default FinanceHubPage;