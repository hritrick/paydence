"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IndianRupee, AlertTriangle, Loader2 } from "lucide-react";
import ROIImpactSection from "@/components/roi-impact";

// Dummy Indian customer data with INR values
const dummyCustomers = [
    {
        id: 1,
        name: "Rahul Sharma",
        days_overdue: 120,
        amount_due: 350000,
        calls_made: 15,
        last_payment_amount: 50000,
        estimated_annual_income: 800000,
    },
    {
        id: 2,
        name: "Priya Patel",
        days_overdue: 45,
        amount_due: 108000,
        calls_made: 5,
        last_payment_amount: 72000,
        estimated_annual_income: 1200000,
    },
    {
        id: 3,
        name: "Amit Verma",
        days_overdue: 15,
        amount_due: 45000,
        calls_made: 2,
        last_payment_amount: 225000,
        estimated_annual_income: 1500000,
    },
    {
        id: 4,
        name: "Sneha Iyer",
        days_overdue: 95,
        amount_due: 378000,
        calls_made: 12,
        last_payment_amount: 27000,
        estimated_annual_income: 600000,
    },
    {
        id: 5,
        name: "Priyank Patel",
        days_overdue: 180,
        amount_due: 765000,
        calls_made: 20,
        last_payment_amount: 13500,
        estimated_annual_income: 450000,
    },
];

interface RiskResult {
    risk_score: number;
    segment: string;
}

// Helper function to format currency in Indian locale
const formatINR = (amount: number) => {
    return amount.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    });
};

export default function DashboardPage() {
    const [predictions, setPredictions] = useState<Record<number, RiskResult>>({});
    const [loading, setLoading] = useState<Record<number, boolean>>({});

    const checkRisk = async (customer: typeof dummyCustomers[0]) => {
        setLoading({ ...loading, [customer.id]: true });

        try {
            const response = await fetch("https://paydence.onrender.com/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    days_overdue: customer.days_overdue,
                    amount_due: customer.amount_due,
                    calls_made: customer.calls_made,
                    last_payment_amount: customer.last_payment_amount,
                    estimated_annual_income: customer.estimated_annual_income,
                }),
            });

            const data: RiskResult = await response.json();
            setPredictions({ ...predictions, [customer.id]: data });
        } catch (error) {
            console.error("Error predicting risk:", error);
        } finally {
            setLoading({ ...loading, [customer.id]: false });
        }
    };

    const getRiskBadge = (segment: string) => {
        if (segment === "High Risk") {
            return (
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-500" />
                    <span className="font-bold text-brand-navy">{segment}</span>
                </div>
            );
        } else if (segment === "Low Risk") {
            return (
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="font-bold text-brand-navy">{segment}</span>
                </div>
            );
        } else {
            return (
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-orange-400" />
                    <span className="font-bold text-brand-navy">{segment}</span>
                </div>
            );
        }
    };

    const totalRecovered = "₹1,27,45,000";
    const activeRisks = 23;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="mb-8">
                <p className="text-sm font-medium text-muted-foreground mb-1">
                    Pages / Dashboard
                </p>
                <h1 className="text-3xl font-bold text-brand-navy">
                    Main Dashboard
                </h1>
            </div>

            {/* Top Stats Cards */}
            <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">

                {/* Metric Card 1 */}
                <Card className="border-none shadow-soft rounded-[20px] p-2">
                    <CardContent className="flex items-center p-4">
                        <div className="h-14 w-14 rounded-full bg-brand-light-blue flex items-center justify-center mr-4">
                            <IndianRupee className="h-7 w-7 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Total Recovered</p>
                            <h3 className="text-2xl font-bold text-brand-navy">{totalRecovered}</h3>
                            <p className="text-xs text-green-500 font-bold mt-1">
                                +12.5% <span className="text-muted-foreground font-normal">since last month</span>
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Metric Card 2 */}
                <Card className="border-none shadow-soft rounded-[20px] p-2">
                    <CardContent className="flex items-center p-4">
                        <div className="h-14 w-14 rounded-full bg-brand-light-blue flex items-center justify-center mr-4">
                            <AlertTriangle className="h-7 w-7 text-red-500" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Active Risks</p>
                            <h3 className="text-2xl font-bold text-brand-navy">{activeRisks}</h3>
                            <p className="text-xs text-brand-navy mt-1">
                                Requires attention
                            </p>
                        </div>
                    </CardContent>
                </Card>

            </div>

            {/* Customer Table */}
            <Card className="border-none shadow-soft rounded-[20px] overflow-hidden mt-6">
                <CardHeader className="bg-white px-4 md:px-6 py-4 md:py-5 border-b border-gray-100">
                    <CardTitle className="text-lg md:text-xl font-bold text-brand-navy">
                        Check Table
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-white border-b border-gray-100 hover:bg-white">
                                    <TableHead className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider pl-4 md:pl-6 whitespace-nowrap">Customer</TableHead>
                                    <TableHead className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Days Overdue</TableHead>
                                    <TableHead className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Amount Due</TableHead>
                                    <TableHead className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider hidden md:table-cell whitespace-nowrap">Last Payment</TableHead>
                                    <TableHead className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Risk Status</TableHead>
                                    <TableHead className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider text-right pr-4 md:pr-6 whitespace-nowrap">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {dummyCustomers.map((customer) => {
                                    const prediction = predictions[customer.id];
                                    const isLoading = loading[customer.id];

                                    return (
                                        <TableRow key={customer.id} className="border-b border-gray-50 hover:bg-brand-light-blue/30 transition-colors">
                                            <TableCell className="font-bold text-brand-navy py-3 md:py-4 pl-4 md:pl-6 text-xs md:text-sm whitespace-nowrap">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell className="text-brand-navy font-medium text-xs md:text-sm whitespace-nowrap">{customer.days_overdue} days</TableCell>
                                            <TableCell className="text-brand-navy font-bold text-xs md:text-sm whitespace-nowrap">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell className="text-brand-navy font-medium text-xs md:text-sm hidden md:table-cell whitespace-nowrap">
                                                {formatINR(customer.last_payment_amount)}
                                            </TableCell>
                                            <TableCell>
                                                {prediction ? (
                                                    getRiskBadge(prediction.segment)
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right pr-4 md:pr-6">
                                                <Button
                                                    onClick={() => checkRisk(customer)}
                                                    disabled={isLoading}
                                                    className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md shadow-primary/30 transition-all active:scale-95 text-xs md:text-sm"
                                                    size="sm"
                                                >
                                                    {isLoading ? (
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                    ) : (
                                                        "Check"
                                                    )}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* ROI Impact Section */}
            <ROIImpactSection />
        </div>
    );
}
