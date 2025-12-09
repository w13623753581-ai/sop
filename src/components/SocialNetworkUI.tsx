import React, { useState, useEffect } from 'react';
import '../App.css';
import '../styles/SocialNetworkPage.css';
import { getData, saveData } from '../services/storageService';

interface Contact {
  id: string;
  name: string;
  avatar: string;
  relationship: string;
  closeness: 1 | 2 | 3 | 4 | 5;
  lastContact: number;
  contactFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  notes: string;
  tags: string[];
  socialMedia: {
    wechat?: string;
    qq?: string;
    email?: string;
    phone?: string;
  };
  importantDates: {
    birthday?: number;
    anniversary?: number;
    other?: { name: string; date: number }[];
  };
  interactions: {
    id: string;
    type: 'message' | 'call' | 'meeting' | 'gift' | 'help';
    date: number;
    note: string;
    sentiment: 'positive' | 'neutral' | 'negative';
  }[];
}

interface SocialGroup {
  id: string;
  name: string;
  color: string;
  contacts: string[];
  description: string;
}

const SocialNetworkUI: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [groups, setGroups] = useState<SocialGroup[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'network' | 'groups'>('list');
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [networkPosition, setNetworkPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    loadContacts();
    loadGroups();
  }, []);

  // 监听来自 PageAIAssistant 的自定义事件
  useEffect(() => {
    // 处理添加新联系人
    const handleAddNewContact = () => {
      setShowForm(true);
      setEditingContact(null);
    };

    // 处理查看重要联系人
    const handleViewImportantContacts = () => {
      // 过滤出重要联系人
      const importantContacts = contacts.filter(contact => contact.closeness >= 4);
      console.log('显示重要联系人:', importantContacts);
      // 这里可以更新UI以显示重要联系人
    };

    // 处理查看最近互动
    const handleViewRecentInteractions = () => {
      // 获取最近的互动记录
      const recentInteractions = contacts.flatMap(contact => 
        contact.interactions.map(interaction => ({
          ...interaction,
          contactName: contact.name,
          contactId: contact.id
        }))
      ).sort((a, b) => b.date - a.date).slice(0, 10);
      
      console.log('显示最近互动:', recentInteractions);
      // 这里可以更新UI以显示最近互动
    };

    // 处理安排社交活动
    const handlePlanSocialActivity = () => {
      console.log('安排社交活动');
      // 这里可以显示社交活动安排面板
    };

    // 添加事件监听器
    window.addEventListener('addNewContact', handleAddNewContact);
    window.addEventListener('viewImportantContacts', handleViewImportantContacts);
    window.addEventListener('viewRecentInteractions', handleViewRecentInteractions);
    window.addEventListener('planSocialActivity', handlePlanSocialActivity);

    // 清理函数
    return () => {
      window.removeEventListener('addNewContact', handleAddNewContact);
      window.removeEventListener('viewImportantContacts', handleViewImportantContacts);
      window.removeEventListener('viewRecentInteractions', handleViewRecentInteractions);
      window.removeEventListener('planSocialActivity', handlePlanSocialActivity);
    };
  }, [contacts, setShowForm, setEditingContact]);

  const loadContacts = async () => {
    try {
      const savedContacts = await getData('socialContacts', []) as Contact[] || [];
      
      // 如果没有本地数据，初始化一些示例数据
      if (savedContacts.length === 0) {
        const initialContacts: Contact[] = [
          {
            id: '1',
            name: '张三',
            avatar: '👨',
            relationship: '大学同学',
            closeness: 4,
            lastContact: Date.now() - 2 * 24 * 60 * 60 * 1000,
            contactFrequency: 'weekly',
            notes: '大学同学，关系很好，经常一起打球',
            tags: ['大学', '运动', '朋友'],
            socialMedia: {
              wechat: 'zhangsan123',
              phone: '13800138000'
            },
            importantDates: {
              birthday: new Date('1995-03-15').getTime()
            },
            interactions: [
              {
                id: '1',
                type: 'message',
                date: Date.now() - 2 * 24 * 60 * 60 * 1000,
                note: '聊了聊最近的工作情况',
                sentiment: 'positive'
              },
              {
                id: '2',
                type: 'meeting',
                date: Date.now() - 7 * 24 * 60 * 60 * 1000,
                note: '一起打篮球',
                sentiment: 'positive'
              }
            ]
          },
          {
            id: '2',
            name: '李四',
            avatar: '👩',
            relationship: '同事',
            closeness: 3,
            lastContact: Date.now() - 1 * 24 * 60 * 60 * 1000,
            contactFrequency: 'daily',
            notes: '工作伙伴，合作项目很多',
            tags: ['工作', '项目', '同事'],
            socialMedia: {
              wechat: 'lisi_work',
              email: 'lisi@company.com'
            },
            importantDates: {
              birthday: new Date('1992-07-22').getTime()
            },
            interactions: [
              {
                id: '3',
                type: 'call',
                date: Date.now() - 1 * 24 * 60 * 60 * 1000,
                note: '讨论项目进度',
                sentiment: 'neutral'
              }
            ]
          },
          {
            id: '3',
            name: '王五',
            avatar: '👴',
            relationship: '导师',
            closeness: 5,
            lastContact: Date.now() - 30 * 24 * 60 * 60 * 1000,
            contactFrequency: 'monthly',
            notes: '人生导师，给予很多指导和建议',
            tags: ['导师', '人生指导', '长辈'],
            socialMedia: {
              wechat: 'wangwu_teacher'
            },
            importantDates: {
              birthday: new Date('1965-11-08').getTime()
            },
            interactions: [
              {
                id: '4',
                type: 'meeting',
                date: Date.now() - 30 * 24 * 60 * 60 * 1000,
                note: '请教职业发展问题',
                sentiment: 'positive'
              }
            ]
          }
        ];
        
        // 保存初始数据到本地存储
        await saveData('socialContacts', initialContacts);
        setContacts(initialContacts);
      } else {
        setContacts(savedContacts);
      }
    } catch (error) {
      console.error('加载联系人数据失败:', error);
      setContacts([]);
    }
  };

  const loadGroups = async () => {
    try {
      const savedGroups = await getData('socialGroups', []) as SocialGroup[] || [];
      
      // 如果没有本地数据，初始化一些示例数据
      if (savedGroups.length === 0) {
        const initialGroups: SocialGroup[] = [
          {
            id: '1',
            name: '大学同学',
            color: '#3b82f6',
            contacts: ['1'],
            description: '大学时期的同学和朋友'
          },
          {
            id: '2',
            name: '工作伙伴',
            color: '#10b981',
            contacts: ['2'],
            description: '工作中的同事和合作伙伴'
          },
          {
            id: '3',
            name: '人生导师',
            color: '#f59e0b',
            contacts: ['3'],
            description: '给予人生指导的导师和长辈'
          }
        ];
        
        // 保存初始数据到本地存储
        await saveData('socialGroups', initialGroups);
        setGroups(initialGroups);
      } else {
        setGroups(savedGroups);
      }
    } catch (error) {
      console.error('加载分组数据失败:', error);
      setGroups([]);
    }
  };

  const handleCreateContact = async (contactData: Omit<Contact, 'id'>) => {
    const newContact: Contact = {
      ...contactData,
      id: Date.now().toString()
    };
    
    try {
      // 保存到本地存储
      const updatedContacts = [...contacts, newContact];
      await saveData('socialContacts', updatedContacts);
      setContacts(updatedContacts);
      setShowForm(false);
    } catch (error) {
      console.error('创建联系人失败:', error);
    }
  };

  const handleUpdateContact = async (updatedContact: Contact) => {
    try {
      // 保存到本地存储
      const updatedContacts = contacts.map(contact => 
        contact.id === updatedContact.id ? updatedContact : contact
      );
      await saveData('socialContacts', updatedContacts);
      setContacts(updatedContacts);
      setEditingContact(null);
      
      if (selectedContact?.id === updatedContact.id) {
        setSelectedContact(updatedContact);
      }
    } catch (error) {
      console.error('更新联系人失败:', error);
    }
  };

  const handleDeleteContact = async (id: string) => {
    try {
      // 从本地存储删除
      const updatedContacts = contacts.filter(contact => contact.id !== id);
      await saveData('socialContacts', updatedContacts);
      setContacts(updatedContacts);
      
      if (selectedContact?.id === id) {
        setSelectedContact(null);
      }
    } catch (error) {
      console.error('删除联系人失败:', error);
    }
  };

  const handleAddInteraction = async (contactId: string, interaction: any) => {
    try {
      // 更新本地存储
      const updatedContacts = contacts.map(contact => {
        if (contact.id === contactId) {
          return {
            ...contact,
            interactions: [...contact.interactions, interaction],
            lastContact: Date.now()
          };
        }
        return contact;
      });
      await saveData('socialContacts', updatedContacts);
      setContacts(updatedContacts);
    } catch (error) {
      console.error('添加互动记录失败:', error);
    }
  };

  const filteredContacts = contacts.filter(contact => {
    if (selectedGroup !== 'all') {
      const group = groups.find(g => g.id === selectedGroup);
      if (!group || !group.contacts.includes(contact.id)) return false;
    }
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        contact.name.toLowerCase().includes(searchLower) ||
        contact.relationship.toLowerCase().includes(searchLower) ||
        contact.notes.toLowerCase().includes(searchLower) ||
        contact.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  });

  const getClosenessColor = (closeness: number) => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e'];
    return colors[closeness - 1] || '#6b7280';
  };

  const getClosenessClass = (closeness: number) => {
    if (closeness >= 4) return 'strong';
    if (closeness >= 3) return 'medium';
    return 'weak';
  };

  // 拖动事件处理函数
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - networkPosition.x,
      y: e.clientY - networkPosition.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    setNetworkPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const getDaysSinceLastContact = (lastContact: number) => {
    const days = Math.floor((Date.now() - lastContact) / (1000 * 60 * 60 * 24));
    return days;
  };

  const getContactStatus = (contact: Contact) => {
    const days = getDaysSinceLastContact(contact.lastContact);
    const frequency = contact.contactFrequency;
    
    let expectedDays = 7; // default weekly
    if (frequency === 'daily') expectedDays = 1;
    else if (frequency === 'weekly') expectedDays = 7;
    else if (frequency === 'monthly') expectedDays = 30;
    else if (frequency === 'yearly') expectedDays = 365;
    
    if (days <= expectedDays) return 'good';
    if (days <= expectedDays * 2) return 'warning';
    return 'overdue';
  };

  const renderContactCard = (contact: Contact) => {
    const status = getContactStatus(contact);
    const daysSinceContact = getDaysSinceLastContact(contact.lastContact);
    const closenessColor = getClosenessColor(contact.closeness);
    
    return (
      <div key={contact.id} className="contact-card">
        <div className="contact-header">
          <div className="contact-avatar">
            <span className="avatar-icon">{contact.avatar}</span>
            <div className="closeness-indicator" style={{ backgroundColor: closenessColor }}>
              {contact.closeness}
            </div>
          </div>
          
          <div className="contact-info">
            <h3>{contact.name}</h3>
            <p className="relationship">{contact.relationship}</p>
            <div className="contact-status">
              <span className={`status-dot ${status}`}></span>
              <span className="last-contact">
                {daysSinceContact === 0 ? '今天' : 
                 daysSinceContact === 1 ? '昨天' : 
                 `${daysSinceContact}天前`}
              </span>
            </div>
          </div>
          
          <div className="contact-actions">
            <button 
              className="contact-btn primary"
              onClick={() => setSelectedContact(contact)}
            >
              📖 详情
            </button>
            <button 
              className="contact-btn secondary"
              onClick={() => setEditingContact(contact)}
            >
              ✏️ 编辑
            </button>
            <button 
              className="contact-btn danger"
              onClick={async () => {
                const ok = window.confirm(`确认删除联系人「${contact.name}」？此操作不可撤销`);
                if (!ok) return;
                try {
                  await handleDeleteContact(contact.id);
                  alert('已删除联系人');
                } catch (e) {
                  alert('删除失败，请重试');
                }
              }}
            >
              🗑️ 删除
            </button>
          </div>
        </div>
        
        <div className="contact-tags">
          {contact.tags.map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
        
        <div className="contact-stats">
          <div className="stat">
            <span className="stat-label">互动次数</span>
            <span className="stat-value">{contact.interactions.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">亲密度</span>
            <span className="stat-value">{contact.closeness}/5</span>
          </div>
        </div>
      </div>
    );
  };

  const renderNetworkView = () => {
    return (
      <div className="network-view">
        <div 
          className="network-container"
          style={{
            transform: `translate(${networkPosition.x}px, ${networkPosition.y}px)`,
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          <div className="network-nodes">
            <div className="network-node primary" style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)'
            }}>我</div>
            {filteredContacts.map((contact, index) => {
              const angle = (index * 360) / filteredContacts.length;
              const radius = 200;
              const x = Math.cos((angle * Math.PI) / 180) * radius;
              const y = Math.sin((angle * Math.PI) / 180) * radius;
              const closenessColor = getClosenessColor(contact.closeness);
              
              // 计算节点在SVG坐标系中的位置
              const nodeX = 250 + x;
              const nodeY = 250 + y;
              
              return (
                <div 
                  key={contact.id}
                  className="network-node"
                  style={{ 
                    position: 'absolute',
                    left: `${(nodeX / 500) * 100}%`,
                    top: `${(nodeY / 500) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: closenessColor
                  }}
                  onClick={() => setSelectedContact(contact)}
                >
                  <span className="node-avatar">{contact.avatar}</span>
                  <span className="node-name">{contact.name}</span>
                  <span className="node-closeness">{contact.closeness}</span>
                </div>
              );
            })}
          </div>
          
          <svg className="network-connections" viewBox="0 0 500 500" style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%'}}>
            {filteredContacts.map((contact, index) => {
              const angle = (index * 360) / filteredContacts.length;
              const radius = 200;
              const x = Math.cos((angle * Math.PI) / 180) * radius;
              const y = Math.sin((angle * Math.PI) / 180) * radius;
              const centerX = 250;
              const centerY = 250;
              
              // 计算节点边缘位置（考虑节点尺寸）
              const nodeRadius = 30; // 节点半径（60px宽度的一半）
              const distance = Math.sqrt(x * x + y * y);
              const normalizedX = x / distance;
              const normalizedY = y / distance;
              const edgeX = centerX + x - normalizedX * nodeRadius;
              const edgeY = centerY + y - normalizedY * nodeRadius;
              
              return (
                <line
                  key={`connection-${contact.id}`}
                  className={`network-connection ${getClosenessClass(contact.closeness)}`}
                  x1={centerX}
                  y1={centerY}
                  x2={edgeX}
                  y2={edgeY}
                  strokeWidth={2}
                  opacity={0.6}
                />
              );
            })}
          </svg>
        </div>
        
        <div className="network-legend">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#22c55e' }}></div>
            <span>非常亲密 (5)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#84cc16' }}></div>
            <span>很亲密 (4)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#eab308' }}></div>
            <span>一般亲密 (3)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#f97316' }}></div>
            <span>不太亲密 (2)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#ef4444' }}></div>
            <span>疏远 (1)</span>
          </div>
        </div>
      </div>
    );
  };

  const renderGroupsView = () => {
    return (
      <div className="groups-view">
        <div className="groups-grid">
          {groups.map(group => {
            const groupContacts = contacts.filter(contact => 
              group.contacts.includes(contact.id)
            );
            
            return (
              <div key={group.id} className="group-card" style={{ borderColor: group.color }}>
                <div className="group-header">
                  <h3 style={{ color: group.color }}>{group.name}</h3>
                  <span className="group-count">{groupContacts.length} 人</span>
                </div>
                
                <p className="group-description">{group.description}</p>
                
                <div className="group-contacts">
                  {groupContacts.slice(0, 5).map(contact => (
                    <div key={contact.id} className="group-contact">
                      <span className="contact-avatar">{contact.avatar}</span>
                      <span className="contact-name">{contact.name}</span>
                    </div>
                  ))}
                  {groupContacts.length > 5 && (
                    <div className="more-contacts">
                      还有 {groupContacts.length - 5} 人...
                    </div>
                  )}
                </div>
                
                <button 
                  className="group-btn"
                  style={{ backgroundColor: group.color }}
                  onClick={() => setSelectedGroup(group.id)}
                >
                  查看详情
                </button>
              </div>
            );
          })}
        </div>
        
        <div className="group-stats">
          <div className="stat-card">
            <h4>总联系人数</h4>
            <span className="stat-number">{contacts.length}</span>
          </div>
          <div className="stat-card">
            <h4>分组数量</h4>
            <span className="stat-number">{groups.length}</span>
          </div>
          <div className="stat-card">
            <h4>平均亲密度</h4>
            <span className="stat-number">
              {contacts.length > 0 ? (contacts.reduce((sum, c) => sum + c.closeness, 0) / contacts.length).toFixed(1) : 0}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="social-network-container">
      <div className="social-header">
        <h2>👥 社交网络</h2>
        <p>管理你的人际关系，维护重要的社交联系</p>
      </div>

      <div className="social-controls">
        <div className="view-mode-selector">
          <button 
            className={`mode-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            📋 列表视图
          </button>
          <button 
            className={`mode-btn ${viewMode === 'network' ? 'active' : ''}`}
            onClick={() => setViewMode('network')}
          >🕸️ 网络视图</button>
          <button 
            className={`mode-btn ${viewMode === 'groups' ? 'active' : ''}`}
            onClick={() => setViewMode('groups')}
          >
            📁 分组视图
          </button>
        </div>
        
        <div className="filter-controls">
          <select 
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="group-select"
          >
            <option value="all">所有分组</option>
            {groups.map(group => (
              <option key={group.id} value={group.id}>{group.name}</option>
            ))}
          </select>
          
          <input
            type="text"
            placeholder="搜索联系人..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          
          <button 
            className="add-contact-btn"
            onClick={() => setShowForm(true)}
          >
            ➕ 添加联系人
          </button>
        </div>
      </div>

      <div className="social-content">
        {viewMode === 'list' && (
          <div className="contacts-grid">
            {filteredContacts.map(renderContactCard)}
          </div>
        )}
        
        {viewMode === 'network' && renderNetworkView()}
        
        {viewMode === 'groups' && renderGroupsView()}
      </div>

      {filteredContacts.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>还没有联系人</h3>
          <p>添加你的第一个联系人，开始管理你的社交网络吧！</p>
        </div>
      )}

      {/* 联系人详情模态框 */}
      {selectedContact && (
        <div className="modal-overlay">
          <div className="modal-content">
            <ContactDetail 
              contact={selectedContact}
              onClose={() => setSelectedContact(null)}
              onEdit={() => setEditingContact(selectedContact)}
              onAddInteraction={(interaction) => handleAddInteraction(selectedContact.id, interaction)}
            />
          </div>
        </div>
      )}

      {/* 联系人表单模态框 */}
      {(showForm || editingContact) && (
        <div className="modal-overlay">
          <div className="modal-content">
            <ContactForm
              initialData={editingContact}
              onSubmit={editingContact ? handleUpdateContact : handleCreateContact}
              onCancel={() => {
                setShowForm(false);
                setEditingContact(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface ContactDetailProps {
  contact: Contact;
  onClose: () => void;
  onEdit: () => void;
  onAddInteraction: (interaction: any) => void;
}

const ContactDetail: React.FC<ContactDetailProps> = ({ contact, onClose, onEdit, onAddInteraction }) => {
  const [showInteractionForm, setShowInteractionForm] = useState(false);
  
  const getClosenessColor = (closeness: number) => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e'];
    return colors[closeness - 1] || '#6b7280';
  };

  const handleAddInteraction = (interactionData: any) => {
    const newInteraction = {
      id: Date.now().toString(),
      date: Date.now(),
      ...interactionData
    };
    onAddInteraction(newInteraction);
    setShowInteractionForm(false);
  };

  return (
    <div className="contact-detail">
      <div className="detail-header">
        <div className="detail-avatar-section">
          <span className="detail-avatar">{contact.avatar}</span>
          <div className="detail-closeness" style={{ backgroundColor: getClosenessColor(contact.closeness) }}>
            亲密度: {contact.closeness}/5
          </div>
        </div>
        
        <div className="detail-info">
          <h2>{contact.name}</h2>
          <p className="detail-relationship">{contact.relationship}</p>
          <div className="detail-tags">
            {contact.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
        
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="detail-content">
        <div className="detail-section">
          <h3>📝 备注</h3>
          <p>{contact.notes}</p>
        </div>

        <div className="detail-section">
          <h3>📱 联系方式</h3>
          <div className="contact-methods">
            {contact.socialMedia.wechat && (
              <div className="contact-method">
                <span className="method-icon">💬</span>
                <span>微信: {contact.socialMedia.wechat}</span>
              </div>
            )}
            {contact.socialMedia.phone && (
              <div className="contact-method">
                <span className="method-icon">📞</span>
                <span>电话: {contact.socialMedia.phone}</span>
              </div>
            )}
            {contact.socialMedia.email && (
              <div className="contact-method">
                <span className="method-icon">📧</span>
                <span>邮箱: {contact.socialMedia.email}</span>
              </div>
            )}
            {contact.socialMedia.qq && (
              <div className="contact-method">
                <span className="method-icon">💭</span>
                <span>QQ: {contact.socialMedia.qq}</span>
              </div>
            )}
          </div>
        </div>

        {contact.importantDates.birthday && (
          <div className="detail-section">
            <h3>🎂 重要日期</h3>
            <div className="important-dates">
              <div className="date-item">
                <span className="date-label">生日:</span>
                <span>{new Date(contact.importantDates.birthday).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}

        <div className="detail-section">
          <h3>💬 互动记录</h3>
          <div className="interactions-list">
            {contact.interactions.map(interaction => (
              <div key={interaction.id} className="interaction-item">
                <div className="interaction-header">
                  <span className="interaction-type">{interaction.type}</span>
                  <span className="interaction-date">
                    {new Date(interaction.date).toLocaleDateString()}
                  </span>
                  <span className={`interaction-sentiment ${interaction.sentiment}`}>
                    {interaction.sentiment === 'positive' ? '😊' : 
                     interaction.sentiment === 'negative' ? '😞' : '😐'}
                  </span>
                </div>
                <p className="interaction-note">{interaction.note}</p>
              </div>
            ))}
          </div>
          
          {!showInteractionForm && (
            <button 
              className="add-interaction-btn"
              onClick={() => setShowInteractionForm(true)}
            >
              ➕ 添加互动
            </button>
          )}
        </div>

        {showInteractionForm && (
          <div className="interaction-form-section">
            <InteractionQuickForm
              onSubmit={handleAddInteraction}
              onCancel={() => setShowInteractionForm(false)}
            />
          </div>
        )}
      </div>

      <div className="detail-actions">
        <button className="contact-btn primary" onClick={onEdit}>
          ✏️ 编辑联系人
        </button>
      </div>
    </div>
  );
};

interface InteractionQuickFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const InteractionQuickForm: React.FC<InteractionQuickFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    type: 'message' as const,
    note: '',
    sentiment: 'neutral' as const
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="quick-interaction-form">
      <div className="form-row">
        <div className="form-group">
          <label>互动类型</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
            className="form-select"
          >
            <option value="message">消息</option>
            <option value="call">电话</option>
            <option value="meeting">见面</option>
            <option value="gift">礼物</option>
            <option value="help">帮助</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>情感倾向</label>
          <select
            value={formData.sentiment}
            onChange={(e) => setFormData(prev => ({ ...prev, sentiment: e.target.value as any }))}
            className="form-select"
          >
            <option value="positive">积极 😊</option>
            <option value="neutral">中性 😐</option>
            <option value="negative">消极 😞</option>
          </select>
        </div>
      </div>
      
      <div className="form-group">
        <label>备注</label>
        <textarea
          value={formData.note}
          onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
          placeholder="记录这次互动的详情..."
          rows={2}
          className="form-textarea"
        />
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={onCancel} className="btn-secondary">
          取消
        </button>
        <button type="submit" className="btn-primary">
          添加
        </button>
      </div>
    </form>
  );
};

interface ContactFormProps {
  initialData?: Contact | null;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const ContactForm: React.FC<ContactFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    avatar: initialData?.avatar || '👤',
    relationship: initialData?.relationship || '',
    closeness: initialData?.closeness || 3,
    contactFrequency: initialData?.contactFrequency || 'monthly',
    notes: initialData?.notes || '',
    tags: initialData?.tags?.join(', ') || '',
    wechat: initialData?.socialMedia.wechat || '',
    phone: initialData?.socialMedia.phone || '',
    email: initialData?.socialMedia.email || '',
    qq: initialData?.socialMedia.qq || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submissionData = {
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      socialMedia: {
        wechat: formData.wechat,
        phone: formData.phone,
        email: formData.email,
        qq: formData.qq
      },
      importantDates: initialData?.importantDates || {},
      interactions: initialData?.interactions || [],
      lastContact: initialData?.lastContact || Date.now(),
      id: initialData?.id || undefined
    };
    
    onSubmit(submissionData);
  };

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <div className="form-header">
        <h3>{initialData ? '编辑联系人' : '添加联系人'}</h3>
      </div>
      
      <div className="form-content">
        <div className="form-row">
          <div className="form-group">
            <label>姓名 *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="联系人姓名"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>头像</label>
            <select
              value={formData.avatar}
              onChange={(e) => setFormData(prev => ({ ...prev, avatar: e.target.value }))}
              className="form-select"
            >
              <option value="👤">👤 默认</option>
              <option value="👨">👨 男性</option>
              <option value="👩">👩 女性</option>
              <option value="👴">👴 老年男性</option>
              <option value="👵">👵 老年女性</option>
              <option value="👶">👶 儿童</option>
              <option value="👦">👦 男孩</option>
              <option value="👧">👧 女孩</option>
            </select>
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>关系 *</label>
            <input
              type="text"
              value={formData.relationship}
              onChange={(e) => setFormData(prev => ({ ...prev, relationship: e.target.value }))}
              placeholder="如：同学、同事、朋友、家人"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>亲密度</label>
            <select
              value={formData.closeness}
              onChange={(e) => setFormData(prev => ({ ...prev, closeness: parseInt(e.target.value) as any }))}
              className="form-select"
            >
              <option value={1}>1 - 疏远</option>
              <option value={2}>2 - 不太亲密</option>
              <option value={3}>3 - 一般亲密</option>
              <option value={4}>4 - 很亲密</option>
              <option value={5}>5 - 非常亲密</option>
            </select>
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>联系频率</label>
            <select
              value={formData.contactFrequency}
              onChange={(e) => setFormData(prev => ({ ...prev, contactFrequency: e.target.value as any }))}
              className="form-select"
            >
              <option value="daily">每天</option>
              <option value="weekly">每周</option>
              <option value="monthly">每月</option>
              <option value="yearly">每年</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>微信</label>
            <input
              type="text"
              value={formData.wechat}
              onChange={(e) => setFormData(prev => ({ ...prev, wechat: e.target.value }))}
              placeholder="微信号"
              className="form-input"
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>电话</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="电话号码"
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>邮箱</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="邮箱地址"
              className="form-input"
            />
          </div>
        </div>
        
        <div className="form-group">
          <label>QQ</label>
          <input
            type="text"
            value={formData.qq}
            onChange={(e) => setFormData(prev => ({ ...prev, qq: e.target.value }))}
            placeholder="QQ号"
            className="form-input"
          />
        </div>
        
        <div className="form-group">
          <label>标签</label>
          <input
            type="text"
            value={formData.tags}
            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
            placeholder="用逗号分隔多个标签"
            className="form-input"
          />
        </div>
        
        <div className="form-group">
          <label>备注</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="关于这个联系人的备注信息"
            rows={3}
            className="form-textarea"
          />
        </div>
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={onCancel} className="btn-secondary">
          取消
        </button>
        <button type="submit" className="btn-primary">
          {initialData ? '更新联系人' : '添加联系人'}
        </button>
      </div>
    </form>
  );
};

export default SocialNetworkUI;