import { Heart, Brain, Wind, Droplets, AlertCircle, Lightbulb } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface EmergencyScenario {
  id: string;
  titleKey: string;
  symptomsKey: string;
  actionKey: string;
  icon: React.ReactNode;
  color: string;
}

const emergencyScenarios: EmergencyScenario[] = [
  {
    id: "heart-attack",
    titleKey: "heartAttackTitle",
    symptomsKey: "heartAttackSymptoms",
    actionKey: "heartAttackAction",
    icon: <Heart className="w-5 h-5" />,
    color: "text-destructive",
  },
  {
    id: "stroke",
    titleKey: "strokeTitle",
    symptomsKey: "strokeSymptoms",
    actionKey: "strokeAction",
    icon: <Brain className="w-5 h-5" />,
    color: "text-warning",
  },
  {
    id: "choking",
    titleKey: "chokingTitle",
    symptomsKey: "chokingSymptoms",
    actionKey: "chokingAction",
    icon: <Wind className="w-5 h-5" />,
    color: "text-primary",
  },
  {
    id: "bleeding",
    titleKey: "bleedingTitle",
    symptomsKey: "bleedingSymptoms",
    actionKey: "bleedingAction",
    icon: <Droplets className="w-5 h-5" />,
    color: "text-destructive",
  },
  {
    id: "breathing",
    titleKey: "breathingTitle",
    symptomsKey: "breathingSymptoms",
    actionKey: "breathingAction",
    icon: <AlertCircle className="w-5 h-5" />,
    color: "text-accent",
  },
];

export function EmergencyInstructions() {
  const { t, isRTL } = useLanguage();

  return (
    <div className="space-y-4" dir={isRTL ? "rtl" : "ltr"}>
      <h3 className="font-semibold text-foreground flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-destructive" />
        {t("emergencySituations")}
      </h3>
      
      <Accordion type="single" collapsible className="w-full space-y-2">
        {emergencyScenarios.map((scenario) => (
          <AccordionItem
            key={scenario.id}
            value={scenario.id}
            className="border border-border rounded-lg px-4 bg-card"
          >
            <AccordionTrigger className="hover:no-underline py-3">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-lg bg-secondary", scenario.color)}>
                  {scenario.icon}
                </div>
                <span className="font-medium text-sm text-foreground">
                  {t(scenario.titleKey as any)}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <div className="space-y-3 ps-11">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    {t("symptoms")}:
                  </p>
                  <p className="text-sm text-foreground">
                    {t(scenario.symptomsKey as any)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    {t("whatToDo")}:
                  </p>
                  <p className="text-sm text-success font-medium">
                    {t(scenario.actionKey as any)}
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
        <h4 className="font-semibold text-sm text-foreground flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-primary" />
          {t("firstAidTips")}
        </h4>
        <ul className="space-y-2">
          {["tip1", "tip2", "tip3", "tip4"].map((tipKey) => (
            <li key={tipKey} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
              {t(tipKey as any)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
