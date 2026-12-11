import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import {
  FolderOpen,
  Upload,
  Trophy,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ScanEye,
  Download,
  RotateCcw,
  Search,
  Check,
  Images,
  SlidersHorizontal,
  ArrowUpRight,
} from "lucide-react";
import {
  BatchFolderResult,
  BatchPhotoGoal,
} from "../types";
import { safeApiCall, cleanErrorMessage } from "../utils/apiClient";

interface BatchFolderSelectorProps {
  onAuditPhoto?: (imageDataUrl: string, filename: string) => void;
  onInspectAiEdit?: (imageDataUrl: string, filename: string) => void;
}

interface BatchPhotoInput {
  id: string;
  imageName: string;
  imageDataUrl: string;
  sizeKb: number;
}

const MAX_BATCH_PHOTOS = 30;

const GOAL_OPTIONS: Array<{ id: BatchPhotoGoal; label: string; hint: string }> = [
  { id: "general", label: "Equilibrado", hint: "Perfil principal, citas y redes" },
  { id: "dating", label: "Apps de Citas", hint: "Tinder, Bumble, Hinge" },
  { id: "instagram", label: "Instagram", hint: "Feed, estilo de vida y estética" },
  { id: "linkedin", label: "Profesional", hint: "LinkedIn y marca personal" },
];

export const BatchFolderSelector: React.FC<BatchFolderSelectorProps> = ({
  onAuditPhoto,
  onInspectAiEdit,
}) => {
  const [photos, setPhotos] = useState<BatchPhotoInput[]>([]);
  const [goal, setGoal] = useState<BatchPhotoGoal>("general");
  const [isIngesting, setIsIngesting] = useState<boolean>(false);
  const [ingestProgress, setIngestProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<BatchFolderResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [infoNotice, setInfoNotice] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [listFilter, setListFilter] = useState<"all" | "top5" | "others">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const folderInputRef = useRef<HTMLInputElement>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (folderInputRef.current) {
      folderInputRef.current.setAttribute("webkitdirectory", "");
      folderInputRef.current.setAttribute("directory", "");
    }
  }, []);

  // Resize & compress any File into a clean ~45-65KB JPEG DataURL so 30 photos upload in <1s
  const compressImageFile = (file: File, maxDim = 720, quality = 0.75): Promise<BatchPhotoInput | null> => {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          URL.revokeObjectURL(objectUrl);
          const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
          resolve({
            id: `batch_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            imageName: file.name,
            imageDataUrl: dataUrl,
            sizeKb: approxKb,
          });
        } catch {
          URL.revokeObjectURL(objectUrl);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(null);
      };
      img.src = objectUrl;
    });
  };

  const isImageFile = (file: File) => {
    if (file.type && file.type.startsWith("image/")) return true;
    return /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name);
  };

  const ingestFiles = async (rawFiles: File[]) => {
    setErrorMessage("");
    setInfoNotice("");

    const validImageFiles = rawFiles.filter(isImageFile);
    if (validImageFiles.length === 0) {
      setErrorMessage("No se encontraron imágenes válidas (JPG, PNG, WEBP) en la selección.");
      return;
    }

    const availableSlots = MAX_BATCH_PHOTOS - photos.length;
    if (availableSlots <= 0) {
      setErrorMessage(`Ya alcanzaste el límite de ${MAX_BATCH_PHOTOS} fotos cargadas. Elimina alguna si deseas agregar otras.`);
      return;
    }

    const filesToProcess = validImageFiles.slice(0, availableSlots);
    const skippedCount = validImageFiles.length - filesToProcess.length;

    setIsIngesting(true);
    setIngestProgress({ current: 0, total: filesToProcess.length });

    // Process in parallel chunks of 6 for near-instant folder loading
    const processed: BatchPhotoInput[] = [];
    const CONCURRENCY = 6;
    for (let i = 0; i < filesToProcess.length; i += CONCURRENCY) {
      const chunk = filesToProcess.slice(i, i + CONCURRENCY);
      const chunkResults = await Promise.all(chunk.map((f) => compressImageFile(f)));
      for (const item of chunkResults) {
        if (item) processed.push(item);
      }
      setIngestProgress({
        current: Math.min(filesToProcess.length, i + chunk.length),
        total: filesToProcess.length,
      });
    }

    setIsIngesting(false);

    if (processed.length === 0) {
      setErrorMessage("No se pudieron leer las imágenes seleccionadas. Verifica que sean formatos JPG, PNG o WEBP.");
      return;
    }

    setPhotos((prev) => [...prev, ...processed].slice(0, MAX_BATCH_PHOTOS));

    if (skippedCount > 0) {
      setInfoNotice(
        `La carpeta tenía ${validImageFiles.length} imágenes; se cargaron las primeras ${processed.length} (máximo ${MAX_BATCH_PHOTOS} fotos por lote).`
      );
    } else if (processed.length < filesToProcess.length) {
      setInfoNotice(
        `Se cargaron ${processed.length} imágenes válidas; algunos archivos incompatibles fueron omitidos.`
      );
    }
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList && fileList.length > 0) {
      await ingestFiles(Array.from(fileList));
    }
    e.target.value = "";
  };

  // Recursive reader for dropped folders or mixed files
  const collectFilesFromEntry = async (entry: any): Promise<File[]> => {
    if (!entry) return [];
    if (entry.isFile) {
      return new Promise((resolve) => {
        entry.file(
          (f: File) => resolve([f]),
          () => resolve([])
        );
      });
    }
    if (entry.isDirectory) {
      const reader = entry.createReader();
      const allEntries: any[] = [];
      const readBatch = (): Promise<any[]> =>
        new Promise((resolve) => {
          reader.readEntries(
            (entries: any[]) => resolve(entries || []),
            () => resolve([])
          );
        });

      let batch = await readBatch();
      while (batch.length > 0) {
        allEntries.push(...batch);
        batch = await readBatch();
      }
      const nested = await Promise.all(allEntries.map(collectFilesFromEntry));
      return nested.flat();
    }
    return [];
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const items = e.dataTransfer.items;
    if (items && items.length > 0 && typeof (items[0] as any).webkitGetAsEntry === "function") {
      const entries = Array.from(items)
        .map((item) => (item as any).webkitGetAsEntry())
        .filter(Boolean);
      const collected = (await Promise.all(entries.map(collectFilesFromEntry))).flat();
      if (collected.length > 0) {
        await ingestFiles(collected);
        return;
      }
    }

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await ingestFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleRunBatchSelection = async () => {
    if (photos.length < 2) {
      setErrorMessage("Necesitas cargar al menos 2 fotos (hasta un máximo de 30) para seleccionar las 5 mejores.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage("");

    try {
      const payload = photos.map((p) => ({
        id: p.id,
        imageName: p.imageName,
        imageDataUrl: p.imageDataUrl,
      }));

      const data = await safeApiCall<BatchFolderResult>("/api/batch-top5", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photos: payload,
          goal,
        }),
      });

      setResult(data);
      setListFilter("all");
      setSearchQuery("");
    } catch (err: any) {
      console.error("Batch top 5 error:", err);
      setErrorMessage(
        cleanErrorMessage(err?.message || "No se pudo completar la evaluación de la carpeta.")
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setPhotos([]);
    setErrorMessage("");
    setInfoNotice("");
    setSearchQuery("");
  };

  const handleDownloadPhoto = (dataUrl: string, filename: string, rank?: number) => {
    try {
      const link = document.createElement("a");
      link.href = dataUrl;
      const prefix = rank ? `TOP_${rank}_` : "";
      link.download = `${prefix}${filename.replace(/\.[^/.]+$/, "")}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download error:", err);
    }
  };

  const getScoreTone = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 65) return "text-indigo-400";
    if (score >= 50) return "text-amber-400";
    return "text-rose-400";
  };

  const filteredAllPhotos = (result?.allPhotos || []).filter((item) => {
    if (listFilter === "top5" && !item.isTop5) return false;
    if (listFilter === "others" && item.isTop5) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.imageName.toLowerCase().includes(q) ||
        item.shortVerdict.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8" id="batch-folder-selector-root">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-2xl">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
            <FolderOpen className="w-4 h-4" />
            <span>Selector Masivo por Carpeta</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-400 font-normal">Hasta 30 fotos simultáneas · Elige el Top 5</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-50 tracking-tight">
            Califica una carpeta completa y descubre tus 5 mejores fotos
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Selecciona una carpeta entera (o hasta 30 fotografías a la vez). El jurado comparará todas las tomas simultáneamente para elegir el Top 5 ganador y ordenar tu perfil.
          </p>
        </div>

        {(result || photos.length > 0) && (
          <button
            onClick={handleReset}
            disabled={isAnalyzing}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors border border-slate-700 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            id="btn-reset-batch-selector"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
            <span>Nueva Carpeta</span>
          </button>
        )}
      </div>

      {/* Feedback Alerts */}
      {errorMessage && (
        <div className="flex items-center justify-between gap-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage("")}
            className="text-xs font-semibold text-rose-300 hover:text-white whitespace-nowrap cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {infoNotice && (
        <div className="flex items-center gap-3 bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 p-4 rounded-xl text-xs">
          <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>{infoNotice}</span>
        </div>
      )}

      {/* INPUT PHASE */}
      {!result && (
        <div className="space-y-6">
          {/* Goal Selector Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-200">
              <SlidersHorizontal className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Criterio para elegir las 5 mejores:</span>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setGoal(opt.id)}
                  disabled={isAnalyzing}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    goal === opt.id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                  title={opt.hint}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Folder & Multi-file Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-colors bg-slate-900/50 ${
              isDragging ? "border-indigo-400 bg-indigo-500/10" : "border-slate-800 hover:border-slate-700"
            }`}
            id="batch-folder-dropzone"
          >
            <input
              ref={folderInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleInputChange}
              className="hidden"
              id="batch-folder-input"
            />
            <input
              ref={filesInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleInputChange}
              className="hidden"
              id="batch-files-input"
            />

            <div className="max-w-xl mx-auto space-y-5">
              <div className="w-14 h-14 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto">
                <FolderOpen className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-display font-bold text-slate-100">
                  Arrastra una carpeta aquí o selecciona tus fotos
                </h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  Admite hasta <strong className="text-slate-200 font-mono tabular-nums">30</strong> fotografías por lote (JPG, PNG, WEBP). Si la carpeta tiene más de 30, se tomarán las primeras 30 automáticamente.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  disabled={isIngesting || isAnalyzing || photos.length >= MAX_BATCH_PHOTOS}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  id="btn-pick-folder"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>Seleccionar Carpeta Completa</span>
                </button>

                <button
                  type="button"
                  onClick={() => filesInputRef.current?.click()}
                  disabled={isIngesting || isAnalyzing || photos.length >= MAX_BATCH_PHOTOS}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  id="btn-pick-multiple-files"
                >
                  <Upload className="w-4 h-4" />
                  <span>Elegir Archivos (máx. 30)</span>
                </button>
              </div>

              {isIngesting && (
                <div className="pt-2 space-y-2 max-w-xs mx-auto">
                  <div className="flex justify-between text-xs font-mono tabular-nums text-indigo-300">
                    <span>Optimizando carpeta...</span>
                    <span>
                      {ingestProgress.current}/{ingestProgress.total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-150"
                      style={{
                        width: `${
                          ingestProgress.total > 0
                            ? Math.round((ingestProgress.current / ingestProgress.total) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Loaded Photos Tray */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5" id="batch-loaded-tray">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
                <Images className="w-4 h-4 text-indigo-400" />
                <span>Fotos cargadas en el lote</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono tabular-nums text-indigo-400">
                  {photos.length} / {MAX_BATCH_PHOTOS}
                </span>
              </div>

              {photos.length > 0 && (
                <button
                  onClick={() => {
                    setPhotos([]);
                    setInfoNotice("");
                  }}
                  disabled={isAnalyzing}
                  className="text-xs text-rose-400 hover:text-rose-300 font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
                >
                  Vaciar selección
                </button>
              )}
            </div>

            {photos.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm text-slate-400">
                  Aún no has cargado ninguna carpeta o grupo de fotos.
                </p>
                <p className="text-xs text-slate-500">
                  Carga entre 2 y 30 fotografías arriba para elegir automáticamente las 5 mejores.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-3">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="group relative bg-slate-950 border border-slate-800 rounded-xl overflow-hidden"
                  >
                    <div className="aspect-square bg-slate-900 overflow-hidden">
                      <img
                        src={photo.imageDataUrl}
                        alt={photo.imageName}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="absolute top-1.5 left-1.5 bg-slate-950/85 px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums font-bold text-slate-200">
                      #{index + 1}
                    </span>
                    <button
                      onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                      disabled={isAnalyzing}
                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-rose-600/90 text-white opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Quitar foto"
                      aria-label={`Quitar ${photo.imageName}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div className="px-2 py-1.5 text-[10px] text-slate-400 truncate">
                      {photo.imageName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Analysis Progress Panel */}
          {isAnalyzing && (
            <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-400 animate-spin shrink-0" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-100">
                    Evaluando {photos.length} fotografías simultáneamente...
                  </p>
                  <p className="text-xs text-slate-400">
                    Comparando iluminación, nitidez, contacto visual y expresión para seleccionar tus {Math.min(5, photos.length)} mejores fotos.
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-indigo-300 shrink-0">
                Lote {photos.length}/30
              </span>
            </div>
          )}

          {/* Primary Action CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              {photos.length >= 2
                ? `Listo para comparar ${photos.length} fotografías y extraer las ${Math.min(5, photos.length)} mejores.`
                : "Carga al menos 2 fotografías para iniciar la evaluación."}
            </p>

            <button
              onClick={handleRunBatchSelection}
              disabled={isAnalyzing || isIngesting || photos.length < 2}
              className="px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              id="btn-run-batch-top5"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Calificando {photos.length} fotos y eligiendo Top 5...</span>
                </>
              ) : (
                <>
                  <Trophy className="w-4 h-4" />
                  <span>Calificar Carpeta y Elegir Top 5</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* RESULTS PHASE */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
          id="batch-top5-results"
        >
          {/* Executive Summary & Carousel Strategy */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selección Completada</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {result.totalAnalyzed} fotos evaluadas
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-indigo-400">
                    Top {result.top5.length} elegidas
                  </span>
                </div>
                <h3 className="text-xl font-display font-bold text-slate-50">
                  Veredicto General de tu Carpeta
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-2">
                <span className="text-xs font-semibold text-slate-400 block">
                  Resumen del jurado
                </span>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {result.executiveSummary}
                </p>
              </div>
              <div className="lg:col-span-5 lg:border-l lg:border-slate-800 lg:pl-6 space-y-2">
                <span className="text-xs font-semibold text-indigo-400 block">
                  Estrategia de carrusel recomendada
                </span>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {result.carouselStrategy}
                </p>
              </div>
            </div>
          </div>

          {/* TOP 5 WINNERS SHOWCASE */}
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h3 className="text-xl font-display font-bold text-slate-50">
                  Las {result.top5.length} Mejores Fotos Seleccionadas
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Ordenadas del puesto #1 al #{result.top5.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {result.top5.map((winner) => (
                <div
                  key={`${winner.imageIndex}_${winner.rank}`}
                  className={`bg-slate-900 border rounded-2xl p-5 sm:p-6 transition-colors ${
                    winner.rank === 1
                      ? "border-amber-500/40"
                      : "border-slate-800 hover:border-slate-700"
                  }`}
                  id={`batch-winner-${winner.rank}`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Photo Preview */}
                    <div className="lg:col-span-3">
                      <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                        <img
                          src={winner.imageDataUrl}
                          alt={winner.imageName}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 flex items-end justify-between">
                          <span className="font-mono tabular-nums text-xs font-bold text-white">
                            Puesto #{winner.rank}
                          </span>
                          <span className={`font-mono tabular-nums text-sm font-bold ${getScoreTone(winner.overallScore)}`}>
                            {winner.overallScore}/100
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Evaluation Body */}
                    <div className="lg:col-span-9 flex flex-col justify-between space-y-5">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className={winner.rank === 1 ? "font-bold text-amber-400" : "font-bold text-indigo-400"}>
                                {winner.badgeTitle}
                              </span>
                              <span aria-hidden="true" className="text-slate-600">·</span>
                              <span className="text-slate-400">{winner.recommendedUse}</span>
                            </div>
                            <h4 className="text-lg font-display font-bold text-slate-50 truncate max-w-xl">
                              {winner.imageName}
                            </h4>
                          </div>

                          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                            <div>
                              <span className="text-slate-500 block text-[11px]">Perfil</span>
                              <span className="font-bold text-indigo-400">{winner.profileScore}/100</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[11px]">Citas</span>
                              <span className="font-bold text-rose-400">{winner.datingScore}/100</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[11px]">Historia</span>
                              <span className="font-bold text-amber-400">{winner.storyScore}/100</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-slate-300 leading-relaxed">
                          {winner.whyTop5}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80 text-xs">
                          <div className="space-y-1.5">
                            <span className="font-semibold text-emerald-400 block">
                              Por qué superó al resto:
                            </span>
                            <ul className="space-y-1 text-slate-300">
                              {winner.strengths.map((s, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-1.5">
                            <span className="font-semibold text-slate-300 block">
                              Consejo rápido para potenciarla:
                            </span>
                            <p className="text-slate-400 leading-relaxed">{winner.quickTip}</p>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/80">
                        {onAuditPhoto && (
                          <button
                            onClick={() => onAuditPhoto(winner.imageDataUrl, winner.imageName)}
                            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Auditar a fondo</span>
                          </button>
                        )}
                        {onInspectAiEdit && (
                          <button
                            onClick={() => onInspectAiEdit(winner.imageDataUrl, winner.imageName)}
                            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <ScanEye className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Medir IA (%)</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadPhoto(winner.imageDataUrl, winner.imageName, winner.rank)}
                          className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Descargar Top #{winner.rank}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COMPLETE RANKING TABLE OF ALL UP TO 30 PHOTOS */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5" id="batch-full-table">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-display font-bold text-slate-100">
                  Calificación Completa de la Carpeta
                </h3>
                <p className="text-xs text-slate-400">
                  Revisa la puntuación de todas las fotografías evaluadas y por qué entraron o quedaron fuera del Top 5.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar archivo..."
                    className="bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-600"
                  />
                </div>

                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-semibold">
                  <button
                    onClick={() => setListFilter("all")}
                    className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      listFilter === "all" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Todas ({result.allPhotos.length})
                  </button>
                  <button
                    onClick={() => setListFilter("top5")}
                    className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      listFilter === "top5" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Top 5 ({result.top5.length})
                  </button>
                  <button
                    onClick={() => setListFilter("others")}
                    className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      listFilter === "others" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Descartadas ({Math.max(0, result.allPhotos.length - result.top5.length)})
                  </button>
                </div>
              </div>
            </div>

            {filteredAllPhotos.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No hay fotografías que coincidan con el filtro aplicado.
              </p>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {filteredAllPhotos.map((item) => (
                  <div
                    key={`${item.imageIndex}_${item.rank}`}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <span
                        className={`w-8 text-center font-mono tabular-nums text-xs font-bold shrink-0 ${
                          item.isTop5 ? "text-amber-400" : "text-slate-500"
                        }`}
                      >
                        #{item.rank}
                      </span>

                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 shrink-0">
                        <img
                          src={item.imageDataUrl}
                          alt={item.imageName}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-100 truncate max-w-[220px]">
                            {item.imageName}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className={item.isTop5 ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                            {item.isTop5 ? "Seleccionada Top 5" : item.mainStrengthOrFlaw}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1">{item.shortVerdict}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-11 sm:pl-0">
                      <span className={`font-mono tabular-nums text-sm font-bold ${getScoreTone(item.overallScore)}`}>
                        {item.overallScore}/100
                      </span>

                      {onAuditPhoto && (
                        <button
                          onClick={() => onAuditPhoto(item.imageDataUrl, item.imageName)}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          title="Auditar esta foto en detalle"
                        >
                          <span>Auditar</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
