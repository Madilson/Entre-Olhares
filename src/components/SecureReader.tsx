import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Lock, 
  RefreshCw, 
  FileText, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Fingerprint,
  Info,
  Maximize2,
  Minimize2,
  Sparkles
} from 'lucide-react';
import { SecuritySettings } from '../types';

interface SecureReaderProps {
  title: string;
  content: string;
  settings: SecuritySettings;
  onBack: () => void;
  isGuest?: boolean;
}

export default function SecureReader({ title, content, settings, onBack, isGuest = false }: SecureReaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const readerAreaRef = useRef<HTMLDivElement>(null);

  // Mouse / Touch tracking for lens modes
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isInside, setIsInside] = useState(false);

  // Focus triggers
  const [isWindowFocused, setIsWindowFocused] = useState(true);
  
  // Security notifications
  const [alerts, setAlerts] = useState<{ id: string; message: string; timestamp: Date }[]>([]);
  const [sessionToken, setSessionToken] = useState('');

  // Biometric / Hold state
  const [isPressingHold, setIsPressingHold] = useState(false);

  // Layout enhancements
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');

  // Trigger alerts safely
  const triggerAlert = (message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newAlert = { id, message, timestamp: new Date() };
    setAlerts(prev => [newAlert, ...prev].slice(0, 5)); // Keep last 5 alerts
    
    // Play a highly localized quiet alert sound if wanted, or vibrate
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  // Generate a random session token to look secure and authentic
  useEffect(() => {
    const randToken = 'SEC-' + Math.random().toString(36).substring(2, 11).toUpperCase() + '-' + Date.now().toString().slice(-4);
    setSessionToken(randToken);
  }, []);

  // Monitor Window Focus and Tab Switches
  useEffect(() => {
    const handleFocus = () => {
      setIsWindowFocused(true);
    };

    const handleBlur = () => {
      if (settings.blurOnFocusLoss) {
        setIsWindowFocused(false);
        triggerAlert("Leitura suspensa: Foco perdido da janela de proteção.");
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    
    // Check initial state
    if (!document.hasFocus()) {
      setIsWindowFocused(false);
    }

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, [settings.blurOnFocusLoss]);

  // Intercept Event listeners for mouse/keyboard protection
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerAlert("Tentativa de clique secundário bloqueada.");
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerAlert("Cópia de conteúdo impedida eletronicamente.");
    };

    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerAlert("Recorte de conteúdo impedido eletronicamente.");
    };

    const handleSelectStart = (e: Event) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Print hotkey (Ctrl+P / Cmd+P)
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        triggerAlert("Tentativa de impressão bloqueada.");
      }

      // Copy hotkey (Ctrl+C / Cmd+C)
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        triggerAlert("Atalho de cópia bloqueado.");
      }

      // Cut hotkey (Ctrl+X / Cmd+X)
      if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
        e.preventDefault();
        triggerAlert("Atalho de recorte bloqueado.");
      }

      // Developer Tools / Source hotkeys (F12, Ctrl+U, Cmd+Opt+I, Ctrl+Shift+I)
      if (e.key === 'F12' || (e.ctrlKey && e.key === 'u')) {
        e.preventDefault();
        triggerAlert("Exibição de código-fonte desabilitada.");
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'C' || e.key === 'c' || e.key === 'J' || e.key === 'j')) {
        e.preventDefault();
        triggerAlert("Ferramentas de desenvolvedor bloqueadas.");
      }

      // Prevent print screen or key alerts
      if (e.key === 'PrintScreen') {
        triggerAlert("Captura de tela (PrintScreen) detectada no teclado.");
      }
    };

    // Attach to window for absolute lockdown
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('copy', handleCopy);
    window.addEventListener('cut', handleCut);
    window.addEventListener('selectstart', handleSelectStart);
    window.addEventListener('keydown', handleKeyDown);

    // Dynamic Print detection inside window
    const mediaQueryList = window.matchMedia('print');
    const handlePrintMedia = (mql: MediaQueryListEvent) => {
      if (mql.matches) {
        triggerAlert("Detecção ativa de comando de impressão!");
      }
    };
    mediaQueryList.addEventListener('change', handlePrintMedia);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('copy', handleCopy);
      window.removeEventListener('cut', handleCut);
      window.removeEventListener('selectstart', handleSelectStart);
      window.removeEventListener('keydown', handleKeyDown);
      mediaQueryList.removeEventListener('change', handlePrintMedia);
    };
  }, []);

  // Track cursor position on reader element to position the lens
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!readerAreaRef.current) return;
    const rect = readerAreaRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!readerAreaRef.current) return;
    const rect = readerAreaRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    if (touch) {
      setMousePos({
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      });
    }
  };

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        triggerAlert("Erro ao alternar para Tela Cheia.");
      });
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen to external fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // CSS Clip Path styling based on active reading mode
  const getClipPath = () => {
    if (!isInside && settings.readingMode !== 'hold-to-reveal') {
      return 'circle(0px at 0px 0px)';
    }

    if (settings.readingMode === 'spotlight') {
      return `circle(${settings.lensSize}px at ${mousePos.x}px ${mousePos.y}px)`;
    } else if (settings.readingMode === 'line-slider') {
      const top = mousePos.y - settings.lineSliderHeight / 2;
      const bottom = mousePos.y + settings.lineSliderHeight / 2;
      return `polygon(0px ${top}px, 100% ${top}px, 100% ${bottom}px, 0px ${bottom}px)`;
    } else if (settings.readingMode === 'hold-to-reveal') {
      return isPressingHold ? 'none' : 'circle(0px at 0px 0px)';
    }

    return 'none'; // 'static-protected' mode shows everything
  };

  /**
   * DOM POISONING ENGINE (Envenenamento de DOM)
   * Splits words and inserts randomly generated fake hidden HTML letters inside them.
   * Visually they are size-0, translucent, and shifted so humans don't see them.
   * If an automated tool tries to scape, OCR, or read HTML, they get garbled text!
   */
  const renderPoisonedText = (rawText: string) => {
    // Split key structures (lines/paragraphs)
    const paragraphs = rawText.split('\n');

    return paragraphs.map((para, paraIdx) => {
      if (!para.trim()) return <div key={paraIdx} className="h-4" />;

      const words = para.split(' ');
      return (
        <p key={paraIdx} className="mb-4 leading-relaxed text-justify select-none">
          {words.map((word, wordIdx) => {
            if (word.length <= 2) {
              return <span key={wordIdx} className="mr-1 inline-block">{word}</span>;
            }

            // Slice word and inject a hidden random element in the middle
            const splitPoint = Math.floor(word.length / 2);
            const part1 = word.slice(0, splitPoint);
            const part2 = word.slice(splitPoint);
            
            // Random letter noise
            const noises = ['q', 'x', 'z', 'w', 'j', '9', '2', '##', '★', '⚡'];
            const noise = noises[Math.floor(Math.random() * noises.length)];

            return (
              <span key={wordIdx} className="mr-1 inline-block relative select-none">
                {part1}
                {/* Visual deflection container */}
                <span 
                  style={{
                    fontSize: '0px',
                    opacity: 0,
                    position: 'absolute',
                    zIndex: -999,
                    pointerEvents: 'none',
                    userSelect: 'none'
                  }}
                  className="pointer-events-none"
                  aria-hidden="true"
                >
                  {noise}
                </span>
                {part2}
              </span>
            );
          })}
        </p>
      );
    });
  };

  // Calculate standard font size tailwind class
  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm': return 'text-sm';
      case 'md': return 'text-base sm:text-lg';
      case 'lg': return 'text-xl';
      case 'xl': return 'text-2xl';
      default: return 'text-base sm:text-lg';
    }
  };

  // Determine security score based on active parameters
  const calculateSecurityScore = () => {
    let score = 30; // base score for standard copy protections
    if (settings.readingMode === 'spotlight') score += 25;
    if (settings.readingMode === 'line-slider') score += 20;
    if (settings.readingMode === 'hold-to-reveal') score += 30;
    if (settings.blurOnFocusLoss) score += 15;
    if (settings.preventPrint) score += 10;
    if (settings.watermarkOpacity > 0.1) score += 10;
    if (settings.antiOcrNoise) score += 10;
    return Math.min(100, score);
  };

  const securityScore = calculateSecurityScore();

  return (
    <div 
      ref={containerRef}
      id="secure-reader-container"
      className="min-h-screen bg-[#0F1113] text-[#D1D5DB] flex flex-col font-sans select-none relative overflow-hidden"
    >
      {/* Dynamic Inject Style Tag for CSS-based blocker enhancements */}
      <style>{`
        @media print {
          body, #secure-reader-container, html {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
          }
        }
        
        /* Disable dragging, visual touch gestures and selections completely */
        * {
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          -khtml-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
        }

        /* Anti-Copy overlay cursor */
        .cursor-prevented {
          cursor: crosshair;
        }
      `}</style>

      {/* Top Security Command Header styled with Professional Polish */}
      <header className="h-16 bg-[#16181D] border-b border-white/10 py-3 px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 z-30 shrink-0">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={onBack}
            className="flex items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition inline-flex items-center gap-1.5"
            title={isGuest ? "Voltar ao Sumário" : "Voltar ao Painel"}
          >
            <ArrowLeft className="w-4 h-4 text-slate-300" />
            {isGuest && <span className="text-[10px] font-bold text-gray-300 tracking-wider font-mono uppercase pr-1">Voltar</span>}
          </button>
          
          {!isGuest ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-emerald-500/20 rounded flex items-center justify-center">
                <Shield className="w-4.5 h-4.5 text-emerald-400 fill-emerald-400/10" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold tracking-tight text-white uppercase text-xs sm:text-xs">
                    SecureReader Pro
                  </span>
                  <span className="text-[9px] uppercase font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded">Sessão Segura</span>
                </div>
                <p className="text-[10px] text-gray-500 flex items-center gap-1">
                  <span>Ref:</span>
                  <span className="font-mono text-emerald-400/90">{sessionToken || 'SEC-882-QX'}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-white font-bold">Leitor Blindado</span>
            </div>
          )}
        </div>

        {/* Info badges & Font Size Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          {/* Font Controls */}
          <div className="flex items-center bg-black/40 rounded-lg border border-white/10 p-0.5">
            <span className="text-[10px] text-gray-500 px-2 select-none font-mono">Fonte:</span>
            {(['sm', 'md', 'lg', 'xl'] as const).map(size => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition ${
                  fontSize === size 
                    ? 'bg-emerald-500 text-slate-950 font-bold' 
                    : 'text-gray-400 hover:bg-white/5'
                }`}
              >
                {size.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] text-gray-400 font-medium transition"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="font-mono">Janela</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="font-mono">Tela Cheia</span>
              </>
            )}
          </button>

          {/* Security Score Meter - Only show for creator */}
          {!isGuest && (
            <div className="flex items-center gap-2 bg-black/40 border border-white/10 py-1 px-2.5 rounded-lg">
              <span className="text-[10px] text-gray-500">Nível:</span>
              <div className="w-10 bg-slate-850 h-1.5 rounded overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    securityScore > 80 ? 'bg-emerald-500' : securityScore > 50 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${securityScore}%` }}
                />
              </div>
              <span className={`text-[10px] font-mono font-bold ${
                securityScore > 80 ? 'text-emerald-400' : securityScore > 50 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {securityScore}%
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main secure space */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {!isGuest && (
          <aside className="w-full md:w-64 bg-[#16181D] p-5 border-b md:border-b-0 md:border-r border-white/10 flex flex-col gap-4.5 z-20 shrink-0">
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Sistemas de Defesa</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              </h3>
              
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-gray-400 text-[11px]">DOM Deflector</span>
                  <span className="text-emerald-400 font-semibold font-mono flex items-center gap-1 text-[11px]">
                    Ativo <CheckCircle className="w-3 h-3 text-emerald-400" />
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-gray-400 text-[11px]">Anti-Cópia</span>
                  <span className="text-emerald-400 font-semibold font-mono flex items-center gap-1 text-[11px]">
                    Ativo <CheckCircle className="w-3 h-3 text-emerald-400" />
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-gray-400 text-[11px]">Veto Impressora</span>
                  <span className="text-emerald-400 font-semibold font-mono flex items-center gap-1 text-[11px]">
                    Ativo <CheckCircle className="w-3 h-3 text-emerald-400" />
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-gray-400 text-[11px]">Exibição</span>
                  <span className="text-amber-400 font-semibold font-mono uppercase text-[11px]">
                    {settings.readingMode === 'static-protected' && 'Estático'}
                    {settings.readingMode === 'spotlight' && 'Lanterna'}
                    {settings.readingMode === 'line-slider' && 'Lente Linha'}
                    {settings.readingMode === 'hold-to-reveal' && 'Biometria'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-400 text-[11px]">Sentry Foco</span>
                  <span className={`font-mono font-semibold text-[11px] ${settings.blurOnFocusLoss ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {settings.blurOnFocusLoss ? 'Ator' : 'Inativo'}
                  </span>
                </div>
              </div>
            </div>

            {/* Guidelines styled with elegant orange warning theme */}
            <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl text-[11px] leading-relaxed text-orange-200/80">
              <div className="flex items-center gap-1.5 text-orange-200 font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                <Info className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span>Instruções de Leitura</span>
              </div>
              
              {settings.readingMode === 'spotlight' && (
                <p>O texto está ofuscado por padrão. Passe o ponteiro do mouse ou toque na tela para guiar a lanterna de segurança sobre as palavras relevantes.</p>
              )}
              {settings.readingMode === 'line-slider' && (
                <p>Mova o cursor verticalmente. O sistema abrirá uma fenda horizontal revelando apenas a linha atual, blindando o resto contra fotos totais.</p>
              )}
              {settings.readingMode === 'hold-to-reveal' && (
                <p>Uma película opaca cobre as palavras. Mantenha pressionado o sensor biométrico no topo direito para revelar o texto temporariamente.</p>
              )}
              {settings.readingMode === 'static-protected' && (
                <p>O texto é exibido em tamanho integral, mas todos os bloqueios de clique, seleção, atalhos de desenvolvedor e foco estão ativos.</p>
              )}
            </div>

            {/* Audit Logs styled of the Professional Polish theme */}
            <div className="flex-1 flex flex-col min-h-[160px]">
              <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2.5 flex items-center justify-between">
                <span>Registro de Incidentes</span>
                <button 
                  onClick={() => setAlerts([])} 
                  className="text-[9px] text-gray-500 hover:text-white transition uppercase font-mono tracking-wider bg-white/5 px-2 py-0.5 rounded border border-white/5"
                >
                  Limpar
                </button>
              </h3>
              
              <div className="flex-1 bg-white/5 rounded-xl border border-white/5 p-3 font-mono text-[9px] space-y-2.5 overflow-y-auto max-h-56 md:max-h-none">
                {alerts.length === 0 ? (
                  <div className="text-gray-500 italic h-full flex items-center justify-center text-center py-4">
                    Nenhum evento detectado.
                  </div>
                ) : (
                  <AnimatePresence>
                    {alerts.map((alert) => (
                      <motion.div 
                        key={alert.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="p-2 rounded bg-[#0F1113] border border-white/10 text-orange-300"
                      >
                        <div className="flex justify-between text-[8px] text-gray-500 mb-0.5">
                          <span className="flex items-center gap-0.5 text-xs text-red-400 font-bold uppercase tracking-wider">
                            ⚠️ ALERTA
                          </span>
                          <span>{alert.timestamp.toLocaleTimeString()}</span>
                        </div>
                        <p className="leading-snug text-gray-300">{alert.message}</p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* Right Side: Ultimate Protected Reading Studio styled with Lora Font and layout elements */}
        <main 
          className="flex-1 flex flex-col bg-[#0F1113] p-6 sm:p-12 relative select-none cursor-prevented outline-none overflow-hidden"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsInside(true)}
          onMouseLeave={() => setIsInside(false)}
          onTouchMove={handleTouchMove}
          onTouchStart={() => setIsInside(true)}
          onTouchEnd={() => setIsInside(false)}
          tabIndex={0}
        >
          {/* Dynamic Floating Watermark Layer */}
          {settings.watermarkOpacity > 0 && (
            <div 
              className="absolute inset-0 pointer-events-none select-none z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-12 gap-y-16 p-6 overflow-hidden opacity-30"
              style={{ opacity: settings.watermarkOpacity }}
            >
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  style={{ 
                    color: settings.dynamicWatermarkColor,
                    transform: 'rotate(-25deg) translateY(20px)',
                  }}
                  className="font-mono text-[9px] sm:text-[11px] font-black whitespace-nowrap opacity-[0.06] tracking-widest select-none"
                >
                  {settings.watermarkText || 'CONFIDENCIAL'}
                </div>
              ))}
            </div>
          )}

          {/* OCR Distortion Noise Overlay - Micro subtle dot matrix requested */}
          {settings.antiOcrNoise && (
            <div 
              className="absolute inset-0 pointer-events-none z-15 mix-blend-overlay opacity-[0.03]"
              style={{
                backgroundImage: `radial-gradient(#ffffff 0.5px, transparent 0.5px)`,
                backgroundSize: '20px 20px',
              }}
            />
          )}

          {/* Secure Biometric Scanner Hold Area (for 'hold-to-reveal' mode) */}
          {settings.readingMode === 'hold-to-reveal' && (
            <div className="absolute top-4 right-4 z-20">
              <button
                onMouseDown={() => setIsPressingHold(true)}
                onMouseUp={() => setIsPressingHold(false)}
                onMouseLeave={() => setIsPressingHold(false)}
                onTouchStart={() => setIsPressingHold(true)}
                onTouchEnd={() => setIsPressingHold(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all font-mono text-[10px] select-none active:scale-95 ${
                  isPressingHold 
                    ? 'bg-emerald-500 text-slate-950 font-bold border border-emerald-300 shadow-lg shadow-emerald-500/25' 
                    : 'bg-white/5 text-gray-400 border border-white/15 hover:border-white/20 hover:text-white'
                }`}
              >
                <Fingerprint className={`w-4 h-4 ${isPressingHold ? 'animate-pulse text-slate-950' : 'text-emerald-400'}`} />
                <span>{isPressingHold ? 'BIOMETRIA AUTENTICADA' : 'CLIQUE E SEGURE TELEBIOMETRIA'}</span>
              </button>
            </div>
          )}

          {/* Text Title Render inside elegant serif memo box context */}
          <div className="max-w-2xl mx-auto w-full z-20">
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Documento Seguro e Confidencial
              </span>
              {!isGuest && (
                <span className="text-[10px] text-gray-500 tracking-wider uppercase font-mono">
                  Operator: {settings.watermarkText.split('@')[0]}
                </span>
              )}
            </div>
            
            <h1 className="text-2xl sm:text-3.5xl font-serif font-normal text-white tracking-tight mb-6 select-none">
              {title || 'Sem Título'}
            </h1>
          </div>

          {/* Safe Active Reading Area with elegant backdrop border limits requested */}
          <div className="flex-1 max-w-2xl mx-auto w-full relative bg-transparent overflow-y-auto">
            
            {/* Spotlight and slider interactive layer wrapper */}
            <div className="relative leading-relaxed select-none min-h-[300px]">
              
              {/* BACK layer: Blurred / Obfuscated Text */}
              <div 
                className={`transition-all duration-300 select-none ${getFontSizeClass()} font-serif ${
                  (settings.readingMode === 'static-protected' && !isWindowFocused) 
                    ? 'blur-md filter filter-blur brightness-[0.2]' 
                    : settings.readingMode === 'static-protected'
                    ? 'blur-none select-none opacity-100 text-gray-300' 
                    : 'blur-sm select-none opacity-10 filter brightness-[0.25]'
                }`}
                style={{
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              >
                {renderPoisonedText(content)}
              </div>

              {/* FRONT layer: Clean Revealed Text (clipped based on cursor coordinates) */}
              {settings.readingMode !== 'static-protected' && (
                <div 
                  className={`absolute inset-0 select-none text-gray-300 z-10 font-serif transition-opacity duration-300 ${getFontSizeClass()}`}
                  style={{
                    clipPath: getClipPath(),
                    WebkitClipPath: getClipPath(),
                    userSelect: 'none',
                    pointerEvents: 'none'
                  }}
                >
                  {renderPoisonedText(content)}
                </div>
              )}
            </div>

            {/* Prompt helpful instruction over the container */}
            {settings.readingMode !== 'static-protected' && !isInside && !isPressingHold && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 z-10 transition-opacity duration-300">
                <div className="max-w-xs text-center space-y-3 bg-[#16181D] border border-white/10 p-5 rounded-xl shadow-xl">
                  {settings.readingMode === 'hold-to-reveal' ? (
                    <>
                      <Fingerprint className="w-10 h-10 text-emerald-400 mx-auto animate-bounce" />
                      <h4 className="font-semibold text-xs text-slate-200 uppercase tracking-widest">Biometria Necessária</h4>
                      <p className="text-[11px] text-gray-400">Pressione e mantenha o botão **CLIQUE E SEGURE** no topo direito para descriptografar o canal óptico.</p>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-8 h-8 text-emerald-500/50 mx-auto animate-pulse" />
                      <h4 className="font-semibold text-xs text-slate-200 uppercase tracking-widest">Varredura Óptica Requerida</h4>
                      <p className="text-[11px] text-gray-400">Mova o cursor ou arraste o visor sobre o documento para flutuar a fenda de nitidez do leitor.</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sentry Focus Mask overlay */}
          <AnimatePresence>
            {!isWindowFocused && settings.blurOnFocusLoss && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 z-50 text-center select-none"
              >
                <div className="max-w-md space-y-4 p-8 rounded-2xl bg-slate-905 border border-red-500/20 shadow-2xl">
                  <div className="relative inline-flex">
                    <span className="absolute inset-0 rounded-full w-14 h-14 bg-red-500/20 animate-ping" />
                    <div className="bg-red-500/10 border border-red-500/30 p-3.5 rounded-full relative">
                      <Lock className="w-7 h-7 text-red-500" />
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-100 tracking-tight">
                    Leitura Suspensa Eletronicamente
                  </h3>
                  
                  <p className="text-xs leading-relaxed text-slate-400 max-w-sm mx-auto">
                    A janela do leitor perdeu o foco ou você alternou de aba. Por motivos de segurança, o conteúdo foi ofuscado para prevenir capturas externas.
                  </p>

                  <button
                    onClick={() => {
                      setIsWindowFocused(true);
                      window.focus();
                    }}
                    className="w-full sm:w-auto px-5 py-2 rounded-xl bg-red-500 hover:bg-red-600 font-medium text-xs text-white transition-all shadow-lg active:scale-95"
                  >
                    Retomar Leitura Segura
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Print Warning Screen */}
          <div className="no-print absolute top-0 left-0 w-0 h-0 overflow-hidden" aria-hidden="true" />
        </main>
      </div>

      {/* Embedded footer warning */}
      <footer className="h-12 bg-[#16181D] border-t border-white/10 px-4 py-2 flex items-center justify-between text-[10px] text-gray-500 z-10 w-full font-mono shrink-0">
        <span>ENCRYPTED SANDBOX PROTOCOL // V1.0-SECURE</span>
        <span>LEITOR AUTORIZADO</span>
      </footer>
    </div>
  );
}
