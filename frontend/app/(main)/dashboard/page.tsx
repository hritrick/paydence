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
                <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/50 hover:bg-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                    {segment}
                </Badge>
            );
        } else if (segment === "Low Risk") {
            return (
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/50 hover:bg-primary/20 shadow-[0_0_10px_rgba(0,229,255,0.2)]">
                    {segment}
                </Badge>
            );
        } else {
            return (
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/50 hover:bg-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                    {segment}
                </Badge>
            );
        }
    };

    const totalRecovered = "₹1,27,45,000";
    const activeRisks = 23;

    return (
        <div className="space-y-6 xs:space-y-8 p-4 xs:p-6 md:p-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl xs:text-4xl font-bold text-white text-glow mb-2">
                    Dashboard
                </h1>
                <p className="text-muted-foreground">
                    Monitor debt collection and risk assessment
                </p>
            </div>

            {/* Top Stats Cards */}
            <div className="grid gap-4 xs:gap-6 grid-cols-1 xs:grid-cols-2">
                <Card className="bg-card border-none shadow-lg relative overflow-hidden group">
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-transparent" />
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Recovered
                        </CardTitle>
                        <IndianRupee className="h-5 w-5 text-primary drop-shadow-[0_0_5px_rgba(0,229,255,0.8)]" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl xs:text-4xl font-bold text-white text-glow">
                            {totalRecovered}
                        </div>
                        <p className="text-xs text-primary mt-2">+12.5% from last month</p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-none shadow-lg relative overflow-hidden group">
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-destructive to-transparent" />
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Active Risks</CardTitle>
                        <AlertTriangle className="h-5 w-5 text-destructive drop-shadow-[0_0_5px_rgba(255,59,48,0.8)]" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl xs:text-4xl font-bold text-white text-glow">{activeRisks}</div>
                        <p className="text-xs text-muted-foreground mt-2">Customers requiring attention</p>
                    </CardContent>
                </Card>
            </div>

            {/* Customer Table */}
            <Card className="bg-card border-none shadow-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-secondary to-transparent" />
                <CardHeader>
                    <CardTitle className="text-white text-xl">
                        Customer Risk Assessment
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto min-w-0">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b border-white/10 hover:bg-transparent">
                                    <TableHead className="text-muted-foreground">Customer</TableHead>
                                    <TableHead className="text-muted-foreground">Days Overdue</TableHead>
                                    <TableHead className="text-muted-foreground">Amount Due</TableHead>
                                    <TableHead className="text-muted-foreground">Calls Made</TableHead>
                                    <TableHead className="hidden xs:table-cell text-muted-foreground">Last Payment</TableHead>
                                    <TableHead className="hidden xs:table-cell text-muted-foreground">Annual Income</TableHead>
                                    <TableHead className="text-muted-foreground">Risk Score</TableHead>
                                    <TableHead className="text-muted-foreground">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {dummyCustomers.map((customer) => {
                                    const prediction = predictions[customer.id];
                                    const isLoading = loading[customer.id];

                                    return (
                                        <TableRow key={customer.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <TableCell className="font-medium text-white">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell className="text-gray-300">{customer.days_overdue}</TableCell>
                                            <TableCell className="whitespace-nowrap text-white font-mono">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell className="text-gray-300">{customer.calls_made}</TableCell>
                                            <TableCell className="hidden xs:table-cell whitespace-nowrap text-gray-300 font-mono">
                                                {formatINR(customer.last_payment_amount)}
                                            </TableCell>
                                            <TableCell className="hidden xs:table-cell whitespace-nowrap text-gray-300 font-mono">
                                                {formatINR(customer.estimated_annual_income)}
                                            </TableCell>
                                            <TableCell>
                                                {prediction ? (
                                                    <div className="space-y-1">
                                                        {getRiskBadge(prediction.segment)}
                                                        <div className="text-xs text-muted-foreground">
                                                            {((1 - prediction.risk_score) * 100).toFixed(1)}% risk
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    onClick={() => checkRisk(customer)}
                                                    disabled={isLoading}
                                                    className="bg-secondary text-white hover:bg-secondary/80 shadow-[0_0_15px_rgba(124,77,255,0.4)] border-none"
                                                    size="sm"
                                                >
                                                    {isLoading ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Checking...
                                                        </>
                                                    ) : (
                                                        "Check Risk"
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
