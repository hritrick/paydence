"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Sparkles, Copy, CheckCircle2, Loader2 } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface PaymentPlan {
    title: string;
    terms: string;
    script: string;
    plan_type: string;
}

interface NegotiationModalProps {
    customerName: string;
    amountDue: number;
    riskScore: number;
    income: number;
}

export function NegotiationModal({
    customerName,
    amountDue,
    riskScore,
    income,
}: NegotiationModalProps) {
    const [plans, setPlans] = useState<PaymentPlan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [open, setOpen] = useState(false);

    // Helper function to sanitize numeric inputs
    const sanitizeNumericInput = (value: number | string): number => {
        if (typeof value === "number") return value;
        const cleaned = String(value).replace(/[₹,\s%]/g, "");
        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
    };

    const fetchPlans = async () => {
        setLoading(true);
        setError("");

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

            const sanitizedData = {
                amount_due: sanitizeNumericInput(amountDue),
                risk_score: sanitizeNumericInput(riskScore),
                income: sanitizeNumericInput(income),
            };

            const response = await fetch(`${API_URL}/generate-plans`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(sanitizedData),
            });

            if (!response.ok) {
                throw new Error(`Failed to generate payment plans: ${response.status}`);
            }

            const data = await response.json();

            if (!data.plans || data.plans.length === 0) {
                throw new Error("No plans returned from API");
            }

            setPlans(data.plans);
            setSelectedPlan(data.plans[0]); // Auto-select first plan
        } catch (err: any) {
            console.error("Plan generation error:", err);
            setError("Failed to generate plans. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (isOpen && plans.length === 0) {
            fetchPlans();
        }
    };

    const copyToClipboard = async () => {
        if (selectedPlan) {
            try {
                await navigator.clipboard.writeText(selectedPlan.script);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err) {
                console.error("Failed to copy script:", err);
            }
        }
    };

    const getPlanBorder = (planType: string, isSelected: boolean) => {
        if (isSelected) {
            return "border-brand-teal bg-brand-teal/5 ring-2 ring-brand-teal";
        }
        switch (planType) {
            case "settlement":
                return "border-green-200 hover:border-green-400";
            case "installment":
                return "border-blue-200 hover:border-blue-400";
            case "deferral":
                return "border-orange-200 hover:border-orange-400";
            default:
                return "border-gray-200 hover:border-gray-300";
        }
    };

    const getPlanBadge = (planType: string) => {
        switch (planType) {
            case "settlement":
                return "bg-green-100 text-green-700";
            case "installment":
                return "bg-blue-100 text-blue-700";
            case "deferral":
                return "bg-orange-100 text-orange-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DialogTrigger asChild>
                            <Button className="bg-[#00BFA5] hover:bg-[#00A693] text-white">
                                <Sparkles className="h-4 w-4" />
                                Negotiation Assist
                            </Button>
                        </DialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Negotiation Assist</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>

            <DialogContent className="sm:max-w-4xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-[#2B3674] flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-[#00BFA5]" />
                        AI Structuring Options for {customerName}
                    </DialogTitle>
                    <DialogDescription>
                        Select a payment plan strategy and copy the script to guide your conversation
                    </DialogDescription>
                </DialogHeader>

                {loading && (
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <Loader2 className="h-12 w-12 animate-spin text-[#00BFA5]" />
                        <p className="text-[#A3AED0]">Analyzing financial profile...</p>
                    </div>
                )}

                {error && (
                    <Alert variant="destructive" className="mb-4">
                        <AlertDescription className="flex items-center justify-between">
                            {error}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={fetchPlans}
                                className="ml-4 border-red-200 hover:bg-red-100"
                            >
                                Retry
                            </Button>
                        </AlertDescription>
                    </Alert>
                )}

                {!loading && !error && plans.length > 0 && (
                    <div className="space-y-6 mt-4">
                        {/* Plan Cards Stack (Rows) */}
                        <div className="flex flex-col gap-4">
                            {plans.map((plan, index) => {
                                const isSelected = selectedPlan?.plan_type === plan.plan_type;
                                return (
                                    <div
                                        key={index}
                                        onClick={() => setSelectedPlan(plan)}
                                        className={`
                                            cursor-pointer rounded-xl border-2 transition-all p-6 flex items-center justify-between
                                            ${getPlanBorder(plan.plan_type, isSelected)}
                                        `}
                                    >
                                        {/* Left Side: Title & Badge */}
                                        <div className="flex items-center gap-4">
                                            <div className="rounded-full bg-white p-2 shadow-sm">
                                                <CheckCircle2 className={`h-6 w-6 ${isSelected ? 'text-[#00BFA5]' : 'text-gray-300'}`} />
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-bold text-[#2B3674]">{plan.title}</h4>
                                                <span
                                                    className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${getPlanBadge(
                                                        plan.plan_type
                                                    )}`}
                                                >
                                                    {plan.plan_type.replace('_', ' ').toUpperCase()}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Right Side: Terms/Amount */}
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-[#2B3674]">
                                                {plan.terms}
                                            </p>
                                            <p className="text-sm text-gray-500 font-medium">
                                                Plan Terms
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Script Box */}
                        {selectedPlan && (
                            <div className="rounded-xl border-2 border-[#00BFA5]/20 bg-slate-50 p-6">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-bold text-[#2B3674]">
                                        Agent Script
                                    </h3>
                                    <Button
                                        onClick={copyToClipboard}
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 hover:bg-white hover:text-[#00BFA5] hover:border-[#00BFA5]"
                                    >
                                        {copied ? (
                                            <>
                                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4" />
                                                Copy Script
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <div className="rounded-lg bg-white border border-slate-200 p-6 text-base leading-relaxed text-slate-700 font-medium shadow-sm min-h-[120px]">
                                    "{selectedPlan.script}"
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
