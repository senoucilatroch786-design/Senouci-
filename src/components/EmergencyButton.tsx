import { Phone, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/i18n/LanguageContext";
import { EmergencyInstructions } from "./EmergencyInstructions";

const EMERGENCY_NUMBER = "1021";

export function EmergencyButton() {
  const { t, isRTL } = useLanguage();

  const handleCall = () => {
    window.location.href = `tel:${EMERGENCY_NUMBER}`;
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="destructive"
          size="sm"
          className="gap-2 animate-pulse"
        >
          <AlertTriangle className="w-4 h-4" />
          <span className="hidden sm:inline">{t("emergency")}</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent dir={isRTL ? "rtl" : "ltr"} className="max-w-lg max-h-[90vh]">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            {t("emergencyTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <ScrollArea className="h-[60vh] pe-4">
              <div className="space-y-4">
                <p>{t("emergencyDescription")}</p>
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 space-y-2">
                  <p className="font-semibold text-foreground">{t("emergencyInstructions")}</p>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    <li>{t("emergencyStep1")}</li>
                    <li>{t("emergencyStep2")}</li>
                    <li>{t("emergencyStep3")}</li>
                    <li>{t("emergencyStep4")}</li>
                  </ul>
                </div>
                
                <EmergencyInstructions />
              </div>
            </ScrollArea>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleCall}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2"
          >
            <Phone className="w-4 h-4" />
            {t("callAmbulance")} ({EMERGENCY_NUMBER})
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
