import React from 'react';
import { LayoutDashboard, Camera, Package, PackageCheck } from 'lucide-react';

export default function Sidebar({ activeView, onNavigate }) {
  
  const elementosMenu = [
    { id: 'dashboard', label: 'Inicio', icon: <LayoutDashboard size={20} /> },
    { id: 'scan', label: 'Escanear', icon: <Camera size={20} /> },
    { id: 'list', label: 'Inventario', icon: <Package size={20} /> },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <PackageCheck size={32} strokeWidth={2.5} />
        <span>Inventario IA</span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {elementosMenu.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>
        v1.0.0 - Beta
      </div>
    </div>
  );
}