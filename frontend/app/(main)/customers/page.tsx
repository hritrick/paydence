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
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, Eye } from "lucide-react";
import { NegotiationModal } from "@/components/negotiation-modal";

// Mock Indian customer data
const allCustomers = [
    { id: 1, name: "Rahul Sharma", amount_due: 350000, days_overdue: 120, risk: "High", risk_score: 7.7, income: 800000 },
    { id: 2, name: "Priya Patel", amount_due: 108000, days_overdue: 45, risk: "Medium", risk_score: 42.3, income: 600000 },
    { id: 3, name: "Amit Verma", amount_due: 45000, days_overdue: 15, risk: "Low", risk_score: 76.4, income: 900000 },
    { id: 4, name: "Sneha Iyer", amount_due: 378000, days_overdue: 95, risk: "High", risk_score: 18.2, income: 750000 },
    { id: 5, name: "Priyank Patel", amount_due: 765000, days_overdue: 180, risk: "High", risk_score: 5.9, income: 1200000 },
    { id: 6, name: "Anjali Nair", amount_due: 225000, days_overdue: 60, risk: "Medium", risk_score: 51.2, income: 850000 },
    { id: 7, name: "Rajesh Kumar", amount_due: 89000, days_overdue: 25, risk: "Low", risk_score: 82.1, income: 1000000 },
    { id: 8, name: "Kavita Singh", amount_due: 450000, days_overdue: 110, risk: "High", risk_score: 12.4, income: 700000 },
    { id: 9, name: "Vikram Reddy", amount_due: 156000, days_overdue: 50, risk: "Medium", risk_score: 48.6, income: 650000 },
    { id: 10, name: "Pooja Desai", amount_due: 67000, days_overdue: 20, risk: "Low", risk_score: 79.3, income: 950000 },
    { id: 11, name: "Sanjay Gupta", amount_due: 520000, days_overdue: 135, risk: "High", risk_score: 9.1, income: 800000 },
    { id: 12, name: "Deepika Malhotra", amount_due: 198000, days_overdue: 55, risk: "Medium", risk_score: 45.8, income: 720000 },
    { id: 13, name: "Arjun Chopra", amount_due: 73000, days_overdue: 18, risk: "Low", risk_score: 84.5, income: 1100000 },
    { id: 14, name: "Neha Banerjee", amount_due: 412000, days_overdue: 100, risk: "High", risk_score: 15.7, income: 680000 },
    { id: 15, name: "Rohan Agarwal", amount_due: 285000, days_overdue: 70, risk: "Medium", risk_score: 38.9, income: 770000 },
];

const formatINR = (amount: number) => {
    return amount.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    });
};

export default function CustomersPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRisk, setFilterRisk] = useState("all");

    // Filter customers based on search and risk filter
    const filteredCustomers = allCustomers.filter((customer) => {
        const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterRisk === "all" || customer.risk.toLowerCase() === filterRisk.toLowerCase();
        return matchesSearch && matchesFilter;
    });

    const getRiskBadge = (risk: string) => {
        if (risk === "High") {
            return <Badge className="bg-red-500 text-white hover:bg-red-600">High Risk</Badge>;
        } else if (risk === "Low") {
            return <Badge className="bg-green-500 text-white hover:bg-green-600">Low Risk</Badge>;
        } else {
            return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">Medium Risk</Badge>;
        }
    };

    const getRiskStats = () => {
        const high = allCustomers.filter(c => c.risk === "High").length;
        const medium = allCustomers.filter(c => c.risk === "Medium").length;
        const low = allCustomers.filter(c => c.risk === "Low").length;
        return { high, medium, low };
    };

    const stats = getRiskStats();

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
                            All Customers ({filteredCustomers.length})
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
                                    <TableHead>Risk Score</TableHead>
                                    <TableHead>Risk Level</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCustomers.length > 0 ? (
                                    filteredCustomers.map((customer) => (
                                        <TableRow key={customer.id}>
                                            <TableCell className="font-medium">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap">
                                                {formatINR(customer.amount_due)}
                                            </TableCell>
                                            <TableCell>{customer.days_overdue} days</TableCell>
                                            <TableCell>
                                                <span className="text-sm font-medium">
                                                    {customer.risk_score.toFixed(1)}%
                                                </span>
                                            </TableCell>
                                            <TableCell>{getRiskBadge(customer.risk)}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <NegotiationModal
                                                        customerName={customer.name}
                                                        amountDue={customer.amount_due}
                                                        riskScore={customer.risk_score}
                                                        income={customer.income}
                                                    />
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-brand-teal hover:bg-brand-teal/10"
                                                    >
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        View Profile
                                                    </Button>
                                                </div>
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
