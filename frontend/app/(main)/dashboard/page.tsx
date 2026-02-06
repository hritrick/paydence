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
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100">
                    {segment}
                </Badge>
            );
        } else if (segment === "Low Risk") {
            return (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
                    {segment}
                </Badge>
            );
        } else {
            return (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100">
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
                <h1 className="text-2xl xs:text-3xl font-bold text-brand-navy dark:text-white">
                    Dashboard
                </h1>
                <p className="text-gray-500">
                    Monitor debt collection and risk assessment
                </p>
            </div>

            {/* Top Stats Cards */}
            <div className="grid gap-4 xs:gap-6 grid-cols-1 xs:grid-cols-2">
                <Card className="border-l-4 border-l-green-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Recovered
                        </CardTitle>
                        <IndianRupee className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl xs:text-3xl font-bold text-green-600">
                            {totalRecovered}
                        </div>
                        <p className="text-xs text-gray-500">+12.5% from last month</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-red-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Risks</CardTitle>
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl xs:text-3xl font-bold text-red-600">{activeRisks}</div>
                        <p className="text-xs text-gray-500">Customers requiring attention</p>
                    </CardContent>
                </Card>
            </div>

            {/* Customer Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-brand-navy dark:text-white">
                        Customer Risk Assessment
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto min-w-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Days Overdue</TableHead>
                                    <TableHead>Amount Due</TableHead>
                                    <TableHead>Calls Made</TableHead>
                                    <TableHead className="hidden xs:table-cell">Last Payment</TableHead>
                                    <TableHead className="hidden xs:table-cell">Annual Income</TableHead>
                                    <TableHead>Risk Score</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {dummyCustomers.map((customer) => {
                                    const prediction = predictions[customer.id];
                                    const isLoading = loading[customer.id];

                                    return (
                                        <TableRow key={customer.id}>
                                            <TableCell className="font-medium">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell>{customer.days_overdue}</TableCell>
                                            <TableCell className="whitespace-nowrap">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell>{customer.calls_made}</TableCell>
                                            <TableCell className="hidden xs:table-cell whitespace-nowrap">
                                                {formatINR(customer.last_payment_amount)}
                                            </TableCell>
                                            <TableCell className="hidden xs:table-cell whitespace-nowrap">
                                                {formatINR(customer.estimated_annual_income)}
                                            </TableCell>
                                            <TableCell>
                                                {prediction ? (
                                                    <div className="space-y-1">
                                                        {getRiskBadge(prediction.segment)}
                                                        <div className="text-xs text-gray-500">
                                                            {((1 - prediction.risk_score) * 100).toFixed(1)}% risk
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    onClick={() => checkRisk(customer)}
                                                    disabled={isLoading}
                                                    className="bg-brand-teal hover:bg-brand-navy"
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
        </div>
    );
}
