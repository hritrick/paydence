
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
import { IndianRupee, AlertTriangle, Loader2, Eye, User, Sparkles, Search } from "lucide-react";
import NegotiationModal from "@/components/NegotiationModal";
import { Input } from "@/components/ui/input";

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
    const [searchQuery, setSearchQuery] = useState("");
    const [sortOrder, setSortOrder] = useState<"none" | "high-to-low" | "low-to-high">("none");

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await fetch(`http://localhost:8000/api/customers?_t=${new Date().getTime()}`);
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

    // Toggle sort order
    const toggleSort = () => {
        if (sortOrder === "none") {
            setSortOrder("high-to-low");
        } else if (sortOrder === "high-to-low") {
            setSortOrder("low-to-high");
        } else {
            setSortOrder("none");
        }
    };

    // Filter customers based on search query
    const filteredCustomers = customers.filter(customer => {
        const query = searchQuery.toLowerCase();
        return (
            customer.customer_name.toLowerCase().includes(query) ||
            customer.id.toString().includes(query) ||
            customer.risk_category.toLowerCase().includes(query) ||
            customer.amount_due.toString().includes(query) ||
            customer.days_overdue.toString().includes(query)
        );
    });

    // Sort filtered customers by risk score
    const sortedAndFilteredCustomers = [...filteredCustomers].sort((a, b) => {
        if (sortOrder === "high-to-low") {
            return b.risk_score - a.risk_score;
        } else if (sortOrder === "low-to-high") {
            return a.risk_score - b.risk_score;
        }
        return 0; // No sorting
    });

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
        <div className="min-h-screen bg-[#F8F7FF] font-sans text-[#1A1A1A] p-6 lg:p-8 transition-all duration-300">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl xs:text-3xl font-bold text-[#1A1A1A]">
                        Dashboard
                    </h1>
                    <p className="text-gray-500 font-medium mt-1">
                        Monitor debt collection and risk assessment
                    </p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 text-sm font-bold text-gray-500">
                    {customers.length} records loaded from Live DB
                </div>
            </div>

            {/* Search Bar */}
            <div className="mb-8">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search by name, ID, risk category, amount, or days overdue..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-12 pr-4 py-6 rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white text-base font-medium placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-indigo-500"
                    />
                    {searchQuery && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-indigo-600">
                            {filteredCustomers.length} result{filteredCustomers.length !== 1 ? 's' : ''}
                        </div>
                    )}
                </div>
            </div>

            {/* Top Stats Cards */}
            <div className="grid gap-6 grid-cols-1 xs:grid-cols-2 mb-8">
                <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white p-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-widest">
                            Total Recovered (Recent)
                        </CardTitle>
                        <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                            <IndianRupee className="h-5 w-5 text-emerald-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-[#1A1A1A]">
                            {formatINR(stats.recovered)}
                        </div>
                        <p className="text-xs font-bold text-emerald-600 mt-1">Based on last payments processed</p>
                    </CardContent>
                </Card>

                <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white p-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-widest">Active Risks</CardTitle>
                        <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center">
                            <AlertTriangle className="h-5 w-5 text-rose-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-[#1A1A1A]">{stats.activeRisks}</div>
                        <p className="text-xs font-bold text-rose-600 mt-1">Customers with Med/High Risk</p>
                    </CardContent>
                </Card>
            </div>

            {/* Customer Table */}
            <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden">
                <CardHeader className="border-b border-gray-50 bg-white px-8 pt-8 pb-6">
                    <CardTitle className="text-xl font-bold text-[#1A1A1A] flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <User className="h-5 w-5" />
                        </div>
                        Live Customer Risk Feed
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto min-w-0">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow className="border-b border-slate-100 hover:bg-slate-50">
                                    <TableHead className="font-bold text-gray-400 uppercase text-xs tracking-wider pl-8 py-4">Customer</TableHead>
                                    <TableHead className="font-bold text-gray-400 uppercase text-xs tracking-wider py-4">Days Overdue</TableHead>
                                    <TableHead className="font-bold text-gray-400 uppercase text-xs tracking-wider py-4">Amount Due</TableHead>
                                    <TableHead
                                        className="font-bold text-gray-400 uppercase text-xs tracking-wider py-4 cursor-pointer hover:text-indigo-600 transition-colors select-none"
                                        onClick={toggleSort}
                                    >
                                        <div className="flex items-center gap-2">
                                            Risk Score
                                            {sortOrder === "high-to-low" && (
                                                <span className="text-indigo-600">↓</span>
                                            )}
                                            {sortOrder === "low-to-high" && (
                                                <span className="text-indigo-600">↑</span>
                                            )}
                                            {sortOrder === "none" && (
                                                <span className="text-gray-300">⇅</span>
                                            )}
                                        </div>
                                    </TableHead>
                                    <TableHead className="font-bold text-gray-400 uppercase text-xs tracking-wider py-4">Category</TableHead>
                                    <TableHead className="font-bold text-gray-400 uppercase text-xs tracking-wider pr-8 text-right py-4">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedAndFilteredCustomers.length > 0 ? (
                                    sortedAndFilteredCustomers.map((customer) => (
                                        <TableRow key={customer.id} className="hover:bg-indigo-50/30 transition-colors border-b border-slate-50 last:border-none group">
                                            <TableCell className="font-bold text-[#1A1A1A] pl-8 py-5">
                                                {customer.customer_name}
                                            </TableCell>
                                            <TableCell className="py-5">
                                                <span className={`font-bold text-sm px-3 py-1 rounded-full ${customer.days_overdue > 90 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                                                    {customer.days_overdue} days
                                                </span>
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap font-bold text-gray-600 py-5">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell className="py-5">
                                                <div className="w-12 text-center font-black text-slate-700 bg-slate-100 rounded-lg py-1">
                                                    {customer.risk_score}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-5">
                                                {getRiskBadge(customer.risk_category)}
                                            </TableCell>
                                            <TableCell className="text-right pr-8 py-5">
                                                <div className="flex items-center justify-end gap-2 opacity-100 transition-opacity">
                                                    <Button
                                                        className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-none font-bold rounded-xl shadow-none hover:shadow-sm transition-all"
                                                        size="sm"
                                                        onClick={() => setNegotiatingWith(customer.id)}
                                                    >
                                                        <Sparkles className="mr-2 h-3.5 w-3.5" />
                                                        AI Plans
                                                    </Button>
                                                    <Link href={`/customers/${customer.id}`}>
                                                        <Button
                                                            className="bg-indigo-600 hover:bg-indigo-700 text-white border-none font-bold rounded-xl shadow-md shadow-indigo-200 hover:shadow-lg transition-all"
                                                            size="sm"
                                                        >
                                                            <Eye className="mr-2 h-3.5 w-3.5" />
                                                            View Profile
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12">
                                            <div className="flex flex-col items-center gap-3">
                                                <Search className="h-12 w-12 text-gray-300" />
                                                <p className="text-gray-500 font-bold">No customers found matching "{searchQuery}"</p>
                                                <p className="text-sm text-gray-400">Try adjusting your search terms</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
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
        </div>
    );
}
