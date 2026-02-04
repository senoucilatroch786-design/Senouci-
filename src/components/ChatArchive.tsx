import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Archive, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  session_id: string;
  title: string;
  messages: unknown;
  created_at: string;
  updated_at: string;
}

interface ChatArchiveProps {
  currentMessages: Message[];
  currentSessionId: string;
  onLoadChat: (messages: Message[], sessionId: string) => void;
  onNewChat: () => void;
}

export function ChatArchive({ 
  currentMessages, 
  currentSessionId, 
  onLoadChat, 
  onNewChat 
}: ChatArchiveProps) {
  const { t, isRTL } = useLanguage();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchSessions = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("chat_history")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching chat sessions:", error);
      return;
    }

    setSessions(data as ChatSession[]);
  };

  useEffect(() => {
    if (isOpen) {
      fetchSessions();
    }
  }, [isOpen]);

  const saveCurrentChat = async () => {
    if (!user) {
      toast.error(t("pleaseLogin"));
      return;
    }
    
    if (currentMessages.length <= 1) {
      toast.error(t("noMessagesToSave"));
      return;
    }

    const title = currentMessages.find(m => m.role === "user")?.content.slice(0, 50) || "New Chat";
    
    // Check if session exists
    const { data: existing } = await supabase
      .from("chat_history")
      .select("id")
      .eq("session_id", currentSessionId)
      .eq("user_id", user.id)
      .single();

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from("chat_history")
        .update({
          messages: currentMessages as any,
          title,
        })
        .eq("session_id", currentSessionId)
        .eq("user_id", user.id);

      if (error) {
        toast.error(t("errorSavingChat"));
        return;
      }
    } else {
      // Insert new with user_id
      const { error } = await supabase
        .from("chat_history")
        .insert({
          session_id: currentSessionId,
          messages: currentMessages as any,
          title,
          user_id: user.id,
        });

      if (error) {
        toast.error(t("errorSavingChat"));
        return;
      }
    }

    toast.success(t("chatSaved"));
    fetchSessions();
  };

  const deleteSession = async (id: string) => {
    const { error } = await supabase
      .from("chat_history")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error(t("errorDeletingChat"));
      return;
    }

    toast.success(t("chatDeleted"));
    fetchSessions();
  };

  const loadSession = (session: ChatSession) => {
    const rawMessages = session.messages as any[];
    const messages: Message[] = rawMessages.map((m: any) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: new Date(m.timestamp),
    }));
    onLoadChat(messages, session.session_id);
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Archive className="w-4 h-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side={isRTL ? "left" : "right"} className="w-80">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Archive className="w-5 h-5" />
            {t("chatHistory")}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-3">
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 gap-2"
              onClick={saveCurrentChat}
            >
              <Archive className="w-4 h-4" />
              {t("saveChat")}
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              className="flex-1 gap-2"
              onClick={() => {
                onNewChat();
                setIsOpen(false);
              }}
            >
              <Plus className="w-4 h-4" />
              {t("newChat")}
            </Button>
          </div>

          <ScrollArea className="h-[calc(100vh-200px)]">
            <AnimatePresence>
              {sessions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8 text-sm">
                  {t("noArchivedChats")}
                </p>
              ) : (
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="bg-secondary rounded-lg p-3 cursor-pointer hover:bg-secondary/80 transition-colors"
                      onClick={() => loadSession(session)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {session.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(session.updated_at), "MMM d, yyyy HH:mm")}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSession(session.id);
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
