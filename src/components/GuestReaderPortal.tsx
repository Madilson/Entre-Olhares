import { useState, useEffect } from "react";
import { 
  Shield, 
  Key, 
  Lock, 
  Eye, 
  Clock, 
  AlertTriangle, 
  ChevronRight, 
  Fingerprint, 
  Sparkles,
  Info 
} from "lucide-react";
import { SecuritySettings } from "../types";

interface GuestChapter {
  index: number;
  title: string;
  isBurned: boolean;
  isLocked?: boolean;
}

interface GuestDocMeta {
  id: string;
  title: string;
  settings: SecuritySettings;
  oneTimeView: boolean;
  createdAt: string;
  chaptersList: GuestChapter[];
}

interface GuestReaderPortalProps {
  id: string;
  initialChapterIndex: number | null;
  onSelectReading: (title: string, content: string, settings: SecuritySettings) => void;
}

export default function GuestReaderPortal({ id, initialChapterIndex, onSelectReading }: GuestReaderPortalProps) {
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<GuestDocMeta | null>(null);
  const [errorInfo, setErrorInfo] = useState<{ message: string; type: "not_found" | "generic" } | null>(null);
  const [selectedChapterIdx, setSelectedChapterIdx] = useState<number>(0);
  const [decrypting, setDecrypting] = useState(false);
  const [burnedState, setBurnedState] = useState<{ viewedAt: string } | null>(null);

  // Load document meta from server-side
  useEffect(() => {
    fetchMeta();
  }, [id]);

  const fetchMeta = async () => {
    setLoading(true);
    setErrorInfo(null);
    try {
      const res = await fetch(`/api/documents/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setErrorInfo({ message: "Documento de segurança não localizado.", type: "not_found" });
        } else {
          setErrorInfo({ message: "Ocorreu um erro ao carregar as credenciais do documento.", type: "generic" });
        }
        return;
      }
      const data = (await res.json()) as GuestDocMeta;
      setMeta(data);
      
      // Select initial chapter from query if valid and not burned, otherwise first unburned chapter
      if (initialChapterIndex !== null && initialChapterIndex >= 0 && initialChapterIndex < data.chaptersList.length) {
        setSelectedChapterIdx(initialChapterIndex);
      } else {
        const firstAvailable = data.chaptersList.find(ch => !ch.isBurned);
        if (firstAvailable) {
          setSelectedChapterIdx(firstAvailable.index);
        } else {
          setSelectedChapterIdx(0);
        }
      }
    } catch (err) {
      console.error(err);
      setErrorInfo({ message: "Falha catastrófica de conexão com o terminal seguro.", type: "generic" });
    } finally {
      setLoading(false);
    }
  };

  const handleDecrypt = async () => {
    if (!meta) return;
    setDecrypting(true);
    setBurnedState(null);

    try {
      const res = await fetch(`/api/documents/${meta.id}/view-chapter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterIndex: selectedChapterIdx })
      });

      if (!res.ok) {
        const data = await res.json();
        if (res.status === 410 || data.error === "burned") {
          setBurnedState({ viewedAt: data.viewedAt ? new Date(data.viewedAt).toLocaleString() : "Tempo desconhecido" });
          // Refresh list to show as burned
          fetchMeta();
        } else {
          alert(`Terminal bloqueado: ${data.error || "Acesso negado"}`);
        }
        return;
      }

      const data = await res.json();
      // Inform parent that we are launching
      onSelectReading(data.title, data.content, meta.settings);
    } catch (err) {
      console.error(err);
      alert("Falha de autenticação ao conectar com do servidor óptico.");
    } finally {
      setDecrypting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F1113] text-[#D1D5DB] flex flex-col items-center justify-center p-6 font-mono">
        <div className="space-y-4 max-w-xs text-center">
          <Shield className="w-12 h-12 text-emerald-500 mx-auto animate-pulse" />
          <h2 className="text-xs uppercase tracking-widest text-emerald-400 font-bold">Verificando Credenciais</h2>
          <div className="h-1 w-24 bg-white/5 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full animate-[loading_1.5s_infinite]" />
          </div>
          <p className="text-[10px] text-gray-500 uppercase">Estabelecendo Handshake Óptico Segregado...</p>
        </div>
      </div>
    );
  }

  if (errorInfo) {
    return (
      <div className="min-h-screen bg-[#0F1113] text-gray-300 flex flex-col items-center justify-center p-6 font-mono">
        <div className="max-w-md w-full bg-[#16181D] border border-red-500/20 rounded-xl p-8 text-center space-y-5 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto text-red-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-white uppercase tracking-widest">
              {errorInfo.type === "not_found" ? "Link Inexistente ou Revogado" : "Terminação Inesperada"}
            </h2>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              {errorInfo.message}
            </p>
          </div>
          <div className="border-t border-white/5 pt-4 text-[10px] text-gray-500 leading-normal">
            Os documentos de leitura blindada são armazenados com codificação encriptada em memória temporária. Links podem se autodestruir de modo irrecuperável de acordo com as políticas do remetente.
          </div>
        </div>
      </div>
    );
  }

  if (!meta) return null;

  const currentChapter = meta.chaptersList.find(ch => ch.index === selectedChapterIdx);
  const isCurrentlyBurned = currentChapter?.isBurned || false;

  return (
    <div className="min-h-screen bg-[#0F1113] text-gray-300 flex flex-col justify-between font-sans">
      
      {/* Top minimalistic header */}
      <header className="h-16 border-b border-white/10 bg-[#16181D] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="w-4.5 h-4.5 text-emerald-400" />
          <span className="font-mono text-xs font-bold text-white uppercase tracking-widest">SecureReader Terminal</span>
        </div>
        <div className="text-[10px] font-mono text-gray-500">
          Ref: {meta.id}
        </div>
      </header>

      {/* Main Box Portal */}
      <main className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center">
        
        {burnedState ? (
          /* CINEMATIC BURNED STATE ALERT CARD */
          <div className="bg-[#16181D] border border-orange-500/30 rounded-xl p-6 sm:p-8 text-center space-y-6 shadow-2xl animate-[fadeIn_0.3s_ease]">
            <div className="w-14 h-14 bg-orange-500/10 border border-orange-500/20 rounded-full flex items-center justify-center mx-auto text-orange-400 animate-pulse">
              <Lock className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                ⚠️ Canal Dinâmico Encerrado
              </h2>
              <div className="text-[10px] font-mono uppercase bg-red-500/10 text-red-400 px-2.5 py-0.5 rounded border border-red-500/20 inline-block">
                Auto-destruição Ativada
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed text-left max-w-md mx-auto">
              Este capítulo foi configurado com <strong className="text-white">Leitura de Visualização Única</strong> pelo remetente de dados corporativos. 
              Ao ser aberto em <span className="text-gray-300 font-mono">{burnedState.viewedAt}</span>, as chaves ópticas correspondentes no buffer do servidor foram永久(permanente) e dinamicamente deletadas de modo irreversível.
            </p>

            <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-gray-500 font-mono">
              <span>ESTADO DO TOKEN: BURNT (0x00)</span>
              <span>PROTEÇÃO CONTRA EXTRAÇÃO: 100% ATIVA</span>
            </div>
            
            <button
              onClick={() => setBurnedState(null)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-[10px] font-mono uppercase border border-white/10 rounded text-gray-400 hover:text-white transition cursor-pointer"
            >
              Voltar ao Sumário
            </button>
          </div>
        ) : (
          /* CHOOSE CHAPTER AND LAUNCH READER PANEL */
          <div className="bg-[#16181D] border border-white/10 rounded-xl p-5 sm:p-7 space-y-6 shadow-xl relative overflow-hidden">
            
            {/* Background cyber grid detail */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

            {/* Title / Identity tag */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 pb-2 border-b border-white/5">
                <span className="text-[9px] uppercase font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                  {meta.oneTimeView ? "Visualização Única" : "Acesso Protegido"}
                </span>
                <span className="text-[9px] text-gray-500 font-mono">
                  Criado em: {new Date(meta.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white leading-snug">
                {meta.title}
              </h1>
            </div>

            {/* Chapters layout */}
            <div className="space-y-3">
              <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                Selecione o Capítulo para Leitura Segura
              </label>
              
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {meta.chaptersList.map((ch) => {
                  const isSelected = selectedChapterIdx === ch.index;
                  return (
                    <button
                      key={ch.index}
                      type="button"
                      onClick={() => !decrypting && setSelectedChapterIdx(ch.index)}
                      className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between gap-4 cursor-pointer hover:border-white/15 ${
                        isSelected
                          ? "bg-white/10 border-emerald-500/30 text-white"
                          : "bg-[#0F1113] border-white/5 text-gray-400 hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[9px] font-bold ${
                          isSelected ? "bg-emerald-500/20 text-emerald-400" : "bg-black/30 text-gray-500"
                        }`}>
                          {ch.index + 1}
                        </span>
                        <div className="min-w-0 truncate">
                          <p className="font-semibold text-xs text-white/90 truncate">{ch.title}</p>
                          <p className="text-[9px] text-gray-500 font-mono mt-0.5">
                            Index: CH-{ch.index + 1}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center font-mono gap-1.5 shrink-0 text-[9px]">
                        {ch.isLocked ? (
                          <span className="text-amber-500 font-semibold bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.2 rounded uppercase flex items-center gap-1">
                            <Lock className="w-3 h-3 text-amber-500" /> Bloqueado
                          </span>
                        ) : ch.isBurned ? (
                          <span className="text-red-400 font-semibold bg-red-500/10 border border-red-500/20 px-1.5 py-0.2 rounded uppercase">
                            🔥 Expirado / Queimado
                          </span>
                        ) : meta.oneTimeView ? (
                          <span className="text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded uppercase">
                            🟢 Disponível (Visualização Única)
                          </span>
                        ) : (
                          <span className="text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.2 rounded uppercase">
                            Acesso Livre
                          </span>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instruction Banner depending on mode */}
            {meta.oneTimeView && (
              <div className="bg-orange-500/10 p-3 border border-orange-500/15 rounded-lg flex gap-2 w-full text-[11px] text-orange-200/80 leading-snug">
                <Info className="w-4.5 h-4.5 text-orange-400 shrink-0 mt-0.5" />
                <p>
                  <strong>ATENÇÃO ALERTA DE FLUXO SECRETO:</strong> Este capítulo está programado para se <strong>autodestruir permanentemente</strong> após carregar na tela do navegador do leitor. Não recarregue a aba após desbloquear.
                </p>
              </div>
            )}

            {/* Decrypt / Launch reader CTA button */}
            {isCurrentlyBurned ? (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-300 text-xs text-center rounded-lg font-mono">
                🛑 Este capítulo já foi lido e não pode mais ser descriptografado por razões de confidencialidade óptica.
              </div>
            ) : currentChapter?.isLocked ? (
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 text-amber-300 text-xs text-center rounded-lg font-mono flex flex-col items-center gap-2">
                <Lock className="w-5 h-5 text-amber-500" />
                <p className="font-bold uppercase tracking-wider text-[10px]">Conteúdo Bloqueado</p>
                <p className="text-[10px] text-gray-405">Este capítulo ainda não foi liberado para leitura pelo administrador do canal.</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleDecrypt}
                disabled={decrypting}
                className={`w-full py-3.5 px-5 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 transition active:scale-[0.98] ${
                  decrypting
                    ? "bg-emerald-500/20 text-emerald-400 cursor-not-allowed border border-emerald-500/20 animate-pulse"
                    : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/10 cursor-pointer"
                }`}
              >
                {decrypting ? (
                  <>
                    <Key className="w-4 h-4 animate-spin text-emerald-400" />
                    <span className="uppercase tracking-widest font-mono text-xs">Descriptografando Chaves Ópticas...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-4.5 h-4.5" />
                    <span className="uppercase tracking-widest text-xs">
                      {meta.oneTimeView ? "Abrir Visualização Única (Autodestruirá)" : "Descriptografar Leitor Seguro"}
                    </span>
                  </>
                )}
              </button>
            )}

          </div>
        )}

      </main>

      {/* Cyber status footer log */}
      <footer className="h-12 shrink-0 bg-[#16181D] border-t border-white/10 px-6 flex items-center justify-between text-[10px] text-gray-500 font-mono tracking-wider">
        <span>ENCRYPTED SHIELD TERMINAL // ACTIVE BUFFER</span>
        <span>Acesso por IP Autenticado</span>
      </footer>

    </div>
  );
}
