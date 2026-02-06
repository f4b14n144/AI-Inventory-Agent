import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Loader2, Save, CheckCircle, MessageSquare, Trash2, ShieldAlert, Plus } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CameraCapture from './components/CameraCapture';
import InventoryList from './components/InventoryList';
import { scanProduct } from './services/api';
import { saveProductToDB } from './services/graphql';
import './index.css';  

const NutrientRow = ({ originalKey, nutrientKey, value, onKeyRename, onValueChange, onDelete }) => {
  const [localKey, setLocalKey] = useState(nutrientKey);
  // Corrección para evitar [object Object]
  const displayValue = typeof value === 'object' ? JSON.stringify(value) : (value || '');
  const [localValue, setLocalValue] = useState(displayValue);
  
  useEffect(() => { 
    setLocalKey(nutrientKey); 
    setLocalValue(typeof value === 'object' ? JSON.stringify(value) : (value || '')); 
  }, [nutrientKey, value]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr 40px', background: '#f8fafc', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', alignItems: 'center' }}>
      <input 
        type="text" 
        value={localKey.replace(/_/g, ' ')} 
        placeholder="Nombre del nutriente"
        onChange={(e) => setLocalKey(e.target.value)} 
        onBlur={() => onKeyRename(originalKey, localKey.toLowerCase().replace(/ /g, '_'))} 
        style={{ background: 'transparent', border: 'none', fontSize: '0.7rem', fontWeight: '900', color: '#2563eb', textTransform: 'uppercase', outline: 'none' }} 
      />
      <input 
        type="text" 
        value={localValue} 
        placeholder="100ml: [valor] | Porción: [valor]"
        onChange={(e) => { setLocalValue(e.target.value); onValueChange(originalKey, e.target.value); }} 
        style={{ border: 'none', background: 'transparent', fontSize: '0.95rem', color: '#1e293b', outline: 'none', fontWeight: '500' }} 
      />
      <button onClick={() => onDelete(originalKey)} style={{ border: 'none', background: 'none', color: '#cbd5e1', cursor: 'pointer' }}><Trash2 size={18}/></button>
    </div>
  );
};

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [scanStep, setScanStep] = useState('capture'); 
  const [productData, setProductData] = useState(null);
  const [capturedImages, setCapturedImages] = useState({ front: null, back: null });
  const [saveStatus, setSaveStatus] = useState(null);
  const originalOrderRef = useRef([]);

  const styles = {
    vCard: { background: '#f8fafc', padding: '12px', borderRadius: '16px', border: '1px solid #e2e8f0' },
    vLabel: { fontSize: '0.65rem', fontWeight: '900', color: '#2563eb', display: 'block', marginBottom: '4px' },
    vInput: { width: '100%', border: 'none', background: 'transparent', fontSize: '0.95rem', fontWeight: '500', outline: 'none' },
    btnPrimary: { flex: 2, padding: '16px', borderRadius: '16px', background: '#2563eb', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '8px' },
    btnSecondary: { flex: 1, padding: '16px', borderRadius: '16px', background: '#f1f5f9', border: 'none', color: '#64748b', fontWeight: '600', cursor: 'pointer' }
  };

  const handleKeyRename = (oldKey, newKey) => {
    if (oldKey === newKey || !newKey) return;
    const { [oldKey]: val, ...rest } = productData.nutrition_data;
    originalOrderRef.current = originalOrderRef.current.map(k => k === oldKey ? newKey : k);
    setProductData({ ...productData, nutrition_data: { ...rest, [newKey]: val } });
  };

  const assistantMessage = useMemo(() => {
    if (!productData) return null;
    const vitalMissing = [];
    if (!productData.name) vitalMissing.push("Nombre");
    if (!productData.brand) vitalMissing.push("Marca");
    if (!productData.content) vitalMissing.push("Contenido");
    if (!productData.quantity || productData.quantity === 0) vitalMissing.push("Cantidad");

    if (vitalMissing.length > 0) {
      return `Hola 👋. Para poder guardar el registro, por favor completa los datos obligatorios: ${vitalMissing.join(", ")}.`;
    }
    const hasNutrients = originalOrderRef.current.length > 0;
    const hasIngredients = !!productData.nutrition_data?.ingredientes;
    const extrasMissing = [];
    if (!hasIngredients) extrasMissing.push("ingredientes");
    if (!hasNutrients) extrasMissing.push("tabla nutricional");

    if (extrasMissing.length > 0) {
      return `¡Excelente! 👍 Los datos principales están listos. Para un registro óptimo, te sugiero añadir: ${extrasMissing.join(" o ")}.`;
    }
    return "Validación completada con éxito. El registro está listo para ser guardado. ✅";
  }, [productData]);

  const handleCaptureComplete = async (front, back) => {
    setCapturedImages({ front, back }); setScanStep('processing');
    try {
      const result = await scanProduct(front, back);
      const rawNutri = result.nutrition_data || {};
      const cleanNutrients = {};
      
      // Aplanamiento de datos para evitar objetos anidados
      Object.keys(rawNutri).forEach(key => {
        const k = key.toUpperCase();
        const val = rawNutri[key];
        if (!['SELLOS', 'INGREDIENTES', 'QUANTITY'].includes(k) && !k.startsWith('SELLO')) {
          if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
            Object.assign(cleanNutrients, val);
          } else {
            cleanNutrients[key] = val;
          }
        }
      });

      originalOrderRef.current = Object.keys(cleanNutrients);
      setProductData({
        ...result,
        quantity: result.quantity || 1,
        nutrition_data: { 
          ...cleanNutrients, 
          sellos: rawNutri.sellos || { azucar: "BAJO", sal: "BAJO", grasa: "BAJO" }, 
          ingredientes: rawNutri.ingredientes || "" 
        }
      });
      setScanStep('form');
    } catch (e) { alert("Error"); setScanStep('capture'); }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard onScanClick={() => setCurrentView('scan')} />;
      case 'list': return <InventoryList onBack={() => setCurrentView('dashboard')} />;
      case 'scan':
        return (
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {scanStep === 'capture' && <CameraCapture onCaptureComplete={handleCaptureComplete} />}
            {scanStep === 'processing' && <div style={{ textAlign: 'center', padding: '8rem' }}><Loader2 className="spin" size={64} color="#2563eb" /><h3>Analizando... ⏳</h3></div>}
            
            {scanStep === 'form' && productData && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', padding: '1rem' }}>
                <div style={{ background: 'white', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}>
                  <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 'bold' }}>¡A darle un vistazo! 🧐</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr 1fr', gap: '15px' }}>
                      <div style={styles.vCard}><label style={styles.vLabel}>PRODUCTO</label>
                        <input type="text" placeholder="Ej: Sprite Sabor Lima Limón" value={productData.name || ''} onChange={(e) => setProductData({...productData, name: e.target.value})} style={styles.vInput} /></div>
                      <div style={styles.vCard}><label style={styles.vLabel}>MARCA</label>
                        <input type="text" placeholder="Ej: Sprite" value={productData.brand || ''} onChange={(e) => setProductData({...productData, brand: e.target.value})} style={styles.vInput} /></div>
                      <div style={styles.vCard}><label style={styles.vLabel}>CONTENIDO</label>
                        <input type="text" placeholder="Ej: 350 ml" value={productData.content || ''} onChange={(e) => setProductData({...productData, content: e.target.value})} style={styles.vInput} /></div>
                      <div style={styles.vCard}><label style={styles.vLabel}>CANTIDAD</label>
                        <input type="number" placeholder="Ej: 1" value={productData.quantity || 0} onChange={(e) => setProductData({...productData, quantity: parseInt(e.target.value) || 0})} style={styles.vInput} /></div>
                    </div>

                    <div style={{ background: '#fff7ed', padding: '1.5rem', borderRadius: '16px', border: '1px solid #ffedd5' }}>
                      <h4 style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: '#9a3412', fontWeight: 'bold' }}>SELLOS DE ADVERTENCIA</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                        {['azucar', 'sal', 'grasa'].map(s => (
                          <div key={s}><label style={{ fontSize: '0.65rem', fontWeight: 'bold', display: 'block' }}>{s.toUpperCase()}</label>
                            <select value={productData.nutrition_data.sellos[s]} onChange={(e) => setProductData({...productData, nutrition_data: {...productData.nutrition_data, sellos: {...productData.nutrition_data.sellos, [s]: e.target.value}}})} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                              {['ALTO', 'MEDIO', 'BAJO', 'NO CONTIENE'].map(o => <option key={o} value={o}>{o}</option>)}
                            </select></div>))}
                      </div>
                    </div>

                    <div style={styles.vCard}><label style={styles.vLabel}>INGREDIENTES</label>
                      <textarea placeholder="Ej: Agua carbonatada..." value={productData.nutrition_data.ingredientes || ''} onChange={(e) => setProductData({...productData, nutrition_data: {...productData.nutrition_data, ingredientes: e.target.value}})} style={{ ...styles.vInput, minHeight: '80px', resize: 'none' }} /></div>

                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem' }}><h4 style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '800' }}>COMPOSICIÓN NUTRICIONAL</h4>
                        <button onClick={() => { const nk = `NUEVO_${Date.now()}`; originalOrderRef.current.push(nk); setProductData({...productData, nutrition_data: {...productData.nutrition_data, [nk]: ""}}); }} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '8px', cursor: 'pointer' }}><Plus size={14} /></button></div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {originalOrderRef.current.map(k => productData.nutrition_data.hasOwnProperty(k) && (
                          <NutrientRow key={k} originalKey={k} nutrientKey={k} value={productData.nutrition_data[k]} onKeyRename={handleKeyRename} onValueChange={(key, val) => setProductData({...productData, nutrition_data: {...productData.nutrition_data, [key]: val}})} onDelete={key => { const d = {...productData.nutrition_data}; delete d[key]; originalOrderRef.current = originalOrderRef.current.filter(i => i !== key); setProductData({...productData, nutrition_data: d}); }} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '15px', marginTop: '3.5rem' }}>
                    <button onClick={() => setScanStep('capture')} style={styles.btnSecondary}>Descartar</button>
                    <button onClick={async () => { setSaveStatus('saving'); try { await saveProductToDB(productData); setScanStep('success'); } catch (e) { alert("Error"); } finally { setSaveStatus(null); } }} style={styles.btnPrimary}>
                      {saveStatus === 'saving' ? 'Guardando...' : <><Save size={20} /> ¡Confirmar y Guardar!</>}</button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ background: '#eff6ff', padding: '1.5rem', borderRadius: '24px', border: '1px solid #dbeafe' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', marginBottom: '8px' }}><MessageSquare size={20} /><span style={{ fontWeight: '800', fontSize: '0.8rem' }}>ASISTENTE</span></div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#1e40af', lineHeight: '1.5' }}>{assistantMessage}</p>
                  </div>
                  <img src={capturedImages.front} style={{ width: '100%', borderRadius: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }} alt="Ref" />
                </div>
              </div>
            )}
            {scanStep === 'success' && <div style={{ textAlign: 'center', padding: '8rem' }}><CheckCircle size={80} color="#16a34a" /><h2>¡Guardado! 🏆</h2><button onClick={() => setScanStep('capture')} style={{...styles.btnPrimary, flex: 'none', margin: '2rem auto', padding: '16px 40px'}}>Siguiente</button></div>}
          </div>
        );
      default: return <div>Vista no encontrada</div>;
    }
  };

  return (<div className="app-layout"><Sidebar activeView={currentView} onNavigate={setCurrentView} /><main className="main-content">{renderContent()}</main></div>);
}

export default App;