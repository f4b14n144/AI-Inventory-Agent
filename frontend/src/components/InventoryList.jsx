import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Edit3, CheckCircle2, AlertCircle, Save, ArrowLeft, Trash2, Plus, MessageSquare, Search } from 'lucide-react';
import { getInventory, updateProduct, deleteProduct, searchInventory } from '../services/api';

const NutrientRow = ({ originalKey, nutrientKey, value, onKeyRename, onValueChange, onDelete }) => {
  const [localKey, setLocalKey] = useState(nutrientKey);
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
        placeholder="Nutriente"
        onChange={(e) => setLocalKey(e.target.value)} 
        onBlur={() => onKeyRename(originalKey, localKey.toLowerCase().replace(/ /g, '_'))} 
        style={{ background: 'transparent', border: 'none', fontSize: '0.7rem', fontWeight: '900', color: '#2563eb', textTransform: 'uppercase', outline: 'none' }} 
      />
      <input 
        type="text" 
        value={localValue} 
        placeholder="Valor"
        onChange={(e) => { setLocalValue(e.target.value); onValueChange(originalKey, e.target.value); }} 
        style={{ border: 'none', background: 'transparent', fontSize: '0.95rem', color: '#1e293b', outline: 'none', fontWeight: '500' }} 
      />
      <button onClick={() => onDelete(originalKey)} style={{ border: 'none', background: 'none', color: '#cbd5e1', cursor: 'pointer' }}><Trash2 size={18}/></button>
    </div>
  );
};

const InventoryList = ({ onBack }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null);
  const originalOrderRef = useRef([]);

  const BACKEND_HOST = window.location.hostname;
  const BACKEND_PORT = 9000;
  const API_BASE_URL = `http://${BACKEND_HOST}:${BACKEND_PORT}`;

  const styles = {
    vCard: { background: '#f8fafc', padding: '12px', borderRadius: '16px', border: '1px solid #e2e8f0' },
    vLabel: { fontSize: '0.65rem', fontWeight: '900', color: '#2563eb', display: 'block', marginBottom: '4px' },
    vInput: { width: '100%', border: 'none', background: 'transparent', fontSize: '0.95rem', fontWeight: '500', outline: 'none' },
    btnPrimary: { padding: '16px 32px', borderRadius: '16px', background: '#2563eb', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '8px' },
    btnSecondary: { padding: '16px 32px', borderRadius: '16px', background: '#f1f5f9', border: 'none', color: '#64748b', fontWeight: '600', cursor: 'pointer' }
  };

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const data = await getInventory();
      setProducts(data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) { fetchData(); return; }
    setSearching(true);
    try {
      const results = await searchInventory(searchQuery);
      setProducts(results);
    } catch (e) { alert("Error"); } finally { setSearching(false); }
  };

  const startEditing = (product) => {
    const nutriData = product.nutrition_data || {};
    const keys = Object.keys(nutriData).filter(k => !['sellos', 'ingredientes'].includes(k.toLowerCase()));
    originalOrderRef.current = keys;
    setEditingProduct(JSON.parse(JSON.stringify(product)));
  };

  const handleKeyRename = (oldKey, newKey) => {
    if (oldKey === newKey || !newKey) return;
    const { [oldKey]: val, ...rest } = editingProduct.nutrition_data;
    originalOrderRef.current = originalOrderRef.current.map(k => k === oldKey ? newKey : k);
    setEditingProduct({ ...editingProduct, nutrition_data: { ...rest, [newKey]: val } });
  };

  const handleSaveEdit = async () => {
    setSaveStatus('saving');
    try {
      await updateProduct(editingProduct.id, editingProduct);
      setEditingProduct(null);
      fetchData();
    } catch (e) { alert("Error"); } finally { setSaveStatus(null); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '10rem' }}><Loader2 className="spin" size={48} color="#2563eb" /></div>;

  if (editingProduct) {
    const imgFile = editingProduct.image_front_path ? editingProduct.image_front_path.split(/[/\\]/).pop() : '';
    const imagePath = `/static/images/${imgFile}`;
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
        <button onClick={() => setEditingProduct(null)} style={{ display: 'flex', alignItems: 'center', gap: '8px', border: 'none', background: 'none', color: '#64748b', cursor: 'pointer', marginBottom: '1.5rem', fontWeight: '600' }}><ArrowLeft size={20} /> Volver</button>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
          <div style={{ background: 'white', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}>
            <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 'bold' }}>Modificar Registro 📝</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr 1fr', gap: '15px' }}>
                <div style={styles.vCard}><label style={styles.vLabel}>PRODUCTO</label><input type="text" value={editingProduct.name || ''} onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})} style={styles.vInput} /></div>
                <div style={styles.vCard}><label style={styles.vLabel}>MARCA</label><input type="text" value={editingProduct.brand || ''} onChange={(e) => setEditingProduct({...editingProduct, brand: e.target.value})} style={styles.vInput} /></div>
                <div style={styles.vCard}><label style={styles.vLabel}>CONTENIDO</label><input type="text" value={editingProduct.content || ''} onChange={(e) => setEditingProduct({...editingProduct, content: e.target.value})} style={styles.vInput} /></div>
                <div style={styles.vCard}><label style={styles.vLabel}>CANTIDAD</label><input type="number" value={editingProduct.quantity || 0} onChange={(e) => setEditingProduct({...editingProduct, quantity: parseInt(e.target.value) || 0})} style={styles.vInput} /></div>
              </div>
              <div style={{ background: '#fff7ed', padding: '1.5rem', borderRadius: '16px', border: '1px solid #ffedd5' }}>
                <h4 style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: '#9a3412', fontWeight: 'bold' }}>SELLOS</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                  {['azucar', 'sal', 'grasa'].map(s => (
                    <div key={s}><label style={{ fontSize: '0.65rem', fontWeight: 'bold' }}>{s.toUpperCase()}</label>
                      <select value={editingProduct.nutrition_data?.sellos?.[s] || "BAJO"} onChange={(e) => setEditingProduct({...editingProduct, nutrition_data: {...editingProduct.nutrition_data, sellos: {...(editingProduct.nutrition_data.sellos || {}), [s]: e.target.value}}})} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                        {['ALTO', 'MEDIO', 'BAJO', 'NO CONTIENE'].map(o => <option key={o} value={o}>{o}</option>)}
                      </select></div>))}
                </div>
              </div>
              <div style={styles.vCard}><label style={styles.vLabel}>INGREDIENTES</label><textarea value={editingProduct.nutrition_data?.ingredientes || ''} onChange={(e) => setEditingProduct({...editingProduct, nutrition_data: {...editingProduct.nutrition_data, ingredientes: e.target.value}})} style={{ ...styles.vInput, minHeight: '80px', resize: 'none' }} /></div>
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem' }}><h4 style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '800' }}>COMPOSICIÓN NUTRICIONAL</h4>
                  <button onClick={() => { const nk = `NUEVO_${Date.now()}`; originalOrderRef.current.push(nk); setEditingProduct({...editingProduct, nutrition_data: {...(editingProduct.nutrition_data || {}), [nk]: ""}}); }} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '8px', cursor: 'pointer' }}><Plus size={14} /></button></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {originalOrderRef.current.map(k => editingProduct.nutrition_data?.hasOwnProperty(k) && (
                    <NutrientRow key={k} originalKey={k} nutrientKey={k} value={editingProduct.nutrition_data[k]} onKeyRename={handleKeyRename} onValueChange={(key, val) => setEditingProduct({...editingProduct, nutrition_data: {...editingProduct.nutrition_data, [key]: val}})} onDelete={key => { const d = {...editingProduct.nutrition_data}; delete d[key]; originalOrderRef.current = originalOrderRef.current.filter(i => i !== key); setEditingProduct({...editingProduct, nutrition_data: d}); }} />
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '15px', marginTop: '3.5rem' }}>
              <button onClick={() => setEditingProduct(null)} style={styles.btnSecondary}>Descartar</button>
              <button onClick={handleSaveEdit} style={styles.btnPrimary}>{saveStatus === 'saving' ? 'Guardando...' : <><Save size={20} /> Guardar Cambios</>}</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ background: '#eff6ff', padding: '1.5rem', borderRadius: '24px', border: '1px solid #dbeafe' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', marginBottom: '8px' }}><MessageSquare size={20} /><span style={{ fontWeight: '800', fontSize: '0.8rem' }}>REFERENCIA</span></div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#1e40af' }}>Estás editando un producto existente.</p>
            </div>
            <img src={`${API_BASE_URL}${imagePath}`} style={{ width: '100%', borderRadius: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }} alt="Ref" onError={(e) => { e.target.src = 'https://via.placeholder.com/400'; }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}><h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>📦 Mi Inventario ({products.length})</h2><button onClick={onBack} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 'bold' }}>Nuevo Escaneo</button></div>
      <form onSubmit={handleSearch} style={{ position: 'relative', marginBottom: '2.5rem' }}>
        <input type="text" placeholder='Prueba con: "Lista gaseosas"...' value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ width: '100%', padding: '16px 20px 16px 50px', borderRadius: '16px', border: '1px solid #e2e8f0', background: 'white' }} />
        <Search size={20} color="#94a3b8" style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)' }} />
        {searching && <Loader2 className="spin" size={20} color="#2563eb" style={{ position: 'absolute', right: '18px', top: '50%', transform: 'translateY(-50%)' }} />}
      </form>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {products.map((p) => {
          const isComplete = p.name && p.brand && p.content && (p.quantity > 0);
          const imgFile = p.image_front_path ? p.image_front_path.split(/[/\\]/).pop() : '';
          const imagePath = `/static/images/${imgFile}`;
          return (
            <div key={p.id} style={{ background: 'white', padding: '1rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '1.2rem', border: '1px solid #f1f5f9' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '12px', overflow: 'hidden' }}><img src={`${API_BASE_URL}${imagePath}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Thumb" /></div>
              <div style={{ flex: 1 }}><h3 style={{ margin: 0, fontSize: '1rem' }}>{p.name || 'Sin nombre'}</h3><p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{p.brand} • {p.content}</p></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <div style={{ background: isComplete ? '#f0fdf4' : '#fff1f2', padding: '5px 10px', borderRadius: '8px' }}><span style={{ fontSize: '0.7rem', fontWeight: '800', color: isComplete ? '#16a34a' : '#e11d48' }}>{isComplete ? 'COMPLETO' : 'INCOMPLETO'}</span></div>
                <button onClick={() => startEditing(p)} style={{ border: 'none', background: '#f1f5f9', padding: '8px', borderRadius: '8px' }}><Edit3 size={18} /></button>
                <button onClick={() => { if(window.confirm("¿Eliminar?")) deleteProduct(p.id).then(fetchData); }} style={{ border: 'none', background: '#fee2e2', color: '#ef4444', padding: '8px', borderRadius: '8px' }}><Trash2 size={18} /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InventoryList;