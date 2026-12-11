import React, { useState, useEffect } from "react";
import { safeApiCall, cleanErrorMessage } from "../utils/apiClient";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  Upload,
  Copy,
  Check,
  Flame,
  Clock,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  Send,
  Zap,
  Target,
  FileText,
  RefreshCw,
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  Compass,
  Smile,
  XCircle,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";
import { ChatAnalysisResult, SuggestedReply } from "../types";

interface ChatAdvisorProps {
  onBackToAudit?: () => void;
}

// Sample conversations for fast testing
const SAMPLE_CHATS = [
  {
    title: "Tinder: Respuesta corta 'jaja sí'",
    app: "Tinder",
    userGoal: "Quiero reactivar el interés y conseguir su Instagram sin sonar pesado",
    textPreview: "Ella: 'jaja sí, totalmente'\n(Tardó 4 horas en responder un monosílabo)",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Instagram DM: Reaccionó a tu historia",
    app: "Instagram",
    userGoal: "Quiero transformar su reacción a mi historia en una conversación fluida",
    textPreview: "Ella reaccionó con '🔥' a tu foto en la cafetería",
    imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "WhatsApp: Planteaste un plan y dudó",
    app: "WhatsApp",
    userGoal: "Cerrar la cita sin rogar ni perder valor",
    textPreview: "Tú: '¿Qué hacés el jueves? Hay un bar nuevo genial'\nElla: 'Uff esta semana ando súper complicada de trabajo :/'",
    imageUrl: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?w=800&auto=format&fit=crop&q=80"
  }
];

export const ChatAdvisor: React.FC<ChatAdvisorProps> = ({ onBackToAudit }) => {
  const [screenshot, setScreenshot] = useState<string>("");
  const [manualText, setManualText] = useState<string>("");
  const [userGoal, setUserGoal] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ChatAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"image" | "text">("image");
  const [isDragging, setIsDragging] = useState(false);

  // Clipboard paste support for screenshots
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!e.clipboardData) return;
      const items = e.clipboardData.items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = (event) => {
              if (event.target?.result) {
                setScreenshot(event.target.result as string);
                setInputMode("image");
              }
            };
            reader.readAsDataURL(blob);
          }
          break;
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Por favor selecciona un archivo de imagen válido (PNG, JPG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setScreenshot(event.target.result as string);
        setErrorMessage("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setScreenshot(event.target.result as string);
          setErrorMessage("");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!screenshot && !manualText.trim()) {
      setErrorMessage("Por favor sube una captura de la conversación o escribe el texto del chat.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage("");

    try {
      const payload: any = {
        userGoal: userGoal.trim() || undefined,
        manualChatText: manualText.trim() || undefined,
      };

      if (screenshot) {
        payload.imageData = screenshot;
      }

      const data = await safeApiCall("/api/analyze-chat-screenshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setAnalysisResult(data);
    } catch (err: any) {
      console.error("Chat analysis error:", err);
      setErrorMessage(cleanErrorMessage(err.message || "Error al analizar la conversación. Verifica tu conexión."));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSelectSample = (sample: typeof SAMPLE_CHATS[0]) => {
    setScreenshot("");
    setManualText(sample.textPreview);
    setUserGoal(sample.userGoal);
    setInputMode("text");
    setErrorMessage("");
  };

  const handleReset = () => {
    setScreenshot("");
    setManualText("");
    setUserGoal("");
    setAnalysisResult(null);
    setErrorMessage("");
  };

  return (
    <div className="space-y-10" id="chat-advisor-root">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-purple-950/50 border border-indigo-500/30 p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="space-y-2 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            AI Dating & Chat Wingman
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
            Asesor de <span className="bg-gradient-to-r from-indigo-400 to-violet-300 bg-clip-text text-transparent">Conversaciones & Capturas</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Sube un screenshot de tu chat de Tinder, Bumble, WhatsApp o Instagram DM. La IA decodifica el subtexto psicológico, mide el interés real y te redacta respuestas ganadoras para cada situación.
          </p>
        </div>

        {analysisResult && (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-700 shadow-md relative z-10"
            id="chat-advisor-new-btn"
          >
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            Analizar Otra Conversación
          </button>
        )}
      </div>

      {/* Main View: Input Flow OR Results Flow */}
      {!analysisResult ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Upload & Options */}
          <div className="lg:col-span-8 space-y-6">
            {/* Input Mode Selector */}
            <div className="flex bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl text-xs font-bold">
              <button
                onClick={() => setInputMode("image")}
                className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  inputMode === "image"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                id="tab-mode-screenshot"
              >
                <Upload className="w-4 h-4" />
                <span>Subir Captura (Screenshot)</span>
              </button>
              <button
                onClick={() => setInputMode("text")}
                className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  inputMode === "text"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                id="tab-mode-manual-text"
              >
                <FileText className="w-4 h-4" />
                <span>Escribir o Pegar Texto</span>
              </button>
            </div>

            {/* Error Banner if any */}
            {errorMessage && (
              <div className="bg-rose-500/15 border border-rose-500/30 text-rose-300 p-4 rounded-2xl text-xs flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Mode 1: Screenshot Upload Zone */}
            {inputMode === "image" && (
              <div className="space-y-4">
                {screenshot ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400" />
                        Captura lista para decodificar
                      </span>
                      <button
                        onClick={() => setScreenshot("")}
                        className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        Cambiar imagen
                      </button>
                    </div>
                    <div className="relative rounded-2xl overflow-hidden max-h-96 flex justify-center bg-slate-950 border border-slate-800">
                      <img
                        src={screenshot}
                        alt="Captura de chat"
                        className="max-h-96 object-contain rounded-xl"
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer relative bg-slate-900/40 hover:bg-slate-900/70 ${
                      isDragging
                        ? "border-indigo-400 bg-indigo-500/10 scale-[0.99]"
                        : "border-slate-800 hover:border-slate-700"
                    }`}
                    id="chat-upload-dropzone"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      id="chat-screenshot-input"
                    />
                    <div className="max-w-md mx-auto space-y-4 pointer-events-none">
                      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400 shadow-inner">
                        <Upload className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-slate-100">
                          Arrastra la captura del chat aquí
                        </h4>
                        <p className="text-xs text-slate-400">
                          o haz clic para buscar en tu dispositivo (también puedes pegar con <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[10px]">Ctrl+V</kbd>)
                        </p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-2 pt-2">
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                          Tinder
                        </span>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                          WhatsApp
                        </span>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                          Instagram DMs
                        </span>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                          Bumble / Hinge
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mode 2: Manual Text Input */}
            {inputMode === "text" && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Transcripción o texto del chat:
                </label>
                <textarea
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Ej: Ella: 'jaja no te creo nada, seguro eres un peligro'\nYo: '¿Por qué lo dices?'\nElla: 'por tu cara jaja'"
                  rows={6}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-2xl p-4 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                  id="chat-manual-textarea"
                />
              </div>
            )}

            {/* Optional User Goal Input */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-400" />
                <label className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  ¿Cuál es tu objetivo específico? (Opcional)
                </label>
              </div>
              <input
                type="text"
                value={userGoal}
                onChange={(e) => setUserGoal(e.target.value)}
                placeholder="Ej: Invitarla a tomar algo el fin de semana / Romper el hielo / Salir de la friendzone"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none transition-all"
                id="chat-user-goal-input"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  "Proponer cita informal",
                  "Pedir WhatsApp o Instagram",
                  "Revivir conversación fría",
                  "Responder con humor / teasing",
                  "Demostrar desinterés calibrado"
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setUserGoal(preset)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/60 transition-all"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || (!screenshot && !manualText.trim())}
              className={`w-full py-4 rounded-2xl text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-xl ${
                isAnalyzing || (!screenshot && !manualText.trim())
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/40"
                  : "bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-500 text-white hover:brightness-110 shadow-indigo-600/30"
              }`}
              id="analyze-chat-submit-btn"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin text-white" />
                  <span>El Wingman está analizando la conversación...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-indigo-200" />
                  <span>Decodificar Chat & Sugerir Respuestas</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Sample Presets & Coaching Advice */}
          <div className="lg:col-span-4 space-y-6">
            {/* Quick Test Samples */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Zap className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  ¿Quieres probar sin subir captura?
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Selecciona uno de estos escenarios reales para ver cómo el Wingman decodifica el chat:
              </p>
              <div className="space-y-2.5">
                {SAMPLE_CHATS.map((sample, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectSample(sample)}
                    className="p-3.5 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/50 rounded-2xl cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">
                        {sample.title}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {sample.app}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                      "{sample.textPreview}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Wingman Guiding Principles Card */}
            <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/20 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
                <BrainCircuit className="w-4 h-4 text-indigo-400" />
                Las 3 Leyes del Wingman
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">1.</span>
                  <span><strong>Regla de reciprocidad:</strong> Nunca inviertas el triple de palabras ni el tercio del tiempo de espera.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">2.</span>
                  <span><strong>Cero entrevista de trabajo:</strong> Evita "¿de qué trabajas?", "¿qué hiciste hoy?". Genera emociones y juego.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">3.</span>
                  <span><strong>El chat es solo un puente:</strong> El único fin del chat es divertirse y concretar la cita en el mundo real.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* Results Mode: Deep Analysis & Suggested Replies */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
          id="chat-advisor-results"
        >
          {/* Diagnostic Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                    {analysisResult.detectedApp}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide border ${
                    analysisResult.conversationStage === "PREPARACION_CITA"
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                      : analysisResult.conversationStage === "PELIGRO_GHOSTING"
                        ? "bg-rose-500/20 border-rose-500/40 text-rose-300"
                        : "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                  }`}>
                    Etapa: {analysisResult.stageLabel}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-display font-extrabold text-white">
                  Diagnóstico de la Conversación
                </h3>
              </div>

              {/* Next Step Pill */}
              <div className="bg-slate-950 border border-slate-800 px-4 py-3 rounded-2xl">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5 mb-0.5">
                  <Compass className="w-3.5 h-3.5 text-indigo-400" />
                  Paso Inmediato Recomendado:
                </span>
                <span className="text-xs sm:text-sm font-bold text-indigo-300">
                  {analysisResult.recommendedNextStep}
                </span>
              </div>
            </div>

            {/* Metrics Triad: Interés, Frame/Control, Riesgo Ghosting */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Metric 1: Termómetro de Interés */}
              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                    Nivel de Interés
                  </span>
                  <span className="text-lg font-black text-indigo-300 font-mono">
                    {analysisResult.interestScore}/100
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      analysisResult.interestScore >= 70
                        ? "bg-emerald-500"
                        : analysisResult.interestScore >= 45
                          ? "bg-amber-500"
                          : "bg-rose-500"
                    }`}
                    style={{ width: `${Math.max(5, analysisResult.interestScore)}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-400 block font-medium">
                  {analysisResult.interestLevel.replace(/_/g, " ")}
                </span>
              </div>

              {/* Metric 2: Control del Frame */}
              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Dinámica de Poder
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-100">
                  {analysisResult.frameControl === "TIENES_EL_CONTROL" && "✅ Llevas el control del ritmo"}
                  {analysisResult.frameControl === "EQUILIBRADO" && "⚖️ Conversación equilibrada"}
                  {analysisResult.frameControl === "ELLOS_TIENEN_EL_CONTROL" && "⚠️ Estás persiguiendo un poco"}
                  {analysisResult.frameControl === "DEMASIADO_NECESITADO" && "🚨 Alerta de sobreinversión"}
                </div>
                <p className="text-[11px] text-slate-400">
                  Balance de esfuerzo en palabras y tiempos
                </p>
              </div>

              {/* Metric 3: Riesgo de Ghosting */}
              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    Riesgo de Enfriamiento
                  </span>
                  <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                    analysisResult.ghostingRisk === "BAJO"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : analysisResult.ghostingRisk === "MEDIO"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-rose-500/20 text-rose-300"
                  }`}>
                    {analysisResult.ghostingRisk}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {analysisResult.ghostingRisk === "BAJO" && "El chat fluye con comodidad y reciprocidad."}
                  {analysisResult.ghostingRisk === "MEDIO" && "La charla necesita una sacudida divertida o invitar a salir."}
                  {analysisResult.ghostingRisk === "ALTO_PELIGRO" && "Urgente: no bombardees con preguntas. Aplica un mensaje desapegado."}
                </p>
              </div>
            </div>

            {/* Subtext and Detected Signals */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80">
              <div className="md:col-span-7 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <BrainCircuit className="w-4 h-4 text-indigo-400" />
                  Subtexto Psicológico (Lo que realmente pasa entre líneas):
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {analysisResult.psychologicalAnalysis}
                </p>
              </div>

              <div className="md:col-span-5 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-400" />
                  Señales Conductuales Clave:
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {analysisResult.detectedSignals.map((signal, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-2">
                      <span className="text-indigo-400 font-bold">•</span>
                      <span>{signal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* SUGGESTED REPLIES: THE MEAT OF THE FEATURE */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-xl font-display font-extrabold text-white">
                    5 Respuestas Estratégicas Sugeridas
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  Elige la que mejor se adapte a tu personalidad y objetivo. Haz clic en "Copiar" para pegarla directamente en tu app de chat.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {analysisResult.suggestedReplies.map((reply, rIdx) => {
                const isCopied = copiedId === reply.id;
                return (
                  <motion.div
                    key={reply.id || rIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: rIdx * 0.08 }}
                    className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 space-y-3.5 transition-all shadow-lg hover:shadow-indigo-950/20 relative group"
                  >
                    {/* Top Row: Category Badge + Timing Advice */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          reply.category === "INGENIOSA_COQUETA"
                            ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                            : reply.category === "DIRECTA_CITA"
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                              : reply.category === "RELAJADA_CALIBRADA"
                                ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                                : reply.category === "INTRIGANTE_DEBATE"
                                  ? "bg-purple-500/10 border-purple-500/30 text-purple-300"
                                  : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                        }`}>
                          {reply.categoryLabel}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                          {reply.toneBadge}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span><strong>Timing:</strong> {reply.timingAdvice}</span>
                      </div>
                    </div>

                    {/* The Suggested Message Box */}
                    <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <p className="text-sm sm:text-base font-medium text-slate-100 font-sans select-all leading-relaxed">
                        "{reply.replyText}"
                      </p>
                      <button
                        onClick={() => handleCopy(reply.replyText, reply.id)}
                        className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                          isCopied
                            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20"
                        }`}
                        id={`btn-copy-reply-${rIdx}`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>¡Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Why It Works Psychology Note */}
                    <div className="text-xs text-slate-400 flex items-start gap-2 pt-0.5">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                      <span><strong>Fundamento psicológico:</strong> {reply.whyItWorks}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Dos and Don'ts Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Dos */}
            <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                <ThumbsUp className="w-4 h-4" />
                <span>Lo que DEBES hacer ahora mismo:</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {analysisResult.doAndDonts.dos.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Don'ts */}
            <div className="bg-slate-900/80 border border-rose-500/30 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-400 uppercase tracking-wider">
                <ThumbsDown className="w-4 h-4" />
                <span>Lo que NUNCA debes hacer en este estado:</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {analysisResult.doAndDonts.donts.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-400 font-bold">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
