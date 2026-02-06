"use client";

import { useState, useEffect, useMemo } from "react";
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
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Search, Eye, Sparkles, ArrowUpDown, Loader2, Scale } from "lucide-react";
import { NegotiationModal } from "@/components/negotiation-modal";

interface Customer {
    id: number;
    name: string;
    amount_due: number;
    days_overdue: number;
    missed_payments: number;
    response_rate: string;
    income: number;
    last_payment_amount?: number;
    calls_made?: number;
    risk_score: number;
    risk_category: string;
    risk_factors: string[];
    recommended_action: string;
    sub_segment?: string | null;
    sub_segment_reasoning?: string[];
}

const formatINR = (amount: number) => {
    return amount.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    });
};

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRisk, setFilterRisk] = useState("all");
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
        key: 'risk_score',
        direction: 'desc' // Default: highest risk first
    });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const response = await fetch(`${API_URL}/customers`);

            if (!response.ok) {
                throw new Error(`Failed to fetch customers: ${response.status}`);
            }

            const data = await response.json();
            setCustomers(data);
        } catch (error) {
            console.error("Error fetching customers:", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter customers based on search and risk filter
    const filteredCustomers = customers.filter((customer) => {
        const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterRisk === "all" ||
            customer.risk_category.toLowerCase().replace(" risk", "") === filterRisk.toLowerCase();
        return matchesSearch && matchesFilter;
    });

    // Sort customers
    const sortedCustomers = useMemo(() => {
        const sorted = [...filteredCustomers];
        sorted.sort((a, b) => {
            const aValue = a[sortConfig.key as keyof Customer];
            const bValue = b[sortConfig.key as keyof Customer];

            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }

            return 0;
        });
        return sorted;
    }, [filteredCustomers, sortConfig]);

    const handleSort = (key: string) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    const getRiskBadge = (risk: string, score: number) => {
        if (risk === "High Risk") {
            return (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100">
                    {score}
                </Badge>
            );
        } else if (risk === "Low Risk") {
            return (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
                    {score}
                </Badge>
            );
        } else {
            return (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100">
                    {score}
                </Badge>
            );
        }
    };

    const getSubSegmentBadge = (subSegment: string | null | undefined, reasoning: string[] = []) => {
        if (!subSegment) return null;

        if (subSegment === "CANT_PAY") {
            return (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Badge className="bg-teal-100 text-teal-700 border-teal-300 hover:bg-teal-200 cursor-help">
                            🔧 Restructure
                        </Badge>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                        <div className="space-y-2">
                            <p className="font-semibold text-sm">Can't Pay - Ability Issue</p>
                            <ul className="list-disc pl-4 text-xs space-y-1">
                                {reasoning.map((r, i) => <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    </TooltipContent>
                </Tooltip>
            );
        }

        if (subSegment === "WONT_PAY") {
            return (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Badge className="bg-gray-900 text-white border-red-600 hover:bg-gray-800 cursor-help">
                            ⚖️ Legal Action
                        </Badge>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                        <div className="space-y-2">
                            <p className="font-semibold text-sm">Won't Pay - Intent Issue</p>
                            <ul className="list-disc pl-4 text-xs space-y-1">
                                {reasoning.map((r, i) => <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    </TooltipContent>
                </Tooltip>
            );
        }

        return null;
    };

    const getRiskStats = () => {
        const high = customers.filter(c => c.risk_category === "High Risk").length;
        const medium = customers.filter(c => c.risk_category === "Medium Risk").length;
        const low = customers.filter(c => c.risk_category === "Low Risk").length;
        return { high, medium, low };
    };

    const stats = getRiskStats();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-brand-teal" />
                <span className="ml-3 text-gray-600">Loading customers...</span>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-brand-navy dark:text-white">
                    Customers
                </h1>
                <p className="text-gray-500">
                    Manage and track all customer accounts
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-red-600">{stats.high}</div>
                        <p className="text-xs text-gray-500">Immediate attention required</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Medium Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-yellow-600">{stats.medium}</div>
                        <p className="text-xs text-gray-500">Monitor closely</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Low Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">{stats.low}</div>
                        <p className="text-xs text-gray-500">Good standing</p>
                    </CardContent>
                </Card>
            </div>

            {/* Customers Table */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <CardTitle className="text-brand-navy dark:text-white">
                            All Customers ({sortedCustomers.length})
                        </CardTitle>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            {/* Search Bar */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <Input
                                    placeholder="Search by name..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 w-full sm:w-64"
                                />
                            </div>

                            {/* Filter Dropdown */}
                            <Select value={filterRisk} onValueChange={setFilterRisk}>
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Filter by risk" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Customers</SelectItem>
                                    <SelectItem value="high">High Risk</SelectItem>
                                    <SelectItem value="medium">Medium Risk</SelectItem>
                                    <SelectItem value="low">Low Risk</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer Name</TableHead>
                                    <TableHead>Amount Due</TableHead>
                                    <TableHead>Days Overdue</TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                        onClick={() => handleSort('risk_score')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Risk Score
                                            <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead>Risk Level / Strategy</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedCustomers.length > 0 ? (
                                    sortedCustomers.map((customer) => (
                                        <TableRow key={customer.id}>
                                            <TableCell className="font-medium py-4">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap py-4">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell className="py-4">{customer.days_overdue} days</TableCell>
                                            <TableCell className="py-4">
                                                <HoverCard>
                                                    <HoverCardTrigger asChild>
                                                        <div className="cursor-help inline-block">
                                                            {getRiskBadge(customer.risk_category, customer.risk_score)}
                                                        </div>
                                                    </HoverCardTrigger>
                                                    <HoverCardContent className="w-80">
                                                        <div className="space-y-3">
                                                            <h4 className="font-semibold text-brand-navy dark:text-white">
                                                                {customer.recommended_action}
                                                            </h4>
                                                            <div className="text-sm">
                                                                <p className="font-medium mb-2 text-gray-700 dark:text-gray-300">
                                                                    Risk Factors:
                                                                </p>
                                                                <ul className="list-disc pl-4 space-y-1 text-gray-600 dark:text-gray-400">
                                                                    {customer.risk_factors.map((factor, i) => (
                                                                        <li key={i}>{factor}</li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </HoverCardContent>
                                                </HoverCard>
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <TooltipProvider>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className={
                                                            customer.risk_category === "High Risk"
                                                                ? "bg-red-50 text-red-700 border-red-200"
                                                                : customer.risk_category === "Low Risk"
                                                                    ? "bg-green-50 text-green-700 border-green-200"
                                                                    : "bg-yellow-50 text-yellow-700 border-yellow-200"
                                                        }>
                                                            {customer.risk_category}
                                                        </Badge>
                                                        {getSubSegmentBadge(customer.sub_segment, customer.sub_segment_reasoning)}
                                                    </div>
                                                </TooltipProvider>
                                            </TableCell>
                                            <TableCell className="text-right py-4">
                                                <TooltipProvider>
                                                    <div className="flex items-center justify-end gap-2">
                                                        {/* Show Negotiation for Can't Pay OR non-classified */}
                                                        {(!customer.sub_segment || customer.sub_segment === "CANT_PAY") && (
                                                            <NegotiationModal
                                                                customerName={customer.name}
                                                                amountDue={customer.amount_due}
                                                                riskScore={customer.risk_score}
                                                                income={customer.income}
                                                            />
                                                        )}

                                                        {/* Show Legal Notice for Won't Pay */}
                                                        {customer.sub_segment === "WONT_PAY" && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 text-red-600 hover:bg-red-50"
                                                                    >
                                                                        <Scale className="h-4 w-4" />
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Generate Legal Notice</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}

                                                        {/* View Profile - always visible */}
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-brand-teal hover:bg-brand-teal/10"
                                                                    asChild
                                                                >
                                                                    <a href={`/customers/${customer.id}`}>
                                                                        <Eye className="h-4 w-4" />
                                                                    </a>
                                                                </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>View Profile</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </div>
                                                </TooltipProvider>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center text-gray-500">
                                            No customers found matching your search criteria
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
