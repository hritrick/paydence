
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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
import { IndianRupee, AlertTriangle, Loader2, Eye, User, Sparkles } from "lucide-react";
import NegotiationModal from "@/components/NegotiationModal";

interface CustomerSummary {
    id: number;
    customer_name: string;
    risk_score: number;
    risk_category: string;
    days_overdue: number;
    amount_due: number;
    calls_made: number;
    last_payment_amount: number;
    estimated_annual_income: number;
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
    const [customers, setCustomers] = useState<CustomerSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ recovered: 0, activeRisks: 0 });
    const [negotiatingWith, setNegotiatingWith] = useState<number | null>(null);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await fetch("http://localhost:8000/api/customers");
                if (!response.ok) throw new Error("Failed to fetch customers");
                const data: CustomerSummary[] = await response.json();

                setCustomers(data);

                // Calculate Dynamic Stats
                const totalRecovered = data.reduce((acc, curr) => acc + curr.last_payment_amount, 0);
                const activeRisks = data.filter(c => c.risk_category === "High Risk" || c.risk_category === "Medium Risk").length;

                setStats({ recovered: totalRecovered, activeRisks });

            } catch (error) {
                console.error("Error loading dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCustomers();
    }, []);

    const getRiskBadge = (category: string) => {
        if (category === "High Risk") {
            return (
                <Badge className="bg-red-500 text-white hover:bg-red-600">
                    High
                </Badge>
            );
        } else if (category === "Medium Risk") {
            return (
                <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">
                    Medium
                </Badge>
            );
        } else {
            return (
                <Badge className="bg-green-500 text-white hover:bg-green-600">
                    Low
                </Badge>
            );
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center space-x-2">
                <Loader2 className="h-8 w-8 animate-spin text-brand-teal" />
                <span className="text-xl font-medium">Loading Paydence AI...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 xs:space-y-8 p-4 xs:p-6 md:p-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl xs:text-3xl font-bold text-brand-navy dark:text-white">
                        Dashboard
                    </h1>
                    <p className="text-gray-500">
                        Monitor debt collection and risk assessment
                    </p>
                </div>
                <div className="text-sm text-gray-400">
                    {customers.length} records loaded from Live DB
                </div>
            </div>

            {/* Top Stats Cards */}
            <div className="grid gap-4 xs:gap-6 grid-cols-1 xs:grid-cols-2">
                <Card className="border-l-4 border-l-green-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Recovered (Recent)
                        </CardTitle>
                        <IndianRupee className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl xs:text-3xl font-bold text-green-600">
                            {formatINR(stats.recovered)}
                        </div>
                        <p className="text-xs text-gray-500">Based on last payments processed</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-red-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Risks</CardTitle>
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl xs:text-3xl font-bold text-red-600">{stats.activeRisks}</div>
                        <p className="text-xs text-gray-500">Customers with Med/High Risk</p>
                    </CardContent>
                </Card>
            </div>

            {/* Customer Table */}
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle className="text-brand-navy dark:text-white flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Live Customer Risk Feed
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
                                    <TableHead>Risk Score</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.map((customer) => (
                                    <TableRow key={customer.id} className="hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                                        <TableCell className="font-medium text-brand-navy">
                                            {customer.customer_name}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`font-semibold ${customer.days_overdue > 90 ? 'text-red-600' : ''}`}>
                                                {customer.days_overdue} days
                                            </span>
                                        </TableCell>
                                        <TableCell className="whitespace-nowrap font-mono text-gray-600">
                                            {formatINR(customer.amount_due)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="w-12 text-center font-bold">
                                                {customer.risk_score}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {getRiskBadge(customer.risk_category)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                className="mr-3 bg-purple-100 text-purple-700 hover:bg-purple-200 shadow-sm border border-purple-200 font-bold"
                                                size="sm"
                                                onClick={() => setNegotiatingWith(customer.id)}
                                            >
                                                <Sparkles className="mr-2 h-3 w-3" />
                                                AI Plans
                                            </Button>
                                            <Link href={`/customers/${customer.id}`}>
                                                <Button
                                                    className="bg-brand-teal hover:bg-brand-navy text-white shadow-sm"
                                                    size="sm"
                                                >
                                                    <Eye className="mr-2 h-3 w-3" />
                                                    View Profile
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>


            <NegotiationModal
                customerId={negotiatingWith}
                isOpen={!!negotiatingWith}
                onClose={() => setNegotiatingWith(null)}
            />
        </div >
    );
}
