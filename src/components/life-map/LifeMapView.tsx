import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 定义人生事件接口
interface LifeEvent {
  id: string;
  title: string;
  description: string;
  date: number;
  category: 'personal' | 'career' | 'health' | 'relationship' | 'education' | 'travel';
  importance: 1 | 2 | 3 | 4 | 5;
  status: 'completed' | 'in-progress' | 'planned' | 'cancelled';
  location?: string;
  people?: string[];
  tags: string[];
  memories: string[];
  photos: string[];
  emotions: string[];
  lessons: string[];
  // 添加坐标信息
  coordinates?: [number, number];
}

// 分类颜色映射
const categoryColors: Record<string, string> = {
  personal: '#3b82f6',
  career: '#10b981',
  health: '#ef4444',
  relationship: '#f59e0b',
  education: '#8b5cf6',
  travel: '#06b6d4'
};

// 自定义标记图标
const createCustomIcon = (category: string, importance: number) => {
  const color = categoryColors[category] || '#6b7280';
  const size = 24 + (importance - 1) * 4;
  
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="width: ${size}px; height: ${size}px; border-radius: 50%; background: ${color}; display: flex; align-items: center; justify-content: center; color: white; font-size: ${size * 0.5}px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); border: 2px solid white;">📍</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
};

// 地图中心控制组件
const MapCenterControl: React.FC<{ events: LifeEvent[] }> = ({ events }) => {
  const map = useMap();

  // 计算所有事件的中心坐标
  const centerMap = () => {
    if (events.length === 0) return;

    const coordinates = events
      .filter(event => event.coordinates)
      .map(event => event.coordinates as [number, number]);

    if (coordinates.length === 0) return;

    // 计算平均坐标
    const avgLat = coordinates.reduce((sum, [lat]) => sum + lat, 0) / coordinates.length;
    const avgLng = coordinates.reduce((sum, [, lng]) => sum + lng, 0) / coordinates.length;

    map.setView([avgLat, avgLng], 5);
  };

  return (
    <div className="leaflet-control leaflet-bar">
      <button
        onClick={centerMap}
        style={{
          backgroundColor: 'white',
          border: 'none',
          borderRadius: '4px',
          padding: '8px 12px',
          cursor: 'pointer',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          fontSize: '14px',
          fontWeight: '500'
        }}
        disabled={events.filter(e => e.coordinates).length === 0}
      >
        🔍 查看所有事件
      </button>
    </div>
  );
};

interface LifeMapViewProps {
  events: LifeEvent[];
  onEventClick: (event: LifeEvent) => void;
}

const LifeMapView: React.FC<LifeMapViewProps> = ({ events, onEventClick }) => {
  // 默认中心坐标（北京）
  const [mapCenter, setMapCenter] = useState<[number, number]>([39.9042, 116.4074]);
  const [mapZoom, setMapZoom] = useState<number>(5);

  // 过滤出有坐标的事件
  const eventsWithCoordinates = events.filter(event => event.coordinates);

  return (
    <div className="life-map-view">
      <div className="map-container" style={{ height: '600px', width: '100%', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          {/* OpenStreetMap 底图 */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* 添加自定义中心控制 */}
          <MapCenterControl events={events} />

          {/* 渲染事件标记 */}
          {eventsWithCoordinates.map((event) => (
            <Marker
              key={event.id}
              position={event.coordinates as [number, number]}
              icon={createCustomIcon(event.category, event.importance)}
              eventHandlers={{
                click: () => onEventClick(event)
              }}
            >
              <Popup maxWidth={300}>
                <div className="event-popup">
                  <h3 style={{ color: categoryColors[event.category], marginBottom: '8px' }}>
                    {event.title}
                  </h3>
                  <p style={{ marginBottom: '8px', fontSize: '14px' }}>
                    {new Date(event.date).toLocaleDateString()}
                  </p>
                  <p style={{ marginBottom: '8px', fontSize: '14px' }}>
                    {event.description}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                    {event.tags.map((tag, index) => (
                      <span
                        key={index}
                        style={{
                          backgroundColor: '#f3f4f6',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#6b7280'
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                    重要性: {'⭐'.repeat(event.importance)}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      
      {/* 地图说明 */}
      <div className="map-info" style={{ marginTop: '16px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>地图视图功能</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', color: '#4b5563' }}>
          <li style={{ marginBottom: '4px' }}>📍 点击标记查看事件详情</li>
          <li style={{ marginBottom: '4px' }}>🗺️ 拖拽地图浏览不同地区</li>
          <li style={{ marginBottom: '4px' }}>🔍 滚动鼠标缩放地图</li>
          <li style={{ marginBottom: '4px' }}>📊 标记颜色代表事件分类</li>
          <li style={{ marginBottom: '4px' }}>⭐ 标记大小代表事件重要性</li>
          <li style={{ marginBottom: '4px' }}>🔍 点击右下角按钮查看所有事件</li>
        </ul>
        
        {eventsWithCoordinates.length === 0 && (
          <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#fef3c7', borderRadius: '6px', fontSize: '14px', color: '#92400e' }}>
            <p style={{ margin: 0 }}>
              💡 提示：当前没有带坐标的人生事件。请在添加或编辑事件时填写位置信息，以便在地图上显示。
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LifeMapView;
