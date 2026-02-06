
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertTriangle, ShieldCheck, Phone, CheckCircle, IndianRupee, Clock, Activity, HelpingHand, HandCoins, CalendarClock } from "lucide-react";

interface RawMetrics {
    days_overdue: number;
    missed_payments: number;
    amount_due: number;
    response_rate: number;
    calls_made: number;
    last_payment_amount: number;
    estimated_annual_income: number;
}

interface CustomerProfile {
    id: number;
    customer_name: string;
    risk_score: number;
    risk_category: string;
    risk_explanation: string;
    recommended_action: string;
    intent_type: string;
    raw_metrics: RawMetrics;
}

interface CapacityAnalysis {
    estimated_monthly_capacity: number;
    capacity_band: string;
}

interface PaymentPlan {
    plan_name: string;
    details: string;
    rationale: string;
}

interface PaymentPlansResponse {
    eligible: boolean;
    capacity_analysis?: CapacityAnalysis;
    plans?: PaymentPlan[];
}

export default function CustomerProfilePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [customer, setCustomer] = useState<CustomerProfile | null>(null);
    const [paymentPlans, setPaymentPlans] = useState<PaymentPlansResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                // Fetch Customer Profile
                const profileRes = await fetch(`http://localhost:8000/api/customers/${id}`);
                if (!profileRes.ok) throw new Error("Customer not found or API error");
                const profileData = await profileRes.json();
                setCustomer(profileData);

                // Fetch Payment Plans (Separate call to avoid blocking main content)
                const plansRes = await fetch(`http://localhost:8000/api/customers/${id}/payment-plans`);
                if (plansRes.ok) {
                    const plansData = await plansRes.json();
                    setPaymentPlans(plansData);
                }

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return <div className="flex h-screen items-center justify-center">Loading profile...</div>;
    }

    if (error || !customer) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-4">
                <p className="text-red-500">Error: {error}</p>
                <Button onClick={() => router.push("/dashboard")}>Return to Dashboard</Button>
            </div>
        );
    }

    // Helper for formatting INR
    const formatINR = (amount: number) => {
        return amount.toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        });
    };

    const getRiskBadgeColor = (category: string) => {
        switch (category) {
            case "High Risk": return "bg-red-600 hover:bg-red-700";
            case "Medium Risk": return "bg-yellow-500 hover:bg-yellow-600";
            case "Low Risk": return "bg-green-600 hover:bg-green-700";
            default: return "bg-gray-500";
        }
    };

    const getIntentBadge = (intent: string) => {
        if (intent === "Intent") {
            return <Badge variant="destructive">Won't Pay</Badge>;
        }
        return <Badge className="bg-orange-500 text-white hover:bg-orange-600">Can't Pay (Ability)</Badge>;
    };

    return (
        <div className="space-y-6 pb-12">
            {/* Header / Nav */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        {customer.customer_name}
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm text-gray-500">Customer ID: #{customer.id}</p>
                        {getIntentBadge(customer.intent_type)}
                    </div>
                </div>
                <div className="ml-auto">
                    <Badge className={`text-lg px-4 py-1 text-white ${getRiskBadgeColor(customer.risk_category)}`}>
                        {customer.risk_category}
                    </Badge>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                {/* 1. Risk Score Card (Primary) */}
                <Card className="col-span-1 lg:col-span-1 border-t-4 border-t-cyan-500 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-cyan-500" />
                            AI Risk Score
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-2">
                        <div className="relative flex items-center justify-center">
                            {/* Simple circular indicator mock */}
                            <div className={`flex h-24 w-24 items-center justify-center rounded-full border-8 ${customer.risk_score > 60 ? 'border-red-500 text-red-600' :
                                    customer.risk_score > 30 ? 'border-yellow-500 text-yellow-600' : 'border-green-500 text-green-600'
                                }`}>
                                <span className="text-3xl font-bold">{customer.risk_score}</span>
                            </div>
                        </div>
                        <p className="mt-4 text-center text-sm font-medium text-gray-500">
                            Probability of Non-Payment
                        </p>
                    </CardContent>
                </Card>

                {/* 2. Explainable AI Insights */}
                <Card className="col-span-1 lg:col-span-2 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-purple-500" />
                            Risk Explanation
                        </CardTitle>
                        <CardDescription>Why did the AI assign this score?</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <p className="text-lg font-medium leading-relaxed text-gray-800 dark:text-gray-200">
                                {customer.risk_explanation}
                            </p>
                        </div>

                        <div className="mt-4 flex flex-col gap-2">
                            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                                Recommended Action
                            </p>
                            <div className="flex items-center gap-3 rounded-md border border-l-4 border-l-blue-500 border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-950">
                                <Phone className="h-5 w-5 text-blue-500" />
                                <span className="font-semibold text-gray-900 dark:text-white">
                                    {customer.recommended_action}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* 3. Raw Metrics Grid (Row 2) */}
                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-gray-500">Amount Due</CardTitle>
                            <IndianRupee className="h-4 w-4 text-gray-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {formatINR(customer.raw_metrics.amount_due)}
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-gray-500">Days Overdue</CardTitle>
                            <Clock className="h-4 w-4 text-gray-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${customer.raw_metrics.days_overdue > 90 ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                            {customer.raw_metrics.days_overdue} days
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-gray-500">Response Rate</CardTitle>
                            <CheckCircle className="h-4 w-4 text-gray-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {(customer.raw_metrics.response_rate * 100).toFixed(0)}%
                        </div>
                        <p className="text-xs text-gray-500">{customer.raw_metrics.calls_made} calls made</p>
                    </CardContent>
                </Card>
            </div>

            {/* Payment Restructuring Assistant (Conditional) */}
            {paymentPlans?.eligible && (
                <div className="mt-8 border-t pt-8">
                    <div className="flex items-center gap-3 mb-6">
                        <HelpingHand className="h-8 w-8 text-indigo-600" />
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Restructuring Assistant</h2>
                            <p className="text-gray-500">AI-suggested options based on borrower capacity</p>
                        </div>
                    </div>

                    {/* Capacity Summary */}
                    <div className="mb-6 p-4 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-indigo-800 font-medium">Estimated Monthly Capacity</p>
                            <p className="text-2xl font-bold text-indigo-900">
                                {formatINR(paymentPlans.capacity_analysis?.estimated_monthly_capacity || 0)}
                            </p>
                        </div>
                        <Badge className="bg-indigo-600 text-white">
                            Capacity Band: {paymentPlans.capacity_analysis?.capacity_band}
                        </Badge>
                    </div>

                    {/* Plans Grid */}
                    <div className="grid gap-6 md:grid-cols-3">
                        {paymentPlans.plans?.map((plan, i) => (
                            <Card key={i} className="border-t-4 border-t-indigo-500 hover:shadow-lg transition-shadow cursor-pointer">
                                <CardHeader>
                                    <CardTitle className="text-lg text-indigo-700">{plan.plan_name}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="p-3 bg-gray-50 rounded-md font-semibold text-gray-900 border border-gray-200">
                                        {plan.details}
                                    </div>
                                    <div className="text-sm text-gray-600 italic flex gap-2">
                                        <div className="min-w-1 h-full bg-gray-300 rounded-full"></div>
                                        "{plan.rationale}"
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <p className="mt-4 text-xs text-center text-gray-400">
                        * Suggested options for agent consideration. Final decision rests with the agent.
                    </p>
                </div>
            )}

            {!paymentPlans?.eligible && (
                <div className="mt-8 border-t pt-8 opacity-60">
                    <p className="text-center text-gray-400 text-sm">Restructuring not recommended for this borrower (Intent Issue or Low Risk).</p>
                </div>
            )}

            {/* Additional Info Section */}
            <div className="grid gap-6 md:grid-cols-2 mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Financial Capacity</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-gray-500">Annual Income</span>
                            <span className="font-medium">{formatINR(customer.raw_metrics.estimated_annual_income)}</span>
                        </div>
                        <div className="flex justify-between pt-2">
                            <span className="text-gray-500">Last Payment</span>
                            <span className="font-medium">{formatINR(customer.raw_metrics.last_payment_amount)}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Payment History</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-gray-500">Missed Payments</span>
                            <span className={`font-medium ${customer.raw_metrics.missed_payments > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {customer.raw_metrics.missed_payments}
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
