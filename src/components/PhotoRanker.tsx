/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { safeApiCall, cleanErrorMessage } from "../utils/apiClient";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Upload, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  Award, 
  Smartphone, 
  UserCheck, 
  Briefcase, 
  Flame, 
  ArrowRight, 
  AlertCircle,
  HelpCircle,
  Image as ImageIcon,
  Check,
  Star,
  Zap,
  RotateCcw
} from "lucide-react";
import { PhotoRankingResult, HistoryItem } from "../types";

interface PhotoRankerProps {
  historyItems?: HistoryItem[];
  onSelectPhotoForEditor?: (imageDataUrl: string) => void;
}

interface SelectedPhotoInput {
  id: string;
  imageName: string;
  imageDataUrl: string;
}

export default function PhotoRanker({ historyItems = [], onSelectPhotoForEditor }: PhotoRankerProps) {
  const [selectedPhotos, setSelectedPhotos] = useState<SelectedPhotoInput[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rankingResult, setRankingResult] = useState<PhotoRankingResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"upload" | "history">("upload");

  // Handle local file uploads
  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMsg(null);

    Array.from(files).forEach((file: File) => {
      if (!file.type.startsWith("image/")) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newItem: SelectedPhotoInput = {
            id: `upload_${Math.random().toString(36).substring(2, 9)}`,
            imageName: file.name,
            imageDataUrl: event.target.result as string,
          };
          
          setSelectedPhotos((prev) => {
            if (prev.length >= 10) {
              setErrorMsg("Puedes comparar un máximo de 10 fotografías a la vez.");
              return prev;
            }
            return [...prev, newItem];
          });
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  };

  // Toggle selection from history
  const toggleHistoryItem = (item: HistoryItem) => {
    setErrorMsg(null);
    const exists = selectedPhotos.some((p) => p.imageDataUrl === item.imageDataUrl);

    if (exists) {
      setSelectedPhotos((prev) => prev.filter((p) => p.imageDataUrl !== item.imageDataUrl));
    } else {
      if (selectedPhotos.length >= 10) {
        setErrorMsg("Máximo 10 fotos para el ranking.");
        return;
      }
      setSelectedPhotos((prev) => [
        ...prev,
        {
          id: item.id,
          imageName: item.imageName,
          imageDataUrl: item.imageDataUrl,
        },
      ]);
    }
  };

  const removePhoto = (id: string) => {
    setSelectedPhotos((prev) => prev.filter((p) => p.id !== id));
    setErrorMsg(null);
  };

  // Run Ranking AI Analysis
  const runRanking = async () => {
    if (selectedPhotos.length < 2) {
      setErrorMsg("Selecciona o sube al menos 2 fotos para generar el ranking comparativo.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const result = await safeApiCall<PhotoRankingResult>("/api/rank-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: selectedPhotos }),
      });

      setRankingResult(result);
    } catch (err: any) {
      console.error("Ranking error:", err);
      setErrorMsg(cleanErrorMessage(err.message || "Ocurrió un error al analizar las imágenes."));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAll = () => {
    setRankingResult(null);
    setSelectedPhotos([]);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-8" id="photo-ranker-root">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              Algoritmo de Ranking Comparativo IA
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              ¿Dudas sobre cuál es tu mejor foto?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sube de 2 a 10 fotos o selecciona de tu historial. Nuestro algoritmo inteligente las comparará simultáneamente y te dirá cuál usar como <strong className="text-indigo-300">Foto de Perfil</strong> (1:1) y cuál publicar en <strong className="text-amber-300">Historias / Stories</strong> (9:16).
            </p>
          </div>

          {rankingResult && (
            <button
              onClick={resetAll}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs transition-all flex items-center gap-2 self-start md:self-center"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nuevo Ranking</span>
            </button>
          )}
        </div>
      </div>

      {/* Input Selection Phase */}
      {!rankingResult && (
        <div className="space-y-6">
          {/* Tab Selector */}
          <div className="flex bg-slate-900/80 p-1 rounded-2xl border border-slate-800 max-w-md">
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === "upload"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Subir Nuevas Fotos</span>
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === "history"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Elegir del Historial ({historyItems.length})</span>
            </button>
          </div>

          {/* TAB 1: File Upload */}
          {activeTab === "upload" && (
            <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-900/40 rounded-3xl p-8 text-center transition-all">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFilesSelected}
                className="hidden"
                id="multi-photo-input"
              />
              <label htmlFor="multi-photo-input" className="cursor-pointer space-y-4 block">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto shadow-inner">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-100">
                    Haz clic para seleccionar entre 2 y 10 imágenes
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Formatos JPG, PNG, WEBP. Puedes elegir múltiples archivos a la vez.
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* TAB 2: History Selection */}
          {activeTab === "history" && (
            <div className="space-y-3">
              {historyItems.length === 0 ? (
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 text-xs">
                  Aún no tienes evaluaciones en tu historial. Puedes subir fotos directamente en la pestaña "Subir Nuevas Fotos".
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {historyItems.map((item) => {
                    const isSelected = selectedPhotos.some((p) => p.imageDataUrl === item.imageDataUrl);
                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleHistoryItem(item)}
                        className={`group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                          isSelected
                            ? "border-indigo-500 ring-2 ring-indigo-500/40 scale-98"
                            : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                        }`}
                      >
                        <div className="aspect-square bg-slate-950 overflow-hidden">
                          <img
                            src={item.imageDataUrl}
                            alt={item.imageName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* Selected Indicator Checkmark */}
                        <div className="absolute top-2 right-2">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                              isSelected ? "bg-indigo-600 text-white shadow-md" : "bg-slate-950/80 border border-slate-700 text-slate-400"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        </div>

                        <div className="p-2.5 bg-slate-950/90 text-xs">
                          <p className="font-semibold text-slate-200 truncate">{item.imageName}</p>
                          <p className="text-[10px] text-indigo-400 font-mono">Score: {item.overallScore}/100</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Selected Photos Tray */}
          <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-3xl p-5" id="selected-photos-tray">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-400" />
                Fotos seleccionadas para el ranking ({selectedPhotos.length}/10)
              </span>
              {selectedPhotos.length > 0 && (
                <button
                  onClick={() => setSelectedPhotos([])}
                  className="text-slate-400 hover:text-rose-400 transition-colors"
                >
                  Limpiar todas
                </button>
              )}
            </div>

            {selectedPhotos.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center">
                Ninguna foto seleccionada aún. Elige al menos 2 opciones arriba.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-5 lg:grid-cols-10 gap-3 pt-2">
                {selectedPhotos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="relative bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden group shadow-lg"
                  >
                    <div className="aspect-square overflow-hidden bg-slate-900">
                      <img
                        src={photo.imageDataUrl}
                        alt={photo.imageName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-200 border border-slate-800">
                      Foto #{index + 1}
                    </div>

                    <button
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-500/80 text-white hover:bg-rose-600 transition-all opacity-90 sm:opacity-0 group-hover:opacity-100 shadow-md"
                      title="Eliminar foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="p-2 text-[11px] font-medium text-slate-300 truncate">
                      {photo.imageName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit Ranking Button */}
          <div className="flex justify-end">
            <button
              onClick={runRanking}
              disabled={isAnalyzing || selectedPhotos.length < 2}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed active:scale-98"
              id="btn-run-photo-ranking"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Comparando Fotos con IA Inteligente...</span>
                </>
              ) : (
                <>
                  <Trophy className="w-5 h-5 text-amber-300" />
                  <span>Generar Ranking Oficial de Fotos IA</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* RESULTS PHASE */}
      {rankingResult && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Executive Summary Banner */}
          <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-indigo-950/80 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-4 h-4 text-amber-400" />
              Veredicto del Jurado IA
            </div>
            <p className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
              "{rankingResult.executiveSummary}"
            </p>
          </div>

          {/* Winner Showcase Cards (Profile Winner, Dating/Attractiveness Winner, Story Winner) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Winner 1: Profile Pic Winner */}
            {(() => {
              const winnerItem = rankingResult.items.find((i) => i.imageIndex === rankingResult.bestOverallForProfile) || rankingResult.items[0];
              return (
                <div className="bg-slate-900 border-2 border-indigo-500/50 rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden group flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-[11px] rounded-full shadow-md flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-amber-300" />
                        🥇 MEJOR PERFIL (1:1)
                      </span>
                      <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                        {winnerItem.profileScore}/100
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 pt-1">
                      <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-indigo-500 shadow-xl flex-shrink-0 bg-slate-950">
                        <img src={winnerItem.imageDataUrl} alt={winnerItem.imageName} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block">Avatar Circular</span>
                        <h3 className="text-base font-bold text-white leading-tight truncate">{winnerItem.imageName}</h3>
                        <p className="text-[11px] text-slate-400">Máxima claridad y profesionalismo</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                      {winnerItem.verdict}
                    </p>
                  </div>

                  {onSelectPhotoForEditor && (
                    <button
                      onClick={() => onSelectPhotoForEditor(winnerItem.imageDataUrl)}
                      className="w-full py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-bold text-xs transition-all flex items-center justify-center gap-2 mt-2"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Retocar en Editor HD</span>
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Winner 2: Dating & Social Attractiveness Winner */}
            {(() => {
              const winnerDatingIndex = rankingResult.bestForDating ?? rankingResult.bestOverallForProfile;
              const winnerDatingItem = rankingResult.items.find((i) => i.imageIndex === winnerDatingIndex) || rankingResult.items[0];
              return (
                <div className="bg-slate-900 border-2 border-rose-500/50 rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden group flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold text-[11px] rounded-full shadow-md flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                        🔥 MAYOR ATRACTIVO & CITAS
                      </span>
                      <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/20">
                        {winnerDatingItem.datingScore}/100
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 pt-1">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-rose-500 shadow-xl flex-shrink-0 bg-slate-950">
                        <img src={winnerDatingItem.imageDataUrl} alt={winnerDatingItem.imageName} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider block">Tinder / Bumble / Redes</span>
                        <h3 className="text-base font-bold text-white leading-tight truncate">{winnerDatingItem.imageName}</h3>
                        <p className="text-[11px] text-slate-400">Máximo sex appeal y carisma</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                      Excelente química visual, sonrisa magnética y presencia atractiva ideal para conectar.
                    </p>
                  </div>

                  {onSelectPhotoForEditor && (
                    <button
                      onClick={() => onSelectPhotoForEditor(winnerDatingItem.imageDataUrl)}
                      className="w-full py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-xs transition-all flex items-center justify-center gap-2 mt-2"
                    >
                      <Sparkles className="w-4 h-4 text-rose-400" />
                      <span>Retocar para Apps de Citas</span>
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Winner 3: Story Winner */}
            {(() => {
              const winnerStoryItem = rankingResult.items.find((i) => i.imageIndex === rankingResult.bestOverallForStory) || rankingResult.items[0];
              return (
                <div className="bg-slate-900 border-2 border-amber-500/40 rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden group flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-extrabold text-[11px] rounded-full shadow-md flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5" />
                        📱 MEJOR PARA HISTORIAS
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                        {winnerStoryItem.storyScore}/100
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 pt-1">
                      <div className="w-16 h-20 rounded-xl overflow-hidden border-2 border-amber-400 shadow-xl flex-shrink-0 bg-slate-950">
                        <img src={winnerStoryItem.imageDataUrl} alt={winnerStoryItem.imageName} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">Vertical 9:16</span>
                        <h3 className="text-base font-bold text-white leading-tight truncate">{winnerStoryItem.imageName}</h3>
                        <p className="text-[11px] text-slate-400">Espontaneidad y estilo de vida</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                      Ideal para historias de 24h, mostrar contexto dinámico y conectar con seguidores.
                    </p>
                  </div>

                  {onSelectPhotoForEditor && (
                    <button
                      onClick={() => onSelectPhotoForEditor(winnerStoryItem.imageDataUrl)}
                      className="w-full py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold text-xs transition-all flex items-center justify-center gap-2 mt-2"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Retocar para Story</span>
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Full Leaderboard Breakdown */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              <span>Tabla de Posiciones y Detalle Comparativo</span>
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {rankingResult.items
                .slice()
                .sort((a, b) => a.rankProfile - b.rankProfile)
                .map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all flex flex-col md:flex-row gap-5 items-start md:items-center"
                  >
                    {/* Rank Badge */}
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-base ${
                          item.rankProfile === 1
                            ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30"
                            : item.rankProfile === 2
                            ? "bg-slate-300 text-slate-950"
                            : "bg-amber-700/40 text-amber-200 border border-amber-700/50"
                        }`}
                      >
                        #{item.rankProfile}
                      </div>

                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex-shrink-0">
                        <img src={item.imageDataUrl} alt={item.imageName} className="w-full h-full object-cover" />
                      </div>
                    </div>

                    {/* Details */}
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-slate-100 text-base">{item.imageName}</h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          item.profileScore >= 75
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                            : item.profileScore >= 55
                            ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                            : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                        }`}>
                          {item.profileScore >= 75
                            ? "✅ Apta para Perfil Principal"
                            : "🌟 Ideal Foto Secundaria / Carrusel"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold">
                          {item.bestUse}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{item.verdict}</p>

                      {/* Strengths & Weaknesses */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        <div className="space-y-1">
                          <span className="text-emerald-400 font-bold block">Puntos Fuertes:</span>
                          <ul className="space-y-0.5 text-slate-300">
                            {item.strengths.map((s, i) => (
                              <li key={i} className="flex items-center gap-1.5">
                                <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1">
                          <span className="text-amber-400 font-bold block">Aspectos a considerar:</span>
                          <ul className="space-y-0.5 text-slate-300">
                            {item.weaknesses.map((w, i) => (
                              <li key={i} className="flex items-center gap-1.5">
                                <AlertCircle className="w-3 h-3 text-amber-400 flex-shrink-0" />
                                <span>{w}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Score Badges Column */}
                    <div className="grid grid-cols-3 md:flex md:flex-col gap-2 flex-shrink-0 w-full md:w-32 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
                      <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-center">
                        <span className="text-[10px] text-slate-400 block font-medium">Perfil 1:1</span>
                        <span className="text-sm font-extrabold text-indigo-400 font-mono">{item.profileScore}/100</span>
                      </div>
                      <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-center">
                        <span className="text-[10px] text-rose-400 block font-medium flex items-center justify-center gap-1">
                          <Flame className="w-2.5 h-2.5" /> Citas/Sex Appeal
                        </span>
                        <span className="text-sm font-extrabold text-rose-400 font-mono">{item.datingScore}/100</span>
                      </div>
                      <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-center">
                        <span className="text-[10px] text-amber-400 block font-medium">Historia 9:16</span>
                        <span className="text-sm font-extrabold text-amber-400 font-mono">{item.storyScore}/100</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Comparison Matrix Table */}
          {rankingResult.comparisonMatrix && rankingResult.comparisonMatrix.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                <span>Matriz Frente a Frente por Criterios Técnicos</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rankingResult.comparisonMatrix.map((matrixItem, i) => {
                  const winnerPhoto = rankingResult.items.find((item) => item.imageIndex === matrixItem.winnerIndex) || rankingResult.items[0];
                  return (
                    <div key={i} className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl flex gap-3.5 items-start">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 border border-indigo-500/40 flex-shrink-0">
                        <img src={winnerPhoto.imageDataUrl} alt={winnerPhoto.imageName} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-200 text-xs">{matrixItem.criteria}</span>
                          <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                            Gana Foto #{matrixItem.winnerIndex + 1}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{matrixItem.explanation}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
