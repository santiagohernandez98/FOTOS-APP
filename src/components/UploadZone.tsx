/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, Image as ImageIcon, Sparkles, UserCheck, AlertCircle, X } from "lucide-react";
import { motion } from "motion/react";

interface UploadZoneProps {
  onImageSelected: (dataUrl: string, fileInfo: { name: string; type: string }) => void;
  onSampleSelected: (url: string, name: string) => void;
  isProcessing: boolean;
}

const SAMPLE_PORTRAITS = [
  {
    id: "sample-corp",
    name: "Perfil Corporativo (LinkedIn)",
    description: "Excelente retrato con fondo neutro y buena sonrisa",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=500",
  },
  {
    id: "sample-casual",
    name: "Perfil Casual (Redes Sociales)",
    description: "Retrato al aire libre con iluminación cálida",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=500",
  },
  {
    id: "sample-indoor",
    name: "Interior (A mejorar)",
    description: "Iluminación desbalanceada y fondo de habitación común",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=500",
  },
];

export default function UploadZone({ onImageSelected, onSampleSelected, isProcessing }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [fileError, setFileError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setFileError("Por favor sube únicamente archivos de imagen (JPEG, PNG, WEBP, etc.).");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setFileError("La imagen es demasiado grande. El límite de subida es de 15 MB.");
      return;
    }

    setFileError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result && typeof event.target.result === "string") {
        onImageSelected(event.target.result, {
          name: file.name,
          type: file.type,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
    e.target.value = "";
  };

  const onButtonClick = () => {
    if (!isProcessing) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="space-y-8 w-full max-w-4xl mx-auto" id="upload-zone-container">
      {fileError && (
        <div className="flex items-center justify-between p-3.5 bg-amber-500/10 border border-amber-500/25 text-amber-300 rounded-xl text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
            <span>{fileError}</span>
          </div>
          <button
            onClick={() => setFileError("")}
            className="p-1 rounded hover:bg-amber-500/20 text-amber-400 hover:text-amber-200"
            title="Cerrar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Drag & Drop Area */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        id="drop-area"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 min-h-[350px] ${
          isDragActive
            ? "border-indigo-400 bg-indigo-950/30 shadow-[0_0_30px_rgba(99,102,241,0.2)]"
            : "border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60"
        } ${isProcessing ? "pointer-events-none opacity-50" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
          disabled={isProcessing}
          id="file-upload-input"
        />

        <div className="p-5 bg-gradient-to-tr from-rose-500/20 via-purple-500/20 to-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-400 mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/10">
          <Upload className="w-10 h-10 text-indigo-300" />
        </div>

        <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-100 mb-2">
          Arrastra tu foto de perfil aquí
        </h3>
        <p className="text-slate-400 max-w-lg mx-auto mb-6 text-xs sm:text-sm">
          Soporta formatos JPG, PNG y WEBP. O haz clic para seleccionar una foto de tu dispositivo.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-full border border-rose-500/30 text-xs text-rose-300">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            <span>Atractivo & Sex Appeal en Citas</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-full border border-purple-500/30 text-xs text-purple-300">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Estética Instagram & Feed</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-full border border-indigo-500/30 text-xs text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Consejos de Glow-Up & Retoque</span>
          </div>
        </div>
      </motion.div>

      {/* Samples Section */}
      <div className="space-y-4" id="samples-section">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-indigo-400" />
          <h4 className="text-base font-display font-medium text-slate-300">
            ¿No tienes una foto a la mano? Prueba con un perfil de muestra:
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_PORTRAITS.map((sample) => (
            <motion.div
              key={sample.id}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => !isProcessing && onSampleSelected(sample.url, sample.name)}
              className={`flex flex-col bg-slate-900/80 rounded-xl border border-slate-800/80 p-4 cursor-pointer text-left transition-all ${
                isProcessing ? "opacity-50 pointer-events-none" : "hover:border-indigo-500/50 hover:bg-slate-900"
              }`}
              id={`sample-card-${sample.id}`}
            >
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-3 bg-slate-950">
                <img
                  src={sample.url}
                  alt={sample.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md text-xs px-2.5 py-1 rounded-md text-indigo-300 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  Demo
                </div>
              </div>
              <div className="space-y-1">
                <h5 className="font-display font-medium text-sm text-slate-200">
                  {sample.name}
                </h5>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {sample.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
