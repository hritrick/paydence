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
        // Remove ₹, commas, %, and other non-numeric characters except decimal point
        const cleaned = String(value).replace(/[₹,\s%]/g, "");
        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
    };

    const fetchPlans = async () => {
        setLoading(true);
        setError("");

        try {
            // Use environment variable for API URL with fallback
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

            // Sanitize inputs before sending
            const sanitizedData = {
                amount_due: sanitizeNumericInput(amountDue),
                risk_score: sanitizeNumericInput(riskScore),
                income: sanitizeNumericInput(income),
            };

            console.log("Sending request to:", `${API_URL}/generate-plans`);
            console.log("Request data:", sanitizedData);

            const response = await fetch(`${API_URL}/generate-plans`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(sanitizedData),
            });

            console.log("Response status:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error("API Error Response:", errorText);
                throw new Error(`Failed to generate payment plans: ${response.status}`);
            }

            const data = await response.json();
            console.log("Response data:", data);

            if (!data.plans || data.plans.length === 0) {
                throw new Error("No plans returned from API");
            }

            setPlans(data.plans);
            setSelectedPlan(data.plans[0]); // Auto-select first plan
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";
            setError("Unable to generate plans. Please ensure the backend is running.");
            console.error("API Error:", errorMessage);
            console.error("Full error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (isOpen && plans.length === 0) {
            fetchPlans();
        }
        if (!isOpen) {
            // Reset state when closing
            setCopied(false);
        }
    };

    const copyToClipboard = async () => {
        if (selectedPlan) {
            await navigator.clipboard.writeText(selectedPlan.script);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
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
                return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
            case "installment":
                return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
            case "deferral":
                return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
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
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-brand-teal hover:bg-brand-teal/10"
                            >
                                <Sparkles className="h-4 w-4" />
                            </Button>
                        </DialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Negotiation Assist</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl text-brand-navy dark:text-white">
                        AI Payment Plans for {customerName}
                    </DialogTitle>
                    <DialogDescription>
                        Choose a payment plan strategy and copy the script to guide your
                        conversation
                    </DialogDescription>
                </DialogHeader>

                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-brand-teal" />
                        <span className="ml-3 text-gray-600">Generating payment plans...</span>
                    </div>
                )}

                {error && (
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {!loading && !error && plans.length > 0 && (
                    <div className="space-y-6">
                        {/* Plan Cards Grid */}
                        <div className="grid gap-6 md:grid-cols-3">
                            {plans.map((plan, index) => {
                                const isSelected = selectedPlan?.plan_type === plan.plan_type;
                                return (
                                    <Card
                                        key={index}
                                        className={`cursor-pointer border-2 transition-all p-6 ${getPlanBorder(
                                            plan.plan_type,
                                            isSelected
                                        )}`}
                                        onClick={() => setSelectedPlan(plan)}
                                    >
                                        <CardHeader className="p-0 mb-4">
                                            <div className="flex items-start justify-between">
                                                <CardTitle className="text-lg">
                                                    {plan.title}
                                                </CardTitle>
                                                <span
                                                    className={`rounded-full px-2 py-1 text-xs font-medium ${getPlanBadge(
                                                        plan.plan_type
                                                    )}`}
                                                >
                                                    {plan.plan_type}
                                                </span>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-0">
                                            <p className="text-lg font-bold text-brand-navy dark:text-white leading-relaxed">
                                                {plan.terms}
                                            </p>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>

                        {/* Script Box */}
                        {selectedPlan && (
                            <div className="rounded-lg border-2 border-brand-teal/20 bg-brand-teal/5 p-8">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-brand-navy dark:text-white">
                                        Agent Script
                                    </h3>
                                    <Button
                                        onClick={copyToClipboard}
                                        variant="outline"
                                        size="sm"
                                        className="gap-2"
                                    >
                                        {copied ? (
                                            <>
                                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4" />
                                                Copy to Clipboard
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <div className="rounded-md bg-white dark:bg-gray-800 p-6 text-base leading-relaxed text-gray-700 dark:text-gray-200">
                                    {selectedPlan.script}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
