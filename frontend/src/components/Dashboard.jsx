import React, { useEffect, useState } from 'react';
import { GraphQLClient, gql } from 'graphql-request';
import { TrendingUp, AlertCircle, CheckCircle, Camera, Loader2 } from 'lucide-react';

const BACKEND_HOST = window.location.hostname;
const BACKEND_PORT = 9000;
const GRAPHQL_ENDPOINT = `http://${BACKEND_HOST}:${BACKEND_PORT}/graphql`;

// Consulta para pedir los números reales
const GET_STATS_QUERY = gql`
  query {
    dashboardStats {
      totalProducts
      scansToday
      incompleteData
    }
  }
`;

export default function Dashboard({ onScanClick }) {
  const [stats, setStats] = useState({ total: 0, today: 0, alerts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const client = new GraphQLClient(GRAPHQL_ENDPOINT);
        const data = await client.request(GET_STATS_QUERY);
        
        setStats({
            total: data.dashboardStats.totalProducts,
            today: data.dashboardStats.scansToday,
            alerts: data.dashboardStats.incompleteData
        });
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
          <Loader2 className="spin" size={40} style={{ margin: '0 auto 10px auto', display: 'block' }} />
          <p>Conectando con base de datos...</p>
      </div>
    );
  }

  return (
    <div>
      {/* 1. ENCABEZADO */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', margin: '0 0 5px 0' }}>Panel de Control</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Resumen en tiempo real.</p>
      </div>

      {/* 2. TARJETAS DE RESUMEN (REALES) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        
        {/* Tarjeta 1: Total */}
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
            <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '8px', color: '#2563eb' }}>
                <TrendingUp size={24} />
            </div>
            <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b' }}>
                {stats.total}
            </span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Productos Totales</div>
        </div>

        {/* Tarjeta 2: Escaneados Hoy */}
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
             <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '8px', color: '#16a34a' }}>
                <CheckCircle size={24} />
            </div>
            <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b' }}>
                +{stats.today}
            </span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Escaneados hoy</div>
        </div>

        {/* Tarjeta 3: Alertas */}
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
             <div style={{ padding: '10px', background: '#fef2f2', borderRadius: '8px', color: '#dc2626' }}>
                <AlertCircle size={24} />
            </div>
            <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b' }}>
                {stats.alerts}
            </span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Faltan Datos</div>
        </div>
      </div>

      {/* 3. SECCIÓN DE ACCIÓN RÁPIDA */}
      <div style={{ background: 'white', padding: '3rem', borderRadius: '16px', border: '1px dashed #cbd5e1', textAlign: 'center' }}>
        <div style={{ marginBottom: '1rem', color: '#64748b' }}>
            ¿Tienes nuevos productos para ingresar?
        </div>
        <button 
            onClick={onScanClick}
            style={{ 
                padding: '14px 28px', 
                background: '#2563eb', 
                color: 'white', 
                fontSize: '1.1rem', 
                fontWeight: '600', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
            }}
        >
            <Camera size={20} />
            Comenzar Escaneo
        </button>
      </div>
    </div>
  );
}
