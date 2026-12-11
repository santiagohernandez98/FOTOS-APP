/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CategoryEvaluation {
  score: number;       // 1 to 10
  feedback: string;    // Constructive analysis of current status
  tips: string[];      // 2-3 specific, actionable recommendations
}

export interface SelfieAnalysis {
  isSelfie: boolean;
  selfieType: "Selfie Frontal" | "Selfie Espejo" | "Tomada por Otra Persona / Trípode" | "Retrato Profesional";
  lensDistortion: string;  // e.g. "Distorsión leve por cámara frontal cercana" or "Perspectiva natural sin distorsión"
  cameraAngle: string;     // e.g. "Ángulo ligeramente picado (desde arriba)" or "Ángulo a la altura de los ojos"
  score: number;           // 1 to 10 rating specifically for camera handling / technique
  feedback: string;        // Specific critique on selfie vs pro shot
  recommendations: string[];
}

export interface PerceivedTraits {
  trustworthiness: number;   // 1 to 10 (Confianza y Confiabilidad)
  competence: number;        // 1 to 10 (Competencia y Profesionalismo)
  approachability: number;   // 1 to 10 (Simpatía y Accesibilidad)
  attractiveness: number;    // 1 to 10 (Atractivo Visual y Presencia)
}

export interface RetouchAdvice {
  cropAdjustment: string;     // e.g. "Recortar 15% por arriba para centrar los ojos en la línea del tercio superior"
  lightingAdjustment: string; // e.g. "Aumentar sombras +10 y reducir reflejos en la frente"
  colorAdjustment: string;    // e.g. "Dar un toque más cálido a los tonos de piel"
}

export interface SocialAttractivenessAnalysis {
  attractivenessScore: number;       // 0 to 100
  datingAppealScore: number;         // 0 to 100 (Tinder / Bumble / Hinge)
  instagramFeedScore: number;        // 0 to 100 (Instagram aesthetic / feed harmony)
  thumbStoppingPower: number;        // 0 to 100 (Scroll stopper factor)
  facialMagnetism: {
    smileType: string;               // e.g., "Sonrisa genuina Duchenne que ilumina la mirada"
    eyeContactImpact: string;        // e.g., "Contacto visual directo con micro-tensión magnética ('Smize')"
    jawlineDefinition: string;       // e.g., "Línea mandibular definida gracias al ángulo 3/4 y luz angular"
    skinGlow: string;                // e.g., "Tono de piel equilibrado con reflejo de luz natural favorable"
  };
  attractivenessDrivers: {
    superpowers: string[];           // 3-4 key visual magnets
    attractivenessDampeners: string[]; // 2-3 aspects taking away attractiveness
  };
  glowUpRecommendations: string[];   // 3 actionable model/influencer secrets to boost attractiveness
}

export interface DatingStrictAudit {
  swipeRightLikelihood: number;    // 0 to 100 (% tasa estimada de swipe a la derecha)
  strictGrade: "A+" | "A" | "B" | "C" | "D" | "F"; // Calificación implacable
  firstImpressionVerdict: string;  // Veredicto directo y honesto de los primeros 0.5 segundos de swipe
  redFlags: {
    flag: string;
    penaltyPoints: number;
    reason: string;
  }[];
  greenFlags: {
    flag: string;
    bonusPoints: number;
    reason: string;
  }[];
  whatsappMicroAvatar: {
    score: number;                 // 0 to 100
    recognizesAt40px: boolean;     // ¿El rostro se reconoce nítidamente en la miniatura de 40px de WhatsApp?
    readabilityFeedback: string;
  };
  facebookSocialTrust: {
    score: number;                 // 0 to 100
    feedback: string;
  };
  datingAppRecommendation: string; // Recomendación clave para Tinder/Bumble/Hinge
}

export interface SmartMetrics {
  eyeContactScore: number;     // 1 to 10 (Conexión visual y dirección de mirada)
  bokehScore: number;          // 1 to 10 (Separación sujeto/fondo y desenfoque)
  catchlightQuality: string;   // e.g. "Brillo doble nítido en pupilas que da vida al rostro"
  authenticityScore: number;   // 1 to 10 (Espontaneidad y naturalidad percibida)
  facialSymmetryScore: number; // 1 to 10 (Alineación de hombros, inclinación de cabeza)
}

export interface ProfileAptitude {
  isAptForMainProfile: boolean; // ¿Es apta como foto de perfil principal (avatar / foto #1)?
  suitabilityRole: "PERFIL_PRINCIPAL" | "FOTO_SECUNDARIA_DESTACADA" | "HISTORIA_STORY_24H" | "NO_RECOMENDADA";
  roleLabel: string; // Ej: "Foto de Perfil Principal (Avatar #1)" | "Foto Secundaria / Carrusel Destacado" | "Foto para Historias (24h)" | "No Recomendada"
  suitabilityScore: number; // 0 to 100 (Score de aptitud como Foto de Perfil Principal)
  secondarySuitabilityScore: number; // 0 to 100 (Score de aptitud como Foto Secundaria / Destacada)
  verdictTitle: string; // Ej: "¡Excelente! Apta como Foto de Perfil Principal" o "Recomendada como Foto Secundaria Destacada"
  verdictExplanation: string; // Explicación precisa y directa
  whyMainOrSecondary: {
    asMainProfilePros: string[]; // Razones a favor o en contra de ser foto principal
    asSecondaryPros: string[]; // Razones para usarla como foto secundaria o destacada
  };
  recommendedPositionInCarousel: string; // Ej: "Foto #1 (Portada/Avatar)", "Foto #2-#3 (Estilo de vida/Cuerpo entero)", "Foto #4-#6 (Social/Hobbies)"
}

export interface ProfileRating {
  id: string;
  overallScore: number;     // 0 to 100
  vibeSummary: string;      // 1-2 sentences of the visual impression
  profileAptitude?: ProfileAptitude; // Dictamen de aptitud (Perfil Principal vs Foto Secundaria/Destacada)
  selfieAnalysis: SelfieAnalysis;
  perceivedTraits: PerceivedTraits;
  retouchAdvice: RetouchAdvice;
  socialAttractiveness?: SocialAttractivenessAnalysis;
  datingStrictAudit?: DatingStrictAudit;
  smartMetrics?: SmartMetrics;
  categories: {
    background: CategoryEvaluation;      // Fondo, contexto y distracciones
    lighting: CategoryEvaluation;        // Sombras, brillos, dirección y balance
    framing: CategoryEvaluation;         // Encuadre, regla de tercios, distancia y margen
    expression: CategoryEvaluation;      // Expresión facial, sonrisa, mirada y soltura
    quality: CategoryEvaluation;         // Nitidez, enfoque, grano y resolución
    outfitAndStyle: CategoryEvaluation;  // Vestimenta, aseo personal y coherencia
    colorPalette: CategoryEvaluation;    // Paleta de colores, temperatura y contraste
    postureAndPose: CategoryEvaluation;  // Postura corporal, alineación de hombros y cabeza
  };
  platformSuitability: {
    dating: { score: number; comment: string; matchTier?: string }; // Tinder, Bumble, Hinge
    whatsapp: { score: number; comment: string };                   // Avatar circular pequeño 40px
    facebook: { score: number; comment: string };                   // Confianza social y amigos
    instagram: { score: number; comment: string };                  // Estética y feed
    linkedin: { score: number; comment: string };                   // Profesional
    social?: { score: number; comment: string };                    // Compatibilidad previa
    story: { score: number; comment: string; bestForStoryType: string }; // Instagram Stories, WhatsApp status
  };
  keyRecommendations: string[]; // High-priority actionable bullet points
  aiEditSummary?: {
    aiEditPercentage: number; // 0 to 100
    authenticityPercentage: number; // 0 to 100
    verdictLabel: string;
    summary: string;
    mainClues: string[];
  };
  createdAt: string;
  imageName?: string;
  imageDataUrl?: string; // Stored locally to allow history view
}

export interface PhotoRankingItem {
  id: string;
  imageIndex: number;
  imageName: string;
  imageDataUrl: string;
  profileScore: number;  // 0 to 100
  storyScore: number;    // 0 to 100
  linkedinScore: number; // 0 to 100
  datingScore: number;   // 0 to 100
  rankProfile: number;   // 1, 2, 3...
  rankStory: number;     // 1, 2, 3...
  verdict: string;       // E.g. "La opción #1 indiscutible para Perfil por su excelente iluminación y mirada limpia"
  bestUse: "Foto de Perfil Principal" | "Historia de Instagram / Story (24h)" | "App de Citas" | "Red Profesional (LinkedIn)";
  strengths: string[];
  weaknesses: string[];
}

export interface PhotoRankingResult {
  bestOverallForProfile: number; // Index of winner for profile pic
  bestOverallForStory: number;   // Index of winner for story
  bestForLinkedIn: number;
  bestForDating: number;
  items: PhotoRankingItem[];
  executiveSummary: string;
  comparisonMatrix: {
    criteria: string;            // e.g. "Contacto Visual & Conexión", "Separación de Fondo", "Espontaneidad para Historias"
    winnerIndex: number;
    explanation: string;
  }[];
}

export interface HistoryItem {
  id: string;
  overallScore: number;
  vibeSummary: string;
  imageName: string;
  imageDataUrl: string;
  createdAt: string;
  rating: ProfileRating;
}

export interface RankedPhotoResult {
  photoIndex: number;
  filename: string;
  rank: number; // 1, 2, 3...
  overallScore: number; // 0 to 100
  profileScore: number; // 0 to 100 (Suitability for Avatar/Profile pic)
  storyScore: number;   // 0 to 100 (Suitability for Instagram/TikTok Story)
  feedScore: number;    // 0 to 100 (Suitability for Feed Post)
  bestUse: "Perfil Profesional (LinkedIn/CV)" | "Perfil Social (Instagram/X)" | "Historia / Story (Instagram/TikTok)" | "Apps de Citas (Tinder/Bumble)" | "Publicación de Feed";
  title: string; // Short badge title like "🏆 La Ganadora para Perfil" or "📱 La Mejor para Historia"
  whyRankedHere: string; // Comparative breakdown vs the other photos
  profileSuitabilityNote: string; // Specific feedback for avatar framing
  storySuitabilityNote: string; // Specific feedback for story engagement
  imageDataUrl?: string;
}

export interface PhotoRankingResponse {
  id: string;
  winningProfileIndex: number;
  winningStoryIndex: number;
  overallSummary: string; // Executive comparative summary
  rankedPhotos: RankedPhotoResult[];
  createdAt: string;
}

// ==========================================
// NUEVAS FUNCIONALIDADES: ASESOR DE CONVERSACIONES & WINGMAN
// ==========================================

export interface SuggestedReply {
  id: string;
  category: "INGENIOSA_COQUETA" | "DIRECTA_CITA" | "RELAJADA_CALIBRADA" | "INTRIGANTE_DEBATE" | "REVIVE_CHAT";
  categoryLabel: string; // Ej: "🔥 Ingeniosa & Seductora (Tensión juguetona)"
  replyText: string;
  whyItWorks: string; // Explicación psicológica del gancho
  timingAdvice: string; // Ej: "Espera entre 20 y 45 minutos. No respondas en 10 segundos."
  toneBadge: string; // Ej: "Carismático", "Cierre de cita", "Anti-Neediness"
}

export interface ChatAnalysisResult {
  id: string;
  detectedApp: string; // Ej: "Tinder", "WhatsApp", "Instagram DM", "Bumble"
  lastMessageFrom: "THEM" | "YOU";
  lastMessageContent: string;
  conversationStage: "APERTURA" | "FLUIDEZ_MEDIA" | "PUNTO_MUERTO" | "PELIGRO_GHOSTING" | "PREPARACION_CITA";
  stageLabel: string;
  interestScore: number; // 0 to 100 (Termómetro de interés de la otra persona)
  interestLevel: "ALTO_INTERES" | "INTERES_MODERADO" | "TIBIO_DUDOSO" | "DESINTERES_SECO";
  frameControl: "TIENES_EL_CONTROL" | "EQUILIBRADO" | "ELLOS_TIENEN_EL_CONTROL" | "DEMASIADO_NECESITADO";
  ghostingRisk: "BAJO" | "MEDIO" | "ALTO_PELIGRO";
  psychologicalAnalysis: string; // Subtexto honesto de la situación
  detectedSignals: string[]; // Lista de 3 o 4 señales detectadas (emojis, repreguntas, tardanzas)
  suggestedReplies: SuggestedReply[];
  doAndDonts: {
    dos: string[];
    donts: string[];
  };
  recommendedNextStep: string; // Próximo paso clave (ej. "Lanza la propuesta de café informal ahora mismo")
  screenshotDataUrl?: string;
}

export interface StoryOpenerItem {
  id: string;
  style: "BROMISTA_TEASING" | "CURIOSO_OBSERVADOR" | "DEBATE_DIVERTIDO" | "DIRECTO_CAUTIVADOR";
  styleLabel: string;
  openerText: string;
  whyItWorks: string;
  successProbability: number; // 0 to 100
}

export interface StoryOpenerResult {
  id: string;
  visualHookDetected: string; // Detalle visual específico extraído de la historia o foto
  targetProfileVibe: string; // Vibra inferida (aventurera, foodie, artística, etc.)
  openers: StoryOpenerItem[];
  proTip: string;
  imageDataUrl?: string;
}

export interface PracticeChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  feedback?: {
    score: number; // 0 to 100
    verdict: string;
    critique: string;
  };
}

export interface PracticeChatSession {
  id: string;
  archetypeId: "cortante" | "shit_test" | "timida" | "divertida" | "distante";
  archetypeName: string;
  archetypeBio: string;
  archetypeAvatar: string;
  messages: PracticeChatMessage[];
}

export interface AiEditBreakdownVector {
  percentage: number; // 0 to 100
  label: string;
  assessment: string;
}

export interface AiEditAnomaly {
  zone: string;
  severity: "ALTA" | "MEDIA" | "BAJA";
  finding: string;
  explanation: string;
}

export interface AiEditAuthenticSignal {
  signal: string;
  explanation: string;
}

export interface AiEditAnalysisResult {
  id: string;
  createdAt: string;
  imageName: string;
  aiEditPercentage: number; // 0 to 100 (% de edición/generación IA detectado)
  authenticityPercentage: number; // 100 - aiEditPercentage
  verdictCategory:
    | "FOTO_REAL_NATURAL"
    | "RETOQUE_LEVE_FILTRO"
    | "EDICION_IA_MODERADA"
    | "ALTA_MANIPULACION_IA"
    | "GENERADA_O_DEEPFAKE_IA";
  verdictTitle: string;
  confidenceLevel: "ALTA" | "MEDIA" | "BAJA";
  executiveSummary: string;
  likelyToolsUsed: string[]; // Ej: ["Remini", "FaceApp", "Filtro Instagram", "Sin herramientas IA"]
  breakdown: {
    skinAndFaceRetouch: AiEditBreakdownVector;
    aiGenerationSignals: AiEditBreakdownVector;
    backgroundManipulation: AiEditBreakdownVector;
    lightingAndColorSynthesis: AiEditBreakdownVector;
  };
  anomaliesDetected: AiEditAnomaly[];
  authenticSignals: AiEditAuthenticSignal[];
  metadataClues: string[];
  practicalAdvice: string;
}

export type BatchPhotoGoal = "general" | "dating" | "instagram" | "linkedin";

export interface BatchTop5Winner {
  rank: number; // 1 to 5
  imageIndex: number;
  imageName: string;
  imageDataUrl: string;
  overallScore: number; // 0 to 100
  profileScore: number; // 0 to 100
  datingScore: number;  // 0 to 100
  storyScore: number;   // 0 to 100
  badgeTitle: string;
  recommendedUse: string;
  whyTop5: string;
  strengths: string[];
  quickTip: string;
}

export interface BatchEvaluatedPhoto {
  imageIndex: number;
  imageName: string;
  imageDataUrl: string;
  rank: number;
  overallScore: number;
  isTop5: boolean;
  shortVerdict: string;
  mainStrengthOrFlaw: string;
}

export interface BatchFolderResult {
  id: string;
  createdAt: string;
  goal: BatchPhotoGoal;
  totalAnalyzed: number;
  executiveSummary: string;
  carouselStrategy: string;
  top5: BatchTop5Winner[];
  allPhotos: BatchEvaluatedPhoto[];
}
