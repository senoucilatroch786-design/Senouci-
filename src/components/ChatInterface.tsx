import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, MapPin, ArrowLeft, Loader2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { EmergencyButton } from "./EmergencyButton";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  onBack: () => void;
  onFindFacilities: () => void;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-chat`;

export function ChatInterface({ onBack, onFindFacilities }: ChatInterfaceProps) {
  const { t, language, isRTL } = useLanguage();
  const { session } = useAuth();
  
  const INITIAL_MESSAGE: Message = {
    id: "welcome",
    role: "assistant",
    content: t("welcomeMessage"),
    timestamp: new Date(),
  };

  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Update initial message when language changes
  useEffect(() => {
    setMessages([{
      id: "welcome",
      role: "assistant",
      content: t("welcomeMessage"),
      timestamp: new Date(),
    }]);
  }, [language, t]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    const win = window as any;
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognitionAPI();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = language === "ar" ? "ar-SA" : "en-US";

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join("");
        setInputValue(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
    }
  }, [language]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  const speakMessage = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const cleanText = text.replace(/[*#]/g, "").replace(/\n+/g, ". ");
    synthRef.current = new SpeechSynthesisUtterance(cleanText);
    synthRef.current.rate = 1;
    synthRef.current.pitch = 1;
    synthRef.current.lang = language === "ar" ? "ar-SA" : "en-US";
    synthRef.current.onend = () => setIsSpeaking(false);
    synthRef.current.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(synthRef.current);
  }, [language]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      const apiMessages = newMessages
        .filter(m => m.id !== "welcome")
        .map(m => ({ role: m.role, content: m.content }));

      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ messages: apiMessages, language }),
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        if (resp.status === 429) {
          toast.error(language === "ar" ? "تم تجاوز حد الطلبات. حاول مرة أخرى لاحقاً." : "Rate limit exceeded. Please try again later.");
        } else if (resp.status === 402) {
          toast.error(language === "ar" ? "الخدمة غير متاحة مؤقتاً." : "Service temporarily unavailable.");
        } else {
          toast.error(errorData.error || "Failed to get response");
        }
        setIsLoading(false);
        return;
      }

      if (!resp.body) {
        throw new Error("No response body");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let assistantContent = "";
      let streamDone = false;

      // Create assistant message placeholder
      const assistantMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: new Date(),
      }]);

      while (!streamDone) {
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
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantContent += content;
              setMessages(prev => prev.map(m => 
                m.id === assistantMsgId 
                  ? { ...m, content: assistantContent }
                  : m
              ));
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      toast.error(language === "ar" ? "حدث خطأ. حاول مرة أخرى." : "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };


  return (
    <div className="min-h-screen bg-background flex flex-col safe-top safe-bottom" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border-b border-border px-4 py-3 flex items-center gap-2"
      >
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className={cn("w-5 h-5", isRTL && "rotate-180")} />
        </Button>
        <div className="flex-1">
          <h1 className="font-display font-semibold text-foreground">{t("healthAssistant")}</h1>
          <p className="text-xs text-muted-foreground">{t("aiSymptomChecker")}</p>
        </div>
        <ThemeToggle />
        <LanguageSwitcher />
        <EmergencyButton />
        <Button variant="outline" size="sm" onClick={onFindFacilities} className="gap-2 hidden sm:flex">
          <MapPin className="w-4 h-4" />
          <span>{t("findCare")}</span>
        </Button>
      </motion.header>

      {/* Messages - Add padding at bottom for fixed input bar */}
      <div className="flex-1 overflow-y-auto px-4 py-4 pb-36 space-y-4">
        <AnimatePresence mode="popLayout">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                "flex",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3",
                  message.role === "user"
                    ? "gradient-primary text-primary-foreground rounded-br-md"
                    : "bg-card shadow-soft border border-border rounded-bl-md"
                )}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {message.content}
                </p>
                {message.role === "assistant" && message.content && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 h-8 text-xs gap-1.5 -ms-2"
                    onClick={() => isSpeaking ? stopSpeaking() : speakMessage(message.content)}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        {t("stop")}
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        {t("listen")}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && messages[messages.length - 1]?.content === "" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-card shadow-soft border border-border rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">{t("analyzingSymptoms")}</span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Fixed above bottom navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-20 left-0 right-0 border-t border-border bg-card px-4 py-3 z-10"
      >
        <div className="flex items-end gap-2 max-w-screen-lg mx-auto">
          <Button
            variant={isListening ? "accent" : "outline"}
            size="icon"
            onClick={toggleListening}
            className={cn(
              "flex-shrink-0 relative",
              isListening && "animate-pulse"
            )}
          >
            {isListening ? (
              <>
                <MicOff className="w-5 h-5" />
                <span className="absolute inset-0 rounded-lg animate-pulse-ring gradient-accent opacity-50" />
              </>
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </Button>
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t("describeSymptoms")}
              className="w-full min-h-[44px] max-h-32 px-4 py-3 bg-secondary rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              rows={1}
              dir={isRTL ? "rtl" : "ltr"}
            />
          </div>
          <Button
            variant="hero"
            size="icon"
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="flex-shrink-0"
          >
            <Send className={cn("w-5 h-5", isRTL && "rotate-180")} />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          {t("emergencyNotice")}
        </p>
      </motion.div>
    </div>
  );
}
