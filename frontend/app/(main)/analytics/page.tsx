"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { TrendingUp, MapPin, PieChartIcon } from "lucide-react";

// Mock data for Recovery Rate Trend (last 6 months)
const recoveryTrendData = [
    { month: "Aug 2025", rate: 58 },
    { month: "Sep 2025", rate: 62 },
    { month: "Oct 2025", rate: 59 },
    { month: "Nov 2025", rate: 65 },
    { month: "Dec 2025", rate: 61 },
    { month: "Jan 2026", rate: 67 },
];

// Mock data for Debt by Region (Indian cities)
const debtByRegionData = [
    { city: "Mumbai", debt: 45200000 },
    { city: "Delhi", debt: 38500000 },
    { city: "Bangalore", debt: 32800000 },
    { city: "Hyderabad", debt: 28300000 },
    { city: "Chennai", debt: 24700000 },
    { city: "Kolkata", debt: 21500000 },
];

// Mock data for Risk Distribution
const riskDistributionData = [
    { name: "High Risk", value: 35, color: "#EF4444" },
    { name: "Medium Risk", value: 42, color: "#EAB308" },
    { name: "Low Risk", value: 23, color: "#22C55E" },
];

const formatINR = (value: number) => {
    if (value >= 10000000) {
        return `₹${(value / 10000000).toFixed(1)}Cr`;
    } else if (value >= 100000) {
        return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
};

export default function AnalyticsPage() {
    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-brand-navy dark:text-white">
                    Analytics
                </h1>
                <p className="text-gray-500">
                    Executive insights and performance metrics
                </p>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
                        <MapPin className="h-4 w-4 text-gray-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-brand-navy">₹191Cr</div>
                        <p className="text-xs text-gray-500">Across 6 major cities</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Recovery Rate</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">62%</div>
                        <p className="text-xs text-gray-500">+5% from last quarter</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Risk Accounts</CardTitle>
                        <PieChartIcon className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">35%</div>
                        <p className="text-xs text-gray-500">Require immediate action</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Recovery Rate Trend */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-brand-navy dark:text-white">
                            <TrendingUp className="h-5 w-5 text-brand-teal" />
                            Recovery Rate Trend
                        </CardTitle>
                        <CardDescription>
                            Monthly recovery percentage over the last 6 months
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={recoveryTrendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                    tickLine={{ stroke: "#d1d5db" }}
                                />
                                <YAxis
                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                    tickLine={{ stroke: "#d1d5db" }}
                                    domain={[0, 100]}
                                    label={{ value: 'Recovery %', angle: -90, position: 'insideLeft', style: { fill: '#6b7280', fontSize: 12 } }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#fff",
                                        border: "1px solid #e5e7eb",
                                        borderRadius: "8px",
                                    }}
                                    formatter={(value: number) => [`${value}%`, "Recovery Rate"]}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="rate"
                                    stroke="#2AA9A8"
                                    strokeWidth={3}
                                    dot={{ fill: "#2AA9A8", r: 5 }}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Debt by Region */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-brand-navy dark:text-white">
                            <MapPin className="h-5 w-5 text-brand-navy" />
                            Debt by Region
                        </CardTitle>
                        <CardDescription>
                            Outstanding debt distribution across major Indian cities
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={debtByRegionData} layout="horizontal">
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis
                                    type="number"
                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                    tickLine={{ stroke: "#d1d5db" }}
                                    tickFormatter={formatINR}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="city"
                                    tick={{ fill: "#6b7280", fontSize: 12 }}
                                    tickLine={{ stroke: "#d1d5db" }}
                                    width={80}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#fff",
                                        border: "1px solid #e5e7eb",
                                        borderRadius: "8px",
                                    }}
                                    formatter={(value: number) => [formatINR(value), "Outstanding Debt"]}
                                />
                                <Bar dataKey="debt" fill="#1E3A5F" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Risk Distribution Pie Chart */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-brand-navy dark:text-white">
                        <PieChartIcon className="h-5 w-5 text-yellow-500" />
                        Risk Distribution
                    </CardTitle>
                    <CardDescription>
                        Breakdown of customer accounts by risk category
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center md:flex-row md:justify-around">
                        <ResponsiveContainer width="100%" height={350}>
                            <PieChart>
                                <Pie
                                    data={riskDistributionData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {riskDistributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#fff",
                                        border: "1px solid #e5e7eb",
                                        borderRadius: "8px",
                                    }}
                                    formatter={(value: number) => [`${value}%`, "Percentage"]}
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        {/* Legend */}
                        <div className="mt-6 space-y-4 md:mt-0">
                            {riskDistributionData.map((item) => (
                                <div key={item.name} className="flex items-center gap-3">
                                    <div
                                        className="h-4 w-4 rounded-sm"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <div>
                                        <div className="font-medium text-brand-navy dark:text-white">
                                            {item.name}
                                        </div>
                                        <div className="text-sm text-gray-500">{item.value}% of accounts</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
