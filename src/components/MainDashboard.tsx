import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Eye, 
  FileText, 
  Key, 
  Sliders, 
  HelpCircle, 
  Sparkles, 
  Clock, 
  Trash2, 
  Check, 
  Info, 
  SlidersHorizontal,
  ChevronRight,
  AlertTriangle,
  Fingerprint
} from 'lucide-react';
import { ReadingMode, SecuritySettings, DocumentSession } from '../types';

interface MainDashboardProps {
  onStartReading: (title: string, content: string, settings: SecuritySettings) => void;
  userEmail: string;
}

const PRESETS = [
  {
    id: 'paranoid',
    name: 'Blindado Total (Espião)',
    description: 'Nível máximo. Proteção biométrica, lanterna estreita, ruído anti-OCR e bloqueio de foco.',
    settings: {
      readingMode: 'hold-to-reveal' as ReadingMode,
      watermarkText: '', // Will default to email
      watermarkOpacity: 0.25,
      antiOcrNoise: true,
      blurOnFocusLoss: true,
      lensSize: 60,
      lineSliderHeight: 50,
      preventPrint: true,
      ephemeralHold: true,
      dynamicWatermarkColor: '#ef4444' // red-500
    }
  },
  {
    id: 'spotlight-standard',
    name: 'Lanterna Focada',
    description: 'Revelação guiada por lanterna móvel circular ao redor do mouse.',
    settings: {
      readingMode: 'spotlight' as ReadingMode,
      watermarkText: '',
      watermarkOpacity: 0.15,
      antiOcrNoise: true,
      blurOnFocusLoss: true,
      lensSize: 80,
      lineSliderHeight: 60,
      preventPrint: true,
      ephemeralHold: false,
      dynamicWatermarkColor: '#10b981' // emerald
    }
  },
  {
    id: 'horizontal-slider',
    name: 'Lente de Linha Fatiada',
    description: 'Fissura horizontal para leitura linha por linha. Protege contra fotos panorâmicas.',
    settings: {
      readingMode: 'line-slider' as ReadingMode,
      watermarkText: '',
      watermarkOpacity: 0.12,
      antiOcrNoise: true,
      blurOnFocusLoss: true,
      lensSize: 75,
      lineSliderHeight: 55,
      preventPrint: true,
      ephemeralHold: false,
      dynamicWatermarkColor: '#6366f1' // indigo
    }
  },
  {
    id: 'clean-protected',
    name: 'Estático Protegido',
    description: 'Texto totalmente legível com proteção de print, bloqueio de cópia e watermarks ativos.',
    settings: {
      readingMode: 'static-protected' as ReadingMode,
      watermarkText: '',
      watermarkOpacity: 0.10,
      antiOcrNoise: false,
      blurOnFocusLoss: true,
      lensSize: 90,
      lineSliderHeight: 60,
      preventPrint: true,
      ephemeralHold: false,
      dynamicWatermarkColor: '#f59e0b' // amber
    }
  }
];

const SAMPLE_DOCUMENTS = [
  {
    title: "Ata de Fusão Confidencial - Projeto Antigravity",
    content: `Ata de Reunião de Diretoria de Extraordinária – Confidencialidade Absoluta.
Data da Reunião: 2 de Junho de 2026.

As partes concordam que a incorporação dos ativos da Startup de Tecnologia em Cloud será avaliada em US$ 14.5 milhões. As patentes relacionadas à compressão de dados criptográficos integradas ao produto ficam integralmente transferidas à holding. O período de silêncio de negócios em bolsa de valores começará imediatamente a partir das zero horas de amanhã.

Membros presentes estão instruídos sob termos civis e criminais a não divulgar os codinomes das filiais estrangeiras. Qualquer vazamento será rastreado através de códigos lógicos dinâmicos (watermarks ocultos)`,
    category: "Negócios"
  },
  {
    title: "Receita Secreta e Aditivos Primários - Molho Estelar",
    content: `DOCUMENTO DE PROCEDIMENTO OPERACIONAL PADRÃO — COZINHA NUCLEAR
Código de Receita: EST-9002-X.

1. Derreta 250 gramas de gordura hidrogenada em temperatura controlada de 42°C.
2. Incorpore lentamente 13 gramas da mistura de óleos vegetais de canola e mostarda negra desidratada.
3. ADITIVO CRÍTICO: Insira exatamente 2 gotas da solução de lecitina concentrada em suspensão de açúcar mascavo. Se a mistura ferver antes deste procedimento, os lipídios serão cindidos e o sabor amargo característico se perderá.
4. Armazene o gel concentrado em recipientes térmicos pressurizados com argônio puro.`,
    category: "Segredo Industrial"
  },
  {
    title: "Código da Fórmula Física - Propulsão Eletromagnética",
    content: `CADERNO DE PESQUISAS FÍSICAS AVANÇADAS - DR. G. SILVA
Laboratório de Teste Térmico de Levitação Magnetohidrodinâmica.

A densidade de energia interna do fluxo de plasma é calibrada pela equação:
U(p) = (B^2 / 2μ0) * (1 - α * ΔT)

Onde α representa a constante térmica de dispersão residual calibrada para 0.00314, e B é o campo induzido em tesla. Os testes na câmara sob vácuo indicaram que se a bobina supercondutora atingir temperatura crítica acima de 78 Kelvin, ocorrerá quenching imediato com dispersão catastrófica de gás helio. Chaves térmicas auxiliares devem ser acionadas manualmente em até 4 segundos.`,
    category: "Pesquisa Científica"
  }
];

export default function MainDashboard({ onStartReading, userEmail }: MainDashboardProps) {
  // Document state
  const [docTitle, setDocTitle] = useState('');
  const [docContent, setDocContent] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Customizado');

  // Interactive settings state
  const [readingMode, setReadingMode] = useState<ReadingMode>('spotlight');
  const [watermarkText, setWatermarkText] = useState(userEmail || 'madilsonword@gmail.com');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.15);
  const [antiOcrNoise, setAntiOcrNoise] = useState(true);
  const [blurOnFocusLoss, setBlurOnFocusLoss] = useState(true);
  const [lensSize, setLensSize] = useState(75);
  const [lineSliderHeight, setLineSliderHeight] = useState(60);
  const [preventPrint, setPreventPrint] = useState(true);
  const [ephemeralHold, setEphemeralHold] = useState(false);
  const [dynamicWatermarkColor, setDynamicWatermarkColor] = useState('#10b981');

  // History state
  const [history, setHistory] = useState<DocumentSession[]>([]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('secure_reader_sessions');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local history", e);
    }
  }, []);

  // Set preset handler
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setReadingMode(preset.settings.readingMode);
    setWatermarkText(preset.settings.watermarkText || userEmail || 'madilsonword@gmail.com');
    setWatermarkOpacity(preset.settings.watermarkOpacity);
    setAntiOcrNoise(preset.settings.antiOcrNoise);
    setBlurOnFocusLoss(preset.settings.blurOnFocusLoss);
    setLensSize(preset.settings.lensSize);
    setLineSliderHeight(preset.settings.lineSliderHeight);
    setPreventPrint(preset.settings.preventPrint);
    setEphemeralHold(preset.settings.ephemeralHold);
    setDynamicWatermarkColor(preset.settings.dynamicWatermarkColor);
  };

  // Set sample document handler
  const selectSample = (sample: typeof SAMPLE_DOCUMENTS[0]) => {
    setDocTitle(sample.title);
    setDocContent(sample.content);
    setActiveCategory(sample.category);
  };

  // Clear current editor contents
  const clearEditor = () => {
    setDocTitle('');
    setDocContent('');
    setActiveCategory('Customizado');
  };

  // Handle launch of secure reader session
  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docContent.trim()) return;

    const titleToUse = docTitle.trim() || 'Documento sem Título - ' + new Date().toLocaleDateString();

    const activeSettings: SecuritySettings = {
      readingMode,
      watermarkText: watermarkText.trim() || userEmail || 'madilsonword@gmail.com',
      watermarkOpacity,
      antiOcrNoise,
      blurOnFocusLoss,
      lensSize,
      lineSliderHeight,
      preventPrint,
      ephemeralHold: readingMode === 'hold-to-reveal' ? true : ephemeralHold,
      dynamicWatermarkColor
    };

    // Save session in local history
    const newSession: DocumentSession = {
      id: Math.random().toString(36).substring(2, 11).toUpperCase(),
      title: titleToUse,
      content: docContent,
      createdAt: new Date().toISOString(),
      settings: activeSettings
    };

    try {
      const updatedHistory = [newSession, ...history].slice(0, 15); // Keep up to 15 items
      localStorage.setItem('secure_reader_sessions', JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
    } catch (err) {
      console.error("Failed to save session, localStorage full", err);
    }

    // Trigger parent callback
    onStartReading(titleToUse, docContent, activeSettings);
  };

  // Delete individual history session
  const deleteHistorySession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem('secure_reader_sessions', JSON.stringify(filtered));
    setHistory(filtered);
  };

  // security estimation score
  const calculateScore = () => {
    let score = 30;
    if (readingMode === 'spotlight') score += 25;
    if (readingMode === 'line-slider') score += 20;
    if (readingMode === 'hold-to-reveal') score += 30;
    if (blurOnFocusLoss) score += 15;
    if (preventPrint) score += 10;
    if (watermarkOpacity > 0.1) score += 10;
    if (antiOcrNoise) score += 10;
    return Math.min(100, score);
  };

  const securityScore = calculateScore();

  return (
    <div id="secure-dashboard" className="min-h-screen bg-[#0F1113] text-[#D1D5DB] flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Background radial highlight */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Header Area styled in compliance with Professional Polish guidelines */}
      <header className="h-16 border-b border-white/10 bg-[#16181D] py-4 px-4 sm:px-8 flex items-center shrink-0 z-30">
        <div className="max-w-7xl w-full mx-auto flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
                SecureReader Pro <span className="text-[9px] uppercase font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded">v1.1</span>
              </h1>
              <p className="text-[10px] sm:text-xs text-gray-450 hidden sm:block">
                Controle de vazamentos ópticos, estenografia e proteção contra fotografias de smartphone.
              </p>
            </div>
          </div>
          
          {/* User metadata badge */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-[10px] text-gray-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-gray-550">Operador:</span>
            <span>{userEmail || 'Convidado'}</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 z-10">
        
        {/* Left Side (7 layoutcols): Text Editor, Preloaded Content & History */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Preset Fast Selector */}
          <div className="bg-[#16181D] border border-white/10 p-5 rounded-xl">
            <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-450" />
              <span>1. Escolha o Perfil de Blindagem</span>
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESETS.map((preset) => {
                const isActive = readingMode === preset.settings.readingMode;
                return (
                  <button
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className={`text-left p-3.5 rounded-lg border transition-all active:scale-[0.99] ${
                      isActive 
                        ? 'bg-white/10 border-emerald-500/30 text-white' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 justify-between">
                      <span className="font-semibold text-xs tracking-tight">{preset.name}</span>
                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1 leading-snug">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Text Composer Form */}
          <form onSubmit={handleLaunch} className="bg-[#16181D] border border-white/10 p-5 sm:p-6 rounded-xl flex flex-col gap-5">
            <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-between">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-450" />
                <span>2. Escreva ou Escolha o Conteúdo Confidential</span>
              </span>

              {(docTitle || docContent) && (
                <button
                  type="button"
                  onClick={clearEditor}
                  className="text-[10px] text-gray-500 hover:text-red-400 transition cursor-pointer"
                >
                  Limpar Editor
                </button>
              )}
            </h2>

            {/* Preloaded Content Row */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-black/40 border border-white/10 rounded-lg">
              <span className="text-[9px] text-gray-550 px-2 font-mono uppercase tracking-widest">Amostras:</span>
              {SAMPLE_DOCUMENTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectSample(sample)}
                  className="text-[10px] uppercase font-semibold px-2.5 py-1 rounded bg-[#16181D] hover:bg-white/5 text-gray-300 hover:text-emerald-400 border border-white/5 transition-colors"
                >
                  {sample.category}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="doc-title" className="block text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  Título do Documento
                </label>
                <input
                  id="doc-title"
                  type="text"
                  placeholder="Ex: Ata de Diretoria - Q2..."
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full bg-[#0F1113] text-white border border-white/10 focus:border-emerald-500/40 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm transition-all focus:outline-none placeholder:text-gray-700"
                />
              </div>

              <div>
                <label htmlFor="doc-content" className="block text-[10px] font-mono font-bold text-[#9CA3AF] uppercase tracking-widest mb-1.5">
                  Texto Restrito (Sem limite de caracteres)
                </label>
                <textarea
                  id="doc-content"
                  required
                  placeholder="Escreva ou cole seu texto restrito aqui..."
                  rows={8}
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  className="w-full bg-[#0F1113] text-gray-250 border border-white/10 focus:border-indigo-500/45 rounded-lg p-3.5 text-xs sm:text-sm font-mono leading-relaxed transition-all focus:outline-none placeholder:text-gray-700 h-56"
                />
              </div>
            </div>

            {/* Launch CTA */}
            <button
              type="submit"
              disabled={!docContent.trim()}
              className={`w-full py-3.5 px-5 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] ${
                docContent.trim()
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow-lg shadow-emerald-500/10'
                  : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
              }`}
            >
              <Shield className="w-4.5 h-4.5" />
              <span className="uppercase tracking-widest text-xs">Ativar Modo de Leitura Blindado</span>
            </button>
          </form>

          {/* Session Local Logs / History */}
          <div className="bg-[#16181D] border border-white/10 p-5 rounded-xl">
            <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-450" />
              <span>Sessões Recentes Salvas Localmente</span>
            </h2>

            {history.length === 0 ? (
              <div className="text-center py-6 border-2 border-dashed border-white/5 rounded-lg text-gray-500 text-xs">
                Nenhum documento lido recentemente nesta sessão de navegador.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {history.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => onStartReading(session.title, session.content, session.settings)}
                    className="group flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 cursor-pointer transition-all hover:translate-x-0.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 rounded bg-black/40 border border-white/10 text-gray-400 group-hover:text-emerald-450 transition">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-xs truncate max-w-xs sm:max-w-md">
                          {session.title}
                        </p>
                        <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <span>Modo:</span>
                          <span className="text-gray-400 font-mono">
                            {session.settings.readingMode === 'spotlight' && 'Lanterna'}
                            {session.settings.readingMode === 'line-slider' && 'Lente Linha'}
                            {session.settings.readingMode === 'hold-to-reveal' && 'Biometria'}
                            {session.settings.readingMode === 'static-protected' && 'Estático'}
                          </span>
                          <span className="text-gray-750">//</span>
                          <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-slate-300 group-hover:translate-x-0.5 transition" />
                      <button
                        onClick={(e) => deleteHistorySession(session.id, e)}
                        className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition opacity-0 group-hover:opacity-100"
                        title="Excluir Histórico"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Side (5 layoutcols): Deep Protective Settings Customizer */}
        <section className="lg:col-span-12 xl:col-span-5 flex flex-col gap-6 w-full">
          <div className="bg-[#16181D] border border-white/10 p-5 sm:p-6 rounded-xl flex flex-col gap-5 sticky top-6">
            
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>3. Tuning de Parâmetros</span>
              </h2>

              {/* Protection level classification */}
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono border ${
                securityScore > 80 
                  ? 'bg-emerald-550/10 text-emerald-400 border-emerald-500/20' 
                  : securityScore > 50 
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                  : 'bg-red-500/10 text-red-500/20 border-red-500/20'
              }`}>
                NÍVEL {securityScore > 80 ? 'EXCELENTE' : 'MEDIANO'}
              </span>
            </div>

            {/* Real-time Score meter widget */}
            <div className="bg-[#0F1113] p-4 rounded-xl border border-white/5 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1.5">Potência de Blindagem Calculada</p>
              
              <div className="flex items-baseline justify-center gap-1 mt-0.5">
                <span className={`text-3xl sm:text-4.5xl font-black font-mono tracking-tight transition-colors duration-200 ${
                  securityScore > 80 ? 'text-emerald-400' : securityScore > 50 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {securityScore}%
                </span>
                <span className="text-[10px] uppercase font-mono tracking-wider text-gray-550">blindado</span>
              </div>

              {/* Status bar description */}
              <p className="text-[11px] text-gray-450 mt-2.5 leading-relaxed">
                {securityScore > 80 && "Excelente! Ofuscamento dinâmico ativo + envenenamento de DOM e barreiras sistêmicas severas."}
                {securityScore > 50 && securityScore <= 80 && "Bom nível de proteção para documentos padrão. Recomendável ativar a lanterna."}
                {securityScore <= 50 && "Aviso: A exibição estática aumenta sensivelmente a chance de fotos externas de celulares."}
              </p>
            </div>

            {/* Customization controls list */}
            <div className="space-y-4">
              
              {/* Reading mode selector buttons */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Modo Mecânico de Exibição
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setReadingMode('spotlight');
                      setActiveCategory('Customizado');
                    }}
                    className={`py-2 px-2.5 rounded-lg border font-medium text-[11px] transition-all flex items-center gap-1.5 justify-center cursor-pointer ${
                      readingMode === 'spotlight'
                        ? 'bg-[#0F1113] border-emerald-500 text-emerald-450 font-bold'
                        : 'bg-black/20 border-white/5 text-gray-450 hover:bg-black/30'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lanterna Móvel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setReadingMode('line-slider');
                      setActiveCategory('Customizado');
                    }}
                    className={`py-2 px-2.5 rounded-lg border font-medium text-[11px] transition-all flex items-center gap-1.5 justify-center cursor-pointer ${
                      readingMode === 'line-slider'
                        ? 'bg-[#0F1113] border-indigo-550 text-indigo-400 font-bold'
                        : 'bg-black/20 border-white/5 text-gray-450 hover:bg-black/30'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Lente de Linha</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setReadingMode('hold-to-reveal');
                      setActiveCategory('Customizado');
                    }}
                    className={`py-2 px-2.5 rounded-lg border font-medium text-[11px] transition-all flex items-center gap-1.5 justify-center cursor-pointer ${
                      readingMode === 'hold-to-reveal'
                        ? 'bg-[#0F1113] border-red-500 text-red-400 font-bold'
                        : 'bg-black/20 border-white/5 text-gray-450 hover:bg-black/30'
                    }`}
                  >
                    <Fingerprint className="w-3.5 h-3.5" />
                    <span>Biometria Hold</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setReadingMode('static-protected');
                      setActiveCategory('Customizado');
                    }}
                    className={`py-2 px-2.5 rounded-lg border font-medium text-[11px] transition-all flex items-center gap-1.5 justify-center cursor-pointer ${
                      readingMode === 'static-protected'
                        ? 'bg-[#0F1113] border-amber-500 text-amber-400 font-bold'
                        : 'bg-black/20 border-white/5 text-gray-450 hover:bg-black/30'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Geral Estático</span>
                  </button>
                </div>
              </div>

              {/* Sliding numeric parameters (Radius / Box scope) */}
              {readingMode === 'spotlight' && (
                <div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 mb-1">
                    <span className="uppercase tracking-wider">Raio da Lente (Lantern):</span>
                    <span className="text-emerald-450 font-bold font-mono">{lensSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="140"
                    value={lensSize}
                    onChange={(e) => {
                      setLensSize(Number(e.target.value));
                      setActiveCategory('Customizado');
                    }}
                    className="w-full accent-emerald-555 bg-[#0F1113] h-1.5 rounded-lg appearance-none cursor-pointer border border-white/5"
                  />
                  <p className="text-[9px] text-gray-550 leading-none mt-1">Valores menores limitam a quantidade de palavras reveladas por vez.</p>
                </div>
              )}

              {readingMode === 'line-slider' && (
                <div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 mb-1">
                    <span className="uppercase tracking-wider">Altura da Fissura de Linha:</span>
                    <span className="text-indigo-400 font-bold font-mono">{lineSliderHeight}px</span>
                  </div>
                  <input
                    type="range"
                    min="35"
                    max="120"
                    value={lineSliderHeight}
                    onChange={(e) => {
                      setLineSliderHeight(Number(e.target.value));
                      setActiveCategory('Customizado');
                    }}
                    className="w-full accent-indigo-500 bg-[#0F1113] h-1.5 rounded-lg appearance-none cursor-pointer border border-white/5"
                  />
                  <p className="text-[9px] text-gray-550 leading-none mt-1">Uma abertura menor evita varredura de câmeras adjacentes.</p>
                </div>
              )}

              {/* Watermark customize */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest mb-1.5">
                  Rastro Anti-Foto (Marca d'Água Diagonal)
                </label>
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="E-mail ou IP de autoria..."
                    value={watermarkText}
                    onChange={(e) => {
                      setWatermarkText(e.target.value);
                      setActiveCategory('Customizado');
                    }}
                    className="col-span-8 bg-[#0F1113] border border-white/10 focus:border-emerald-500/40 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-gray-700 focus:outline-none"
                  />
                  <select
                    value={watermarkOpacity.toString()}
                    onChange={(e) => {
                      setWatermarkOpacity(parseFloat(e.target.value));
                      setActiveCategory('Customizado');
                    }}
                    className="col-span-4 bg-[#0F1113] border border-white/10 rounded-lg px-2 text-xs text-slate-300 focus:outline-none cursor-pointer"
                  >
                    <option value="0">Oculto</option>
                    <option value="0.08">Fraca (8%)</option>
                    <option value="0.15">Média (15%)</option>
                    <option value="0.25">Opaca (25%)</option>
                    <option value="0.40">Forte (40%)</option>
                  </select>
                </div>
                <p className="text-[9px] text-gray-550 mt-1">Carimba o texto com informações do leitor para desencorajar fotos com smartphones externos.</p>
              </div>

              {/* Watermark Color swatch selector */}
              {watermarkOpacity > 0 && (
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest mb-1.5">
                    Cor da Marca d'Água
                  </label>
                  <div className="flex gap-2">
                    {[
                      { hex: '#10b981', name: 'Emerald' },
                      { hex: '#ef4444', name: 'Alerta' },
                      { hex: '#6366f1', name: 'Indigo' },
                      { hex: '#f59e0b', name: 'Gold' },
                      { hex: '#94a3b8', name: 'Slate' }
                    ].map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        onClick={() => {
                          setDynamicWatermarkColor(col.hex);
                          setActiveCategory('Customizado');
                        }}
                        style={{ backgroundColor: col.hex }}
                        className={`w-4 h-4 rounded-full border transition cursor-pointer ${
                          dynamicWatermarkColor === col.hex 
                            ? 'border-white scale-110' 
                            : 'border-transparent hover:scale-105'
                        }`}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              <hr className="border-white/10" />

              {/* Toggle Switch protections */}
              <div className="space-y-3 pt-1">
                
                {/* 1. Blur on window loss */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300">
                      Sentry de Desfocagem de Aba
                    </label>
                    <p className="text-[9px] text-gray-500">Apaga o texto instantaneamente se mudar de monitor ou perder o foco.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBlurOnFocusLoss(!blurOnFocusLoss);
                      setActiveCategory('Customizado');
                    }}
                    className={`w-9 h-5 rounded-full relative transition-colors cursor-pointer ${
                      blurOnFocusLoss ? 'bg-emerald-500' : 'bg-[#0F1113] border border-white/15'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-[2px] transition-all ${
                      blurOnFocusLoss ? 'left-[18px]' : 'left-1'
                    }`} />
                  </button>
                </div>

                {/* 2. Grid OCR Noise blocker */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300">
                      Película Anti-OCR (Grid de Ruído)
                    </label>
                    <p className="text-[9px] text-gray-500">Desenha um micro-quadriculado de laser para quebrar robôs leitores de PDF/OCR.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAntiOcrNoise(!antiOcrNoise);
                      setActiveCategory('Customizado');
                    }}
                    className={`w-9 h-5 rounded-full relative transition-colors cursor-pointer ${
                      antiOcrNoise ? 'bg-emerald-500' : 'bg-[#0F1113] border border-white/15'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-[2px] transition-all ${
                      antiOcrNoise ? 'left-[18px]' : 'left-1'
                    }`} />
                  </button>
                </div>

                {/* 3. Disable print completely */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300">
                      Veto Estrito de Impressoras
                    </label>
                    <p className="text-[9px] text-gray-500">Apaga todo conteúdo se o atalho de PDF ou impressão for iniciado.</p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="w-9 h-5 rounded-full relative bg-emerald-550 border border-emerald-500/20 cursor-not-allowed opacity-80"
                  >
                    <div className="w-3.5 h-3.5 rounded-full bg-black/80 absolute top-[1px] left-[18px]" />
                  </button>
                </div>
              </div>

            </div>

            {/* Explanatory Footer inside Box */}
            <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 text-[10px] text-indigo-300 flex items-start gap-1.5 leading-relaxed">
              <Info className="w-4 h-4 shrink-0 text-indigo-400 mt-0.5" />
              <span>
                Este leitor está integrado ao contêiner seguro no navegador em tempo de execução. Nenhuma informação escrita no editor é enviada a servidores de terceiros ou logs externos.
              </span>
            </div>

          </div>
        </section>

      </main>

      {/* Floating System Summary Log complies with Professional Polish height */}
      <footer className="h-12 shrink-0 z-10 border-t border-white/10 bg-[#16181D] px-6 flex items-center justify-between text-[10px] text-gray-500 tracking-wider font-mono w-full">
        <div className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>ESTRUTURA DE BLINDAGEM MECÂNICA COMPORTAMENTAL // PRONTO</span>
        </div>
        <div className="hidden sm:block">
          <span>REQUISITADO PARA AMBIENTE SEGURO DE GOOGLE AI STUDIO</span>
        </div>
      </footer>
    </div>
  );
}
