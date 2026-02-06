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

    const fetchPlans = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("http://localhost:8000/generate-plans", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    amount_due: amountDue,
                    risk_score: riskScore,
                    income: income,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to generate payment plans");
            }

            const data = await response.json();
            setPlans(data.plans);
            setSelectedPlan(data.plans[0]); // Auto-select first plan
        } catch (err) {
            setError("Unable to generate plans. Please ensure the backend is running.");
            console.error(err);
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

    const getPlanBorder = (planType: string) => {
        switch (planType) {
            case "settlement":
                return "border-green-500 hover:border-green-600";
            case "installment":
                return "border-blue-500 hover:border-blue-600";
            case "deferral":
                return "border-orange-500 hover:border-orange-600";
            default:
                return "border-gray-300";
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
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-brand-teal hover:bg-brand-teal/10"
                >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Negotiation Assist
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl text-brand-navy dark:text-white">
                        AI Structuring Options for {customerName}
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
                        <div className="grid gap-4 md:grid-cols-3">
                            {plans.map((plan, index) => (
                                <Card
                                    key={index}
                                    className={`cursor-pointer border-2 transition-all ${getPlanBorder(
                                        plan.plan_type
                                    )} ${selectedPlan?.plan_type === plan.plan_type
                                            ? "ring-2 ring-offset-2 ring-brand-teal"
                                            : ""
                                        }`}
                                    onClick={() => setSelectedPlan(plan)}
                                >
                                    <CardHeader>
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
                                    <CardContent>
                                        <p className="text-sm text-gray-600 dark:text-gray-300">
                                            {plan.terms}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {/* Script Box */}
                        {selectedPlan && (
                            <div className="rounded-lg border-2 border-brand-teal/20 bg-brand-teal/5 p-6">
                                <div className="mb-3 flex items-center justify-between">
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
                                <div className="rounded-md bg-white dark:bg-gray-800 p-4 font-mono text-sm leading-relaxed text-gray-700 dark:text-gray-200">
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
