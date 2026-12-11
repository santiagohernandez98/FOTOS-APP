import React, { useState, useRef, useEffect } from "react";
import { safeApiCall, cleanErrorMessage } from "../utils/apiClient";
import { motion, AnimatePresence } from "motion/react";
import {
  Send,
  Sparkles,
  RefreshCw,
  Award,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  MessageCircle,
  User,
  Bot,
  Zap,
  HelpCircle,
  Smile,
  ShieldAlert,
  ArrowRight
} from "lucide-react";
import { PracticeChatMessage } from "../types";

interface Archetype {
  id: "cortante" | "shit_test" | "timida" | "divertida" | "distante";
  name: string;
  badge: string;
  avatar: string;
  difficulty: "Fácil" | "Media" | "Difícil" | "Pesadilla";
  difficultyColor: string;
  description: string;
  initialMessage: string;
}

const ARCHETYPES: Archetype[] = [
  {
    id: "cortante",
    name: "Camila (La Cortante)",
    badge: "Monosílaba",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    difficulty: "Difícil",
    difficultyColor: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    description: "Responde con monosílabos ('jaja sí', 'bien y vos?'). No regala atención fácil. Prueba si sabes cambiar de tema sin desesperarte.",
    initialMessage: "hola, todo bien"
  },
  {
    id: "shit_test",
    name: "Valentina (La Irónica / Shit-test)",
    badge: "Desafiante",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
    difficulty: "Pesadilla",
    difficultyColor: "text-rose-400 border-rose-500/30 bg-rose-500/10",
    description: "Sarcástica, te pone a prueba constantemente. Si te pones a la defensiva pierdes; si respondes con calma y humor, ganas.",
    initialMessage: "Seguro le dices lo mismo a todas tus matches de Tinder jaja"
  },
  {
    id: "divertida",
    name: "Sofía (La Espontánea)",
    badge: "Alta Energía",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80",
    difficulty: "Media",
    difficultyColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    description: "Llena de energía y bromista. Odia las charlas tipo entrevista de trabajo y premia el juego rápido de palabras.",
    initialMessage: "Si pudieras cenar con un personaje histórico o un extraterrestre este viernes, ¿a quién eliges y por qué?"
  },
  {
    id: "distante",
    name: "Lucía (Al borde del Ghosting)",
    badge: "Chat Enfriado",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
    difficulty: "Difícil",
    difficultyColor: "text-purple-400 border-purple-500/30 bg-purple-500/10",
    description: "La conversación anterior cayó en un pozo de aburrimiento y tardó un día en responderte. Necesita un estímulo nuevo.",
    initialMessage: "Hola perdón estuve a mil"
  }
];

export const ChatPracticeLab: React.FC = () => {
  const [selectedArchetype, setSelectedArchetype] = useState<Archetype>(ARCHETYPES[0]);
  const [messages, setMessages] = useState<PracticeChatMessage[]>([
    {
      id: "m_init",
      sender: "bot",
      text: ARCHETYPES[0].initialMessage,
      timestamp: "Ahora"
    }
  ]);
  const [inputText, setInputText] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [lastFeedback, setLastFeedback] = useState<{ score: number; verdict: string; critique: string; wingmanTip: string } | null>(null);
  const [isAskingWingman, setIsAskingWingman] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleSelectArchetype = (arc: Archetype) => {
    setSelectedArchetype(arc);
    setMessages([
      {
        id: `init_${Date.now()}`,
        sender: "bot",
        text: arc.initialMessage,
        timestamp: "Ahora"
      }
    ]);
    setLastFeedback(null);
    setInputText("");
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = textToSend || inputText;
    if (!messageContent.trim() || isSending) return;

    const userMsg: PracticeChatMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: messageContent.trim(),
      timestamp: "Ahora"
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText("");
    setIsSending(true);

    try {
      const data = await safeApiCall("/api/practice-chat-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          archetypeId: selectedArchetype.id,
          messages: newHistory,
          userMessage: messageContent.trim()
        })
      });

      setLastFeedback(data.feedback);

      const botMsg: PracticeChatMessage = {
        id: `bot_${Date.now()}`,
        sender: "bot",
        text: data.botReply,
        timestamp: "Ahora",
        feedback: data.feedback
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error("Practice error:", err);
      const errorText = cleanErrorMessage(err.message || "Error al conectar con la IA de práctica.");
      const errorBotMsg: PracticeChatMessage = {
        id: `bot_err_${Date.now()}`,
        sender: "bot",
        text: `⚠️ [Aviso del Sistema]: ${errorText}`,
        timestamp: "Ahora",
      };
      setMessages((prev) => [...prev, errorBotMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleAskWingmanForSuggestion = () => {
    if (lastFeedback?.wingmanTip) {
      setInputText(lastFeedback.wingmanTip);
    } else {
      // Fallback smart suggestion based on archetype
      if (selectedArchetype.id === "cortante") {
        setInputText("No te preocupes por hablar tanto, se te van a gastar los dedos jaja. ¿Qué estás tomando?");
      } else if (selectedArchetype.id === "shit_test") {
        setInputText("Claro, es mi frase #47 del manual de seducción de los 90s. La #48 es invitarte un café.");
      } else {
        setInputText("Definitivamente con el extraterrestre, para preguntarle si en su planeta también tienen que pensar tanto qué responder en un chat.");
      }
    }
  };

  return (
    <div className="space-y-10" id="chat-practice-lab-root">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-indigo-950/50 border border-emerald-500/30 p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="space-y-2 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            Simulador de Práctica & Laboratorio
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
            Laboratorio de <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Práctica de Conversación</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Entrena tus habilidades de chat antes de jugártela con tu crush real. Chatea con diferentes arquetipos psicológicos y recibe feedback instantáneo en cada mensaje sobre tu nivel de carisma y calibración.
          </p>
        </div>

        <button
          onClick={() => handleSelectArchetype(selectedArchetype)}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-700 shadow-md relative z-10"
        >
          <RefreshCw className="w-4 h-4 text-emerald-400" />
          Reiniciar Chat
        </button>
      </div>

      {/* Archetype Selector Bar */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          Selecciona el arquetipo con el que deseas entrenar:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ARCHETYPES.map((arc) => {
            const isSelected = selectedArchetype.id === arc.id;
            return (
              <div
                key={arc.id}
                onClick={() => handleSelectArchetype(arc)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                  isSelected
                    ? "bg-slate-800/90 border-emerald-500 shadow-lg shadow-emerald-500/10"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                <img
                  src={arc.avatar}
                  alt={arc.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                />
                <div className="overflow-hidden space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-100 truncate block">
                      {arc.name}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border inline-block ${arc.difficultyColor}`}>
                    {arc.difficulty}
                  </span>
                  <p className="text-[11px] text-slate-400 line-clamp-1">
                    {arc.badge}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulator Workspace: Chat Window + Wingman Live Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 cols: Interactive Chat Window */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[580px]">
          {/* Chat Header */}
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={selectedArchetype.avatar}
                  alt={selectedArchetype.name}
                  className="w-10 h-10 rounded-full object-cover border border-emerald-500/40"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute bottom-0 right-0 border-2 border-slate-950" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  {selectedArchetype.name}
                </h4>
                <span className="text-[11px] text-emerald-400">En línea</span>
              </div>
            </div>

            <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">
              Modo Práctica
            </span>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-950/40">
            {messages.map((m) => {
              const isUser = m.sender === "user";
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-md ${
                      isUser
                        ? "bg-indigo-600 text-white rounded-tr-xs"
                        : "bg-slate-800 text-slate-100 border border-slate-700/80 rounded-tl-xs"
                    }`}
                  >
                    <p>{m.text}</p>
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="bg-slate-800 border border-slate-700/80 rounded-2xl rounded-tl-xs p-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs px-1">
              <button
                type="button"
                onClick={handleAskWingmanForSuggestion}
                className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 text-[11px] font-bold transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>¿Te quedaste en blanco? Pedir sugerencia al Wingman</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Escribe tu mensaje de respuesta aquí..."
                disabled={isSending}
                className="flex-1 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                className={`p-3 rounded-xl transition-all ${
                  !inputText.trim() || isSending
                    ? "bg-slate-800 text-slate-600 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right 5 cols: Live Wingman Coach Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Feedback en Vivo del Wingman
              </h3>
            </div>

            {lastFeedback ? (
              <div className="space-y-4">
                {/* Score badge */}
                <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Calificación de tu mensaje
                    </span>
                    <span className="text-sm font-extrabold text-white">
                      {lastFeedback.verdict}
                    </span>
                  </div>
                  <div className={`text-2xl font-black font-mono px-3 py-1 rounded-xl border ${
                    lastFeedback.score >= 75
                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                      : lastFeedback.score >= 50
                        ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                        : "text-rose-400 bg-rose-500/10 border-rose-500/30"
                  }`}>
                    {lastFeedback.score}/100
                  </div>
                </div>

                {/* Critique */}
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-300">
                    Análisis táctico:
                  </span>
                  <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    {lastFeedback.critique}
                  </p>
                </div>

                {/* Wingman suggestion */}
                {lastFeedback.wingmanTip && (
                  <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 space-y-2">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Sugerencia para el próximo turno:
                    </span>
                    <p className="text-xs text-slate-200 italic font-mono select-all">
                      "{lastFeedback.wingmanTip}"
                    </p>
                    <button
                      onClick={() => setInputText(lastFeedback.wingmanTip)}
                      className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 mt-1"
                    >
                      <span>Usar esta sugerencia en mi mensaje</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Envía tu primer mensaje para ver cómo reacciona {selectedArchetype.name} y recibir tu calificación táctica.
                </p>
              </div>
            )}
          </div>

          {/* Archetype Profile Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Sobre este arquetipo:
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedArchetype.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
