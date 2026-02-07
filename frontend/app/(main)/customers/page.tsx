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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Search, Eye, ArrowUpDown, Loader2, ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { fetchCustomers, type Customer } from "@/lib/data-service";
import Link from "next/link";

// Helper for currency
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
        direction: 'desc'
    });

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // Using shared service
                const data = await fetchCustomers();
                setCustomers(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // Filter Logic
    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            // Safe check for properties
            const nameMatch = customer.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
            const riskMatch = filterRisk === "all" ||
                customer.risk_category?.toLowerCase().replace(" risk", "") === filterRisk.toLowerCase();
            return nameMatch && riskMatch;
        });
    }, [customers, searchQuery, filterRisk]);

    // Sorting Logic
    const sortedCustomers = useMemo(() => {
        const sorted = [...filteredCustomers];
        sorted.sort((a, b) => {
            const aValue = a[sortConfig.key as keyof Customer];
            const bValue = b[sortConfig.key as keyof Customer];

            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }
            return 0; // fallback
        });
        return sorted;
    }, [filteredCustomers, sortConfig]);

    // Pagination Logic
    const totalPages = Math.ceil(sortedCustomers.length / itemsPerPage);
    const currentCustomers = sortedCustomers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSort = (key: string) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    const getRiskBadge = (risk: string) => {
        if (risk === "High Risk") {
            return <Badge className="bg-red-500 text-white hover:bg-red-600">High</Badge>;
        } else if (risk === "Medium Risk") {
            return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">Medium</Badge>;
        } else {
            return <Badge className="bg-green-500 text-white hover:bg-green-600">Low</Badge>;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[500px]">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
                <span className="ml-3 text-lg font-bold text-gray-500">Loading Customers...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F7FF] font-sans text-[#1A1A1A] space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-[#1A1A1A]">
                    Customers
                </h1>
                <p className="text-gray-500 font-medium mt-1">
                    Manage and track all customer accounts ({customers.length} total)
                </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search customers..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1); // Reset page on search
                        }}
                        className="pl-12 py-5 rounded-xl border-none shadow-sm bg-white"
                    />
                </div>
                <Select value={filterRisk} onValueChange={(val) => { setFilterRisk(val); setCurrentPage(1); }}>
                    <SelectTrigger className="w-full md:w-48 rounded-xl border-none shadow-sm bg-white py-5">
                        <SelectValue placeholder="Filter by Risk" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Risks</SelectItem>
                        <SelectItem value="high">High Risk</SelectItem>
                        <SelectItem value="medium">Medium Risk</SelectItem>
                        <SelectItem value="low">Low Risk</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Customers Table - Matches Dashboard Style */}
            <Card className="rounded-[30px] border-none shadow-[0_18px_40px_rgba(112,144,176,0.12)] bg-white overflow-hidden">
                <CardHeader className="border-b border-gray-50 bg-white px-8 pt-8 pb-6 flex flex-row justify-between items-center">
                    <CardTitle className="text-xl font-bold text-[#1A1A1A]">
                        Active Collection List
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow className="border-b border-slate-100">
                                    <TableHead className="font-bold text-[#A3AED0] uppercase text-xs tracking-wider pl-8 py-4">Customer Name</TableHead>
                                    <TableHead className="font-bold text-[#A3AED0] uppercase text-xs tracking-wider py-4">Amount Due</TableHead>
                                    <TableHead className="font-bold text-[#A3AED0] uppercase text-xs tracking-wider py-4">Overdue</TableHead>
                                    <TableHead
                                        className="font-bold text-[#A3AED0] uppercase text-xs tracking-wider py-4 cursor-pointer hover:text-indigo-600 transition-colors"
                                        onClick={() => handleSort('risk_score')}
                                    >
                                        <div className="flex items-center gap-1">
                                            Risk Score
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="font-bold text-[#A3AED0] uppercase text-xs tracking-wider py-4">Status</TableHead>
                                    <TableHead className="font-bold text-[#A3AED0] uppercase text-xs tracking-wider pr-8 text-right py-4">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentCustomers.length > 0 ? (
                                    currentCustomers.map((customer) => (
                                        <TableRow key={customer.id} className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-none">
                                            <TableCell className="font-bold text-[#2B3674] pl-8 py-5 text-sm">
                                                {customer.customer_name}
                                            </TableCell>
                                            <TableCell className="font-bold text-gray-600 py-5 text-sm">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell className="py-5">
                                                <span className={`font-bold text-xs px-3 py-1 rounded-full ${customer.days_overdue > 90 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                                                    {customer.days_overdue} days
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-5">
                                                <div className="font-black text-slate-700">
                                                    {customer.risk_score}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-5">
                                                {getRiskBadge(customer.risk_category)}
                                            </TableCell>
                                            <TableCell className="text-right pr-8 py-5">
                                                <Link href={`/customers/${customer.id}`}>
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full hover:bg-gray-100">
                                                        <Eye className="h-4 w-4 text-gray-500" />
                                                    </Button>
                                                </Link>
                                                {/* Mobile menu trigger */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full hover:bg-gray-100 md:hidden">
                                                            <MoreHorizontal className="h-4 w-4 text-gray-500" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem>
                                                            <Link href={`/customers/${customer.id}`} className="w-full">View Details</Link>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-gray-500 font-medium">
                                            No customers found matching "{searchQuery}"
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100">
                        <div className="text-sm text-gray-500 font-medium">
                            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedCustomers.length)} of {sortedCustomers.length} entries
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="rounded-lg border-gray-200 text-gray-600 hover:bg-gray-50"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="rounded-lg border-gray-200 text-gray-600 hover:bg-gray-50"
                            >
                                Next
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
