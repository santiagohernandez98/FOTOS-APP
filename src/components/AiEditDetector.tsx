import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  ScanEye,
  Upload,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Copy,
  Check,
  Sparkles,
  FileSearch,
  Layers,
  Sun,
  UserCheck,
  Info,
  X,
  Image as ImageIcon,
  HelpCircle,
} from "lucide-react";
import { AiEditAnalysisResult, HistoryItem } from "../types";
import { safeApiCall, cleanErrorMessage } from "../utils/apiClient";

interface AiEditDetectorProps {
  historyItems?: HistoryItem[];
  initialImage?: string;
  initialFilename?: string;
  onClearInitial?: () => void;
}

export const AiEditDetector: React.FC<AiEditDetectorProps> = ({
  historyItems = [],
  initialImage,
  initialFilename,
  onClearInitial,
}) => {
  const [image, setImage] = useState<string>(initialImage || "");
  const [filename, setFilename] = useState<string>(initialFilename || "imagen_analizada.jpg");
  const [userSuspicion, setUserSuspicion] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AiEditAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialImage) {
      setImage(initialImage);
      setFilename(initialFilename || "foto_perfil.jpg");
      setResult(null);
      setErrorMessage("");
    }
  }, [initialImage, initialFilename]);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Por favor sube únicamente un archivo de imagen válido (JPG, PNG o WEBP).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage("La imagen supera el límite máximo de 15 MB. Selecciona una más ligera.");
      return;
    }
    setErrorMessage("");
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result && typeof event.target.result === "string") {
        setImage(event.target.result);
        setResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = "";
  };

  const handleAnalyze = async () => {
    if (!image) {
      setErrorMessage("Sube o selecciona una imagen primero para medir su porcentaje de edición por IA.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const isHttp = image.startsWith("http://") || image.startsWith("https://");
      const data = await safeApiCall<AiEditAnalysisResult>("/api/detect-ai-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: isHttp ? undefined : image,
          imageUrl: isHttp ? image : undefined,
          filename,
          userSuspicion: userSuspicion.trim() || undefined,
        }),
      });
      setResult(data);
    } catch (err: any) {
      console.error("AI Edit detection error:", err);
      setErrorMessage(cleanErrorMessage(err?.message || "No se pudo completar el análisis forense de la imagen."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setImage("");
    setFilename("imagen_analizada.jpg");
    setUserSuspicion("");
    setResult(null);
    setErrorMessage("");
    onClearInitial?.();
  };

  const handleCopyReport = () => {
    if (!result) return;
    try {
      const text = [
        `DICTAMEN FORENSE DE EDICIÓN IA — FotoCalifica`,
        `Archivo: ${result.imageName}`,
        `Porcentaje de Edición / IA: ${result.aiEditPercentage}%`,
        `Autenticidad Orgánica: ${result.authenticityPercentage}%`,
        `Veredicto: ${result.verdictTitle} (Confianza: ${result.confidenceLevel})`,
        ``,
        `Resumen: ${result.executiveSummary}`,
        ``,
        `Desglose por Vector:`,
        `- ${result.breakdown.skinAndFaceRetouch.label}: ${result.breakdown.skinAndFaceRetouch.percentage}%`,
        `- ${result.breakdown.aiGenerationSignals.label}: ${result.breakdown.aiGenerationSignals.percentage}%`,
        `- ${result.breakdown.backgroundManipulation.label}: ${result.breakdown.backgroundManipulation.percentage}%`,
        `- ${result.breakdown.lightingAndColorSynthesis.label}: ${result.breakdown.lightingAndColorSynthesis.percentage}%`,
        ``,
        `Anomalías Detectadas (${result.anomaliesDetected.length}):`,
        ...(result.anomaliesDetected.length > 0
          ? result.anomaliesDetected.map((a) => `- [${a.severity}] ${a.zone}: ${a.finding} — ${a.explanation}`)
          : [`- Sin anomalías sintéticas relevantes.`]),
        ``,
        `Consejo: ${result.practicalAdvice}`,
      ].join("\n");
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error("Failed to copy report:", e);
    }
  };

  const getPercentageTheme = (pct: number) => {
    if (pct <= 15) {
      return {
        text: "text-emerald-400",
        bar: "bg-emerald-500",
        ring: "stroke-emerald-500",
        border: "border-emerald-500/30",
        surface: "bg-emerald-500/10",
        label: "Natural / Orgánica",
      };
    }
    if (pct <= 40) {
      return {
        text: "text-sky-400",
        bar: "bg-sky-500",
        ring: "stroke-sky-500",
        border: "border-sky-500/30",
        surface: "bg-sky-500/10",
        label: "Retoque Ligero / Filtro",
      };
    }
    if (pct <= 70) {
      return {
        text: "text-amber-400",
        bar: "bg-amber-500",
        ring: "stroke-amber-500",
        border: "border-amber-500/30",
        surface: "bg-amber-500/10",
        label: "Edición IA Moderada",
      };
    }
    return {
      text: "text-rose-400",
      bar: "bg-rose-500",
      ring: "stroke-rose-500",
      border: "border-rose-500/30",
      surface: "bg-rose-500/10",
      label: pct >= 90 ? "Generada por IA / Deepfake" : "Alta Manipulación IA",
    };
  };

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const aiPct = result?.aiEditPercentage ?? 0;
  const progressOffset = circumference - (aiPct / 100) * circumference;
  const theme = getPercentageTheme(aiPct);

  const validHistory = historyItems.filter(
    (h) => h.imageDataUrl && (h.imageDataUrl.startsWith("data:image") || h.imageDataUrl.startsWith("http"))
  );

  return (
    <div className="space-y-8" id="ai-edit-detector-root">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-2xl">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <ScanEye className="w-4 h-4" />
            <span>Análisis Forense de Imagen</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-400 font-normal">Detección de filtros, retoque facial e IA generativa</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-50 tracking-tight">
            Detector de Edición por IA en Porcentaje
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            ¿Sientes que algo no cuadra en una fotografía? Sube la imagen para medir de 0% a 100% cuánta intervención de inteligencia artificial, suavizado facial, reemplazo de fondo o generación sintética contiene.
          </p>
        </div>

        {(result || image) && (
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors border border-slate-700 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            id="btn-reset-ai-detector"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Analizar otra foto</span>
          </button>
        )}
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="flex items-center justify-between gap-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl text-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage("")}
            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 hover:text-rose-200 transition-colors"
            aria-label="Cerrar error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!result ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Upload & Suspicion Context */}
          <div className="lg:col-span-8 space-y-6">
            {image ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="truncate max-w-[260px] sm:max-w-md">{filename}</span>
                  </div>
                  <button
                    onClick={() => {
                      setImage("");
                      onClearInitial?.();
                    }}
                    disabled={isLoading}
                    className="text-xs text-rose-400 hover:text-rose-300 font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Cambiar imagen
                  </button>
                </div>

                <div className="relative rounded-xl overflow-hidden max-h-[420px] flex justify-center bg-slate-950 border border-slate-800">
                  <img
                    src={image}
                    alt="Imagen lista para análisis forense de edición IA"
                    className="max-h-[420px] object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) processFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-10 sm:p-14 text-center transition-colors cursor-pointer bg-slate-900/50 hover:bg-slate-900 ${
                  isDragging ? "border-cyan-400 bg-cyan-500/10" : "border-slate-800 hover:border-slate-700"
                }`}
                id="ai-detector-dropzone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="ai-detector-file-input"
                />
                <div className="max-w-md mx-auto space-y-4">
                  <div className="w-14 h-14 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
                    <Upload className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-display font-bold text-slate-100">
                      Sube la imagen que quieres auditar
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400">
                      Arrastra una foto o haz clic para seleccionarla (JPG, PNG, WEBP · Máx. 15 MB).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Suspicion Context Input */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
              <label htmlFor="ai-suspicion-input" className="text-xs font-semibold text-slate-200 block">
                ¿Qué notas extraño o qué no te cuadra en la foto? (Opcional)
              </label>
              <input
                id="ai-suspicion-input"
                type="text"
                value={userSuspicion}
                onChange={(e) => setUserSuspicion(e.target.value)}
                placeholder="Ej. La piel se ve muy irreal, sospecho que usaron Remini/FaceApp o que la persona no es real..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-colors"
                disabled={isLoading}
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isLoading || !image}
              className="w-full py-3.5 px-6 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
              id="btn-run-ai-detection"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Escaneando píxeles, iluminación y artefactos de IA...</span>
                </>
              ) : (
                <>
                  <ScanEye className="w-4 h-4" />
                  <span>Calcular Porcentaje de Edición IA</span>
                </>
              )}
            </button>
          </div>

          {/* Right: History quick-pick + How it evaluates */}
          <div className="lg:col-span-4 space-y-6">
            {validHistory.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-100">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  <span>Analizar foto de tu historial</span>
                </div>
                <p className="text-xs text-slate-400">
                  Selecciona cualquiera de las fotografías que ya evaluaste para pasarla por el detector forense:
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {validHistory.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setImage(item.imageDataUrl);
                        setFilename(item.imageName || "foto_historial.jpg");
                        setErrorMessage("");
                      }}
                      className={`relative aspect-square rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        image === item.imageDataUrl
                          ? "border-cyan-400 ring-2 ring-cyan-400/30"
                          : "border-slate-800 hover:border-slate-600"
                      }`}
                      title={item.imageName}
                    >
                      <img
                        src={item.imageDataUrl}
                        alt={item.imageName}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-100">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                <span>¿Qué analiza el detector?</span>
              </div>
              <div className="space-y-3.5 text-xs text-slate-400 leading-relaxed divide-y divide-slate-800/80">
                <div className="pt-1">
                  <strong className="text-slate-200 block mb-0.5">1. Textura dérmica y reconstrucción</strong>
                  Detecta suavizado plástico, ausencia de poros, remodelado de mandíbula/ojos (FaceApp, Remini, Facetune).
                </div>
                <div className="pt-3">
                  <strong className="text-slate-200 block mb-0.5">2. Artefactos de IA generativa</strong>
                  Identifica patrones de difusión (Midjourney, Flux, DALL-E), asimetrías en dientes, dedos, gafas o texto de fondo.
                </div>
                <div className="pt-3">
                  <strong className="text-slate-200 block mb-0.5">3. Coherencia de fondo y luz</strong>
                  Verifica si la dirección de la luz sobre el rostro coincide con las sombras reales del entorno o si hay halos de recorte.
                </div>
                <div className="pt-3">
                  <strong className="text-slate-200 block mb-0.5">4. Firmas en cabecera del archivo</strong>
                  Inspecciona los bytes de metadatos en busca de rastros de software de edición, credenciales C2PA o cámaras reales.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* POPULATED FORENSIC RESULTS VIEW */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
          id="ai-detector-results"
        >
          {/* Top Summary Split: Gauge & Image Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Forensic Score Hero Card */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
                {/* Circular Gauge */}
                <div className="relative flex items-center justify-center shrink-0 w-36 h-36">
                  <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="10"
                      className="text-slate-800"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={progressOffset}
                      className={`${theme.ring} transition-all duration-700`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className={`text-3xl font-mono font-bold tabular-nums ${theme.text}`}>
                      {result.aiEditPercentage}%
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">Edición / IA</span>
                  </div>
                </div>

                {/* Verdict & Executive Summary */}
                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
                    <span className={`font-semibold flex items-center gap-1.5 ${theme.text}`}>
                      {aiPct <= 40 ? (
                        <ShieldCheck className="w-4 h-4" />
                      ) : (
                        <ShieldAlert className="w-4 h-4" />
                      )}
                      {theme.label}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-slate-400 font-mono tabular-nums">
                      Autenticidad Natural: {result.authenticityPercentage}%
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-slate-400">
                      Confianza: <strong className="text-slate-200">{result.confidenceLevel}</strong>
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-50">
                    {result.verdictTitle}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {result.executiveSummary}
                  </p>

                  {result.likelyToolsUsed && result.likelyToolsUsed.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-slate-300">Posible origen / herramientas:</span>
                      <span>{result.likelyToolsUsed.join(" · ")}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Dual-Balance Ratio Bar */}
              <div className="space-y-2 pt-4 border-t border-slate-800">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span className={theme.text}>Edición / IA: {result.aiEditPercentage}%</span>
                  <span className="text-emerald-400">Natural / Orgánico: {result.authenticityPercentage}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-emerald-500/25 overflow-hidden flex">
                  <div
                    className={`h-full ${theme.bar} transition-all duration-700`}
                    style={{ width: `${result.aiEditPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Analyzed Image Preview + Actions */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex-1 min-h-[200px] max-h-[260px] flex items-center justify-center">
                <img
                  src={image}
                  alt={result.imageName}
                  className="w-full h-full object-contain max-h-[260px]"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-slate-400 truncate">{result.imageName}</span>
                <button
                  onClick={handleCopyReport}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copiado" : "Copiar dictamen"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4-Vector Breakdown Grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <FileSearch className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-display font-bold text-slate-50">
                  Desglose Porcentual por Tipo de Manipulación
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">Escala 0% – 100%</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
              {[
                { key: "skin", icon: UserCheck, data: result.breakdown.skinAndFaceRetouch },
                { key: "gen", icon: Sparkles, data: result.breakdown.aiGenerationSignals },
                { key: "bg", icon: Layers, data: result.breakdown.backgroundManipulation },
                { key: "light", icon: Sun, data: result.breakdown.lightingAndColorSynthesis },
              ].map(({ key, icon: Icon, data }) => {
                const vecTheme = getPercentageTheme(data.percentage);
                return (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                        <Icon className={`w-4 h-4 ${vecTheme.text}`} />
                        <span>{data.label}</span>
                      </div>
                      <span className={`font-mono font-bold tabular-nums text-sm ${vecTheme.text}`}>
                        {data.percentage}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${vecTheme.bar} rounded-full transition-all duration-700`}
                        style={{ width: `${data.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{data.assessment}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Anomalies ("Lo que no cuadra") vs Authentic Signals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Anomalies */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-base font-display font-bold text-slate-100">
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                  <span>Señales sospechosas / Lo que no cuadra</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {result.anomaliesDetected.length} hallazgos
                </span>
              </div>

              {result.anomaliesDetected.length > 0 ? (
                <div className="divide-y divide-slate-800/80">
                  {result.anomaliesDetected.map((item, idx) => {
                    const sevColor =
                      item.severity === "ALTA"
                        ? "text-rose-400"
                        : item.severity === "MEDIA"
                        ? "text-amber-400"
                        : "text-sky-400";
                    return (
                      <div key={idx} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-200">{item.zone}</span>
                          <span className={`font-mono font-semibold ${sevColor}`}>
                            Severidad {item.severity}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-100">{item.finding}</p>
                        <p className="text-xs text-slate-400 leading-relaxed">{item.explanation}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center space-y-2 text-xs text-slate-400">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                  <p>No se detectaron inconsistencias artificiales graves en esta fotografía.</p>
                </div>
              )}
            </div>

            {/* Authentic Signals */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-base font-display font-bold text-slate-100">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Indicios de fotografía real</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {result.authenticSignals.length} señales
                </span>
              </div>

              {result.authenticSignals.length > 0 ? (
                <div className="divide-y divide-slate-800/80">
                  {result.authenticSignals.map((sig, idx) => (
                    <div key={idx} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                      <p className="text-sm font-medium text-emerald-300">{sig.signal}</p>
                      <p className="text-xs text-slate-400 leading-relaxed">{sig.explanation}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center space-y-2 text-xs text-slate-400">
                  <AlertTriangle className="w-6 h-6 text-amber-400 mx-auto" />
                  <p>Escasos indicios de captura óptica natural; la imagen presenta alto grado de procesamiento sintético.</p>
                </div>
              )}
            </div>
          </div>

          {/* Metadata Clues & Practical Advice */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-100">
                <Info className="w-4 h-4 text-cyan-400" />
                <span>Metadatos e Inspección Técnica del Archivo</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-400 leading-relaxed">
                {result.metadataClues.map((clue, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">•</span>
                    <span>{clue}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-100">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Conclusión y Consejo Práctico</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{result.practicalAdvice}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
