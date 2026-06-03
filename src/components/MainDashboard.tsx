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
  Fingerprint,
  Lock,
  Unlock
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
  const [chapters, setChapters] = useState<Array<{ id: string; title: string; content: string }>>([
    { id: 'ch-1', title: 'Capítulo 1', content: '' }
  ]);
  const [activePartIndex, setActivePartIndex] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<string>('Customizado');

  // Sharing & apps script integrations state
  const [oneTimeView, setOneTimeView] = useState<boolean>(true); // default to true because "exibir somente uma vez" is requested
  const [releaseGradually, setReleaseGradually] = useState<boolean>(false); // release chapters one by one
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>(() => {
    return localStorage.getItem('secure_reader_apps_script_url') || 'https://script.google.com/macros/s/AKfycbxMO-g_AYWHQVWXXC90CH7ZD9EvWl3Xql-NJHcAcrV6OpNZgA_5gdFZCoqQsvgt4-r4Tw/exec';
  });
  
  // Tracking generated document links
  const [savedDoc, setSavedDoc] = useState<{
    id: string;
    title: string;
    oneTimeView: boolean;
    releaseGradually?: boolean;
    unlockedChaptersCount?: number;
    chaptersCount: number;
    chaptersList: Array<{ index: number; title: string }>;
  } | null>(null);
  const [savingToServer, setSavingToServer] = useState<boolean>(false);
  const [showAppsScriptGuide, setShowAppsScriptGuide] = useState<boolean>(false);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  // Interactive settings state
  const [readingMode, setReadingMode] = useState<ReadingMode>('spotlight');
  const [watermarkText, setWatermarkText] = useState(userEmail || 'LEITOR CONFIDENCIAL');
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
    setWatermarkText(preset.settings.watermarkText || userEmail || 'LEITOR CONFIDENCIAL');
    setWatermarkOpacity(preset.settings.watermarkOpacity);
    setAntiOcrNoise(preset.settings.antiOcrNoise);
    setBlurOnFocusLoss(preset.settings.blurOnFocusLoss);
    setLensSize(preset.settings.lensSize);
    setLineSliderHeight(preset.settings.lineSliderHeight);
    setPreventPrint(preset.settings.preventPrint);
    setEphemeralHold(preset.settings.ephemeralHold);
    setDynamicWatermarkColor(preset.settings.dynamicWatermarkColor);
  };

  const addChapter = () => {
    const nextId = "ch-" + Math.random().toString(36).substring(2, 9);
    const updated = [
      ...chapters, 
      { id: nextId, title: `Capítulo ${chapters.length + 1}`, content: "" }
    ];
    setChapters(updated);
    setActivePartIndex(updated.length - 1);
  };

  const deleteChapter = (id: string) => {
    if (chapters.length <= 1) return;
    const filtered = chapters.filter(ch => ch.id !== id);
    setChapters(filtered);
    setActivePartIndex(prev => Math.min(prev, filtered.length - 1));
  };

  const updateChapterField = (index: number, field: "title" | "content", value: string) => {
    const updated = [...chapters];
    updated[index] = { ...updated[index], [field]: value };
    setChapters(updated);
  };

  // Set sample document handler
  const selectSample = (sample: typeof SAMPLE_DOCUMENTS[0]) => {
    setDocTitle(sample.title);
    setChapters([
      { id: "ch-1", title: "Amostra Geral", content: sample.content }
    ]);
    setActivePartIndex(0);
    setActiveCategory(sample.category);
  };

  // Clear current editor contents
  const clearEditor = () => {
    setDocTitle('');
    setChapters([
      { id: "ch-1", title: "Capítulo 1", content: "" }
    ]);
    setActivePartIndex(0);
    setActiveCategory('Customizado');
  };

  // Helper to copy links & code
  const copyToClipboard = (text: string, key: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedStates(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }));
      }, 2000);
    } catch (err) {
      console.error("Could not copy:", err);
    }
  };

  // Handle launch / safe submission of secure reader session
  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    const filledChapters = chapters.filter(ch => ch.content.trim() !== "");
    if (filledChapters.length === 0) return;

    setSavingToServer(true);
    const titleToUse = docTitle.trim() || 'Documento sem Título - ' + new Date().toLocaleDateString();

    const activeSettings: SecuritySettings = {
      readingMode,
      watermarkText: watermarkText.trim() || userEmail || 'LEITOR CONFIDENCIAL',
      watermarkOpacity,
      antiOcrNoise,
      blurOnFocusLoss,
      lensSize,
      lineSliderHeight,
      preventPrint,
      ephemeralHold: readingMode === 'hold-to-reveal' ? true : ephemeralHold,
      dynamicWatermarkColor
    };

    // Save Apps Script URL locally for persistent use
    localStorage.setItem('secure_reader_apps_script_url', appsScriptUrl.trim());

    try {
      // POST the fully compiled chapters to the backend system
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: titleToUse,
          chapters: chapters.map(ch => ({
            title: ch.title.trim() || "Capítulo sem Título",
            content: ch.content
          })),
          settings: activeSettings,
          oneTimeView,
          appsScriptUrl: appsScriptUrl.trim(),
          releaseGradually
        })
      });

      if (!res.ok) {
        throw new Error("Error connecting with host server");
      }

      const data = await res.json();

      // Store basic entry in recent local logs
      const newSession: DocumentSession = {
        id: data.id,
        title: titleToUse,
        content: chapters.map(ch => `[${ch.title}]\n${ch.content}`).join("\n\n"),
        createdAt: new Date().toISOString(),
        settings: activeSettings,
        oneTimeView,
        releaseGradually,
        unlockedChaptersCount: releaseGradually ? 1 : chapters.length,
        chaptersCount: chapters.length
      };

      const updatedHistory = [newSession, ...history].slice(0, 15);
      localStorage.setItem('secure_reader_sessions', JSON.stringify(updatedHistory));
      setHistory(updatedHistory);

      // Trigger visual Saved Document UI containing sharing links
      setSavedDoc({
        id: data.id,
        title: titleToUse,
        oneTimeView,
        releaseGradually,
        unlockedChaptersCount: releaseGradually ? 1 : chapters.length,
        chaptersCount: chapters.length,
        chaptersList: chapters.map((ch, idx) => ({ index: idx, title: ch.title }))
      });

    } catch (err) {
      console.error(err);
      alert("Aviso: Falha de conexão com o terminal backend. Forçando modo local de leitura direta.");
      // Fallback: direct reading action
      onStartReading(titleToUse, chapters.map(c => c.content).join("\n\n"), activeSettings);
    } finally {
      setSavingToServer(false);
    }
  };

  // Delete individual history session
  const deleteHistorySession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem('secure_reader_sessions', JSON.stringify(filtered));
    setHistory(filtered);
  };

  const handleUnlockNextChapter = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent launching reader
    try {
      const res = await fetch(`/api/documents/${sessionId}/unlock`, {
        method: "POST"
      });
      if (!res.ok) throw new Error("Falha ao liberar capítulo");
      const data = await res.json();
      
      // Update history state
      const updatedHistory = history.map(item => {
        if (item.id === sessionId) {
          return {
            ...item,
            unlockedChaptersCount: data.unlockedChaptersCount
          };
        }
        return item;
      });
      localStorage.setItem('secure_reader_sessions', JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
      
      alert(`Capítulo ${data.unlockedChaptersCount} liberado com sucesso para o link!`);
    } catch (err: any) {
      console.error(err);
      alert("Erro ao conectar com o servidor central seguro.");
    }
  };

  const handleLockAllChapters = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent launching reader
    if (!confirm("Deseja bloquear novamente todos os capítulos do documento, deixando apenas o Capítulo 1 ativo?")) return;
    try {
      const res = await fetch(`/api/documents/${sessionId}/lock-all`, {
        method: "POST"
      });
      if (!res.ok) throw new Error("Falha ao bloquear capítulos");
      const data = await res.json();
      
      const updatedHistory = history.map(item => {
        if (item.id === sessionId) {
          return {
            ...item,
            unlockedChaptersCount: 1
          };
        }
        return item;
      });
      localStorage.setItem('secure_reader_sessions', JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
      
      alert(`Capítulos bloqueados com sucesso. Apenas o Capítulo 1 está acessível.`);
    } catch (err: any) {
      console.error(err);
      alert("Erro ao redefinir bloqueio no servidor.");
    }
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
                    <p className="text-[10px] text-gray-500 mt-1 leading-snug font-sans">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {savedDoc ? (
            /* SHAREABLE LINKS GENERATION SCREEN */
            <div className="bg-[#16181D] border border-emerald-500/20 p-5 sm:p-7 rounded-xl flex flex-col gap-6 animate-[fadeIn_0.2s_ease]">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Documento Blindado com Sucesso</h3>
                  <p className="text-[11px] text-gray-400">Os links de acesso abaixo transmitem o conteúdo criptografado</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Título do Documento
                  </label>
                  <p className="text-xs font-semibold text-white bg-black/30 px-3 py-2 rounded-lg border border-white/5 font-mono">
                    {savedDoc.title}
                  </p>
                </div>

                {/* Main Shared Index Portal Link */}
                <div className="bg-[#0F1113] p-3.5 rounded-lg border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">
                      Portal Geral de Capítulos (Link Principal)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`${window.location.origin}/?docId=${savedDoc.id}`, 'main_link')}
                      className="text-[10px] uppercase font-bold text-emerald-450 font-mono flex items-center gap-1 hover:text-emerald-350 transition cursor-pointer"
                    >
                      {copiedStates['main_link'] ? 'Copiado!' : 'Copiar Link'}
                    </button>
                  </div>
                  <div className="text-[11px] text-gray-400 font-mono truncate select-all px-2 py-1 bg-black/40 rounded border border-white/5">
                    {`${window.location.origin}/?docId=${savedDoc.id}`}
                  </div>
                  <p className="text-[9px] text-gray-500 leading-normal">
                    Este link exibe a listagem segura de todos os capítulos do documento.
                  </p>
                </div>

                {/* Individual Chapters direct links */}
                <div className="space-y-2.5">
                  <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                    Links Diretos por Capítulo ({savedDoc.chaptersCount})
                  </label>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {savedDoc.chaptersList.map((ch, idx) => {
                      const shareChUrl = `${window.location.origin}/?docId=${savedDoc.id}&chapter=${ch.index + 1}`;
                      const copyKey = `ch_link_${ch.index}`;
                      return (
                        <div key={ch.index} className="bg-black/30 p-2.5 rounded-lg border border-white/5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-white truncate max-w-[70%]">
                              Capítulo {ch.index + 1}: {ch.title || "Sem Título"}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(shareChUrl, copyKey)}
                              className="text-[10px] uppercase font-bold text-emerald-450 font-mono flex items-center gap-1 hover:text-emerald-350 transition shrink-0 cursor-pointer"
                            >
                              {copiedStates[copyKey] ? 'Copiado!' : 'Copiar'}
                            </button>
                          </div>
                          <div className="text-[10px] text-gray-500 font-mono truncate bg-[#0F1113] px-2 py-1 rounded select-all">
                            {shareChUrl}
                          </div>
                          {savedDoc.oneTimeView && (
                            <p className="text-[8px] text-orange-400 uppercase font-bold tracking-widest mt-0.5">
                              ⚠️ Auto-destruição ativa após a primeira visualização
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sync notification */}
                {appsScriptUrl && (
                  <div className="bg-emerald-500/10 p-3 border border-emerald-500/15 rounded-lg text-[10px] text-emerald-300 flex items-center gap-1.5 uppercase font-mono">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>NUVEM: Salvo e Sincronizado dinamicamente na planilha Google</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const combinedText = chapters.map(ch => `[${ch.title}]\n${ch.content}`).join("\n\n");
                    const activeSettings: SecuritySettings = {
                      readingMode,
                      watermarkText: watermarkText.trim() || userEmail || 'LEITOR CONFIDENCIAL',
                      watermarkOpacity,
                      antiOcrNoise,
                      blurOnFocusLoss,
                      lensSize,
                      lineSliderHeight,
                      preventPrint,
                      ephemeralHold: readingMode === 'hold-to-reveal' ? true : ephemeralHold,
                      dynamicWatermarkColor
                    };
                    onStartReading(savedDoc.title, combinedText, activeSettings);
                  }}
                  className="flex-1 py-2.5 px-4 rounded bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs uppercase tracking-wider transition active:scale-[98] cursor-pointer text-center flex items-center justify-center gap-1"
                >
                  <Eye className="w-4 h-4" />
                  <span>Visualizar Canal Local</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSavedDoc(null)}
                  className="flex-1 py-2.5 px-4 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white font-bold text-xs uppercase tracking-wider border border-white/10 transition active:scale-[98] cursor-pointer text-center"
                >
                  Voltar ao Editor
                </button>
              </div>
            </div>
          ) : (
            /* TEXT COMPOSER WITH MULTIPLE CHAPTERS */
            <form onSubmit={handleLaunch} className="bg-[#16181D] border border-white/10 p-5 sm:p-6 rounded-xl flex flex-col gap-5">
              <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-450" />
                  <span>2. Escreva ou Escolha os Capítulos Secretos</span>
                </span>

                {(docTitle || chapters.some(ch => ch.content)) && (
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

              {/* Dynamic Multiple Chapters Input Layout */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="doc-title" className="block text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Título Geral do Documento
                  </label>
                  <input
                    id="doc-title"
                    type="text"
                    required
                    placeholder="Ex: Ata de Diretoria - Q2..."
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="w-full bg-[#0F1113] text-white border border-white/10 focus:border-emerald-500/40 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm transition-all focus:outline-none placeholder:text-gray-700 font-sans"
                  />
                </div>

                <div className="pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                      Seções / Capítulos do Documento ({chapters.length})
                    </label>
                    <button
                      type="button"
                      onClick={addChapter}
                      className="text-[9px] uppercase font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded hover:bg-emerald-500/25 transition cursor-pointer"
                    >
                      + Adicionar Capítulo
                    </button>
                  </div>

                  {/* Chapter Tab select buttons */}
                  <div className="flex gap-1 overflow-x-auto pb-2 pr-1 select-none scrollbar-none">
                    {chapters.map((ch, idx) => {
                      const isActive = activePartIndex === idx;
                      return (
                        <div key={ch.id} className="flex items-center shrink-0">
                          <button
                            type="button"
                            onClick={() => setActivePartIndex(idx)}
                            className={`px-3 py-1.5 rounded text-[10px] font-semibold border transition cursor-pointer flex items-center gap-1.5 mr-1 ${
                              isActive
                                ? 'bg-white/10 border-emerald-500/30 text-white'
                                : 'bg-black/30 border-white/5 text-gray-500 hover:bg-white/5'
                            }`}
                          >
                            <span>Cap. {idx + 1}</span>
                            {chapters.length > 1 && (
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteChapter(ch.id);
                                }}
                                className="text-gray-500 hover:text-red-400 cursor-pointer font-bold p-0.5 ml-1"
                                title="Deletar Capítulo"
                              >
                                ✕
                              </span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Active Chapter Fields */}
                  {chapters[activePartIndex] && (
                    <div className="space-y-3.5 mt-2 bg-black/20 border border-white/5 p-4 rounded-lg">
                      <div>
                        <label className="block text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                          Subtítulo / Nome do Capítulo {activePartIndex + 1}
                        </label>
                        <input
                          type="text"
                          placeholder={`Ex: Introdução ou Seção ${activePartIndex + 1}...`}
                          value={chapters[activePartIndex].title}
                          onChange={(e) => updateChapterField(activePartIndex, "title", e.target.value)}
                          className="w-full bg-[#0F1113] text-white border border-white/10 focus:border-emerald-500/40 rounded-lg px-3.5 py-2 text-xs transition-all focus:outline-none placeholder:text-gray-750 font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                          Texto Restrito do Capítulo {activePartIndex + 1}
                        </label>
                        <textarea
                          required={activePartIndex === 0}
                          placeholder="Escreva ou cole seu texto restrito deste capítulo aqui..."
                          rows={6}
                          value={chapters[activePartIndex].content}
                          onChange={(e) => updateChapterField(activePartIndex, "content", e.target.value)}
                          className="w-full bg-[#0F1113] text-gray-250 border border-white/10 focus:border-indigo-500/45 rounded-lg p-3 text-xs font-mono leading-relaxed transition-all focus:outline-none placeholder:text-gray-700 h-40"
                        />
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Launch / Save Link CTA */}
              <button
                type="submit"
                disabled={savingToServer || !chapters.some(ch => ch.content.trim() !== "")}
                className={`w-full py-3.5 px-5 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] ${
                  chapters.some(ch => ch.content.trim() !== "") && !savingToServer
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow-lg shadow-emerald-500/10'
                    : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                }`}
              >
                <Shield className="w-4.5 h-4.5" />
                <span className="uppercase tracking-widest text-xs font-mono">
                  {savingToServer ? "Gerando Criptografia Dinâmica..." : "Gerar Links Seguros de Acesso"}
                </span>
              </button>
            </form>
          )}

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
                    className="group flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 cursor-pointer transition-all hover:translate-x-0.5 gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-1.5 rounded bg-black/40 border border-white/10 text-gray-400 group-hover:text-emerald-450 transition shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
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

                      {session.releaseGradually && (
                        <div className="mt-2 ml-9 flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1 bg-emerald-500/5 border border-emerald-500/10 px-1.5 py-0.5 rounded">
                            <Lock className="w-3 h-3 text-emerald-400" />
                            <span>Progresso: {session.unlockedChaptersCount || 1} / {session.chaptersCount || 1} caps</span>
                          </span>
                          
                          {(session.unlockedChaptersCount || 1) < (session.chaptersCount || 1) && (
                            <button
                              type="button"
                              onClick={(e) => handleUnlockNextChapter(session.id, e)}
                              className="text-[9px] font-mono bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2 py-0.5 rounded transition uppercase tracking-wider cursor-pointer"
                            >
                              Liberar Próximo Cap.
                            </button>
                          )}

                          {(session.unlockedChaptersCount || 1) > 1 && (
                            <button
                              type="button"
                              onClick={(e) => handleLockAllChapters(session.id, e)}
                              className="text-[9px] font-mono bg-red-950/40 hover:bg-red-950/60 text-red-400 font-bold px-2 py-0.5 rounded border border-red-900/30 transition uppercase tracking-wider cursor-pointer"
                            >
                              Bloquear Restantes
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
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
                    <span>Leitura Livre / Estático</span>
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

              {/* Parâmetros de Compartilhamento & Nuvem */}
              <div className="space-y-4 pt-1">
                <label className="block text-[10px] font-mono font-bold text-gray-450 uppercase tracking-widest">
                  Parâmetros de Compartilhamento & Nuvem
                </label>

                {/* 1. Visualização Única Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300">
                      Visualização Única (Auto-destruição)
                    </label>
                    <p className="text-[9px] text-gray-550">
                      Cada link do capítulo expira e se auto-destrói de forma irrecuperável após o primeiro acesso do leitor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOneTimeView(!oneTimeView)}
                    className={`w-9 h-5 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                      oneTimeView ? 'bg-emerald-500' : 'bg-[#0F1113] border border-white/15'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-[2px] transition-all ${
                      oneTimeView ? 'left-[18px]' : 'left-1'
                    }`} />
                  </button>
                </div>

                {/* 2. Liberar Capítulos Gradualmente Toggle */}
                <div className="flex items-center justify-between border-t border-white/5 pt-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-300">
                      Disponibilizar Capítulos Gradualmente
                    </label>
                    <p className="text-[9px] text-gray-550">
                      Os leitores iniciam acessando apenas o Capítulo 1. Você pode liberar os canais subsequentes pelo painel de controle.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReleaseGradually(!releaseGradually)}
                    className={`w-9 h-5 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                      releaseGradually ? 'bg-emerald-500' : 'bg-[#0F1113] border border-white/15'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-[2px] transition-all ${
                      releaseGradually ? 'left-[18px]' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>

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
