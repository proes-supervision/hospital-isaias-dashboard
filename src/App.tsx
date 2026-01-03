import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area, ComposedChart, BarChart, Bar, Cell, PieChart, Pie, Legend, LabelList
} from 'recharts';
import { 
  Briefcase, Calendar, DollarSign, Activity, 
  Clock, Menu, X, Upload, FileText, Plus, Trash2, CheckCircle, 
  ArrowRight, LayoutDashboard, LogOut, Info, Lock, User, RefreshCw, WifiOff, AlertTriangle, Shield, Layers, PieChart as PieChartIcon, Building2, Save, Wallet, Scale, Calculator, ArrowLeft, Users, Ruler, FileWarning, TrendingDown, Settings, Edit3, CheckSquare, Square
} from 'lucide-react';

// =================================================================================
// 🔐 CONFIGURACIÓN DE SEGURIDAD Y ACCESO (FIREBASE)
// =================================================================================
// INSTRUCCIÓN: Reemplaza los valores con las claves de tu proyecto real de Firebase.
// Si no las tienes a mano, el sistema funcionará en "Modo Demo" (memoria local).
const firebaseConfig = {
    apiKey: "AIzaSyDleejd5FCvIjDRM9mqF7U0mJlYXF9zRLg",
    authDomain: "dashboard-hospital-isaia-df99d.firebaseapp.com",
    projectId: "dashboard-hospital-isaia-df99d",
    storageBucket: "dashboard-hospital-isaia-df99d.firebasestorage.app",
    messagingSenderId: "687104534240",
    appId: "1:687104534240:web:376002034ee0ebadc89285",
    measurementId: "G-WBW3TS72VH"
  };

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

let db = null;
let auth = null;
let isConfigured = false;

try {
    // Detectamos si se ingresó una clave real (no la de ejemplo ni la de demo)
    if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "DEMO_MODE" && !firebaseConfig.apiKey.includes("TU_CLAVE_REAL")) {
        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
        isConfigured = true;
        console.log("Conexión a Firebase establecida.");
    } else {
        console.log("Modo Demo/Offline activo (Sin conexión a base de datos).");
    }
} catch (e) {
    console.error("Error conectando a Firebase:", e);
}

// =================================================================================
// 🏗️ DATOS MAESTROS DEL PROYECTO (HOSPITAL ISAIAS)
// =================================================================================

// Lista inicial de modificaciones contractuales (Editables desde Configuración)
const INITIAL_MODIFICATIONS = [
    { id: 'CM-1', name: 'Contrato Modificatorio N°1', type: 'CM', date: 'N/A', days: 0, amount: 0, desc: 'Mantiene monto y plazo', active: true },
    { id: 'CM-2', name: 'Contrato Modificatorio N°2', type: 'CM', date: 'N/A', days: 0, amount: 0, desc: 'Mantiene monto y plazo', active: true },
    { id: 'CM-3', name: 'Contrato Modificatorio N°3', type: 'CM', date: 'N/A', days: 57, amount: 0, desc: 'Ampliación 57 días (Fin: 08-Oct-2026)', active: true },
    { id: 'ODC-1', name: 'Orden de Cambio N°1', type: 'OC', date: 'N/A', days: 163, amount: 0, desc: 'Ampliación 163 días (Fin: 20-Mar-2027)', active: true },
    { id: 'ODC-2', name: 'Orden de Cambio N°2', type: 'OC', date: 'N/A', days: 0, amount: 2718957.93, desc: 'Incremento Presupuesto (Monto Corregido)', active: true },
];

const MASTER_PROJECT_DATA = {
    name: "CONSTRUCCIÓN HOSPITAL DE SEGUNDO NIVEL ISAIAS - ORURO",
    contractNumber: "CCTO-JUJ-088/2023",
    entity: "Unidad de Proyectos Especiales (UPRE)",
    contractor: "EROBO",
    contractorRep: "Ing. Lino Medina Sullca",
    supervisor: "Asociación Accidental PROES - MARCONI SOUTO",
    supervisorRep: "Mgr. Ing. Zacarias Ortega Rodriguez",
    fiscal: "MACBOR GROUP S.R.L.",
    fiscalRep: "Arq. Alex Colque Gutierrez", // Dato actualizado
    surfaceArea: "7.026,72",
    signingDate: "2023-07-04",
    startDate: "2023-09-18",
    originalDuration: 1060,
    originalEndDate: "2026-08-12",
    originalAmount: 54379263.62,
    advanceAmount: 9952800.00,
    advancePercent: 18.30,
};

// Datos de ejemplo para inicializar si no hay base de datos
const MOCK_ITEMS = [
    { modulo: 'M1 - INSTALACIÓN DE FAENAS', item: '1', actividad: 'INSTALACIÓN DE FAENAS GENERAL', unidad: 'GLB', precio_unitario: 150000.00, cantidad_vigente: 1, p1_cant: 0.5, p2_cant: 0.3, p3_cant: 0.2 },
    { modulo: 'M2 - OBRA GRUESA', item: '2', actividad: 'EXCAVACIÓN CON MAQUINARIA', unidad: 'M3', precio_unitario: 45.50, cantidad_vigente: 5000, p1_cant: 2000, p2_cant: 1500, p3_cant: 1000, p4_cant: 500 },
    { modulo: 'M2 - OBRA GRUESA', item: '3', actividad: 'ZAPATAS DE HORMIGÓN ARMADO H25', unidad: 'M3', precio_unitario: 2800.00, cantidad_vigente: 1200, p2_cant: 300, p3_cant: 400, p4_cant: 300, p5_cant: 100 },
    { modulo: 'M2 - OBRA GRUESA', item: '4', actividad: 'COLUMNAS DE HORMIGÓN ARMADO', unidad: 'M3', precio_unitario: 3100.00, cantidad_vigente: 800, p3_cant: 100, p4_cant: 200, p5_cant: 200, p6_cant: 200 },
    { modulo: 'M2 - OBRA GRUESA', item: '5', actividad: 'LOSA ALIVIANADA', unidad: 'M2', precio_unitario: 450.00, cantidad_vigente: 3500, p4_cant: 500, p5_cant: 1000, p6_cant: 1000, p7_cant: 500 },
    { modulo: 'M3 - OBRA FINA', item: '6', actividad: 'MURO DE LADRILLO 6H', unidad: 'M2', precio_unitario: 180.00, cantidad_vigente: 4000, p6_cant: 500, p7_cant: 1000, p8_cant: 1500 },
    { modulo: 'M3 - OBRA FINA', item: '7', actividad: 'REVOQUE INTERIOR YESO', unidad: 'M2', precio_unitario: 120.00, cantidad_vigente: 3800, p7_cant: 200, p8_cant: 800, p9_cant: 1200 },
    { modulo: 'M4 - INSTALACIONES', item: '8', actividad: 'PUNTOS DE ILUMINACIÓN', unidad: 'PTO', precio_unitario: 250.00, cantidad_vigente: 800, p8_cant: 100, p9_cant: 200, p10_cant: 300 },
    { modulo: 'M4 - INSTALACIONES', item: '9', actividad: 'TUBERÍA PVC DESAGÜE', unidad: 'ML', precio_unitario: 85.00, cantidad_vigente: 1500, p5_cant: 300, p6_cant: 400, p7_cant: 400 },
    { modulo: 'M5 - MEDICINALES', item: '10', actividad: 'RED DE OXÍGENO', unidad: 'GLB', precio_unitario: 450000.00, cantidad_vigente: 1, p10_cant: 0.1 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e'];

// --- UTILIDADES ---
const parseNumberBO = (val) => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    let str = val.toString().trim();
    str = str.replace(/[Bs\s$]/g, '');
    if (str.indexOf(',') > -1 && str.indexOf('.') > -1) {
        if (str.lastIndexOf(',') > str.lastIndexOf('.')) {
            str = str.replace(/\./g, '').replace(',', '.');
        } else { str = str.replace(/,/g, ''); }
    } else if (str.indexOf(',') > -1) { str = str.replace(',', '.'); }
    const num = parseFloat(str);
    return isNaN(num) ? 0 : num;
};

const parseCSV = (text) => {
  let delimiter = '\t'; 
  if (text.indexOf('\t') === -1) {
      if (text.indexOf(';') > -1) delimiter = ';';
      else delimiter = ',';
  }
  const lines = text.trim().split('\n');
  if (lines.length < 1) return [];
  const headers = lines[0].split(delimiter).map(h => h.trim().toLowerCase());
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(delimiter);
    if (row.length < 2) continue; 
    const item = {};
    const firstVal = row[0] ? row[0].trim() : "GENERAL";
    item['modulo'] = firstVal;
    headers.forEach((header, index) => {
      if (index === 0) return;
      let val = row[index];
      if (val) val = val.trim();
      if (header.includes('item') || header === 'n°') item['item'] = val;
      else if (header.includes('descrip') || header.includes('actividad')) item['actividad'] = val;
      else if (header.includes('unid')) item['unidad'] = val;
      else if (header.includes('fecha')) item[header] = val;
      else { item[header] = parseNumberBO(val); }
    });
    data.push(item);
  }
  return data;
};

const formatCurrency = (val) => new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB', minimumFractionDigits: 2 }).format(val);
const formatDateShort = (date) => date.toLocaleDateString('es-BO', { month: 'short', year: '2-digit' });

// --- COMPONENTES UI ---
const KPICard = ({ label, value, subtext, icon: Icon, color, isPercentage }) => {
    const colorStyles = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        amber: "bg-amber-50 text-amber-600 border-amber-100",
        rose: "bg-rose-50 text-rose-600 border-rose-100",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
        slate: "bg-slate-50 text-slate-600 border-slate-200",
        violet: "bg-violet-50 text-violet-600 border-violet-100",
        cyan: "bg-cyan-50 text-cyan-600 border-cyan-100",
        orange: "bg-orange-50 text-orange-600 border-orange-100"
    };
    return (
        <div className={`p-4 rounded-xl border ${colorStyles[color] || colorStyles.slate} shadow-sm flex flex-col justify-between h-full`}>
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">{label}</span>
                <Icon size={16} />
            </div>
            <div className="text-xl font-black tracking-tight whitespace-pre-wrap">{value}</div>
            {isPercentage && (
                <div className="w-full bg-slate-200/50 rounded-full h-1.5 mt-2">
                    <div className={`h-1.5 rounded-full ${colorStyles[color].split(' ')[1].replace('text', 'bg')}`} style={{width: `${Math.min(parseFloat(value), 100)}%`}}></div>
                </div>
            )}
            {subtext && <div className="text-[10px] mt-2 font-medium opacity-80 whitespace-pre-line">{subtext}</div>}
        </div>
    );
};

// --- MODAL CONFIGURACIÓN ---
const SettingsModal = ({ onClose, currentMods, onSaveMods }) => {
    const [newMod, setNewMod] = useState({ type: 'OC', name: '', days: 0, amount: 0, desc: '', active: true });
    const [modsList, setModsList] = useState(currentMods);

    const handleAddMod = () => {
        if (!newMod.name) return alert("Ingrese un nombre para la modificación.");
        const id = `${newMod.type}-${modsList.filter(m => m.type === newMod.type).length + 1}`;
        const modToAdd = { ...newMod, id, amount: parseFloat(newMod.amount) || 0, days: parseInt(newMod.days) || 0 };
        setModsList([...modsList, modToAdd]);
        setNewMod({ type: 'OC', name: '', days: 0, amount: 0, desc: '', active: true });
    };

    const toggleMod = (idx) => {
        const newList = [...modsList];
        newList[idx].active = !newList[idx].active;
        setModsList(newList);
    };

    const handleDeleteMod = (idx) => {
        const newList = [...modsList];
        newList.splice(idx, 1);
        setModsList(newList);
    };

    const handleSave = () => { onSaveMods(modsList); onClose(); };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl p-0 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Settings size={20}/> Configuración del Proyecto</h2>
                    <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </div>
                <div className="p-6 overflow-y-auto flex-1 space-y-8">
                    <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
                        <h3 className="font-bold text-blue-900 text-sm mb-1">Gestión de Modificaciones (Contrato y Plazo)</h3>
                        <p className="text-xs text-blue-700">Utilice los interruptores para habilitar/deshabilitar Órdenes de Cambio o Contratos Modificatorios.</p>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2"><Edit3 size={16}/> Registro de Modificaciones</h3>
                        <div className="border border-slate-200 rounded-lg overflow-hidden mb-4">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 font-bold text-slate-500 border-b border-slate-200">
                                    <tr><th className="px-4 py-2 text-center w-16">Estado</th><th className="px-4 py-2">Código</th><th className="px-4 py-2">Descripción</th><th className="px-4 py-2 text-right">Días (+)</th><th className="px-4 py-2 text-right">Monto (+)</th><th className="px-4 py-2 text-center">Acción</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {modsList.map((m, i) => (
                                        <tr key={i} className={m.active ? "bg-white" : "bg-slate-50 opacity-60"}>
                                            <td className="px-4 py-2 text-center"><button onClick={() => toggleMod(i)} type="button" className={`p-1 rounded transition-colors ${m.active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-300 hover:text-slate-500'}`}>{m.active ? <CheckSquare size={18}/> : <Square size={18}/>}</button></td>
                                            <td className="px-4 py-2 font-mono text-slate-600">{m.id}</td>
                                            <td className="px-4 py-2"><div className="font-bold text-slate-800">{m.name}</div><div className="text-slate-500 truncate max-w-xs">{m.desc}</div></td>
                                            <td className="px-4 py-2 text-right">{m.days}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(m.amount)}</td>
                                            <td className="px-4 py-2 text-center"><button onClick={() => handleDeleteMod(i)} type="button" className="text-rose-400 hover:text-rose-600 p-1" title="Eliminar"><Trash2 size={16}/></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <p className="text-xs font-bold text-slate-500 uppercase mb-3">Agregar Nueva Modificación Futura</p>
                            <div className="grid grid-cols-6 gap-3 mb-3">
                                <select className="col-span-1 p-2 border rounded text-xs" value={newMod.type} onChange={e => setNewMod({...newMod, type: e.target.value})}><option value="OC">Orden de Cambio</option><option value="CM">Contrato Modif.</option></select>
                                <input className="col-span-2 p-2 border rounded text-xs" placeholder="Nombre (ej: CM-4)" value={newMod.name} onChange={e => setNewMod({...newMod, name: e.target.value})}/>
                                <input className="col-span-1 p-2 border rounded text-xs" placeholder="Días" type="number" value={newMod.days} onChange={e => setNewMod({...newMod, days: e.target.value})}/>
                                <input className="col-span-2 p-2 border rounded text-xs" placeholder="Monto (Bs)" type="number" value={newMod.amount} onChange={e => setNewMod({...newMod, amount: e.target.value})}/>
                                <input className="col-span-6 p-2 border rounded text-xs" placeholder="Descripción" value={newMod.desc} onChange={e => setNewMod({...newMod, desc: e.target.value})}/>
                            </div>
                            <div className="flex justify-end"><button onClick={handleAddMod} type="button" className="bg-slate-800 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-slate-700 flex items-center gap-1"><Plus size={12}/> Agregar</button></div>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-slate-500 hover:text-slate-700 text-sm font-medium">Cancelar</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 flex items-center gap-2"><Save size={16}/> Guardar Cambios</button>
                </div>
            </div>
        </div>
    );
};

const LoginModal = ({ onClose, onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (!isConfigured) {
            if (email === 'admin@obra.com' && password === '123456') { onLoginSuccess({ email: 'admin@local' }); onClose(); } 
            else { setError("Modo Offline: admin@obra.com / 123456"); setLoading(false); }
            return;
        }
        try { await signInWithEmailAndPassword(auth, email, password); onClose(); } 
        catch (err) { setError("Error de credenciales."); setLoading(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20}/></button>
                <h2 className="text-lg font-bold text-slate-800 mb-4">Acceso Supervisión</h2>
                <div className="mb-4 text-xs text-blue-700 bg-blue-50 p-2 rounded">
                    {isConfigured ? "Ingrese sus credenciales de Firebase" : "Offline: admin@obra.com / 123456"}
                </div>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Usuario"/>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Contraseña"/>
                    {error && <p className="text-xs text-red-500 font-bold">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800">Entrar</button>
                </form>
            </div>
        </div>
    );
};

const DataInputScreen = ({ onDataLoaded, onCancel }) => {
  const [inputText, setInputText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleProcessAndSave = async () => {
    if (inputText.length < 10) { alert("Pegar datos Excel."); return; }
    let parsedItems = [];
    try { parsedItems = parseCSV(inputText); if(parsedItems.length === 0) throw new Error("0 items"); } 
    catch (e) { alert("Error: " + e.message); return; }

    setIsSaving(true);
    const projectPayload = { items: parsedItems, lastUpdated: new Date().toISOString() };
    
    // Guardado local inmediato para visualización
    onDataLoaded(projectPayload);
    
    // Intento de guardado en nube
    if (isConfigured && db) {
        try { await setDoc(doc(db, "projects", "main_project_items"), projectPayload); alert("Guardado en nube."); } 
        catch (e) { console.error(e); }
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 animate-fade-in bg-slate-50 min-h-screen flex items-center justify-center">
      <div className="bg-white p-4 md:p-6 rounded-xl shadow-xl border border-slate-200 w-full">
        <div className="flex justify-between items-center mb-4 border-b pb-4"><h1 className="text-lg font-bold text-slate-800">Cargar Planillas</h1><button onClick={onCancel}><X/></button></div>
        <textarea className="w-full h-48 p-4 border border-slate-300 rounded-lg font-mono text-xs outline-none" placeholder="Pegar Excel..." value={inputText} onChange={(e) => setInputText(e.target.value)}></textarea>
        <button onClick={handleProcessAndSave} disabled={isSaving} className="w-full mt-4 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 flex justify-center items-center gap-2">{isSaving ? <RefreshCw className="animate-spin" size={18}/> : <Save size={18}/>} Procesar</button>
      </div>
    </div>
  );
};

// --- COMPONENTE FICHA TÉCNICA ---
const ProjectSheet = ({ onLoginRequest, onEnterData, onBack, user, data }) => {
    const projectData = data || MASTER_PROJECT_DATA;
    const displayDate = projectData.calculatedEndDate || projectData.originalEndDate;
    const displayDays = projectData.totalDays || projectData.originalDuration;
    const displayAmount = projectData.totalAmount || projectData.originalAmount;
    const modsToShow = projectData.modifications || [];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col animate-fade-in">
            <div className="bg-slate-900 text-white p-4 md:p-6 shadow-md">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="bg-blue-600 p-3 rounded-lg flex-shrink-0"><Building2 size={24}/></div>
                        <div><h1 className="text-lg md:text-2xl font-black uppercase">Ficha Técnica</h1><p className="text-xs md:text-sm text-blue-200">Hospital Isaias - Oruro</p></div>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                        <button onClick={onBack} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg font-bold text-xs md:text-sm border border-slate-700 flex items-center gap-2"><ArrowLeft size={16}/> Dashboard</button>
                        {!user && <button onClick={onLoginRequest} className="text-xs md:text-sm text-slate-400 hover:text-white flex items-center gap-2 border border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-800"><Lock size={16}/> Admin</button>}
                        {user && <button onClick={onEnterData} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-xs md:text-sm shadow-lg flex items-center gap-2"><Upload size={16}/> Cargar</button>}
                    </div>
                </div>
            </div>

            <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase">Monto Vigente</p>
                            <p className="text-xl md:text-2xl font-black text-slate-800 mt-1">{formatCurrency(displayAmount)}</p>
                            <p className="text-[10px] bg-slate-100 inline-block px-2 py-0.5 rounded mt-2 font-bold">{projectData.hasActiveMods ? 'Con Modificaciones' : 'Original'}</p>
                        </div>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase">Plazo Vigente</p>
                            <p className="text-xl md:text-2xl font-black text-slate-800 mt-1">{displayDate}</p>
                            <p className="text-[10px] text-blue-600 bg-blue-50 inline-block px-2 py-0.5 rounded mt-2 font-bold">{displayDays} días</p>
                        </div>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase">Superficie</p>
                            <p className="text-xl md:text-2xl font-black text-slate-800 mt-1">{projectData.surfaceArea} m²</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200"><h3 className="font-bold text-slate-800 flex items-center gap-2"><Briefcase size={18}/> Datos Contractuales</h3></div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 text-sm">
                            <div className="space-y-4">
                                <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Monto Original</span><span className="font-bold text-slate-800">{formatCurrency(projectData.originalAmount)}</span></div>
                                <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Plazo Original</span><span className="font-bold text-slate-800">{projectData.originalDuration} días</span></div>
                                <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Orden de Proceder</span><span className="font-bold text-slate-800">{projectData.startDate}</span></div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Monto Vigente</span><span className="font-bold text-emerald-600">{formatCurrency(displayAmount)}</span></div>
                                <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Fecha Fin Vigente</span><span className="font-bold text-blue-600">{displayDate}</span></div>
                                <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Duración Total</span><span className="font-bold text-slate-800">{displayDays} días</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200"><h3 className="font-bold text-slate-800 flex items-center gap-2"><Users size={18}/> Actores</h3></div>
                        <div className="p-6 grid grid-cols-1 gap-6 text-sm">
                            <div className="border-b border-slate-100 pb-3"><p className="text-xs font-bold text-slate-400 uppercase mb-1">Entidad</p><p className="font-bold text-slate-800">{projectData.entity}</p></div>
                            <div className="border-b border-slate-100 pb-3"><p className="text-xs font-bold text-slate-400 uppercase mb-1">Contratista</p><p className="font-bold text-slate-800">{projectData.contractor}</p><p className="text-xs text-slate-500">Rep: {projectData.contractorRep}</p></div>
                            <div className="border-b border-slate-100 pb-3"><p className="text-xs font-bold text-slate-400 uppercase mb-1">Supervisión</p><p className="font-bold text-slate-800">{projectData.supervisor}</p><p className="text-xs text-slate-500">Gerente: {projectData.supervisorRep}</p></div>
                            <div><p className="text-xs font-bold text-slate-400 uppercase mb-1">Fiscalización</p><p className="font-bold text-slate-800">{projectData.fiscal}</p><p className="text-xs text-slate-500">Jefe: {projectData.fiscalRep}</p></div>
                        </div>
                    </div>
                </div>
                
                <div className="md:col-span-4 space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200"><h3 className="font-bold text-slate-800 flex items-center gap-2"><Scale size={18}/> Historial Legal</h3></div>
                        <div className="p-6 flex-1 overflow-y-auto max-h-[600px]">
                            <div className="relative border-l-2 border-slate-200 ml-3 space-y-8">
                                {modsToShow.map((mod, idx) => (
                                    <div key={idx} className="relative pl-6">
                                        <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white shadow-sm ${mod.amount > 0 ? 'bg-emerald-500' : mod.days > 0 ? 'bg-blue-500' : 'bg-slate-400'}`}></div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-bold text-white bg-slate-500 px-1.5 rounded">{mod.id}</span>
                                            {mod.active ? <span className="text-[8px] bg-emerald-100 text-emerald-700 px-1 rounded">ACTIVO</span> : <span className="text-[8px] bg-slate-100 text-slate-400 px-1 rounded">INACTIVO</span>}
                                        </div>
                                        <h4 className="text-sm font-bold text-slate-800">{mod.name}</h4>
                                        <p className="text-xs text-slate-500 italic">{mod.desc}</p>
                                        {mod.amount > 0 && <p className="text-xs font-bold mt-1 text-emerald-600">+{formatCurrency(mod.amount)}</p>}
                                        {mod.days > 0 && <p className="text-xs font-bold mt-0.5 text-blue-600">+{mod.days} días</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- LOGICA PRINCIPAL ---
export default function DashboardObra() {
  const [appState, setAppState] = useState('loading'); 
  const [projectItems, setProjectItems] = useState(MOCK_ITEMS);
  const [modifications, setModifications] = useState(INITIAL_MODIFICATIONS);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [selectedPeriod, setSelectedPeriod] = useState(8); 
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [certificateView, setCertificateView] = useState(true); 
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
      const handleResize = () => { if (window.innerWidth < 768) setSidebarOpen(false); else setSidebarOpen(true); };
      window.addEventListener('resize', handleResize);
      handleResize(); 
      setTimeout(() => { setAppState('dashboard'); }, 1000);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- CÁLCULO DINÁMICO ---
  const dynamicConfig = useMemo(() => {
      let totalAmount = MASTER_PROJECT_DATA.originalAmount;
      let totalDays = MASTER_PROJECT_DATA.originalDuration;
      let hasActiveMods = false;
      modifications.forEach(mod => {
          if (mod.active) {
              totalDays += (mod.days || 0);
              totalAmount += (mod.amount || 0);
              hasActiveMods = true;
          }
      });
      const endDate = new Date(MASTER_PROJECT_DATA.startDate);
      endDate.setDate(endDate.getDate() + totalDays);
      return { ...MASTER_PROJECT_DATA, totalAmount, totalDays, calculatedEndDate: formatDateShort(endDate), modifications, hasActiveMods };
  }, [modifications]);

  const saveSettings = async (newMods) => { setModifications(newMods); };

  const processDataInternal = () => {
    const items = projectItems;
    if (!items || items.length === 0) return null;
    const sampleItem = items[0] || {};
    const periodKeys = Object.keys(sampleItem).filter(k => k.toLowerCase().startsWith('p') && k.toLowerCase().endsWith('_cant'));
    periodKeys.sort((a, b) => parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, '')));
    const totalPeriods = periodKeys.length || 1;
    const advanceAmount = MASTER_PROJECT_DATA.advanceAmount;
    
    // Lógica Curva S (Simplificada)
    const plannedFactors = [];
    for(let i=0; i<totalPeriods; i++) {
        const x = (i+1) / totalPeriods;
        plannedFactors.push(x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    }

    const monthlyData = [];
    let accumExecutedPhysical = 0;
    let accumLiquidPaid = 0;
    const modulesMap = {};

    const getPeriodLabel = (pIndex) => {
        const i = pIndex + 1;
        if (i === 1) return "Sep 23";
        if (i === 2) return "Oct 23";
        if (i === 3) return "Nov 23";
        if (i === 4) return "Dic 23 - Mar 24";
        const baseDate = new Date(2024, 3, 1);
        baseDate.setMonth(baseDate.getMonth() + (i - 5));
        return formatDateShort(baseDate);
    };

    let accumPlanned = 0;
    let accumAmortization = 0; 

    for (let i = 1; i <= totalPeriods; i++) {
      const periodKey = periodKeys[i-1];
      let periodPhysicalAmount = 0;
      items.forEach(item => { 
          const precio = item['precio_unitario'] || item['precio'] || 0;
          const cantidadPeriodo = item[periodKey] || 0;
          periodPhysicalAmount += (cantidadPeriodo * precio); 
          let modName = (item['modulo'] || 'GENERAL').toString().toUpperCase().trim();
          if (modName === '') modName = 'GENERAL';
          if (!modulesMap[modName]) modulesMap[modName] = { name: modName, totalBudget: 0, executedAccum: 0 };
          if (i === 1) { 
             const cantVigente = item['cantidad_vigente'] || 0;
             modulesMap[modName].totalBudget += (cantVigente * precio);
          }
      });

      const amortization = periodPhysicalAmount * (MASTER_PROJECT_DATA.advancePercent / 100);
      accumAmortization += amortization; 
      
      const penalty = (i === 8) ? 21757.71 : 0; 
      const liquidPayable = periodPhysicalAmount - amortization - penalty;
      
      accumExecutedPhysical += periodPhysicalAmount;
      accumLiquidPaid += liquidPayable;
      const totalCashReceived = advanceAmount + accumLiquidPaid;
      
      const plannedValAccum = dynamicConfig.totalAmount * (plannedFactors[i-1] || (i/totalPeriods)); 
      const earnedValAccum = accumExecutedPhysical; 
      const actualCostAccum = totalCashReceived; 

      const plannedValPeriod = plannedValAccum - accumPlanned; 
      accumPlanned = plannedValAccum;
      
      const earnedValPeriod = periodPhysicalAmount; 
      const actualCostPeriod = liquidPayable; 
      
      const percentCollectedPeriod = dynamicConfig.totalAmount > 0 ? (liquidPayable / dynamicConfig.totalAmount) * 100 : 0;

      monthlyData.push({
        period: `P${i}`,
        label: getPeriodLabel(i-1),
        fullLabel: `Planilla ${i} (${getPeriodLabel(i-1)})`,
        month: i,
        physicalPartial: periodPhysicalAmount, 
        amortization, 
        amortizationAccum: accumAmortization, 
        penalty, 
        liquidPartial: liquidPayable, 
        physicalAccum: accumExecutedPhysical, 
        financialAccum: totalCashReceived,
        financialAccumNoAdv: accumLiquidPaid,
        plannedAccum: plannedValAccum,
        percentCollectedPeriod, 
        progressPhysical: (accumExecutedPhysical / dynamicConfig.totalAmount) * 100,
        progressFinancial: (totalCashReceived / dynamicConfig.totalAmount) * 100, 
        progressFinancialNoAdv: (accumLiquidPaid / dynamicConfig.totalAmount) * 100, 
        spi: plannedValAccum > 0 ? (earnedValAccum / plannedValAccum) : 1,
        cpi: actualCostAccum > 0 ? (earnedValAccum / actualCostAccum) : 1,
        sv: earnedValAccum - plannedValAccum,
        cv: earnedValAccum - actualCostAccum,
        spiPeriod: plannedValPeriod > 0 ? (earnedValPeriod / plannedValPeriod) : 1,
        cpiPeriod: actualCostPeriod > 0 ? (earnedValPeriod / actualCostPeriod) : 1
      });
    }

    const processedItems = items.map(item => {
       const newItem = { ...item };
       const precio = item['precio_unitario'] || item['precio'] || 0;
       newItem.historial = {};
       let modName = (item['modulo'] || 'GENERAL').toString().toUpperCase().trim();
       if (modName === '') modName = 'GENERAL';
       newItem.modulo = modName;
       let itemAccumAmount = 0;
       let accumQty = 0;
       for(let i=1; i<=totalPeriods; i++) {
           const qty = item[periodKeys[i-1]] || 0;
           accumQty += qty;
           newItem.historial[i] = { qtyPartial: qty, qtyAccum: accumQty, amtPartial: qty * precio, amtAccum: accumQty * precio };
           itemAccumAmount += (qty * precio);
       }
       if (modulesMap[modName]) modulesMap[modName].executedAccum += itemAccumAmount;
       return newItem;
    });

    const moduleStats = Object.values(modulesMap).map(m => ({
        ...m,
        incidence: (m.totalBudget / dynamicConfig.totalAmount) * 100,
        progress: m.totalBudget > 0 ? (m.executedAccum / m.totalBudget) * 100 : 0
    }));

    return { monthlyData, processedItems, totalPeriods, advanceAmount, moduleStats };
  };

  const projectData = useMemo(() => processDataInternal(), [projectItems, dynamicConfig]);

  if (appState === 'loading') return <div className="h-screen flex items-center justify-center bg-slate-50 text-slate-400 gap-2"><RefreshCw className="animate-spin"/> Cargando...</div>;
  if (appState === 'input') return <DataInputScreen onDataLoaded={(data) => { setProjectItems(data.items); setAppState('dashboard'); }} onCancel={() => setAppState('dashboard')} user={user} />;
  
  if (appState === 'sheet') return (
    <>
        <ProjectSheet user={user} onLoginRequest={() => setShowLogin(true)} onBack={() => setAppState('dashboard')} onEnterData={() => setAppState('input')} data={dynamicConfig} />
        {showLogin && <LoginModal onClose={() => setShowLogin(false)} onLoginSuccess={(u) => setUser(u)} />}
    </>
  );

  const { monthlyData, processedItems, moduleStats, advanceAmount } = projectData || {};
  if (!projectData) return null; 

  const currentPeriodData = monthlyData[selectedPeriod - 1] || {};
  const totalPagadoCorte = currentPeriodData.financialAccum || 0; 
  const totalPagadoLiquido = currentPeriodData.financialAccumNoAdv || 0;
  const saldoPorCancelar = dynamicConfig.totalAmount - totalPagadoCorte;

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-800 overflow-hidden flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR RESPONSIVE */}
        <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col shadow-2xl`}>
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-md"><Activity size={18} className="text-white"/></div>
                    <div><span className="font-bold text-white tracking-tight block text-sm">Supervisión</span><span className="text-[10px] text-blue-400 font-medium">HOSPITAL ISAIAS</span></div>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white"><X size={18}/></button>
            </div>
            <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Principal</p>
                <button onClick={() => { setActiveTab('general'); if(window.innerWidth < 768) setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${activeTab === 'general' ? 'bg-blue-600 text-white font-medium shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}><LayoutDashboard size={18}/> Tablero de Control</button>
                <button onClick={() => { setActiveTab('items'); if(window.innerWidth < 768) setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${activeTab === 'items' ? 'bg-blue-600 text-white font-medium shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}><FileText size={18}/> Planillas / Items</button>
                <button onClick={() => setAppState('sheet')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-all"><Info size={18}/> Ficha Técnica</button>
                <div className="mt-6">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Admin</p>
                    {user ? (
                        <>
                            <button onClick={() => setAppState('input')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 text-emerald-400 transition-colors"><Upload size={18}/> Actualizar Datos</button>
                            <button onClick={() => setShowSettings(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 text-blue-400 transition-colors"><Settings size={18}/> Configuración</button>
                            <button onClick={() => setUser(null)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-red-900/30 text-red-400 transition-colors mt-2"><LogOut size={18}/> Salir</button>
                        </>
                    ) : (
                        <button onClick={() => setShowLogin(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 text-slate-400 transition-colors"><Lock size={18}/> Acceso Admin</button>
                    )}
                </div>
            </nav>
        </aside>

        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            {/* Overlay Móvil */}
            {sidebarOpen && <div className="absolute inset-0 bg-black/50 z-20 md:hidden" onClick={() => setSidebarOpen(false)}/>}

            <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
                <div className="flex items-center gap-4">
                    <button onClick={() => setSidebarOpen(true)} className="md:hidden text-slate-600 hover:text-slate-900"><Menu size={24}/></button>
                    <div>
                        <h2 className="text-xs md:text-sm font-bold text-slate-800 uppercase tracking-wide hidden sm:block">CONSTRUCCIÓN HOSPITAL DE SEGUNDO NIVEL ISAIAS - ORURO</h2>
                        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide sm:hidden">HOSPITAL ISAIAS</h2>
                        <div className="flex gap-4 text-[10px] md:text-xs text-slate-500">
                             <span>Contrato: <span className="font-semibold text-slate-700">{MASTER_PROJECT_DATA.contractNumber}</span></span>
                             {dynamicConfig.hasActiveMods && <span className="bg-emerald-100 text-emerald-700 px-1.5 rounded font-bold hidden sm:inline-block">Modificaciones Activas</span>}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 px-2 md:px-3 py-1.5 rounded-md border border-slate-200 shadow-inner max-w-[140px] md:max-w-none">
                    <span className="text-[10px] md:text-xs font-bold text-slate-500 uppercase">Corte:</span>
                    <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(Number(e.target.value))} className="bg-transparent border-none text-xs md:text-sm font-bold text-blue-700 focus:ring-0 cursor-pointer pr-4 outline-none w-full">
                        {monthlyData.map(m => <option key={m.month} value={m.month}>{m.fullLabel}</option>)}
                    </select>
                </div>
            </header>

            <main className="flex-1 overflow-auto p-4 md:p-6 bg-slate-50/50">
            {activeTab === 'general' ? (
                <div className="space-y-6 animate-fade-in pb-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                         <KPICard label="Avance Físico" value={`${currentPeriodData.progressPhysical?.toFixed(2)}%`} subtext="Ejecutado Acumulado" icon={Activity} color="indigo" isPercentage={true}/>
                         <KPICard label="Avance Financiero" value={`${currentPeriodData.progressFinancial?.toFixed(2)}% (C/Ant)`} subtext={`${currentPeriodData.progressFinancialNoAdv?.toFixed(2)}% (Sin Anticipo)`} icon={DollarSign} color="emerald" isPercentage={true}/>
                         <KPICard label="Total Cancelado" value={formatCurrency(totalPagadoCorte)} subtext={`C/Anticipo\n${formatCurrency(totalPagadoLiquido)} (Solo Líquido)`} icon={CheckCircle} color="blue" isPercentage={false}/>
                         <KPICard label="Saldo por Cancelar" value={formatCurrency(saldoPorCancelar)} subtext="Vs. Monto Vigente" icon={Wallet} color="amber" isPercentage={false}/>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2"><PieChartIcon className="text-cyan-600" size={20}/><div><h3 className="font-bold text-slate-800 text-sm">Control de Anticipo Financiero</h3><p className="text-[10px] text-slate-400">Amortización del 18.30% otorgado</p></div></div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <KPICard label="Anticipo Otorgado" value={formatCurrency(advanceAmount)} subtext={`Monto Fijo (${MASTER_PROJECT_DATA.advancePercent}%)`} icon={Briefcase} color="cyan" isPercentage={false}/>
                            <KPICard label="Amortizado en Planilla" value={formatCurrency(currentPeriodData.amortization)} subtext={`Descuento en ${currentPeriodData.label}`} icon={TrendingDown} color="orange" isPercentage={false}/>
                            <KPICard label="Saldo por Amortizar" value={formatCurrency(advanceAmount - currentPeriodData.amortizationAccum)} subtext="Restante de Devolución" icon={PieChartIcon} color="rose" isPercentage={false}/>
                        </div>
                    </div>

                    {/* SECCIÓN GRÁFICOS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Indicadores EVM */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2"><Calculator className="text-violet-600" size={20}/><div><h3 className="font-bold text-slate-800 text-sm">Valor Ganado Acumulado</h3></div></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-violet-50 rounded-lg border border-violet-100 text-center"><span className="text-[10px] font-bold text-violet-500 uppercase block mb-1">SPI (Cronograma)</span><span className={`text-xl font-black ${currentPeriodData.spi >= 1 ? 'text-emerald-600' : 'text-rose-600'}`}>{currentPeriodData.spi?.toFixed(2)}</span></div>
                                <div className="p-3 bg-violet-50 rounded-lg border border-violet-100 text-center"><span className="text-[10px] font-bold text-violet-500 uppercase block mb-1">CPI (Costo)</span><span className={`text-xl font-black ${currentPeriodData.cpi >= 1 ? 'text-emerald-600' : 'text-amber-600'}`}>{currentPeriodData.cpi?.toFixed(2)}</span></div>
                            </div>
                        </div>
                        {/* Indicadores Periodo */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2"><Activity className="text-blue-600" size={20}/><div><h3 className="font-bold text-slate-800 text-sm">Desempeño del Periodo</h3></div></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-center"><span className="text-[10px] font-bold text-blue-500 uppercase block mb-1">SPI (Mes)</span><span className={`text-xl font-black ${currentPeriodData.spiPeriod >= 1 ? 'text-emerald-600' : 'text-rose-600'}`}>{currentPeriodData.spiPeriod?.toFixed(2)}</span></div>
                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-center"><span className="text-[10px] font-bold text-blue-500 uppercase block mb-1">CPI (Mes)</span><span className={`text-xl font-black ${currentPeriodData.cpiPeriod >= 1 ? 'text-emerald-600' : 'text-amber-600'}`}>{currentPeriodData.cpiPeriod?.toFixed(2)}</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm h-72">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-base font-bold text-slate-800">Curva S de Inversión</h3>
                            <div className="flex gap-3 text-[10px] font-semibold uppercase"><span className="text-slate-400">● Plan</span><span className="text-blue-600">● Físico</span><span className="text-emerald-600">● Pagado</span></div>
                        </div>
                        <div className="h-56 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9"/>
                                    <XAxis dataKey="label" tick={{fontSize: 10}} axisLine={false} tickLine={false}/>
                                    <YAxis tickFormatter={(val) => `${(val/1000000).toFixed(0)}M`} tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                                    <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} formatter={(value) => formatCurrency(value)} />
                                    <Line type="monotone" dataKey="plannedAccum" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                                    <Area type="monotone" dataKey="physicalAccum" fill="rgba(59, 130, 246, 0.05)" stroke="#3b82f6" strokeWidth={3} />
                                    <Line type="monotone" dataKey="financialAccum" stroke="#10b981" strokeWidth={2} dot={{r: 4, strokeWidth: 0, fill: '#10b981'}} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
                            <h3 className="font-bold text-slate-800 text-sm mb-4">Incidencia por Módulos</h3>
                            <div className="h-[400px] w-full"> 
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart layout="vertical" data={moduleStats} margin={{ top: 5, right: 60, left: 40, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9"/>
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 9, fill: '#64748b'}} interval={0} tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val}/>
                                        <RechartsTooltip cursor={{fill: '#f8fafc'}} formatter={(value, name) => { if (name === 'incidence') return [`${value.toFixed(2)}%`, 'Incidencia']; return [formatCurrency(value), 'Presupuesto']; }} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px'}}/>
                                        <Bar dataKey="totalBudget" radius={[0, 4, 4, 0]} barSize={20}>
                                            <LabelList dataKey="incidence" position="right" formatter={(val) => `${val.toFixed(2)}%`} style={{ fontSize: '10px', fill: '#64748b', fontWeight: 'bold' }} />
                                            {moduleStats.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-slate-100 bg-slate-50"><h3 className="text-sm font-bold text-slate-700">Estado de Avance por Módulos</h3></div>
                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-xs text-left min-w-[600px]">
                                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                                        <tr><th className="px-4 py-3">Módulo</th><th className="px-4 py-3 text-right">Presupuesto</th><th className="px-4 py-3 text-right">Ejecutado</th><th className="px-4 py-3 text-center">Avance</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {moduleStats.map((mod, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-3 font-medium text-slate-800 flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[idx % COLORS.length]}}></div>{mod.name}</td>
                                                <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(mod.totalBudget)}</td>
                                                <td className="px-4 py-3 text-right font-medium text-blue-600">{formatCurrency(mod.executedAccum)}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-full bg-slate-200 rounded-full h-1.5 flex-1"><div className="bg-emerald-500 h-1.5 rounded-full" style={{width: `${Math.min(mod.progress, 100)}%`}}></div></div>
                                                        <span className="text-[10px] font-bold w-8 text-right">{mod.progress.toFixed(1)}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* NUEVA SECCIÓN: HISTÓRICO DE COBROS */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-6">
                        <div className="p-4 border-b border-slate-100 bg-slate-50">
                            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2"><DollarSign size={16} className="text-emerald-600"/> Histórico de Cobros por Planilla</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left min-w-[700px]">
                                <thead className="bg-slate-50 font-bold text-slate-500 border-b border-slate-200">
                                    <tr><th className="px-4 py-3">Periodo</th><th className="px-4 py-3 text-right">Monto Bruto</th><th className="px-4 py-3 text-right">Amort. Anticipo</th><th className="px-4 py-3 text-right">Penalización</th><th className="px-4 py-3 text-right text-emerald-600">Líquido Pagable</th><th className="px-4 py-3 text-right">% Cobrado (Mes)</th><th className="px-4 py-3 text-right">% Cobrado (Acum)</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {monthlyData.map((row) => (
                                        <tr key={row.month} className={`hover:bg-slate-50 transition-colors ${row.month === selectedPeriod ? "bg-blue-50/50" : ""}`}>
                                            <td className="px-4 py-2 font-medium text-slate-700">{row.label} ({row.period})</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(row.physicalPartial)}</td>
                                            <td className="px-4 py-2 text-right text-amber-600">-{formatCurrency(row.amortization)}</td>
                                            <td className="px-4 py-2 text-right text-rose-600">{row.penalty > 0 ? `-${formatCurrency(row.penalty)}` : '-'}</td>
                                            <td className="px-4 py-2 text-right font-bold text-emerald-600">{formatCurrency(row.liquidPartial)}</td>
                                            <td className="px-4 py-2 text-right"><span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">{row.percentCollectedPeriod?.toFixed(2)}%</span></td>
                                             <td className="px-4 py-2 text-right font-medium text-slate-500">{row.progressFinancialNoAdv?.toFixed(2)}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ) : (
                /* VISTA DETALLE ITEMS (Pestaña 2) */
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm flex flex-col h-full animate-fade-in overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <div className="flex items-center gap-4">
                            <h3 className="font-bold text-slate-800 text-sm">Planilla {currentPeriodData.fullLabel}</h3>
                            <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold hidden sm:inline-block">Actividades Ejecutadas</span>
                        </div>
                        <button onClick={() => setCertificateView(!certificateView)} className="text-xs px-3 py-1.5 rounded-md border bg-white hover:bg-slate-50">{certificateView ? 'Ver Completo' : 'Solo Movimiento'}</button>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-xs text-left text-slate-600 min-w-[800px]">
                            <thead className="bg-slate-50 sticky top-0 z-10 text-slate-500 font-semibold uppercase tracking-wider">
                                <tr>
                                    <th className="px-4 py-2 border-b">Item</th>
                                    <th className="px-4 py-2 border-b">Descripción</th>
                                    <th className="px-4 py-2 border-b text-right">Cant. {currentPeriodData.period}</th>
                                    <th className="px-4 py-2 border-b text-right">Bs. {currentPeriodData.period}</th>
                                    {!certificateView && <th className="px-4 py-2 border-b text-right">% Acum</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {processedItems.filter(i => (i.historial[selectedPeriod]?.qtyPartial > 0 || !certificateView)).map((item, idx) => {
                                    const hist = item.historial[selectedPeriod];
                                    return (
                                        <tr key={idx} className="hover:bg-slate-50">
                                            <td className="px-4 py-2 font-mono text-slate-500">{item.item}</td>
                                            <td className="px-4 py-2 truncate max-w-xs">{item.actividad}</td>
                                            <td className="px-4 py-2 text-right font-bold text-blue-700 bg-blue-50/30">{hist.qtyPartial}</td>
                                            <td className="px-4 py-2 text-right font-medium text-slate-800">{formatCurrency(hist.amtPartial)}</td>
                                            {!certificateView && <td className="px-4 py-2 text-right text-slate-400">{((hist.qtyAccum/item.cantidad_vigente)*100).toFixed(0)}%</td>}
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
                        <div className="flex justify-end gap-8 text-xs text-slate-500">
                            <div className="text-right">
                                <span className="block uppercase font-bold tracking-wider mb-0.5">Monto Certificado (Bruto)</span>
                                <span className="font-bold text-sm text-slate-800">{formatCurrency(currentPeriodData.physicalPartial)}</span>
                            </div>
                            <div className="text-right">
                                <span className="block uppercase font-bold tracking-wider mb-0.5">Amort. Anticipo (18.30%)</span>
                                <span className="font-bold text-sm text-amber-600">-{formatCurrency(currentPeriodData.amortization)}</span>
                            </div>
                        </div>
                        {currentPeriodData.penalty > 0 && (
                            <div className="flex justify-end gap-8 text-xs border-t border-slate-200 pt-2 border-dashed">
                                <div className="text-right">
                                    <span className="block uppercase font-bold tracking-wider mb-0.5 text-rose-500 flex items-center justify-end gap-1"><FileWarning size={12}/> Multas / Penalizaciones</span>
                                    <span className="font-bold text-sm text-rose-600">-{formatCurrency(currentPeriodData.penalty)}</span>
                                </div>
                            </div>
                        )}
                        <div className="flex justify-end pt-3 border-t border-slate-300">
                            <div className="text-right">
                                <span className="block uppercase font-black tracking-wider mb-0.5 text-blue-600">Líquido Pagable</span>
                                <span className="font-black text-xl text-blue-700">{formatCurrency(currentPeriodData.liquidPartial)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            </main>
        </div>
      </div>
      
      <div className="bg-slate-950 text-slate-500 text-[10px] py-1 px-6 text-center shrink-0 border-t border-slate-800 w-full z-50">
          Desarrollado por <strong>Zacarias Ortega</strong> para el Proyecto Construcción Hospital de Segundo Nivel Isaias - Oruro
      </div>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onLoginSuccess={(u) => setUser(u)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} currentMods={modifications} onSaveMods={saveSettings}/>}
    </div>
  );
}