import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, X, Volume2, Loader2, VolumeX, RotateCcw, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface VoiceChatProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

type VoiceState = "idle" | "listening" | "processing" | "speaking";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-chat`;

export function VoiceChat({ isOpen, onClose }: VoiceChatProps) {
  const { t, language, isRTL } = useLanguage();
  const { session } = useAuth();
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [isPushToTalk, setIsPushToTalk] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isMountedRef = useRef(true);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Clear silence timeout
  const clearSilenceTimeout = useCallback(() => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    if (!isOpen) return;
    
    isMountedRef.current = true;
    
    const win = window as any;
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognitionAPI();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = language === "ar" ? "ar-SA" : "en-US";

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = "";
        let interim = "";
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          } else {
            interim += result[0].transcript;
          }
        }
        
        if (finalTranscript) {
          setTranscript(prev => prev + finalTranscript);
          setInterimTranscript("");
          
          // Reset silence timer when we get final results
          clearSilenceTimeout();
          if (!isPushToTalk) {
            silenceTimeoutRef.current = setTimeout(() => {
              if (isMountedRef.current && recognitionRef.current) {
                recognitionRef.current.stop();
              }
            }, 2000); // 2 seconds of silence triggers processing
          }
        } else {
          setInterimTranscript(interim);
        }
      };

      recognitionRef.current.onend = () => {
        clearSilenceTimeout();
        if (isMountedRef.current && voiceState === "listening") {
          // Process the accumulated transcript
          const currentTranscript = transcript + interimTranscript;
          if (currentTranscript.trim()) {
            processTranscript(currentTranscript.trim());
          } else {
            setVoiceState("idle");
          }
        }
      };

      recognitionRef.current.onerror = (event: Event & { error?: string }) => {
        console.error("Speech recognition error:", event.error);
        clearSilenceTimeout();
        if (isMountedRef.current) {
          if (event.error === "not-allowed") {
            toast.error(t("microphonePermissionDenied"));
          }
          setVoiceState("idle");
        }
      };
    }

    return () => {
      isMountedRef.current = false;
      clearSilenceTimeout();
    };
  }, [isOpen, language, voiceState, transcript, interimTranscript, isPushToTalk, clearSilenceTimeout, t]);

  // Process transcript and get AI response
  const processTranscript = useCallback(async (text: string) => {
    if (!text.trim()) {
      setVoiceState("idle");
      return;
    }

    setVoiceState("processing");
    setTranscript("");
    setInterimTranscript("");

    // Add user message to history
    const updatedHistory = [...conversationHistory, { role: "user" as const, content: text }];
    setConversationHistory(updatedHistory);

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ 
          messages: updatedHistory,
          language 
        }),
      });

      if (!resp.ok) {
        if (resp.status === 429) {
          toast.error(t("rateLimitError"));
          setVoiceState("idle");
          return;
        }
        throw new Error("Failed to get AI response");
      }

      if (!resp.body) {
        throw new Error("No response body");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let aiResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              aiResponse += content;
              setResponse(aiResponse);
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Add AI response to history
      setConversationHistory(prev => [...prev, { role: "assistant", content: aiResponse }]);
      
      // Speak the response
      speakResponse(aiResponse);
    } catch (error) {
      console.error("Voice chat error:", error);
      toast.error(t("voiceChatError"));
      setVoiceState("idle");
    }
  }, [conversationHistory, language, t]);

  const speakResponse = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) {
      setVoiceState("idle");
      return;
    }

    window.speechSynthesis.cancel();
    
    // Clean the text for better speech
    const cleanText = text
      .replace(/[*#]/g, "")
      .replace(/\n+/g, ". ")
      .replace(/\s+/g, " ")
      .trim();
    
    synthRef.current = new SpeechSynthesisUtterance(cleanText);
    synthRef.current.rate = 0.95;
    synthRef.current.pitch = 1;
    synthRef.current.volume = 1;
    synthRef.current.lang = language === "ar" ? "ar-SA" : "en-US";
    
    // Try to select a good voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.lang.startsWith(language === "ar" ? "ar" : "en") && 
      (v.name.includes("Natural") || v.name.includes("Neural") || v.localService)
    );
    if (preferredVoice) {
      synthRef.current.voice = preferredVoice;
    }
    
    synthRef.current.onstart = () => {
      setVoiceState("speaking");
    };
    
    synthRef.current.onend = () => {
      if (isMountedRef.current) {
        setVoiceState("idle");
      }
    };
    
    synthRef.current.onerror = () => {
      if (isMountedRef.current) {
        setVoiceState("idle");
      }
    };

    setVoiceState("speaking");
    window.speechSynthesis.speak(synthRef.current);
  }, [language]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      toast.error(t("speechNotSupported"));
      return;
    }
    
    setTranscript("");
    setInterimTranscript("");
    setResponse("");
    setVoiceState("listening");
    
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error("Failed to start recognition:", e);
      setVoiceState("idle");
    }
  }, [t]);

  const stopListening = useCallback(() => {
    clearSilenceTimeout();
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, [clearSilenceTimeout]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setVoiceState("idle");
  }, []);

  const handleClose = useCallback(() => {
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
    clearSilenceTimeout();
    setVoiceState("idle");
    setTranscript("");
    setInterimTranscript("");
    setResponse("");
    onClose();
  }, [onClose, clearSilenceTimeout]);

  const resetConversation = useCallback(() => {
    setConversationHistory([]);
    setTranscript("");
    setInterimTranscript("");
    setResponse("");
    setVoiceState("idle");
    window.speechSynthesis.cancel();
    toast.success(t("conversationReset"));
  }, [t]);

  // Push-to-talk handlers
  const handlePushStart = useCallback(() => {
    if (!isPushToTalk) return;
    setIsHolding(true);
    startListening();
  }, [isPushToTalk, startListening]);

  const handlePushEnd = useCallback(() => {
    if (!isPushToTalk) return;
    setIsHolding(false);
    stopListening();
  }, [isPushToTalk, stopListening]);

  const getStateMessage = () => {
    switch (voiceState) {
      case "listening":
        return isPushToTalk ? t("releaseToSend") : t("listeningForSpeech");
      case "processing":
        return t("processingVoice");
      case "speaking":
        return t("speakingResponse");
      default:
        return isPushToTalk ? t("holdToSpeak") : t("tapToSpeak");
    }
  };

  const displayTranscript = transcript + interimTranscript;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm safe-top safe-bottom"
          dir={isRTL ? "rtl" : "ltr"}
        >
          <div className="h-full flex flex-col items-center justify-center p-6">
            {/* Header buttons */}
            <div className="absolute top-4 start-4 end-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPushToTalk(!isPushToTalk)}
                  className={cn(
                    "gap-2",
                    isPushToTalk && "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  <Hand className="w-4 h-4" />
                  <span className="hidden sm:inline">{isPushToTalk ? t("pushToTalkOn") : t("pushToTalkOff")}</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetConversation}
                  className="gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("reset")}</span>
                </Button>
                {voiceState === "speaking" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={stopSpeaking}
                    className="gap-2"
                  >
                    <VolumeX className="w-4 h-4" />
                    <span>{t("stopTalking")}</span>
                  </Button>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <X className="w-6 h-6" />
              </Button>
            </div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-2xl font-bold text-foreground mb-2"
            >
              {t("voiceAssistant")}
            </motion.h2>
            
            {/* Conversation count */}
            {conversationHistory.length > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-muted-foreground mb-6"
              >
                {conversationHistory.length} {t("messagesInConversation")}
              </motion.p>
            )}

            {/* Microphone Button */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="relative mb-8"
            >
              {/* Pulse rings */}
              {voiceState === "listening" && (
                <>
                  <motion.div
                    className="absolute inset-0 rounded-full gradient-primary"
                    animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full gradient-primary"
                    animate={{ scale: [1, 1.6], opacity: [0.3, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                  />
                </>
              )}

              {voiceState === "speaking" && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-success"
                  animate={{ scale: [1, 1.3], opacity: [0.4, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}

              {voiceState === "processing" && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-warning"
                  animate={{ scale: [1, 1.2], opacity: [0.3, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              )}

              <Button
                variant={voiceState === "listening" ? "accent" : voiceState === "speaking" ? "success" : "voice"}
                size="iconXl"
                onClick={() => {
                  if (!isPushToTalk) {
                    if (voiceState === "idle") startListening();
                    else if (voiceState === "listening") stopListening();
                    else if (voiceState === "speaking") stopSpeaking();
                  }
                }}
                onMouseDown={handlePushStart}
                onMouseUp={handlePushEnd}
                onMouseLeave={handlePushEnd}
                onTouchStart={handlePushStart}
                onTouchEnd={handlePushEnd}
                className={cn(
                  "w-24 h-24 rounded-full relative z-10 transition-transform",
                  voiceState === "processing" && "opacity-80",
                  isHolding && "scale-110"
                )}
                disabled={voiceState === "processing"}
              >
                {voiceState === "processing" ? (
                  <Loader2 className="w-10 h-10 animate-spin" />
                ) : voiceState === "speaking" ? (
                  <Volume2 className="w-10 h-10" />
                ) : voiceState === "listening" ? (
                  <MicOff className="w-10 h-10" />
                ) : (
                  <Mic className="w-10 h-10" />
                )}
              </Button>
            </motion.div>

            {/* State message */}
            <motion.p
              key={voiceState + isPushToTalk}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-muted-foreground text-center mb-6"
            >
              {getStateMessage()}
            </motion.p>

            {/* Transcript (live) */}
            <AnimatePresence mode="wait">
              {displayTranscript && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full max-w-sm mb-4"
                >
                  <div className="gradient-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3">
                    <p className="text-sm font-medium mb-1">{t("youSaid")}</p>
                    <p className="text-sm">
                      {transcript}
                      {interimTranscript && (
                        <span className="opacity-70">{interimTranscript}</span>
                      )}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Response */}
            <AnimatePresence mode="wait">
              {response && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full max-w-sm max-h-48 overflow-y-auto"
                >
                <div className="bg-card shadow-soft border border-border rounded-2xl rounded-bl-md px-4 py-3">
                    <p className="text-sm font-medium text-primary mb-1">{t("aiResponse")}</p>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{response}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Instructions */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="absolute bottom-8 text-xs text-muted-foreground text-center max-w-xs px-4"
            >
              {isPushToTalk ? t("pushToTalkInstructions") : t("voiceInstructions")}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
