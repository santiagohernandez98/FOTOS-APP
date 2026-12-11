/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  Camera, 
  Lightbulb, 
  Crop, 
  Smile, 
  Image as ImageIcon, 
  Linkedin, 
  Share2, 
  Heart, 
  ArrowLeft, 
  Copy, 
  Check,
  Smartphone,
  UserCheck,
  Shirt,
  Palette,
  User,
  ShieldCheck,
  Briefcase,
  Sparkles,
  Eye,
  SlidersHorizontal,
  Wand2,
  Flame,
  Zap,
  TrendingUp,
  Star,
  Award,
  AlertTriangle,
  AlertCircle,
  Trophy,
  CheckCircle2,
  MessageCircle,
  ShieldAlert,
  Flag,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  Target,
  Layers,
  BadgeCheck,
  XCircle,
  Bookmark,
  Info,
  ScanEye
} from "lucide-react";
import { ProfileRating, HistoryItem } from "../types";
import { useState } from "react";
import ImageEditor from "./ImageEditor";

interface RatingDashboardProps {
  rating: ProfileRating;
  imageUrl: string;
  onReset: () => void;
  onOpenRanker?: () => void;
  onOpenChatAdvisor?: () => void;
  onOpenStoryOpener?: () => void;
  onOpenAiDetector?: () => void;
  historyItems?: HistoryItem[];
}

export default function RatingDashboard({ 
  rating, 
  imageUrl, 
  onReset, 
  onOpenRanker, 
  onOpenChatAdvisor,
  onOpenStoryOpener,
  onOpenAiDetector,
  historyItems = [] 
}: RatingDashboardProps) {
  const [copied, setCopied] = useState(false);
  const [selectedMockup, setSelectedMockup] = useState<"dating" | "whatsapp" | "facebook" | "instagram" | "linkedin">("dating");
  const [showEditor, setShowEditor] = useState(false);

  // Safe fallback for Profile Aptitude (Apta para perfil principal vs secundaria/destacada)
  const isOverallGood = (rating?.overallScore || 70) >= 70;
  const isFramingClose = (rating?.categories?.framing?.score || 7) >= 6.5;
  const isSelfieTooClose = rating?.selfieAnalysis?.isSelfie && (rating?.selfieAnalysis?.score || 7) < 6;

  const defaultRole = (isOverallGood && isFramingClose && !isSelfieTooClose) 
    ? "PERFIL_PRINCIPAL" 
    : (rating?.overallScore || 70) >= 55 
      ? "FOTO_SECUNDARIA_DESTACADA" 
      : (rating?.overallScore || 70) >= 40 
        ? "HISTORIA_STORY_24H" 
        : "NO_RECOMENDADA";

  const defaultRoleLabel = defaultRole === "PERFIL_PRINCIPAL" 
    ? "Foto de Perfil Principal (Avatar #1)" 
    : defaultRole === "FOTO_SECUNDARIA_DESTACADA"
      ? "Foto Secundaria / Carrusel Destacado"
      : defaultRole === "HISTORIA_STORY_24H"
        ? "Foto para Historias (24h)"
        : "No Recomendada para Perfil";

  const profileAptitude = rating?.profileAptitude || {
    isAptForMainProfile: defaultRole === "PERFIL_PRINCIPAL",
    suitabilityRole: defaultRole,
    roleLabel: defaultRoleLabel,
    suitabilityScore: Math.min(100, Math.max(15, Math.round((rating?.overallScore || 70) * (isFramingClose ? 1.02 : 0.82)))),
    secondarySuitabilityScore: Math.min(100, Math.max(35, Math.round((rating?.overallScore || 70) * 0.95 + 6))),
    verdictTitle: defaultRole === "PERFIL_PRINCIPAL"
      ? "¡Totalmente Apta como Foto de Perfil Principal!"
      : defaultRole === "FOTO_SECUNDARIA_DESTACADA"
        ? "Ideal como Foto Secundaria / Carrusel Destacado"
        : defaultRole === "HISTORIA_STORY_24H"
          ? "Recomendada exclusivamente para Historias (24h)"
          : "Requiere retoques o nueva toma para perfil",
    verdictExplanation: defaultRole === "PERFIL_PRINCIPAL"
      ? "La imagen reúne la nitidez, encuadre frontal y contacto visual necesarios para ser la primera foto de portada en tu avatar de citas, WhatsApp o redes."
      : defaultRole === "FOTO_SECUNDARIA_DESTACADA"
        ? "Funciona excelente como foto secundaria (#2 a #4 en carrusel) para mostrar estilo de vida, personalidad o cuerpo entero, complementando tu foto principal."
        : "Por iluminación o encuadre, no proyecta el impacto necesario para ser la portada principal de tu perfil.",
    whyMainOrSecondary: {
      asMainProfilePros: defaultRole === "PERFIL_PRINCIPAL" 
        ? [
            "Rostro claramente identificable y centrado en el encuadre",
            "Buena iluminación que genera contacto visual inmediato",
            "Fondo armónico que no roba protagonismo a tu cara"
          ]
        : [
            "Encuadre o distancia que podría no destacar con suficiente fuerza en avatar miniatura",
            "Ángulo o iluminación que rinde mejor en tamaño completo que en un círculo recortado"
          ],
      asSecondaryPros: [
        "Aporta contexto de estilo de vida y autenticidad al carrusel",
        "Muestra tu vibra relajada y natural sin la rigidez de una foto de carnet",
        "Excelente para generar temas de conversación en Tinder o Instagram"
      ]
    },
    recommendedPositionInCarousel: defaultRole === "PERFIL_PRINCIPAL"
      ? "Foto #1 (Portada / Avatar Principal)"
      : defaultRole === "FOTO_SECUNDARIA_DESTACADA"
        ? "Foto #2 o #3 (Estilo de Vida / Cuerpo Entero)"
        : "Foto #4 o #5 (Hobbies / Historias 24h)"
  };

  // Safe fallback objects for platform suitability
  const platformSuitability = rating?.platformSuitability || {
    dating: { score: 8, comment: "Atractivo y química para apps de citas.", matchTier: "Competitivo (Tier B)" },
    whatsapp: { score: 8, comment: "Reconocible en avatar circular de chats." },
    facebook: { score: 8, comment: "Confianza y accesibilidad social." },
    instagram: { score: 8, comment: "Estética y armonía para el feed." },
    linkedin: { score: 8, comment: "Excelente para entornos corporativos." },
    social: { score: 8, comment: "Perfil fresco e ideal para redes sociales." },
    story: { score: 8, comment: "Espontáneo para Historias de Instagram.", bestForStoryType: "Estilo de vida" }
  };

  // Safe fallback for Dating Strict Audit
  const datingAudit = rating?.datingStrictAudit || {
    swipeRightLikelihood: Math.min(95, Math.max(20, Math.round((rating?.overallScore || 70) * 0.95))),
    strictGrade: (rating?.overallScore || 70) >= 88 ? "A+" : (rating?.overallScore || 70) >= 78 ? "A" : (rating?.overallScore || 70) >= 65 ? "B" : (rating?.overallScore || 70) >= 50 ? "C" : (rating?.overallScore || 70) >= 35 ? "D" : "F",
    firstImpressionVerdict: rating?.vibeSummary || "Foto con presencia inicial. Con pequeños ajustes de luz y ángulo aumentará drásticamente la tasa de conexión.",
    redFlags: (rating?.overallScore || 70) < 68 ? [
      { flag: "Iluminación plana o ángulo frontal rígido", penaltyPoints: -15, reason: "Resta dinamismo y reduce el misterio de la mirada en el feed" }
    ] : [],
    greenFlags: [
      { flag: "Contacto visual frontal", bonusPoints: 15, reason: "Aumenta la sensación de química y conexión al primer instante" },
      { flag: "Expresión facial relajada", bonusPoints: 10, reason: "Genera empatía y sensación de seguridad" }
    ],
    whatsappMicroAvatar: {
      score: Math.min(100, Math.max(40, rating?.categories?.framing?.score ? rating.categories.framing.score * 10 : 75)),
      recognizesAt40px: (rating?.categories?.framing?.score || 7) >= 6,
      readabilityFeedback: "La proporción del rostro permite identificar la cara en la lista de chats de WhatsApp sin esfuerzo."
    },
    facebookSocialTrust: {
      score: Math.min(100, Math.max(40, (rating?.perceivedTraits?.trustworthiness || 8) * 10)),
      feedback: "Proyecta una vibra amistosa, auténtica y sociable ideal para conectar con amigos y familiares."
    },
    datingAppRecommendation: "Utiliza iluminación lateral suave a 45° y asegura que los ojos reflejen brillo para duplicar los 'likes' y matches."
  };

  // Safe fallback for Social Attractiveness & Magnetism
  const socialAttract = rating?.socialAttractiveness || {
    attractivenessScore: Math.min(100, Math.max(50, (rating?.perceivedTraits?.attractiveness || 8) * 10)),
    datingAppealScore: Math.min(100, Math.max(50, (platformSuitability.dating?.score || 8) * 10)),
    instagramFeedScore: Math.min(100, Math.max(50, (platformSuitability.instagram?.score || platformSuitability.social?.score || 8) * 10)),
    thumbStoppingPower: Math.min(100, Math.max(60, rating?.overallScore || 75)),
    facialMagnetism: {
      smileType: rating?.categories?.expression?.feedback || "Expresión facial relajada y natural con buena apertura.",
      eyeContactImpact: "Contacto visual frontal que conecta de manera directa con quien ve la foto.",
      jawlineDefinition: "Ángulo que define la estructura facial y destaca tus rasgos principales.",
      skinGlow: "Iluminación natural que aporta frescura y claridad a tu tono de piel."
    },
    attractivenessDrivers: {
      superpowers: [
        "Contacto visual y nitidez que generan conexión instantánea",
        "Buena proporción del rostro dentro del encuadre",
        "Expresión auténtica sin tensión artificial"
      ],
      attractivenessDampeners: [
        "Posible ángulo o lente que aplana la tridimensionalidad del rostro",
        "Fondo o iluminación que podrían calibrarse para resaltar más el sujeto"
      ]
    },
    glowUpRecommendations: [
      "Técnica de mirada 'Smize': aplica una micro-tensión sutil en los párpados inferiores sin entrecerrar los ojos para transmitir alta confianza y misterio.",
      "Luz clave a 45°: sitúate cerca de una ventana lateral para crear un degradado natural de sombra que esculpe la mandíbula y pómulos.",
      "Postura activa de hombros: gira tu torso 15° respecto a la lente y adelanta ligeramente el mentón para definir el cuello y la silueta."
    ]
  };

  // SVG parameters for overall score circle
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (rating.overallScore / 100) * circumference;

  const copyReportToClipboard = () => {
    try {
      const text = `
⭐️ REPORTE DE FOTO DE PERFIL - FotoCalifica (Auditoría Estricta) ⭐️
===============================================================
Calificación General: ${rating.overallScore}/100
Dictamen de Aptitud: ${profileAptitude.roleLabel}
Score Foto Perfil Principal: ${profileAptitude.suitabilityScore}/100
Score Foto Secundaria/Destacada: ${profileAptitude.secondarySuitabilityScore}/100
Posición Sugerida en Carrusel: ${profileAptitude.recommendedPositionInCarousel}
Veredicto: ${profileAptitude.verdictTitle} - ${profileAptitude.verdictExplanation}

Grado Estricto Citas: ${datingAudit.strictGrade}
Tasa Estimada Swipe-Right (Matches): ${datingAudit.swipeRightLikelihood}%
Veredicto 0.5s: "${datingAudit.firstImpressionVerdict}"

💘 AUDITORÍA APPS DE CITAS (Tinder / Bumble / Hinge):
- Nivel de Match: ${platformSuitability.dating?.matchTier || "Competitivo"}
- Consejo Clave: ${datingAudit.datingAppRecommendation}
- Red Flags: ${datingAudit.redFlags.map(rf => `${rf.flag} (${rf.penaltyPoints} pts)`).join(", ") || "Ninguno detectado"}
- Green Flags: ${datingAudit.greenFlags.map(gf => `${gf.flag} (+${gf.bonusPoints} pts)`).join(", ") || "Contacto visual"}

📱 WHATSAPP (Miniatura 40px):
- Legibilidad: ${datingAudit.whatsappMicroAvatar.score}/100 (${datingAudit.whatsappMicroAvatar.recognizesAt40px ? "Reconocible" : "Requiere más zoom"})
- Feedback: ${datingAudit.whatsappMicroAvatar.readabilityFeedback}

👥 FACEBOOK (Confianza Social):
- Puntaje: ${datingAudit.facebookSocialTrust.score}/100
- Feedback: ${datingAudit.facebookSocialTrust.feedback}

📸 DETECCIÓN DE CÁMARA (SELFIE VS PRO):
- Formato: ${rating.selfieAnalysis?.selfieType || (rating.selfieAnalysis?.isSelfie ? "Selfie" : "Foto tomada por un tercero")}
- Distorsión de Lente: ${rating.selfieAnalysis?.lensDistortion || "Normal"}
- Ángulo: ${rating.selfieAnalysis?.cameraAngle || "A la altura de los ojos"}

🌟 RASGOS PERCIBIDOS (1-10):
- Confianza: ${rating.perceivedTraits?.trustworthiness || 8}/10
- Competencia: ${rating.perceivedTraits?.competence || 8}/10
- Simpatía: ${rating.perceivedTraits?.approachability || 8}/10
- Atractivo Visual: ${rating.perceivedTraits?.attractiveness || 8}/10

🎨 CONSEJOS DE RETOQUE RÁPIDO:
- Recorte: ${rating.retouchAdvice?.cropAdjustment || "Centrar ojos"}
- Luz: ${rating.retouchAdvice?.lightingAdjustment || "Ajustar contraste"}
- Color: ${rating.retouchAdvice?.colorAdjustment || "Tono cálido natural"}

🚀 RECOMENDACIONES CLAVE:
${rating.keyRecommendations.map((rec, i) => `${i + 1}. ${rec}`).join("\n")}
===============================================================
Evaluado con FotoCalifica IA (Auditoría Estricta)
      `;
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("No se pudo copiar el reporte:", err);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8.5 || score >= 85) return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
    if (score >= 6.5 || score >= 65) return "text-amber-400 border-amber-500/20 bg-amber-500/5";
    return "text-rose-400 border-rose-500/20 bg-rose-500/5";
  };

  const getScoreBg = (score: number) => {
    if (score >= 8.5 || score >= 85) return "bg-emerald-500";
    if (score >= 6.5 || score >= 65) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case "A+":
      case "A":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      case "B":
        return "bg-blue-500/20 text-blue-300 border-blue-500/40";
      case "C":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      default:
        return "bg-rose-500/20 text-rose-300 border-rose-500/40";
    }
  };

  const categoryConfig = [
    { key: "expression" as const, name: "Expresión & Sonrisa", icon: Smile, color: "text-amber-400 border-amber-500/20 bg-amber-500/10" },
    { key: "lighting" as const, name: "Iluminación & Sombras", icon: Lightbulb, color: "text-yellow-400 border-yellow-500/20 bg-yellow-500/10" },
    { key: "framing" as const, name: "Encuadre & Ángulo", icon: Crop, color: "text-blue-400 border-blue-500/20 bg-blue-500/10" },
    { key: "background" as const, name: "Fondo & Entorno", icon: ImageIcon, color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" },
    { key: "quality" as const, name: "Nitidez & Calidad Óptica", icon: Camera, color: "text-purple-400 border-purple-500/20 bg-purple-500/10" },
    { key: "outfitAndStyle" as const, name: "Vestimenta & Estilo", icon: Shirt, color: "text-rose-400 border-rose-500/20 bg-rose-500/10" },
    { key: "colorPalette" as const, name: "Paleta de Color", icon: Palette, color: "text-teal-400 border-teal-500/20 bg-teal-500/10" },
    { key: "postureAndPose" as const, name: "Postura & Hombros", icon: User, color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/10" },
  ];

  const selfie = rating?.selfieAnalysis || {
    isSelfie: false,
    selfieType: "Retrato Estándar",
    lensDistortion: "Mínima",
    cameraAngle: "A la altura de los ojos",
    score: 8,
    feedback: "Buen ángulo de captura.",
    recommendations: ["Mantener la cámara a la altura de los ojos."]
  };

  const traits = rating?.perceivedTraits || {
    trustworthiness: 8,
    competence: 8,
    approachability: 8,
    attractiveness: 8
  };

  const retouch = rating?.retouchAdvice || {
    cropAdjustment: "Recortar ligeramente para centrar la mirada en el tercio superior.",
    lightingAdjustment: "Subir 10% la exposición en sombras para iluminar los ojos.",
    colorAdjustment: "Aplicar temperatura ligeramente cálida para mayor vitalidad."
  };

  const aiSummary = rating?.aiEditSummary || {
    aiEditPercentage: 18,
    authenticityPercentage: 82,
    verdictLabel: "Retoque ligero o aspecto mayormente natural",
    summary: "No se observan signos extremos de síntesis por IA, aunque conviene pasar la imagen por el Detector Forense si sospechas retoque sutil en piel, iluminación o fondo.",
    mainClues: [
      "Coherencia general de iluminación facial y entorno",
      "Sin deformaciones evidentes en rasgos principales"
    ]
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Retouch & Editor Modal */}
      {showEditor && (
        <ImageEditor
          imageUrl={imageUrl}
          rating={rating}
          onClose={() => setShowEditor(false)}
        />
      )}

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800/80">
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-100 transition-colors text-xs font-semibold py-1.5 px-3 rounded-lg hover:bg-slate-800"
          id="btn-back-to-upload"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Analizar otra foto</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {onOpenAiDetector && (
            <button
              onClick={onOpenAiDetector}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 whitespace-nowrap cursor-pointer"
              id="btn-open-ai-detector-top"
            >
              <ScanEye className="w-3.5 h-3.5 text-cyan-400" />
              <span>Medir Edición IA ({aiSummary.aiEditPercentage}%)</span>
            </button>
          )}

          {onOpenRanker && (
            <button
              onClick={onOpenRanker}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 whitespace-nowrap cursor-pointer"
              id="btn-rank-photos-top"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Comparar 2-10 Fotos</span>
            </button>
          )}

          {onOpenChatAdvisor && (
            <button
              onClick={onOpenChatAdvisor}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 whitespace-nowrap cursor-pointer"
              id="btn-chat-advisor-top"
            >
              <MessageCircle className="w-3.5 h-3.5 text-indigo-400" />
              <span>Asesor de Chats</span>
            </button>
          )}

          <button
            onClick={() => setShowEditor(true)}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            id="btn-open-editor"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-300" />
            <span>Retocar Foto</span>
          </button>

          <button
            onClick={copyReportToClipboard}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 active:scale-95"
            id="btn-copy-report"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? "¡Copiado!" : "Copiar Reporte"}</span>
          </button>
        </div>
      </div>

      {/* Hero: Photo + Global Score & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Original Photo with Quick Crop Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-4"
          id="hero-photo-container"
        >
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
              <span className="uppercase tracking-wider">Tu Fotografía</span>
              <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[11px] font-mono">
                {selfie.selfieType}
              </span>
            </div>

            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-950 border border-slate-800/60 shadow-inner group">
              <img
                src={imageUrl}
                alt="Foto evaluada"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60" />
              
              <button
                onClick={() => setShowEditor(true)}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-indigo-600 text-white text-xs font-medium backdrop-blur-md border border-white/10 transition-all flex items-center gap-1.5 shadow-lg"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>Reencuadrar / Editar</span>
              </button>
            </div>
          </div>

          {/* Quick Smart Metrics */}
          {rating.smartMetrics && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs">
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-400 block font-medium">Contacto Visual</span>
                <span className="font-mono font-bold text-slate-200">{rating.smartMetrics.eyeContactScore}/10</span>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-400 block font-medium">Espontaneidad</span>
                <span className="font-mono font-bold text-slate-200">{rating.smartMetrics.authenticityScore}/10</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Right: Strict Global Score & Vibe */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
          id="hero-score-summary"
        >
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  <span>Auditoría Estricta de Citas & Redes</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
                  Veredicto & Calificación
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Estándares implacables para Tinder, Bumble, WhatsApp y Facebook
                </p>
              </div>

              {/* Circular Score Gauge */}
              <div className="relative flex items-center justify-center self-center sm:self-auto">
                <svg className="w-28 h-28 transform -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    className="text-slate-800"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    className={`${getScoreBg(rating.overallScore)} transition-all duration-1000 ease-out`}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={progressOffset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-extrabold font-mono text-white tracking-tight">
                    {rating.overallScore}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    sobre 100
                  </span>
                </div>
              </div>
            </div>

            {/* Vibe / First Impression Quote */}
            <div className="bg-slate-950/70 border-l-4 border-indigo-500 p-4 rounded-r-xl space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-400 block">
                Primera Impresión Subconsciente (0.5s):
              </span>
              <p className="text-sm sm:text-base text-slate-200 italic font-medium leading-relaxed">
                "{rating.vibeSummary}"
              </p>
            </div>
          </div>

          {/* Key Quick Recommendations Checklist */}
          <div className="space-y-3 pt-4 border-t border-slate-800/80">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Prioridades Clave de Mejora:</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {rating.keyRecommendations.slice(0, 4).map((rec, i) => (
                <div key={i} className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60 text-xs text-slate-300">
                  <span className="text-amber-400 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* APTITUDE & ROLE VERDICT: PERFIL PRINCIPAL VS FOTO SECUNDARIA/DESTACADA */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-slate-900/90 border-2 border-indigo-500/40 hover:border-indigo-500/60 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden transition-colors"
        id="profile-aptitude-card"
      >
        {/* Glow ambient background */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header with Role Badge */}
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-800 pb-5 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                <Target className="w-3.5 h-3.5" />
                Dictamen de Aptitud & Rol
              </span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide border shadow-md ${
                profileAptitude.isAptForMainProfile || profileAptitude.suitabilityRole === "PERFIL_PRINCIPAL"
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : profileAptitude.suitabilityRole === "FOTO_SECUNDARIA_DESTACADA"
                    ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                    : profileAptitude.suitabilityRole === "HISTORIA_STORY_24H"
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                      : "bg-rose-500/20 border-rose-500/40 text-rose-300"
              }`}>
                {profileAptitude.isAptForMainProfile || profileAptitude.suitabilityRole === "PERFIL_PRINCIPAL" ? (
                  <BadgeCheck className="w-4 h-4 text-emerald-400" />
                ) : profileAptitude.suitabilityRole === "FOTO_SECUNDARIA_DESTACADA" ? (
                  <Layers className="w-4 h-4 text-indigo-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {profileAptitude.isAptForMainProfile 
                    ? "APTA PARA FOTO DE PERFIL PRINCIPAL" 
                    : profileAptitude.suitabilityRole === "FOTO_SECUNDARIA_DESTACADA"
                      ? "RECOMENDADA COMO FOTO SECUNDARIA / DESTACADA"
                      : profileAptitude.roleLabel}
                </span>
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight">
              {profileAptitude.verdictTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {profileAptitude.verdictExplanation}
            </p>
          </div>

          {/* Posición sugerida en carrusel */}
          <div className="bg-slate-950/90 border border-slate-800 px-4 py-3 rounded-2xl flex-shrink-0 self-start md:self-auto shadow-inner">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5 mb-1">
              <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
              Posición Recomendada:
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-100 font-mono">
              {profileAptitude.recommendedPositionInCarousel}
            </span>
          </div>
        </div>

        {/* Dual Scores Comparison (Score Perfil Principal vs Score Foto Secundaria) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          {/* Card 1: Score Foto Perfil Principal */}
          <div className={`p-5 rounded-2xl border transition-all ${
            profileAptitude.isAptForMainProfile
              ? "bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 border-emerald-500/40 shadow-lg shadow-emerald-950/30"
              : "bg-slate-950/60 border-slate-800/80"
          }`}>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <UserCheck className={`w-4 h-4 ${profileAptitude.isAptForMainProfile ? "text-emerald-400" : "text-slate-400"}`} />
                  Score Foto de Perfil Principal (Avatar #1)
                </span>
                <p className="text-xs text-slate-400">
                  Claridad en miniatura, contacto visual directo e impacto en los primeros 0.5 segundos
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${
                  profileAptitude.suitabilityScore >= 75 ? "text-emerald-400" : profileAptitude.suitabilityScore >= 55 ? "text-amber-400" : "text-rose-400"
                }`}>
                  {profileAptitude.suitabilityScore}
                </span>
                <span className="text-[10px] text-slate-400 font-bold block">/100</span>
              </div>
            </div>

            {/* Score Progress Bar */}
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mb-3">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${
                  profileAptitude.suitabilityScore >= 75 ? "bg-gradient-to-r from-emerald-500 to-teal-400" : profileAptitude.suitabilityScore >= 55 ? "bg-gradient-to-r from-amber-500 to-yellow-400" : "bg-gradient-to-r from-rose-500 to-red-400"
                }`}
                style={{ width: `${Math.min(100, Math.max(5, profileAptitude.suitabilityScore))}%` }}
              />
            </div>

            {/* Verdict Badge */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400">Veredicto como Avatar #1:</span>
              <span className={`font-bold flex items-center gap-1 ${
                profileAptitude.isAptForMainProfile ? "text-emerald-400" : "text-amber-400"
              }`}>
                {profileAptitude.isAptForMainProfile ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Totalmente Apta
                  </>
                ) : (
                  <>
                    <Info className="w-3.5 h-3.5" />
                    Mejor como Secundaria
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Card 2: Score Foto Secundaria / Destacada */}
          <div className={`p-5 rounded-2xl border transition-all ${
            profileAptitude.suitabilityRole === "FOTO_SECUNDARIA_DESTACADA" || profileAptitude.secondarySuitabilityScore >= 75
              ? "bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border-indigo-500/40 shadow-lg shadow-indigo-950/30"
              : "bg-slate-950/60 border-slate-800/80"
          }`}>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Score Foto Secundaria / Carrusel Destacado
                </span>
                <p className="text-xs text-slate-400">
                  Aporte de contexto, estilo de vida, espontaneidad, hobbies o cuerpo entero
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${
                  profileAptitude.secondarySuitabilityScore >= 75 ? "text-indigo-400" : "text-amber-400"
                }`}>
                  {profileAptitude.secondarySuitabilityScore}
                </span>
                <span className="text-[10px] text-slate-400 font-bold block">/100</span>
              </div>
            </div>

            {/* Score Progress Bar */}
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mb-3">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-400 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(100, Math.max(5, profileAptitude.secondarySuitabilityScore))}%` }}
              />
            </div>

            {/* Verdict Badge */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400">Potencial en Carrusel:</span>
              <span className="text-indigo-300 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                {profileAptitude.secondarySuitabilityScore >= 80 ? "Excelente Foto Destacada" : "Foto de Soporte Adecuada"}
              </span>
            </div>
          </div>
        </div>

        {/* Why Main vs Why Secondary Breakdown */}
        {profileAptitude.whyMainOrSecondary && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 relative z-10">
            {/* Left: As Main Profile */}
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Para Foto de Perfil Principal (Avatar #1):</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {profileAptitude.whyMainOrSecondary.asMainProfilePros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold mt-0.5">•</span>
                    <span className="leading-relaxed">{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: As Secondary / Lifestyle */}
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Para Foto Secundaria / Destacada:</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {profileAptitude.whyMainOrSecondary.asSecondaryPros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-400 font-bold mt-0.5">•</span>
                    <span className="leading-relaxed">{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </motion.div>

      {/* DEDICATED STRICT DATING APPS & SOCIAL AUDIT (TINDER, BUMBLE, WHATSAPP, FACEBOOK) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="bg-gradient-to-br from-slate-900 via-rose-950/30 to-purple-950/40 border-2 border-rose-500/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden"
        id="strict-dating-audit-hub"
      >
        {/* Glow Ambient Effect */}
        <div className="absolute -right-16 -top-16 w-56 h-56 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-56 h-56 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-rose-500/20 pb-5 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider border border-rose-500/30">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>Auditoría Implacable para Citas & Redes</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight">
              Tasa de Match en Apps de Citas & Legibilidad de Avatar
            </h3>
            <p className="text-xs text-slate-300">
              Criterios hiper-estrictos para Tinder, Bumble, Hinge, WhatsApp (40px) y Facebook
            </p>
          </div>

          {/* Strict Grade + Swipe Right Likelihood */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="bg-slate-950/90 px-4 py-2.5 rounded-2xl border border-rose-500/30 text-center">
              <div className="text-[10px] text-rose-400 font-bold uppercase">Grado Estricto</div>
              <div className={`text-2xl font-black font-mono px-2 py-0.5 rounded-lg border mt-0.5 ${getGradeBadge(datingAudit.strictGrade)}`}>
                {datingAudit.strictGrade}
              </div>
            </div>

            <div className="bg-slate-950/90 px-4 py-2.5 rounded-2xl border border-rose-500/30 text-right">
              <div className="text-[10px] text-rose-400 font-bold uppercase">% Swipe Right (Match)</div>
              <div className="text-2xl font-black font-mono text-white">
                {datingAudit.swipeRightLikelihood}<span className="text-xs text-rose-400 font-normal">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Strict Platform Metrics: Dating Match Rate, WhatsApp 40px, Facebook Trust */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {/* Dating Match Potential */}
          <div className="bg-slate-950/80 border border-rose-500/30 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-400 fill-rose-400" /> Apps de Citas (Tinder/Bumble)
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-200 border border-rose-500/30">
                {platformSuitability.dating?.matchTier || "Competitivo"}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full" style={{ width: `${datingAudit.swipeRightLikelihood}%` }} />
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed italic">
              "{platformSuitability.dating?.comment || "Evalúa química, sonrisa y magnetismo frontal."}"
            </p>
          </div>

          {/* WhatsApp 40px Micro-Avatar */}
          <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-400" /> WhatsApp (Miniatura 40px)
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-500/30">
                {datingAudit.whatsappMicroAvatar.score}/100
              </span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: `${datingAudit.whatsappMicroAvatar.score}%` }} />
            </div>
            <div className="flex items-center gap-2.5">
              {/* Actual 40px micro-avatar preview */}
              <div className="w-10 h-10 min-w-[40px] rounded-full border-2 border-emerald-500/60 overflow-hidden bg-slate-900 shadow-md">
                <img src={imageUrl} alt="WhatsApp 40px test" className="w-full h-full object-cover" />
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                {datingAudit.whatsappMicroAvatar.readabilityFeedback}
              </p>
            </div>
          </div>

          {/* Facebook Social Trust */}
          <div className="bg-slate-950/80 border border-blue-500/30 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-blue-400" /> Facebook (Confianza Social)
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-200 border border-blue-500/30">
                {datingAudit.facebookSocialTrust.score}/100
              </span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: `${datingAudit.facebookSocialTrust.score}%` }} />
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed italic">
              "{datingAudit.facebookSocialTrust.feedback}"
            </p>
          </div>
        </div>

        {/* RED FLAGS vs GREEN FLAGS FOR DATING */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          {/* Red Flags (Penalizaciones) */}
          <div className="bg-rose-950/30 border border-rose-500/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Red Flags Detectados (Penalizaciones)</span>
              </h4>
              <span className="text-[10px] font-bold text-rose-400 uppercase bg-rose-500/20 px-2 py-0.5 rounded">
                {datingAudit.redFlags.length} Alerta{datingAudit.redFlags.length === 1 ? "" : "s"}
              </span>
            </div>

            {datingAudit.redFlags.length === 0 ? (
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>¡Cero Red Flags graves detectados! Tu foto no comete errores críticos de perfil.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {datingAudit.redFlags.map((item, idx) => (
                  <div key={idx} className="bg-slate-950/80 border border-rose-500/30 p-3 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-200 flex items-center gap-1.5">
                        <Flag className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                        {item.flag}
                      </span>
                      <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/20 px-1.5 py-0.5 rounded border border-rose-500/30">
                        {item.penaltyPoints} pts
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Green Flags (Bonificaciones) */}
          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Green Flags de Atractivo (Bonificaciones)</span>
              </h4>
              <span className="text-[10px] font-bold text-emerald-400 uppercase bg-emerald-500/20 px-2 py-0.5 rounded">
                +{datingAudit.greenFlags.reduce((acc, gf) => acc + (gf.bonusPoints || 10), 0)} pts extra
              </span>
            </div>

            <div className="space-y-2">
              {(datingAudit.greenFlags || []).map((item, idx) => (
                <div key={idx} className="bg-slate-950/80 border border-emerald-500/30 p-3 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-200 flex items-center gap-1.5">
                      <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" />
                      {item.flag}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded border border-emerald-500/30">
                      +{item.bonusPoints} pts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Master Dating Advice Banner */}
        <div className="bg-slate-950/90 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3 relative z-10 shadow-lg">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 mt-0.5">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          </div>
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Consejo de Oro para Triplicar Matches en Apps de Citas
            </h5>
            <p className="text-xs text-slate-200 leading-relaxed">
              {datingAudit.datingAppRecommendation}
            </p>
          </div>
        </div>
      </motion.div>

      {/* DEDICATED SOCIAL ATTRACTIVENESS & MAGNETISM HUB */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="bg-gradient-to-br from-slate-900/90 via-purple-950/30 to-indigo-950/40 border border-purple-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden"
        id="social-attractiveness-hub"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-purple-500/20 pb-4 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider border border-purple-500/30">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Radiografía de Fotogenia & Magnetismo Facial</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight">
              Análisis Biométrico y Estético de Facciones
            </h3>
            <p className="text-xs text-slate-300">
              Desglose de mirada, mandíbula, autenticidad de sonrisa e iluminación de piel
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/80 px-4 py-2 rounded-2xl border border-purple-500/30 self-start sm:self-auto">
            <div className="text-right">
              <div className="text-[10px] text-purple-400 font-bold uppercase">Índice de Atractivo</div>
              <div className="text-2xl font-extrabold font-mono text-purple-200">
                {socialAttract.attractivenessScore}<span className="text-xs text-purple-400 font-normal">/100</span>
              </div>
            </div>
            <Flame className="w-7 h-7 text-purple-400 fill-purple-400/40" />
          </div>
        </div>

        {/* 4-Pillar Facial Magnetism Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 relative z-10">
          {/* Mirada */}
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
              <span>👁️ Intensidad & Mirada ("Smize")</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {socialAttract.facialMagnetism?.eyeContactImpact || "Contacto visual directo y nítido con el espectador."}
            </p>
          </div>

          {/* Mandíbula & Estructura */}
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <span>📐 Definición Mandibular & Ángulo Facial</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {socialAttract.facialMagnetism?.jawlineDefinition || "Ángulo favorecedor que resalta la estructura del rostro."}
            </p>
          </div>

          {/* Sonrisa */}
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
              <span>😊 Autenticidad de Sonrisa & Calidez</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {socialAttract.facialMagnetism?.smileType || "Expresión facial relajada que transmite empatía y carisma."}
            </p>
          </div>

          {/* Brillo de Piel */}
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
              <span>✨ Iluminación, Tono & Glow de Piel</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {socialAttract.facialMagnetism?.skinGlow || "Luz natural homogénea que realza los rasgos de la persona."}
            </p>
          </div>
        </div>

        {/* Golden Secrets: Glow-Up Recommendations */}
        <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-5 space-y-3 relative z-10 shadow-xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <h5 className="text-sm font-bold text-white">Consejos Secretos de Glow-Up Fotográfico</h5>
              <p className="text-[11px] text-slate-400">Tácticas aplicadas por modelos para lucir 10x mejor frente a la cámara</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(socialAttract.glowUpRecommendations || []).map((tip, idx) => (
              <div key={idx} className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Táctica #{idx + 1}</span>
                <p className="text-xs text-slate-200 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Camera & Psychological Insights Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="insights-section">
        {/* Selfie vs Third-Party Detection Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4"
          id="selfie-detector-card"
        >
          <div className="flex justify-between items-start border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-slate-100">
                  Detección de Cámara & Ángulo
                </h3>
                <p className="text-xs text-slate-400">¿Selfie o foto tomada por un tercero?</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              {selfie.score}/10 Técnica
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Tipo de toma:</span>
                <span className="font-semibold text-slate-200">{selfie.selfieType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Distorsión de lente:</span>
                <span className="font-semibold text-slate-200">{selfie.lensDistortion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Ángulo de cámara:</span>
                <span className="font-semibold text-slate-200">{selfie.cameraAngle}</span>
              </div>
            </div>

            <p className="text-slate-300 leading-relaxed italic bg-slate-950/30 p-2.5 rounded-lg border border-slate-800/50">
              "{selfie.feedback}"
            </p>
          </div>
        </motion.div>

        {/* Perceived Traits (Psicología visual) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4"
          id="perceived-traits-card"
        >
          <div className="flex justify-between items-start border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-slate-100">
                  Psicología Visual & Carisma
                </h3>
                <p className="text-xs text-slate-400">Rasgos subconscientes que transmite tu rostro</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Trait 1: Trustworthiness */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Confianza & Confiabilidad
                </span>
                <span className="font-mono font-bold text-slate-300">{traits.trustworthiness}/10</span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${traits.trustworthiness * 10}%` }} />
              </div>
            </div>

            {/* Trait 2: Competence */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-blue-400" /> Competencia & Liderazgo
                </span>
                <span className="font-mono font-bold text-slate-300">{traits.competence}/10</span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${traits.competence * 10}%` }} />
              </div>
            </div>

            {/* Trait 3: Approachability */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Smile className="w-3.5 h-3.5 text-amber-400" /> Simpatía & Accesibilidad
                </span>
                <span className="font-mono font-bold text-slate-300">{traits.approachability}/10</span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${traits.approachability * 10}%` }} />
              </div>
            </div>

            {/* Trait 4: Attractiveness */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" /> Atractivo Visual & Carisma
                </span>
                <span className="font-mono font-bold text-slate-300">{traits.attractiveness}/10</span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${traits.attractiveness * 10}%` }} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Retouch Advice Panel */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4"
        id="retouch-advice-panel"
      >
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-display font-bold text-slate-100">
            Guía de Edición y Retoque Recomendado
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">✂️ Recorte & Composición</span>
            <p className="text-xs text-slate-300 leading-relaxed">{retouch.cropAdjustment}</p>
          </div>
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">💡 Exposición & Luces</span>
            <p className="text-xs text-slate-300 leading-relaxed">{retouch.lightingAdjustment}</p>
          </div>
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-fuchsia-400 uppercase tracking-wider block">🎨 Balance de Color</span>
            <p className="text-xs text-slate-300 leading-relaxed">{retouch.colorAdjustment}</p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={() => setShowEditor(true)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 active:scale-98"
            id="btn-apply-retouch-panel"
          >
            <Wand2 className="w-4 h-4 text-amber-300" />
            <span>Abrir Editor & Aplicar Retoque Automático</span>
          </button>
        </div>
      </motion.div>

      {/* Interactive Mockup Preview (Simulador Multi-Plataforma) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6"
        id="mockup-simulator-section"
      >
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-lg font-display font-bold text-slate-100 flex items-center gap-2">
              <Eye className="w-5 h-5 text-indigo-400" />
              Simulador Realista Multi-Plataforma
            </h3>
            <p className="text-xs text-slate-400">
              Observa cómo se adapta tu retrato en Citas, WhatsApp, Facebook, Instagram y LinkedIn
            </p>
          </div>

          {/* Platform Switcher Tabs */}
          <div className="flex flex-wrap bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setSelectedMockup("dating")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                selectedMockup === "dating"
                  ? "bg-rose-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Tinder / Citas</span>
            </button>

            <button
              onClick={() => setSelectedMockup("whatsapp")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                selectedMockup === "whatsapp"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp (40px)</span>
            </button>

            <button
              onClick={() => setSelectedMockup("facebook")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                selectedMockup === "facebook"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Facebook</span>
            </button>

            <button
              onClick={() => setSelectedMockup("instagram")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                selectedMockup === "instagram"
                  ? "bg-purple-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instagram</span>
            </button>

            <button
              onClick={() => setSelectedMockup("linkedin")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                selectedMockup === "linkedin"
                  ? "bg-sky-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </button>
          </div>
        </div>

        {/* Mockup Render Area */}
        <div className="flex justify-center items-center py-6 bg-slate-950/80 rounded-2xl border border-slate-900 min-h-[260px]">
          {/* 1. Tinder / Dating Mockup */}
          {selectedMockup === "dating" && (
            <div className="w-full max-w-xs bg-slate-900 rounded-3xl border border-rose-500/30 overflow-hidden shadow-2xl relative aspect-[3/4] group">
              <img src={imageUrl} alt="Dating Card" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex flex-col justify-end p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-white">Tu Perfil</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                    {datingAudit.swipeRightLikelihood}% Match
                  </span>
                </div>
                <span className="text-xs font-bold text-rose-300 bg-rose-500/20 px-2.5 py-0.5 rounded-md border border-rose-500/30 w-fit">
                  {platformSuitability.dating?.matchTier || "Competitivo"}
                </span>
                <p className="text-xs text-slate-200 line-clamp-2 italic">
                  "{platformSuitability.dating?.comment || "Atractiva y magnética para swipe-right."}"
                </p>
              </div>
            </div>
          )}

          {/* 2. WhatsApp Chat Mockup */}
          {selectedMockup === "whatsapp" && (
            <div className="w-full max-w-sm bg-[#0b141a] rounded-2xl border border-emerald-500/30 overflow-hidden shadow-2xl p-4 space-y-3">
              <div className="text-[11px] text-emerald-400 font-bold uppercase tracking-wider pb-1 border-b border-emerald-500/20 flex items-center justify-between">
                <span>Simulador de Chat WhatsApp</span>
                <span className="text-[10px] text-slate-400">Prueba de Avatar a 40px</span>
              </div>

              <div className="flex items-center gap-3 bg-[#111b21] p-3 rounded-xl border border-slate-800">
                {/* 40px circle */}
                <div className="w-10 h-10 min-w-[40px] rounded-full border-2 border-emerald-500 overflow-hidden bg-slate-900 shadow-md">
                  <img src={imageUrl} alt="WhatsApp avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h5 className="text-xs font-bold text-slate-200 truncate">Tu Contacto</h5>
                    <span className="text-[10px] text-slate-500">12:45 p.m.</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {datingAudit.whatsappMicroAvatar.recognizesAt40px ? "✓ Rostro nítido y reconocible" : "! Recomendado acercar recorte"}
                  </p>
                </div>
              </div>

              <div className="bg-[#202c33] p-3 rounded-xl text-xs text-slate-200 space-y-1">
                <span className="text-[10px] text-emerald-400 font-bold block">Diagnóstico de Legibilidad:</span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {datingAudit.whatsappMicroAvatar.readabilityFeedback}
                </p>
              </div>
            </div>
          )}

          {/* 3. Facebook Profile Mockup */}
          {selectedMockup === "facebook" && (
            <div className="w-full max-w-sm bg-slate-900 rounded-2xl border border-blue-500/30 overflow-hidden shadow-2xl">
              <div className="h-20 bg-gradient-to-r from-blue-700 to-indigo-900" />
              <div className="px-5 pb-5 pt-0 relative">
                <div className="w-20 h-20 rounded-full border-4 border-slate-900 overflow-hidden -mt-10 bg-slate-950 shadow-md">
                  <img src={imageUrl} alt="Facebook avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">Tu Nombre</h4>
                      <p className="text-[11px] text-slate-400">Confianza Social: {datingAudit.facebookSocialTrust.score}%</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold shadow">
                      Amigos
                    </span>
                  </div>
                  <p className="text-xs text-blue-300 italic bg-blue-500/10 p-2.5 rounded-lg border border-blue-500/20">
                    "{datingAudit.facebookSocialTrust.feedback}"
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 4. Instagram Mockup */}
          {selectedMockup === "instagram" && (
            <div className="w-full max-w-xs bg-slate-900 p-5 rounded-2xl border border-purple-500/30 shadow-2xl space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-0.5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600">
                  <div className="w-16 h-16 rounded-full border-2 border-slate-900 overflow-hidden bg-slate-950">
                    <img src={imageUrl} alt="Instagram avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                </div>
                <div className="space-y-1 flex-1">
                  <div className="text-xs font-bold text-white">@tu_usuario</div>
                  <div className="text-[10px] text-purple-300 font-mono">
                    Estética: {socialAttract.instagramFeedScore}/100
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-purple-300 italic bg-purple-500/10 p-2.5 rounded-lg border border-purple-500/20">
                "{platformSuitability.instagram?.comment || platformSuitability.social?.comment || "Armonioso y estilizado para feed."}"
              </p>
            </div>
          )}

          {/* 5. LinkedIn Mockup */}
          {selectedMockup === "linkedin" && (
            <div className="w-full max-w-sm bg-slate-900 rounded-2xl border border-sky-500/30 overflow-hidden shadow-2xl">
              <div className="h-20 bg-gradient-to-r from-sky-800 to-slate-900" />
              <div className="px-5 pb-5 pt-0 relative">
                <div className="w-20 h-20 rounded-full border-4 border-slate-900 overflow-hidden -mt-10 bg-slate-950 shadow-md">
                  <img src={imageUrl} alt="LinkedIn avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="mt-3 space-y-1">
                  <h4 className="text-sm font-bold text-white">Tu Perfil Profesional</h4>
                  <p className="text-[11px] text-sky-400 font-semibold">
                    Aptitud Corporativa: {(platformSuitability.linkedin?.score || 8) * 10}%
                  </p>
                  <p className="text-xs text-slate-300 italic pt-1">
                    "{platformSuitability.linkedin?.comment || "Excelente para entornos ejecutivos."}"
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Bento 8 Categories Ratings Grid */}
      <div className="space-y-4" id="categories-grid-section">
        <h3 className="text-lg font-display font-bold text-slate-200">
          Análisis Completo por Categorías (8 Criterios)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {categoryConfig.map(({ key, name, icon: Icon, color }, index) => {
            const data = rating.categories[key] || {
              score: 8,
              feedback: "Buen desempeño general en esta categoría.",
              tips: ["Mantener la coherencia estética."]
            };

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + index * 0.04 }}
                className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between space-y-4"
                id={`category-card-${key}`}
              >
                <div className="space-y-3">
                  {/* Top: Icon + Score Badge */}
                  <div className="flex justify-between items-center">
                    <div className={`p-2 rounded-lg border ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-baseline gap-0.5 font-mono">
                      <span className="text-xl font-bold text-slate-100">{data.score}</span>
                      <span className="text-xs text-slate-500">/10</span>
                    </div>
                  </div>

                  {/* Name and progress bar */}
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-display font-semibold text-slate-200">
                      {name}
                    </h4>
                    <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${getScoreBg(data.score)}`} 
                        style={{ width: `${data.score * 10}%` }}
                      />
                    </div>
                  </div>

                  {/* Feedback summary */}
                  <p className="text-xs text-slate-400 leading-relaxed min-h-[50px]">
                    {data.feedback}
                  </p>
                </div>

                {/* Action tips */}
                <div className="border-t border-slate-950 pt-3 space-y-1.5">
                  <h5 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    Sugerencias:
                  </h5>
                  <ul className="space-y-1">
                    {data.tips.map((tip, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="text-indigo-400 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Suitability Matrix (Plataformas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="suitability-section">
        {/* Platform Suitability Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-12 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6"
          id="platform-suitability-card"
        >
          <div>
            <h3 className="text-lg font-display font-bold text-slate-100">
              Compatibilidad con Plataformas
            </h3>
            <p className="text-sm text-slate-400">
              ¿Dónde se desempeña mejor esta foto según el algoritmo de branding personal?
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Dating */}
            <div className="bg-slate-950/60 border border-rose-500/20 rounded-xl p-5 space-y-4" id="suitability-dating">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-display font-semibold text-slate-200">Apps de Citas</h4>
                    <span className="text-[10px] text-slate-500">Tinder, Bumble, Hinge</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${getScoreColor((platformSuitability.dating?.score || 8) * 10)}`}>
                  {(platformSuitability.dating?.score || 8) * 10}%
                </span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-rose-500`}
                  style={{ width: `${(platformSuitability.dating?.score || 8) * 10}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed italic">
                "{platformSuitability.dating?.comment || "Atractiva y auténtica para apps de citas."}"
              </p>
            </div>

            {/* WhatsApp */}
            <div className="bg-slate-950/60 border border-emerald-500/20 rounded-xl p-5 space-y-4" id="suitability-whatsapp">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-display font-semibold text-slate-200">WhatsApp</h4>
                    <span className="text-[10px] text-slate-500">Avatar Circular (40px)</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${getScoreColor((platformSuitability.whatsapp?.score || 8) * 10)}`}>
                  {(platformSuitability.whatsapp?.score || 8) * 10}%
                </span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-emerald-500`}
                  style={{ width: `${(platformSuitability.whatsapp?.score || 8) * 10}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed italic">
                "{platformSuitability.whatsapp?.comment || "Reconocible en miniatura de chats."}"
              </p>
            </div>

            {/* Facebook */}
            <div className="bg-slate-950/60 border border-blue-500/20 rounded-xl p-5 space-y-4" id="suitability-facebook">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-display font-semibold text-slate-200">Facebook</h4>
                    <span className="text-[10px] text-slate-500">Amigos & Red Social</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${getScoreColor((platformSuitability.facebook?.score || 8) * 10)}`}>
                  {(platformSuitability.facebook?.score || 8) * 10}%
                </span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-blue-500`}
                  style={{ width: `${(platformSuitability.facebook?.score || 8) * 10}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed italic">
                "{platformSuitability.facebook?.comment || "Confianza y accesibilidad para amigos."}"
              </p>
            </div>

            {/* LinkedIn */}
            <div className="bg-slate-950/60 border border-sky-500/20 rounded-xl p-5 space-y-4" id="suitability-linkedin">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sky-400">
                    <Linkedin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-display font-semibold text-slate-200">LinkedIn</h4>
                    <span className="text-[10px] text-slate-500">Impacto Corporativo</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${getScoreColor((platformSuitability.linkedin?.score || 8) * 10)}`}>
                  {(platformSuitability.linkedin?.score || 8) * 10}%
                </span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-sky-500`}
                  style={{ width: `${(platformSuitability.linkedin?.score || 8) * 10}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed italic">
                "{platformSuitability.linkedin?.comment || "Excelente para perfil profesional."}"
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* AI EDITING & AUTHENTICITY SUMMARY CARD */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
        id="ai-edit-summary-card"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
              <ScanEye className="w-4 h-4" />
              <span>Autenticidad y Edición por IA</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400 font-normal">{aiSummary.verdictLabel}</span>
            </div>
            <h3 className="text-xl font-display font-bold text-slate-50">
              Nivel estimado de edición por IA: <span className={`font-mono tabular-nums ${aiSummary.aiEditPercentage <= 20 ? "text-emerald-400" : aiSummary.aiEditPercentage <= 50 ? "text-amber-400" : "text-rose-400"}`}>{aiSummary.aiEditPercentage}%</span>
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {aiSummary.summary}
            </p>
          </div>

          {onOpenAiDetector && (
            <button
              onClick={onOpenAiDetector}
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-center"
              id="btn-open-ai-detector-card"
            >
              <ScanEye className="w-4 h-4" />
              <span>Abrir Detector Forense Completo</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2">
            <div className="flex justify-between text-xs font-mono tabular-nums">
              <span className={aiSummary.aiEditPercentage <= 20 ? "text-emerald-400" : aiSummary.aiEditPercentage <= 50 ? "text-amber-400" : "text-rose-400"}>
                Edición / IA: {aiSummary.aiEditPercentage}%
              </span>
              <span className="text-emerald-400">
                Natural / Real: {aiSummary.authenticityPercentage}%
              </span>
            </div>
            <div className="h-3 w-full bg-emerald-500/20 rounded-full overflow-hidden flex">
              <div
                className={`h-full transition-all duration-700 ${aiSummary.aiEditPercentage <= 20 ? "bg-emerald-500" : aiSummary.aiEditPercentage <= 50 ? "bg-amber-500" : "bg-rose-500"}`}
                style={{ width: `${Math.min(100, Math.max(0, aiSummary.aiEditPercentage))}%` }}
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-300">
            {(aiSummary.mainClues || []).map((clue, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-cyan-400 font-mono mt-0.5">•</span>
                <span>{clue}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* DEDICATED RANKING & COMPARATIVE LEADERBOARD AT THE END OF REPORT */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden"
        id="report-ranking-footer-banner"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              RANKING & COMPARATIVO DE FOTOS
            </div>
            <h3 className="text-2xl font-display font-bold text-white tracking-tight">
              🏆 ¿Dudas si esta es tu mejor foto?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Puntaje de esta foto: <strong className="text-amber-400 font-mono text-sm">{rating.overallScore}/100</strong>. Compara de 2 a 10 fotos simultáneamente con Inteligencia Artificial para saber exactamente cuál poner en Tinder/Bumble, WhatsApp o Facebook.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {onOpenRanker && (
              <button
                onClick={onOpenRanker}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs transition-all shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 active:scale-98"
                id="btn-open-ranking-from-dashboard"
              >
                <Trophy className="w-4 h-4 text-slate-950" />
                <span>IR AL RANKING & COMPARAR FOTOS</span>
              </button>
            )}
          </div>
        </div>

        {/* Mini Ranking Preview of History Photos if available */}
        {historyItems && historyItems.length > 0 && (
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <h4 className="text-xs font-mono uppercase font-bold text-slate-400 tracking-wider">
              Fotos en tu historial disponibles para ranking ({historyItems.length}):
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {historyItems.slice(0, 6).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 flex flex-col items-center text-center space-y-1.5 hover:border-amber-500/50 transition-all cursor-pointer"
                  onClick={onOpenRanker}
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                    <img src={item.imageDataUrl} alt={item.imageName} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-200 truncate w-full">{item.imageName}</span>
                  <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                    {item.overallScore} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
