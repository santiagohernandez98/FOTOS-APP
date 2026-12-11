/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Wand2, 
  Download, 
  RotateCcw, 
  Sliders, 
  Eye, 
  X, 
  Check, 
  Sparkles, 
  Sun, 
  Contrast, 
  Thermometer, 
  Palette, 
  Crop, 
  Maximize2, 
  Focus,
  Shirt,
  ShieldCheck,
  Zap
} from "lucide-react";
import { ProfileRating } from "../types";

interface ImageEditorProps {
  imageUrl: string;
  rating: ProfileRating;
  onClose?: () => void;
}

export default function ImageEditor({ imageUrl, rating, onClose }: ImageEditorProps) {
  // Adjustment state
  const [zoom, setZoom] = useState(100); // 100% to 160%
  const [offsetY, setOffsetY] = useState(0); // -50 to 50 px offset
  const [offsetX, setOffsetX] = useState(0); // -50 to 50 px offset
  const [brightness, setBrightness] = useState(100); // 70 to 140
  const [contrast, setContrast] = useState(100); // 70 to 150
  const [saturation, setSaturation] = useState(100); // 50 to 150
  const [warmth, setWarmth] = useState(0); // -30 (cool) to +30 (warm)
  const [vignette, setVignette] = useState(0); // 0 to 80
  const [preset, setPreset] = useState<"auto" | "linkedin" | "warm" | "studio" | "mono" | "custom">("auto");
  const [showOriginal, setShowOriginal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<"ai" | "manual" | "presets">("ai");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Load image into memory
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    img.onload = () => {
      imgRef.current = img;
      setImageLoaded(true);
    };
  }, [imageUrl]);

  // Apply AI Auto-Enhance preset based on rating
  const applyAiRecommendations = useCallback(() => {
    setPreset("auto");
    
    // Smart auto adjustments based on rating scores
    const lightingScore = rating.categories.lighting?.score || 7;
    const colorScore = rating.categories.colorPalette?.score || 7;
    const framingScore = rating.categories.framing?.score || 7;

    // 1. Brightness: if lighting score is low, boost brightness
    if (lightingScore < 6) {
      setBrightness(118);
      setContrast(112);
    } else if (lightingScore < 8) {
      setBrightness(108);
      setContrast(106);
    } else {
      setBrightness(102);
      setContrast(104);
    }

    // 2. Framing: if framing score is low, apply subtle zoom and upward shift to center eyes
    if (framingScore < 7) {
      setZoom(112);
      setOffsetY(-10);
    } else {
      setZoom(104);
      setOffsetY(0);
    }

    // 3. Warmth: boost warmth slightly for healthy skin tones
    if (colorScore < 7) {
      setWarmth(12);
      setSaturation(108);
    } else {
      setWarmth(6);
      setSaturation(104);
    }

    // 4. Subtle Vignette to draw focus to face
    setVignette(25);
  }, [rating]);

  // Initial apply on load
  useEffect(() => {
    applyAiRecommendations();
  }, [applyAiRecommendations]);

  // Preset handlers
  const handlePresetChange = (selectedPreset: "auto" | "linkedin" | "warm" | "studio" | "mono") => {
    setPreset(selectedPreset);
    if (selectedPreset === "auto") {
      applyAiRecommendations();
    } else if (selectedPreset === "linkedin") {
      setBrightness(105);
      setContrast(115);
      setSaturation(95);
      setWarmth(-2);
      setZoom(108);
      setOffsetY(-5);
      setVignette(20);
    } else if (selectedPreset === "warm") {
      setBrightness(110);
      setContrast(105);
      setSaturation(112);
      setWarmth(18);
      setZoom(105);
      setOffsetY(0);
      setVignette(15);
    } else if (selectedPreset === "studio") {
      setBrightness(106);
      setContrast(122);
      setSaturation(106);
      setWarmth(4);
      setZoom(110);
      setOffsetY(-8);
      setVignette(35);
    } else if (selectedPreset === "mono") {
      setBrightness(108);
      setContrast(130);
      setSaturation(0);
      setWarmth(0);
      setZoom(105);
      setOffsetY(0);
      setVignette(40);
    }
  };

  const handleReset = () => {
    setPreset("custom");
    setZoom(100);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setWarmth(0);
    setVignette(0);
  };

  // Render canvas with active filters
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imageLoaded) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = img.naturalWidth || 800;
    const height = img.naturalHeight || 800;

    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    if (showOriginal) {
      // Draw untouched original image
      ctx.drawImage(img, 0, 0, width, height);
      return;
    }

    // Save context state for matrix transformations
    ctx.save();

    // 1. Handle Zoom and Offsets
    const zoomFactor = zoom / 100;
    const scaledW = width * zoomFactor;
    const scaledH = height * zoomFactor;

    // Center point with offset adjustments
    const shiftX = (offsetX / 100) * width;
    const shiftY = (offsetY / 100) * height;

    const drawX = (width - scaledW) / 2 + shiftX;
    const drawY = (height - scaledH) / 2 + shiftY;

    // 2. Build CSS Filters for Context
    // Warmth is simulated via Sepia + Hue-Rotate
    let filterStr = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    if (warmth > 0) {
      filterStr += ` sepia(${warmth}%)`;
    } else if (warmth < 0) {
      filterStr += ` hue-rotate(${warmth * 0.5}deg) saturate(${100 + warmth * 0.5}%)`;
    }

    ctx.filter = filterStr;

    // Draw main image with filters and crop/zoom
    ctx.drawImage(img, drawX, drawY, scaledW, scaledH);
    ctx.restore();

    // 3. Draw Vignette effect if > 0
    if (vignette > 0 && !showOriginal) {
      const outerRadius = Math.max(width, height) * 0.75;
      const innerRadius = Math.min(width, height) * (0.35 - (vignette / 100) * 0.15);

      const grad = ctx.createRadialGradient(
        width / 2, height / 2, Math.max(10, innerRadius),
        width / 2, height / 2, outerRadius
      );
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, `rgba(0,0,0,${(vignette / 100) * 0.65})`);

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }
  }, [imageLoaded, showOriginal, zoom, offsetX, offsetY, brightness, contrast, saturation, warmth, vignette]);

  // Re-draw whenever adjustments change
  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  // Download high-resolution processed photo
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setDownloading(true);
    setTimeout(() => {
      try {
        const link = document.createElement("a");
        link.download = `foto_perfil_editada_fotocalifica.jpg`;
        link.href = canvas.toDataURL("image/jpeg", 0.95);
        link.click();
      } catch (err) {
        console.error("Error al descargar la imagen:", err);
      } finally {
        setDownloading(false);
      }
    }, 300);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0 text-slate-100" id="image-editor-container">
      {/* Top Header */}
      <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-display font-bold text-slate-100 flex items-center gap-2">
              Editor & Retoque Fotográfico IA
            </h3>
            <p className="text-xs text-slate-400">
              Aplica las recomendaciones de la auditoría y descarga tu foto optimizada
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800 transition-colors"
              title="Cerrar Editor"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace: Side-by-side preview and controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left: Canvas Canvas Preview Area (lg:col-span-7) */}
        <div className="lg:col-span-7 p-6 bg-slate-950 flex flex-col items-center justify-center relative min-h-[380px] sm:min-h-[460px] border-b lg:border-b-0 lg:border-r border-slate-800">
          {/* Main Display Canvas */}
          <div className="relative max-w-full max-h-[420px] rounded-xl overflow-hidden shadow-2xl border-2 border-slate-800 bg-slate-900 group">
            <canvas 
              ref={canvasRef} 
              className="max-w-full max-h-[400px] object-contain transition-all duration-150"
            />

            {/* Hold to Compare overlay badge */}
            <div className="absolute top-3 left-3 z-10">
              <span className="px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[11px] font-mono text-slate-300 border border-slate-800">
                {showOriginal ? "Foto Original (Sin filtro)" : preset === "auto" ? "✨ Optimizado por IA" : "Foto Editada"}
              </span>
            </div>
          </div>

          {/* Action toolbar below canvas */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
            {/* Hold to view original */}
            <button
              onMouseDown={() => setShowOriginal(true)}
              onMouseUp={() => setShowOriginal(false)}
              onTouchStart={() => setShowOriginal(true)}
              onTouchEnd={() => setShowOriginal(false)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-all flex items-center gap-1.5 select-none active:scale-95"
              title="Mantén presionado para ver la versión sin editar"
            >
              <Eye className="w-4 h-4 text-indigo-400" />
              <span>Mantén para Ver Original</span>
            </button>

            {/* One-click AI Auto enhance button */}
            <button
              onClick={applyAiRecommendations}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                preset === "auto"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/20"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Auto-Mejora IA</span>
            </button>

            {/* Reset button */}
            <button
              onClick={handleReset}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title="Restablecer ajustes"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Controls & Presets Panel (lg:col-span-5) */}
        <div className="lg:col-span-5 p-6 bg-slate-900 flex flex-col justify-between space-y-6">
          {/* Tabs header */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "ai"
                  ? "bg-indigo-600 text-white font-bold shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Mejoras IA
            </button>
            <button
              onClick={() => setActiveTab("presets")}
              className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "presets"
                  ? "bg-indigo-600 text-white font-bold shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Estilos
            </button>
            <button
              onClick={() => setActiveTab("manual")}
              className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "manual"
                  ? "bg-indigo-600 text-white font-bold shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Manual
            </button>
          </div>

          {/* TAB 1: AI Auto Recommendations Applied */}
          {activeTab === "ai" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-xs">
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 space-y-2">
                <span className="font-bold text-indigo-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Ajustes Inteligentes Aplicados:
                </span>
                <ul className="space-y-2 text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Recorte & Encuadre:</strong> {rating.retouchAdvice?.cropAdjustment || "Reencuadre para regla de tercios"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Luz & Exposición:</strong> {rating.retouchAdvice?.lightingAdjustment || "Corrección de brillo y sombras"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Balance de Color:</strong> {rating.retouchAdvice?.colorAdjustment || "Realce de tonos de piel cálidos"}</span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-300">Intensidad del Retoque IA</span>
                  <span className="font-mono text-indigo-400 font-bold">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="85"
                  max="135"
                  value={brightness}
                  onChange={(e) => {
                    setPreset("custom");
                    setBrightness(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </motion.div>
          )}

          {/* TAB 2: Presets & Filters */}
          {activeTab === "presets" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <span className="text-xs text-slate-400 font-medium block">Selecciona un perfil cromático:</span>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: "auto", name: "✨ Auto-Mejora IA", desc: "Basado en tu auditoría" },
                  { id: "linkedin", name: "💼 LinkedIn Pro", desc: "Alto contraste corporativo" },
                  { id: "warm", name: "☀️ Cálido Social", desc: "Tono agradable y amigable" },
                  { id: "studio", name: "📸 Estudio Premium", desc: "Enfoque nítido y viñeta" },
                  { id: "mono", name: "⚫⚪ Monocromo", desc: "Blanco y negro elegante" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handlePresetChange(item.id as any)}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      preset === item.id
                        ? "bg-indigo-600/20 border-indigo-500 text-white font-bold"
                        : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <p className="text-xs font-semibold">{item.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 3: Fine Manual Sliders */}
          {activeTab === "manual" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3.5 text-xs">
              {/* Zoom & Crop */}
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-300">
                  <span className="flex items-center gap-1.5"><Crop className="w-3.5 h-3.5 text-indigo-400" /> Zoom / Encuadre</span>
                  <span className="font-mono text-slate-400">{zoom}%</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="150"
                  value={zoom}
                  onChange={(e) => {
                    setPreset("custom");
                    setZoom(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Vertical Position */}
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-300">
                  <span className="flex items-center gap-1.5"><Focus className="w-3.5 h-3.5 text-indigo-400" /> Ajuste Vertical</span>
                  <span className="font-mono text-slate-400">{offsetY}px</span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  value={offsetY}
                  onChange={(e) => {
                    setPreset("custom");
                    setOffsetY(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Brightness */}
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-300">
                  <span className="flex items-center gap-1.5"><Sun className="w-3.5 h-3.5 text-amber-400" /> Brillo</span>
                  <span className="font-mono text-slate-400">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="140"
                  value={brightness}
                  onChange={(e) => {
                    setPreset("custom");
                    setBrightness(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Contrast */}
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-300">
                  <span className="flex items-center gap-1.5"><Contrast className="w-3.5 h-3.5 text-cyan-400" /> Contraste</span>
                  <span className="font-mono text-slate-400">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="150"
                  value={contrast}
                  onChange={(e) => {
                    setPreset("custom");
                    setContrast(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Warmth */}
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-300">
                  <span className="flex items-center gap-1.5"><Thermometer className="w-3.5 h-3.5 text-rose-400" /> Calidez de Piel</span>
                  <span className="font-mono text-slate-400">{warmth > 0 ? `+${warmth}` : warmth}</span>
                </div>
                <input
                  type="range"
                  min="-20"
                  max="30"
                  value={warmth}
                  onChange={(e) => {
                    setPreset("custom");
                    setWarmth(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Vignette */}
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-300">
                  <span className="flex items-center gap-1.5"><Maximize2 className="w-3.5 h-3.5 text-purple-400" /> Viñeta en Bordes</span>
                  <span className="font-mono text-slate-400">{vignette}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="70"
                  value={vignette}
                  onChange={(e) => {
                    setPreset("custom");
                    setVignette(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </motion.div>
          )}

          {/* Download Button */}
          <div className="pt-2 border-t border-slate-800">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold hover:from-emerald-400 hover:to-teal-500 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
              id="btn-download-edited-photo"
            >
              {downloading ? (
                <span>Generando Descarga...</span>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Descargar Foto Optimizada (HD)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
