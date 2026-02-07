"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Check, Copy, Sparkles } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";

interface PaymentPlan {
    title: string;
    terms: string;
    script: string;
    plan_type: string;
}

interface NegotiationSheetProps {
    open: boolean;
    onClose: () => void;
    customer: {
        name: string;
        amount_due: number;
        risk_score: number;
        spending_data: Array<{ income: number }>;
    };
}

export function NegotiationSheet({ open, onClose, customer }: NegotiationSheetProps) {
    const [plans, setPlans] = useState<PaymentPlan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    // Fetch plans when sheet opens
    const fetchPlans = async () => {
        if (plans.length > 0) return; // Already fetched

        setLoading(true);
        try {
            // Get latest income from spending data
            const latestIncome = customer.spending_data[customer.spending_data.length - 1]?.income || 100000;

            const response = await fetch(`${API_BASE_URL}/generate-plans`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    amount_due: customer.amount_due,
                    risk_score: customer.risk_score,
                    income: latestIncome
                })
            });

            const data = await response.json();
            setPlans(data.plans);
            setSelectedPlan(data.plans[0]); // Auto-select first plan
        } catch (error) {
            console.error("Failed to fetch payment plans:", error);
        } finally {
            setLoading(false);
        }
    };

    // Copy script to clipboard
    const copyScript = async () => {
        if (!selectedPlan) return;

        await navigator.clipboard.writeText(selectedPlan.script);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Trigger fetch when sheet opens
    if (open && plans.length === 0 && !loading) {
        fetchPlans();
    }

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent className="sm:max-w-[900px] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle className="text-2xl text-[#2B3674] flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-teal-600" />
                        AI Structuring Options for {customer.name}
                    </SheetTitle>
                    <SheetDescription>
                        Select a payment plan and copy the script to use in your conversation
                    </SheetDescription>
                </SheetHeader>

                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <p className="text-gray-500">Generating payment plans...</p>
                    </div>
                ) : (
                    <div className="mt-6 space-y-6">
                        {/* 3 Plan Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {plans.map((plan, index) => (
                                <Card
                                    key={index}
                                    className={`cursor-pointer transition-all ${selectedPlan?.title === plan.title
                                        ? "border-2 border-[#00BFA5] bg-teal-50"
                                        : "border-2 border-transparent hover:border-gray-300"
                                        }`}
                                    onClick={() => setSelectedPlan(plan)}
                                >
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center justify-between">
                                            {plan.title}
                                            {selectedPlan?.title === plan.title && (
                                                <div className="h-6 w-6 rounded-full bg-[#00BFA5] flex items-center justify-center">
                                                    <Check className="h-4 w-4 text-white" />
                                                </div>
                                            )}
                                        </CardTitle>
                                        <CardDescription className="text-xs uppercase tracking-wide">
                                            {plan.plan_type}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm font-medium text-[#2B3674]">{plan.terms}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {/* Agent Script Box */}
                        {selectedPlan && (
                            <div className="bg-[#1B254B] p-6 rounded-xl">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-sm font-semibold text-white uppercase tracking-wide">
                                        Agent Script
                                    </p>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-white hover:text-[#00BFA5] hover:bg-white/10"
                                        onClick={copyScript}
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="h-4 w-4 " />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4 " />
                                                Copy Script
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <p className="text-sm text-gray-200 leading-relaxed italic">
                                    "{selectedPlan.script}"
                                </p>
                            </div>
                        )}

                        {/* Action Footer */}
                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button variant="outline" onClick={onClose}>
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
