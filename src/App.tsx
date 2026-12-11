/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Camera, Sparkles, AlertCircle, RefreshCw, BarChart2, Trophy, Search, MessageSquare, Instagram, Bot, X, ScanEye, FolderOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import UploadZone from "./components/UploadZone";
import RatingDashboard from "./components/RatingDashboard";
import HistoryList from "./components/HistoryList";
import PhotoRanker from "./components/PhotoRanker";
import { ChatAdvisor } from "./components/ChatAdvisor";
import { StoryOpenerAdvisor } from "./components/StoryOpenerAdvisor";
import { ChatPracticeLab } from "./components/ChatPracticeLab";
import { AiEditDetector } from "./components/AiEditDetector";
import { BatchFolderSelector } from "./components/BatchFolderSelector";
import { ProfileRating, HistoryItem } from "./types";
import { safeApiCall, cleanErrorMessage } from "./utils/apiClient";

const LOADING_STAGES = [
  "Subiendo fotografía de perfil de forma segura...",
  "Iniciando algoritmos de fotografía en la nube...",
  "Analizando balance de blancos, exposición y luminosidad...",
  "Evaluando composición, regla de tercios y encuadre...",
  "Midiendo la simetría y calidez de la expresión facial...",
  "Revisando distractores del fondo y contraste de color...",
  "Determinando idoneidad para redes profesionales y sociales...",
  "Compilando recomendaciones accionables y reporte final...",
];

export default function App() {
  const [activeTab, setActiveTab] = useState<"audit" | "batch_top5" | "ai_detector" | "ranker" | "chat_advisor" | "story_opener" | "chat_practice">("audit");
  const [detectorPrefill, setDetectorPrefill] = useState<{ imageUrl: string; filename?: string } | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [activeRating, setActiveRating] = useState<ProfileRating | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [loadingStageIndex, setLoadingStageIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [lastAttempt, setLastAttempt] = useState<{
    type: "upload" | "sample";
    dataUrl?: string;
    fileInfo?: { name: string; type: string };
    url?: string;
    name?: string;
  } | null>(null);

  const cleanErrorText = (msg: string) => {
    return cleanErrorMessage(msg);
  };

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem("picrate_history_v1");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
    }
  }, []);

  // Helper to scale down images for storage persistence
  const createThumbnail = (dataUrl: string, maxDim = 250, quality = 0.65): Promise<string> => {
    return new Promise((resolve) => {
      if (!dataUrl || !dataUrl.startsWith("data:image")) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  // Save history to localStorage whenever it changes with quota protection
  const saveHistory = async (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
      const sanitizedHistory = await Promise.all(
        newHistory.slice(0, 10).map(async (item) => ({
          ...item,
          imageDataUrl: item.imageDataUrl && item.imageDataUrl.length > 30000 
            ? await createThumbnail(item.imageDataUrl, 250, 0.65)
            : item.imageDataUrl,
        }))
      );

      try {
        localStorage.setItem("picrate_history_v1", JSON.stringify(sanitizedHistory));
      } catch (e) {
        console.warn("Storage quota limit reached, attempting compressed fallback persistence...");
        const fallbackHistory = sanitizedHistory.slice(0, 5).map((item) => ({
          ...item,
          imageDataUrl: item.imageDataUrl ? item.imageDataUrl.substring(0, 500) : "", // Truncate if still over quota
        }));
        try {
          localStorage.setItem("picrate_history_v1", JSON.stringify(fallbackHistory));
        } catch {
          // Ignore if browser storage is completely restricted
        }
      }
    } catch (e) {
      console.error("Failed to save history safely:", e);
    }
  };

  // Cycle loading stages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isProcessing) {
      setLoadingStageIndex(0);
      interval = setInterval(() => {
        setLoadingStageIndex((prev) => (prev + 1) % LOADING_STAGES.length);
      }, 2400);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  // Main evaluation trigger (Upload)
  const handleImageSelected = async (dataUrl: string, fileInfo: { name: string; type: string }) => {
    setErrorMsg("");
    setIsProcessing(true);
    setSelectedImage(dataUrl);
    setLastAttempt({ type: "upload", dataUrl, fileInfo });

    try {
      const data = await safeApiCall<ProfileRating>("/api/rate-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: dataUrl,
          mimeType: fileInfo.type,
          filename: fileInfo.name,
        }),
      });

      const ratingResult: ProfileRating = data;
      setActiveRating(ratingResult);

      // Add to history
      const newHistoryItem: HistoryItem = {
        id: ratingResult.id,
        overallScore: ratingResult.overallScore,
        vibeSummary: ratingResult.vibeSummary,
        imageName: fileInfo.name,
        imageDataUrl: dataUrl, // Keep local preview
        createdAt: ratingResult.createdAt,
        rating: ratingResult,
      };

      const updatedHistory = [newHistoryItem, ...history].slice(0, 12);
      saveHistory(updatedHistory);
    } catch (error: any) {
      console.error("Evaluation error:", error);
      setErrorMsg(cleanErrorText(error?.message));
      setIsProcessing(false);
    } finally {
      setIsProcessing(false);
    }
  };

  // Main evaluation trigger (Sample Click)
  const handleSampleSelected = async (url: string, name: string) => {
    setErrorMsg("");
    setIsProcessing(true);
    setSelectedImage(url);
    setLastAttempt({ type: "sample", url, name });

    try {
      const data = await safeApiCall<ProfileRating>("/api/rate-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: url,
          filename: name,
        }),
      });

      const ratingResult: ProfileRating = data;
      setActiveRating(ratingResult);

      // Add to history
      const newHistoryItem: HistoryItem = {
        id: ratingResult.id,
        overallScore: ratingResult.overallScore,
        vibeSummary: ratingResult.vibeSummary,
        imageName: name,
        imageDataUrl: url,
        createdAt: ratingResult.createdAt,
        rating: ratingResult,
      };

      const updatedHistory = [newHistoryItem, ...history].slice(0, 12);
      saveHistory(updatedHistory);
    } catch (error: any) {
      console.error("Evaluation error on sample:", error);
      setErrorMsg(cleanErrorText(error?.message));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetry = () => {
    if (!lastAttempt || isProcessing) return;
    setErrorMsg("");
    if (lastAttempt.type === "upload" && lastAttempt.dataUrl && lastAttempt.fileInfo) {
      handleImageSelected(lastAttempt.dataUrl, lastAttempt.fileInfo);
    } else if (lastAttempt.type === "sample" && lastAttempt.url && lastAttempt.name) {
      handleSampleSelected(lastAttempt.url, lastAttempt.name);
    }
  };

  // History operations
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setSelectedImage(item.imageDataUrl);
    setActiveRating(item.rating);
    setErrorMsg("");
  };

  const handleSelectHistoryItemByUrl = (dataUrl: string) => {
    setSelectedImage(dataUrl);
    const item = history.find((h) => h.imageDataUrl === dataUrl);
    if (item && item.rating) {
      setActiveRating(item.rating);
    } else {
      setActiveRating(null);
    }
    setErrorMsg("");
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter((item) => item.id !== id);
    saveHistory(updatedHistory);
  };

  const handleClearHistory = () => {
    if (confirm("¿Estás seguro de que deseas vaciar tu historial de evaluaciones?")) {
      saveHistory([]);
    }
  };

  const handleReset = () => {
    setSelectedImage("");
    setActiveRating(null);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between" id="app-root-wrapper">
      {/* Top Navigation / App Branding Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4" id="app-global-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset} id="header-brand">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/25 text-white">
              <Camera className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-slate-50">
                Foto<span className="text-indigo-400">Califica</span>
              </span>
              <span className="text-[10px] block font-mono text-slate-500 uppercase tracking-widest leading-none">
                AI PROFILE AUDITOR
              </span>
            </div>
          </div>

          {/* Navigation Mode Switcher */}
          <nav
            aria-label="Modos de análisis"
            className="flex flex-wrap items-center justify-center lg:justify-end bg-slate-900/90 border border-slate-800 p-1 rounded-xl text-xs font-semibold gap-1"
          >
            <button
              onClick={() => setActiveTab("audit")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "audit"
                  ? "bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-audit"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Auditoría</span>
            </button>
            <button
              onClick={() => setActiveTab("batch_top5")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "batch_top5"
                  ? "bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-batch-top5"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Top 5 Carpeta</span>
            </button>
            <button
              onClick={() => setActiveTab("ai_detector")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "ai_detector"
                  ? "bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-ai-detector"
            >
              <ScanEye className="w-3.5 h-3.5" />
              <span>Detector IA (%)</span>
            </button>
            <button
              onClick={() => setActiveTab("ranker")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "ranker"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-ranker"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Ranking</span>
            </button>
            <button
              onClick={() => setActiveTab("chat_advisor")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "chat_advisor"
                  ? "bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-chat-advisor"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Asesor Chats</span>
            </button>
            <button
              onClick={() => setActiveTab("story_opener")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "story_opener"
                  ? "bg-purple-600 text-white font-bold shadow-md shadow-purple-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-story-opener"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>Historias</span>
            </button>
            <button
              onClick={() => setActiveTab("chat_practice")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "chat_practice"
                  ? "bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              id="nav-tab-chat-practice"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Práctica Chat</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 py-10 px-6" id="app-main-content">
        <div className="max-w-7xl mx-auto space-y-12">

          {/* MODE 0A: FOLDER BATCH TOP 5 SELECTOR (MAX 30 PHOTOS) */}
          {activeTab === "batch_top5" && (
            <motion.div
              key="batch-top5-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <BatchFolderSelector
                onAuditPhoto={(dataUrl, fname) => {
                  setActiveTab("audit");
                  handleImageSelected(dataUrl, { name: fname, type: "image/jpeg" });
                }}
                onInspectAiEdit={(dataUrl, fname) => {
                  setDetectorPrefill({ imageUrl: dataUrl, filename: fname });
                  setActiveTab("ai_detector");
                }}
              />
            </motion.div>
          )}

          {/* MODE 0: FORENSIC AI EDIT DETECTOR (%) */}
          {activeTab === "ai_detector" && (
            <motion.div
              key="ai-detector-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <AiEditDetector
                historyItems={history}
                initialImage={detectorPrefill?.imageUrl}
                initialFilename={detectorPrefill?.filename}
                onClearInitial={() => setDetectorPrefill(null)}
              />
            </motion.div>
          )}

          {/* MODE 1: PHOTO RANKER & COMPARISON */}
          {activeTab === "ranker" && (
            <motion.div
              key="ranker-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <PhotoRanker 
                historyItems={history} 
                onSelectPhotoForEditor={handleSelectHistoryItemByUrl}
              />
            </motion.div>
          )}

          {/* MODE 2: CHAT SCREENSHOT ADVISOR & WINGMAN */}
          {activeTab === "chat_advisor" && (
            <motion.div
              key="chat-advisor-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ChatAdvisor 
                onBackToAudit={() => setActiveTab("audit")}
              />
            </motion.div>
          )}

          {/* MODE 3: STORY & PROFILE OPENER AI */}
          {activeTab === "story_opener" && (
            <motion.div
              key="story-opener-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <StoryOpenerAdvisor />
            </motion.div>
          )}

          {/* MODE 4: LIVE PRACTICE CHAT LAB */}
          {activeTab === "chat_practice" && (
            <motion.div
              key="chat-practice-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ChatPracticeLab />
            </motion.div>
          )}

          {/* MODE 5: SINGLE PHOTO AUDIT FLOW */}
          {activeTab === "audit" && (
            <AnimatePresence mode="wait">
              {/* 1. Loading / Processing Screen */}
              {isProcessing && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-20 text-center max-w-xl mx-auto space-y-8"
                  id="processing-screen"
                >
                  {/* Advanced Pulsing Loader */}
                  <div className="relative flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full border-4 border-indigo-500/10 animate-pulse" />
                    <div className="absolute w-20 h-20 rounded-full border-t-4 border-b-4 border-indigo-500 animate-spin" />
                    <Sparkles className="absolute w-8 h-8 text-indigo-400 animate-bounce" />
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xl font-display font-bold text-slate-100 flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                      Analizando tu fotografía...
                    </h3>
                    {/* Dynamic description of current loading stage */}
                    <div className="h-10 flex items-center justify-center">
                      <motion.p
                        key={loadingStageIndex}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-sm text-slate-400 font-medium"
                      >
                        {LOADING_STAGES[loadingStageIndex]}
                      </motion.p>
                    </div>
                  </div>

                  <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-500 max-w-md">
                    Este análisis suele tardar entre 5 y 10 segundos. La IA evalúa píxel por píxel la composición de tu retrato.
                  </div>
                </motion.div>
              )}

              {/* 2. Rating Report Dashboard (Result Mode) */}
              {!isProcessing && activeRating && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  id="active-report"
                >
                  <RatingDashboard 
                    rating={activeRating} 
                    imageUrl={selectedImage} 
                    onReset={handleReset} 
                    onOpenRanker={() => setActiveTab("ranker")}
                    onOpenChatAdvisor={() => setActiveTab("chat_advisor")}
                    onOpenStoryOpener={() => setActiveTab("story_opener")}
                    onOpenAiDetector={() => {
                      setDetectorPrefill({
                        imageUrl: selectedImage,
                        filename: activeRating?.imageName,
                      });
                      setActiveTab("ai_detector");
                    }}
                    historyItems={history}
                  />
                </motion.div>
              )}

              {/* 3. Welcome / Upload Screen (Input Mode) */}
              {!isProcessing && !activeRating && (
                <motion.div
                  key="welcome-and-input"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
                  id="upload-grid-section"
                >
                  {/* Left Panel: Introduction & Upload box */}
                  <div className="lg:col-span-8 space-y-8">
                    {/* Visual Title / Hero Intro */}
                    <div className="space-y-4 text-center lg:text-left">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-indigo-500/10 border border-indigo-500/25 rounded-full text-xs font-semibold text-indigo-400">
                        <Sparkles className="w-3.5 h-3.5" />
                        Auditor de retratos con Inteligencia Artificial
                      </span>
                      <h1 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight leading-tight text-slate-50">
                        ¿Qué tan buena es tu <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">foto de perfil</span>?
                      </h1>
                      <p className="text-slate-400 text-base max-w-2xl leading-relaxed">
                        Sube una fotografía de perfil para auditarla. Nuestro algoritmo impulsado por Gemini analizará factores clave como iluminación, encuadre, expresión y fondo para darte calificaciones detalladas y consejos prácticos.
                      </p>
                    </div>

                    {/* Error Box if any occurred */}
                    {errorMsg && (
                      <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-rose-500/10 border border-rose-500/25 text-rose-300 p-4 rounded-xl text-sm"
                        id="error-notification"
                      >
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-400" />
                          <div className="space-y-1">
                            <span className="font-semibold block text-rose-200">Aviso al Calificar</span>
                            <p className="text-xs leading-relaxed text-rose-300/90">{errorMsg}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-center">
                          {lastAttempt && (
                            <button
                              onClick={handleRetry}
                              disabled={isProcessing}
                              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-rose-900/40 flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
                              id="btn-retry-rating"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? "animate-spin" : ""}`} />
                              <span>{isProcessing ? "Reintentando..." : "Reintentar ahora"}</span>
                            </button>
                          )}
                          <button
                            onClick={() => setErrorMsg("")}
                            className="p-2 rounded-lg hover:bg-rose-500/20 text-rose-400 hover:text-rose-200 transition-colors"
                            title="Descartar aviso"
                            aria-label="Cerrar aviso"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Upload Component */}
                    <UploadZone 
                      onImageSelected={handleImageSelected} 
                      onSampleSelected={handleSampleSelected}
                      isProcessing={isProcessing} 
                    />
                  </div>

                  {/* Right Panel: Side Stats & Local History */}
                  <div className="lg:col-span-4 space-y-8">
                    {/* Explanatory Cards */}
                    <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-900 rounded-2xl p-6 space-y-5" id="how-it-works-panel">
                      <h3 className="text-sm font-display font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                        <BarChart2 className="w-4 h-4 text-indigo-400" />
                        ¿Cómo funciona la auditoría?
                      </h3>
                      <div className="space-y-4">
                        <div className="flex gap-3 text-xs leading-relaxed">
                          <div className="h-6 w-6 bg-slate-800 rounded-md flex items-center justify-center font-mono font-bold text-indigo-400 flex-shrink-0">1</div>
                          <p className="text-slate-400">
                            <strong className="text-slate-200 block mb-0.5">Visión Multimodal:</strong>
                            La IA de Gemini inspecciona la nitidez, los luxes de luminosidad y la paleta cromática de la imagen.
                          </p>
                        </div>
                        <div className="flex gap-3 text-xs leading-relaxed">
                          <div className="h-6 w-6 bg-slate-800 rounded-md flex items-center justify-center font-mono font-bold text-indigo-400 flex-shrink-0">2</div>
                          <p className="text-slate-400">
                            <strong className="text-slate-200 block mb-0.5">Estética y Posicionamiento:</strong>
                            Se miden parámetros geométricos como alineación de los ojos, encuadre frontal y simetría.
                          </p>
                        </div>
                        <div className="flex gap-3 text-xs leading-relaxed">
                          <div className="h-6 w-6 bg-slate-800 rounded-md flex items-center justify-center font-mono font-bold text-indigo-400 flex-shrink-0">3</div>
                          <p className="text-slate-400">
                            <strong className="text-slate-200 block mb-0.5">Asesoramiento de Marca:</strong>
                            Obtienes críticas específicas diferenciando si es para un ecosistema serio (LinkedIn) o casual (redes/citas).
                          </p>
                        </div>
                      </div>

                      {/* Actions for other app modes */}
                      <div className="pt-3 border-t border-slate-800 space-y-2">
                        <button
                          onClick={() => setActiveTab("batch_top5")}
                          className="w-full py-2 px-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 font-semibold text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Top 5 de una Carpeta</span>
                          </span>
                          <span className="text-[10px] text-indigo-400 font-mono">Máx 30</span>
                        </button>

                        <button
                          onClick={() => setActiveTab("ai_detector")}
                          className="w-full py-2 px-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 hover:bg-cyan-500/20 font-semibold text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <ScanEye className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Detector de Edición IA (%)</span>
                          </span>
                          <span className="text-[10px] text-cyan-400 font-mono">0–100%</span>
                        </button>

                        <button
                          onClick={() => setActiveTab("ranker")}
                          className="w-full py-2 px-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 hover:bg-amber-500/20 font-semibold text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Trophy className="w-3.5 h-3.5 text-amber-400" />
                            <span>Comparar en Ranking</span>
                          </span>
                          <span className="text-[10px] text-amber-400 font-mono">2-10 fotos</span>
                        </button>

                        <button
                          onClick={() => setActiveTab("chat_advisor")}
                          className="w-full py-2 px-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 font-semibold text-xs transition-colors flex items-center justify-between gap-2"
                        >
                          <span className="flex items-center gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                            <span>💬 Asesor de Chats (Wingman)</span>
                          </span>
                          <span className="text-[10px] text-indigo-400 font-mono">Capturas</span>
                        </button>

                        <button
                          onClick={() => setActiveTab("story_opener")}
                          className="w-full py-2 px-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 hover:bg-purple-500/20 font-semibold text-xs transition-colors flex items-center justify-between gap-2"
                        >
                          <span className="flex items-center gap-2">
                            <Instagram className="w-3.5 h-3.5 text-purple-400" />
                            <span>📸 Respuestas a Historias</span>
                          </span>
                          <span className="text-[10px] text-purple-400 font-mono">Abridores</span>
                        </button>

                        <button
                          onClick={() => setActiveTab("chat_practice")}
                          className="w-full py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20 font-semibold text-xs transition-colors flex items-center justify-between gap-2"
                        >
                          <span className="flex items-center gap-2">
                            <Bot className="w-3.5 h-3.5 text-emerald-400" />
                            <span>🎯 Simulador de Práctica</span>
                          </span>
                          <span className="text-[10px] text-emerald-400 font-mono">Entrenador</span>
                        </button>
                      </div>
                    </div>

                    {/* Local History List */}
                    <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6" id="history-panel">
                      <HistoryList
                        items={history}
                        onSelect={handleSelectHistoryItem}
                        onDelete={handleDeleteHistoryItem}
                        onClearAll={handleClearHistory}
                        onOpenRanker={() => setActiveTab("ranker")}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

        </div>
      </main>

      {/* Simple, Humble Footer */}
      <footer className="border-t border-slate-900 py-6 px-6 bg-slate-950" id="app-global-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FotoCalifica IA. Todos los derechos reservados.</p>
          <p className="font-mono text-[10px]">DISEÑADO PARA OPTIMIZAR TU MARCA PERSONAL</p>
        </div>
      </footer>
    </div>
  );
}
