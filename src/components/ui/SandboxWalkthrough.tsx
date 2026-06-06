"use client";

import React, { useState } from "react";
import { useRole, UserRole } from "@/context/RoleContext";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  Sparkles,
  User,
  ArrowRight,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface StepDetail {
  step: number;
  title: string;
  role: UserRole;
  roleName: string;
  description: string;
  route: string;
}

const steps: StepDetail[] = [
  {
    step: 1,
    title: "Create RFQ",
    role: "officer",
    roleName: "Dhruv Patel (Officer)",
    description: "Go to RFQ Workspace, launch the wizard, and publish a new Request for Quotation.",
    route: "/rfqs"
  },
  {
    step: 2,
    title: "Submit Quote",
    role: "vendor",
    roleName: "Acme Industrial (Vendor)",
    description: "Switch to Acme Vendor, go to Open Bids, select your new RFQ, and submit unit prices.",
    route: "/portal/quotes"
  },
  {
    step: 3,
    title: "Compare & Recommend",
    role: "officer",
    roleName: "Dhruv Patel (Officer)",
    description: "Go back to RFQ Workspace, click 'Compare & Award', adjust scoring sliders, and click 'Recommend Selection'.",
    route: "/rfqs"
  },
  {
    step: 4,
    title: "Grant Clearance",
    role: "approver",
    roleName: "Sarah Jenkins (Approver)",
    description: "Open Approvals Inbox, inspect the recommended bid's details, write a remark, and click 'Approve'.",
    route: "/approvals"
  },
  {
    step: 5,
    title: "Sign PO Receipt",
    role: "vendor",
    roleName: "Acme Industrial (Vendor)",
    description: "Go to Purchase Orders, review the newly issued PO, click 'Sign PO Receipt' (which issues the invoice).",
    route: "/purchase-orders"
  },
  {
    step: 6,
    title: "Clear Payment",
    role: "officer",
    roleName: "Dhruv Patel (Officer)",
    description: "Go to Invoices Ledger, review the GST compliant taxes, and click 'Approve Payment Clearing' to complete the cycle!",
    route: "/invoices"
  }
];

export default function SandboxWalkthrough() {
  const { role, switchRole, activeStep, setStep, resetDemoData } = useRole();
  const [isOpen, setIsOpen] = useState(true);
  const router = useRouter();

  const currentStepDetail = steps.find((s) => s.step === activeStep) || steps[0];

  const handleStepAction = (stepDetail: StepDetail) => {
    switchRole(stepDetail.role);
    router.push(stepDetail.route);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-[350px] w-full font-sans select-none">
      <div className="bg-card/90 dark:bg-card/85 backdrop-blur-md border border-border shadow-2xl rounded-2xl overflow-hidden transition-all duration-300">
        
        {/* Header Toggle bar */}
        <div 
          onClick={() => setIsOpen(!isOpen)}
          className="bg-primary/5 dark:bg-accent/15 px-4 py-3.5 border-b border-border flex items-center justify-between cursor-pointer hover:bg-primary/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-primary dark:text-secondary animate-spin-slow" />
            <div>
              <h4 className="font-bold text-xs text-foreground font-display flex items-center gap-1">
                Walkthrough Sourcing Guide <Sparkles className="w-3.5 h-3.5 text-secondary fill-secondary/15 animate-pulse" />
              </h4>
              <p className="text-[9px] text-muted-foreground font-medium uppercase mt-0.5">
                Step {activeStep} of 6: {currentStepDetail.title}
              </p>
            </div>
          </div>
          <button className="text-muted-foreground hover:text-foreground">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        {/* Collapsible content */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 space-y-4">
                
                {/* Active step details card */}
                <div className="p-3 bg-primary/5 dark:bg-[#1a352d]/45 border border-primary/20 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-primary dark:text-secondary">
                      Active Guide Persona
                    </span>
                    <span className="text-[10px] font-bold text-foreground bg-primary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <User className="w-3 h-3 text-primary" /> {currentStepDetail.roleName}
                    </span>
                  </div>
                  <p className="text-xs text-foreground font-semibold leading-snug">
                    {currentStepDetail.description}
                  </p>
                  
                  {/* Step Action Button */}
                  <Button
                    size="sm"
                    onClick={() => handleStepAction(currentStepDetail)}
                    className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold text-xs py-1.5 h-8 rounded-lg shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {role === currentStepDetail.role ? (
                      <>
                        Take Me There <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Switch Role & Start Step <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </Button>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Workflow Checklist Progress
                  </span>
                  <div className="grid grid-cols-6 gap-1 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    {steps.map((s) => {
                      const isCompleted = s.step < activeStep;
                      const isActive = s.step === activeStep;
                      return (
                        <div
                          key={s.step}
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCompleted
                              ? "bg-emerald-500"
                              : isActive
                              ? "bg-primary dark:bg-secondary animate-pulse"
                              : "bg-border/60"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Step Checklist list */}
                <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                  {steps.map((s) => {
                    const isCompleted = s.step < activeStep;
                    const isActive = s.step === activeStep;
                    return (
                      <div
                        key={s.step}
                        onClick={() => setStep(s.step)}
                        className={`flex items-center gap-2 px-2 py-1 rounded-lg text-xs cursor-pointer transition-colors ${
                          isActive
                            ? "bg-primary/10 border border-primary/20 font-semibold text-foreground"
                            : "hover:bg-muted text-muted-foreground"
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            isCompleted
                              ? "text-emerald-500 fill-emerald-500/10"
                              : isActive
                              ? "text-primary animate-pulse"
                              : "text-muted-foreground/40"
                          }`}
                        />
                        <span className="truncate flex-1">{s.step}. {s.title}</span>
                        {isActive && (
                          <span className="text-[8px] bg-primary/20 text-primary px-1.5 rounded uppercase font-bold">
                            Active
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Footer Controls */}
                <div className="pt-2 border-t border-border flex justify-between items-center text-[10px]">
                  <button
                    onClick={resetDemoData}
                    className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 font-semibold"
                  >
                    <RefreshCw className="w-3 h-3" /> Reset Walkthrough
                  </button>
                  <span className="text-muted-foreground/60 font-medium flex items-center gap-0.5">
                    <HelpCircle className="w-3 h-3" /> demo sandbox
                  </span>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
