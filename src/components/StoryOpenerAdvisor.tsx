import React, { useState } from "react";
import { safeApiCall, cleanErrorMessage } from "../utils/apiClient";
import { motion } from "motion/react";
import {
  Sparkles,
  Upload,
  Copy,
  Check,
  Instagram,
  Eye,
  Flame,
  Zap,
  HelpCircle,
  RefreshCw,
  Lightbulb,
  AlertTriangle,
  Compass,
  Smile
} from "lucide-react";
import { StoryOpenerResult } from "../types";

const SAMPLE_STORIES = [
  {
    title: "Historia: Café & Libro en cafetería vintage",
    context: "Se ve una taza de café artesanal, un libro abierto y luz de atardecer",
    imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Historia: Perro en la playa / aire libre",
    context: "Foto espontánea jugando con un golden retriever en la costa",
    imageUrl: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Historia: Mirador de viaje en la montaña",
    context: "Paisaje épico con mochila y vista panorámica al atardecer",
    imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop&q=80"
  }
];

export const StoryOpenerAdvisor: React.FC = () => {
  const [image, setImage] = useState<string>("");
  const [contextNote, setContextNote] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<StoryOpenerResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImage(event.target.result as string);
        setErrorMessage("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!image) {
      setErrorMessage("Por favor sube la foto de la historia o perfil primero.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const isHttp = image.startsWith("http://") || image.startsWith("https://");
      const data = await safeApiCall<StoryOpenerResult>("/api/generate-story-openers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: isHttp ? undefined : image,
          imageUrl: isHttp ? image : undefined,
          contextNote: contextNote.trim() || undefined,
        }),
      });

      setResult(data);
    } catch (err: any) {
      console.error("Story opener error:", err);
      setErrorMessage(cleanErrorMessage(err.message || "Error al conectar con la IA."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sample: typeof SAMPLE_STORIES[0]) => {
    setImage(sample.imageUrl);
    setContextNote(sample.context);
    setErrorMessage("");
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleReset = () => {
    setImage("");
    setContextNote("");
    setResult(null);
    setErrorMessage("");
  };

  return (
    <div className="space-y-10" id="story-opener-root">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/50 border border-purple-500/30 p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="space-y-2 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold uppercase tracking-wider">
            <Instagram className="w-3.5 h-3.5 text-purple-400" />
            Story & Profile Opener AI
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
            Generador de <span className="bg-gradient-to-r from-purple-400 to-pink-300 bg-clip-text text-transparent">Respuestas a Historias & Perfiles</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            ¿Viste una historia de Instagram o foto de Tinder y no sabes qué decir? Sube la imagen y la IA detectará ganchos visuales sutiles para crear abridores irresistibles que jamás parecerán un "hola qué tal" o un simple emoji.
          </p>
        </div>

        {result && (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-700 shadow-md relative z-10"
          >
            <RefreshCw className="w-4 h-4 text-purple-400" />
            Nueva Historia
          </button>
        )}
      </div>

      {!result ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Upload & Input */}
          <div className="lg:col-span-8 space-y-6">
            {errorMessage && (
              <div className="bg-rose-500/15 border border-rose-500/30 text-rose-300 p-4 rounded-2xl text-xs flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {image ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    Historia cargada
                  </span>
                  <button
                    onClick={() => setImage("")}
                    className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
                  >
                    Cambiar imagen
                  </button>
                </div>
                <div className="relative rounded-2xl overflow-hidden max-h-96 flex justify-center bg-slate-950 border border-slate-800">
                  <img
                    src={image}
                    alt="Historia o perfil"
                    className="max-h-96 object-contain rounded-xl"
                  />
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file && file.type.startsWith("image/")) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                      if (evt.target?.result) setImage(evt.target.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer relative bg-slate-900/40 hover:bg-slate-900/70 ${
                  isDragging
                    ? "border-purple-400 bg-purple-500/10 scale-[0.99]"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="max-w-md mx-auto space-y-4 pointer-events-none">
                  <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-400 shadow-inner">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-100">
                      Sube la captura de la Historia o Perfil
                    </h4>
                    <p className="text-xs text-slate-400">
                      Instagram Stories, WhatsApp Estados, foto de Tinder o Bumble
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Context Note Input */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3">
              <label className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
                Detalle contextual opcional (si sabes algo de la persona):
              </label>
              <input
                type="text"
                value={contextNote}
                onChange={(e) => setContextNote(e.target.value)}
                placeholder="Ej: Le gusta la fotografía, es de mi misma ciudad, es amiga de un amigo..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none transition-all"
              />
            </div>

            {/* Action button */}
            <button
              onClick={handleGenerate}
              disabled={isLoading || !image}
              className={`w-full py-4 rounded-2xl text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-xl ${
                isLoading || !image
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/40"
                  : "bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white hover:brightness-110 shadow-purple-600/30"
              }`}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin text-white" />
                  <span>Extrayendo ganchos visuales y diseñando abridores...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-purple-200" />
                  <span>Crear Abridores Magnéticos con IA</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Samples */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Zap className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Prueba rápida con una muestra:
                </h4>
              </div>
              <div className="space-y-3">
                {SAMPLE_STORIES.map((sample, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectSample(sample)}
                    className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/50 rounded-2xl cursor-pointer transition-all flex items-center gap-3 group"
                  >
                    <img
                      src={sample.imageUrl}
                      alt={sample.title}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                    />
                    <div className="overflow-hidden">
                      <span className="text-xs font-bold text-slate-200 group-hover:text-purple-300 block truncate">
                        {sample.title}
                      </span>
                      <p className="text-[11px] text-slate-400 line-clamp-1">
                        {sample.context}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Why generic story replies fail */}
            <div className="bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-950 border border-purple-500/20 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4 text-purple-400" />
                Por qué el 95% de respuestas a historias fallan
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Reaccionar con un simple fuego "🔥", carita de enamorado "😍" o "qué lindo lugar" no requiere esfuerzo mental, por lo que la otra persona solo te dejará un "like" en el mensaje y la interacción morirá.
              </p>
              <p className="text-xs text-purple-300 font-semibold">
                La clave es comentar el <strong>detalle secundario</strong> de la imagen o abrir un debate juguetón con humor.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Results View */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Visual Hook Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {result.imageDataUrl && (
                <div className="md:col-span-4 max-h-64 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <img
                    src={result.imageDataUrl}
                    alt="Historia analizada"
                    className="max-h-64 object-contain rounded-xl"
                  />
                </div>
              )}
              <div className={`${result.imageDataUrl ? "md:col-span-8" : "md:col-span-12"} space-y-4`}>
                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-purple-400 uppercase tracking-wider font-bold">
                    Vibra detectada: {result.targetProfileVibe}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-display font-extrabold text-white">
                    Gancho Visual Extraído:
                  </h3>
                </div>
                <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 text-xs sm:text-sm text-purple-200 font-medium">
                  🔍 <strong>Detalle clave detectado por la IA:</strong> {result.visualHookDetected}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span><strong>Pro-Tip del Wingman:</strong> {result.proTip}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Openers */}
          <div className="space-y-4">
            <h3 className="text-xl font-display font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              4 Abridores Magnéticos con Alta Tasa de Respuesta
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {result.openers.map((op, idx) => {
                const isCopied = copiedId === op.id;
                return (
                  <motion.div
                    key={op.id || idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className="bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-2xl p-5 space-y-3.5 transition-all shadow-lg hover:shadow-purple-950/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/10 border border-purple-500/30 text-purple-300">
                        {op.styleLabel}
                      </span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">
                        🔥 {op.successProbability}% probabilidad de respuesta
                      </span>
                    </div>

                    <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <p className="text-sm sm:text-base font-medium text-slate-100 font-sans select-all leading-relaxed">
                        "{op.openerText}"
                      </p>
                      <button
                        onClick={() => handleCopy(op.openerText, op.id)}
                        className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                          isCopied
                            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
                            : "bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/20"
                        }`}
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

                    <div className="text-xs text-slate-400 flex items-start gap-2 pt-0.5">
                      <HelpCircle className="w-3.5 h-3.5 text-purple-400 flex-shrink-0 mt-0.5" />
                      <span><strong>Por qué funciona:</strong> {op.whyItWorks}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
