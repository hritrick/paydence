"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Activity,
    TrendingUp,
    Target,
    PhoneCall,
    Download,
    PieChart,
    BarChart3,
    ArrowDownRight
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    LineChart,
    Line,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    ScatterChart,
    Scatter,
    ZAxis,
    ReferenceLine,
    Cell,
    PieChart as RePieChart,
    Pie,
    Legend
} from "recharts";
import { API_BASE_URL } from "@/lib/config";

// Interfaces for API response
interface AnalyticsData {
    kpis: {
        total_active_debt: number;
        recovery_rate: number;
        avg_calls_per_case: number;
        ai_accuracy: number;
    };
    risk_distribution: Array<{ name: string; value: number; color: string }>;
    quadrant_data: Array<{
        id: number;
        name: string;
        ability_score: number;
        intent_score: number;
        risk_category: string;
    }>;
    recovery_trends: Array<{ month: string; recovered: number; target: number }>;
    action_distribution: Array<{ name: string; value: number }>;
}

interface AdvancedAnalytics {
    segmentation_data: Array<{
        id: number;
        ability: number;
        intent: number;
        segment: string;
    }>;
    performance_data: Array<{
        day: string;
        ai_strategy: number;
        naive_baseline: number;
    }>;
}

// Fallback data for when API is unavailable
const FALLBACK_DATA: AnalyticsData = {
    kpis: {
        total_active_debt: 45000000,
        recovery_rate: 72,
        avg_calls_per_case: 3.2,
        ai_accuracy: 89
    },
    risk_distribution: [
        { name: "High Risk", value: 35, color: "#ef4444" },
        { name: "Medium Risk", value: 45, color: "#f59e0b" },
        { name: "Low Risk", value: 20, color: "#10b981" }
    ],
    quadrant_data: [
        { id: 1, name: "Rahul S.", ability_score: 75, intent_score: 25, risk_category: "High Risk" },
        { id: 2, name: "Priya P.", ability_score: 60, intent_score: 55, risk_category: "Medium Risk" },
        { id: 3, name: "Amit V.", ability_score: 85, intent_score: 80, risk_category: "Low Risk" },
        { id: 4, name: "Sneha I.", ability_score: 30, intent_score: 20, risk_category: "High Risk" },
        { id: 5, name: "Vikram S.", ability_score: 90, intent_score: 85, risk_category: "Low Risk" },
        { id: 6, name: "Anjali G.", ability_score: 45, intent_score: 60, risk_category: "Medium Risk" },
        { id: 7, name: "Rajesh K.", ability_score: 80, intent_score: 30, risk_category: "High Risk" },
        { id: 8, name: "Pooja R.", ability_score: 70, intent_score: 75, risk_category: "Low Risk" }
    ],
    recovery_trends: [
        { month: "Jan", recovered: 850000, target: 900000 },
        { month: "Feb", recovered: 920000, target: 950000 },
        { month: "Mar", recovered: 1050000, target: 1000000 },
        { month: "Apr", recovered: 1150000, target: 1100000 },
        { month: "May", recovered: 1280000, target: 1200000 }
    ],
    action_distribution: [
        { name: "SMS Reminder", value: 120 },
        { name: "Call", value: 85 },
        { name: "WhatsApp", value: 95 },
        { name: "Legal Notice", value: 25 }
    ]
};

// Fallback data for Decision Intelligence
const FALLBACK_ADVANCED_DATA: AdvancedAnalytics = {
    segmentation_data: [
        { id: 1, ability: 80, intent: 90, segment: "Nudge" },
        { id: 2, ability: 20, intent: 85, segment: "Restructure" },
        { id: 3, ability: 85, intent: 10, segment: "Legal" },
        { id: 4, ability: 30, intent: 30, segment: "Monitor" },
        { id: 5, ability: 75, intent: 88, segment: "Nudge" },
        { id: 6, ability: 15, intent: 15, segment: "Monitor" },
        { id: 7, ability: 90, intent: 20, segment: "Legal" },
        { id: 8, ability: 25, intent: 80, segment: "Restructure" },
        { id: 9, ability: 60, intent: 60, segment: "Monitor" },
        { id: 10, ability: 95, intent: 95, segment: "Nudge" },
        { id: 11, ability: 10, intent: 90, segment: "Restructure" },
        { id: 12, ability: 88, intent: 92, segment: "Nudge" },
        { id: 13, ability: 5, intent: 5, segment: "Monitor" },
        { id: 14, ability: 92, intent: 15, segment: "Legal" }
    ],
    performance_data: [
        { day: "Day 1", ai_strategy: 50000, naive_baseline: 48000 },
        { day: "Day 5", ai_strategy: 120000, naive_baseline: 90000 },
        { day: "Day 10", ai_strategy: 250000, naive_baseline: 150000 },
        { day: "Day 15", ai_strategy: 380000, naive_baseline: 210000 },
        { day: "Day 20", ai_strategy: 520000, naive_baseline: 280000 },
        { day: "Day 25", ai_strategy: 650000, naive_baseline: 340000 },
        { day: "Day 30", ai_strategy: 780000, naive_baseline: 400000 }
    ]
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const AnalyticsPage = () => {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [advancedData, setAdvancedData] = useState<AdvancedAnalytics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Core Dashboard Data Fallback
                setData(FALLBACK_DATA);

                // Fetch Advanced Analytics
                const advRes = await fetch(`${API_BASE_URL}/api/analytics/advanced`);
                if (advRes.ok) {
                    const advJson = await advRes.json();
                    setAdvancedData(advJson);
                } else {
                    console.error("Advanced analytics failed, using fallback");
                    setAdvancedData(FALLBACK_ADVANCED_DATA);
                }

            } catch (err) {
                console.error("API Error, using fallback data:", err);
                setData(FALLBACK_DATA);
                setAdvancedData(FALLBACK_ADVANCED_DATA);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="text-gray-500">Loading Intelligence Dashboard...</p>
                </div>
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-[#2B3674] flex items-center gap-3">
                        Analytics
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Real-time oversight of debt collection performance and AI strategy.
                    </p>
                </div>
                <Button className="bg-primary text-white hover:bg-primary/90 shadow-lg">
                    <Download className="h-4 w-4" /> Download Report
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Active Debt"
                    value={`₹${(data.kpis.total_active_debt / 10000000).toFixed(2)} Cr`}
                    icon={Activity}
                    trend="portfolio value"
                    trendType="neutral"
                />
                <KPICard
                    title="Recovery Rate"
                    value={`${data.kpis.recovery_rate}%`}
                    icon={TrendingUp}
                    trend="+4.2% vs last month"
                    trendType="positive"
                />
                <KPICard
                    title="Avg Calls / Case"
                    value={data.kpis.avg_calls_per_case.toString()}
                    icon={PhoneCall}
                    trend="▼ 12% efficient"
                    trendType="positive"
                />
                <KPICard
                    title="AI Accuracy"
                    value={`${data.kpis.ai_accuracy}%`}
                    icon={Target}
                    trend="risk prediction"
                    trendType="neutral"
                />
            </div>

            {/* Main Visuals Grid - Bento Style */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* 1. Strategic Quadrant (Scatter) - Large */}
                <Card className="lg:col-span-8 shadow-md border-t-4 border-t-primary">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="h-5 w-5 text-gray-500" />
                            Strategic Quadrant Analysis
                        </CardTitle>
                        <CardDescription>
                            Mapping customers by <strong>Financial Ability</strong> vs <strong>Willingness to Pay</strong>.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    type="number"
                                    dataKey="ability_score"
                                    name="Ability"
                                    label={{ value: 'Financial Ability (0-100)', position: 'bottom', offset: 0 }}
                                    domain={[0, 100]}
                                />
                                <YAxis
                                    type="number"
                                    dataKey="intent_score"
                                    name="Intent"
                                    label={{ value: 'Willingness to Pay', angle: -90, position: 'left' }}
                                    domain={[0, 100]}
                                />
                                <Tooltip
                                    cursor={{ strokeDasharray: '3 3' }}
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            const d = payload[0].payload;
                                            return (
                                                <div className="bg-[#2B3674] p-3 border rounded shadow-lg ">
                                                    <p className="font-bold text-white">{d.name}</p>
                                                    <p className="text-sm text-white">Risk: {d.risk_category}</p>
                                                    <p className="text-xs text-white">Ability: {d.ability_score} | Intent: {d.intent_score}</p>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                {/* Quadrant Dividers */}
                                <ReferenceLine x={50} stroke="#cbd5e1" strokeWidth={2} />
                                <ReferenceLine y={50} stroke="#cbd5e1" strokeWidth={2} />

                                {/* Labels for Quadrants */}
                                <Scatter name="Customers" data={data.quadrant_data} fill="#8884d8">
                                    {data.quadrant_data.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.risk_category === 'High Risk' ? '#ef4444' : entry.risk_category === 'Medium Risk' ? '#f59e0b' : '#10b981'}
                                        />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>

                        {/* Overlay Labels for Quadrants */}
                        <div className="grid grid-cols-2 text-xs font-bold text-gray-400 text-center mt-[-435px] h-[450px] pointer-events-none relative z-0 opacity-50">
                            <div className="flex items-start justify-start p-4">DISTRESSED<br />(Cant Pay)</div>
                            <div className="flex items-start justify-end p-4">PRIME<br />RECOVERY</div>
                            <div className="flex items-end justify-start p-4">LOST CAUSE</div>
                            <div className="flex items-end justify-end p-4">LAZY PAYERS<br />(Wont Pay)</div>
                        </div>
                    </CardContent>
                </Card>

                {/* 2. Risk Distribution (Bar) - Right Col */}
                <Card className="lg:col-span-4 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-gray-500" />
                            Risk Profile
                        </CardTitle>
                        <CardDescription>Portfolio Breakdown</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.risk_distribution} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" hide />
                                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                                <Tooltip cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                                    {data.risk_distribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* 3. Recovery Trends (Area) - Bottom Left */}
                <Card className="lg:col-span-7 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-gray-500" />
                            Recovery Trajectory
                        </CardTitle>
                        <CardDescription>Projected vs Actual Collections</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.recovery_trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRecovered" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" />
                                <YAxis tickFormatter={(val) => `₹${val / 1000}k`} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <Tooltip formatter={(value: any) => `₹${Number(value).toLocaleString()}`} />
                                <Legend />
                                <Area type="monotone" dataKey="recovered" stroke="#0d9488" fillOpacity={1} fill="url(#colorRecovered)" name="Actual Recovered" />
                                <Area type="monotone" dataKey="target" stroke="#94a3b8" fill="transparent" strokeDasharray="5 5" name="Target" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* 4. Action Distribution (Donut) - Bottom Right */}
                <Card className="lg:col-span-5 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <PieChart className="h-5 w-5 text-gray-500" />
                            Strategy Deployment
                        </CardTitle>
                        <CardDescription>AI Recommended Actions</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={data.action_distribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.action_distribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend layout="vertical" verticalAlign="middle" align="right" />
                            </RePieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

            </div>



        </div>
    );
};

// Helper Component for KPI Cards
const KPICard = ({ title, value, icon: Icon, trend, trendType }: { title: string, value: string, icon: any, trend: string, trendType: 'positive' | 'negative' | 'neutral' }) => {
    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">{title}</CardTitle>
                <Icon className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-[#2B3674]">{value}</div>
                <p className={`text-xs mt-1 ${trendType === 'positive' ? 'text-green-600' :
                    trendType === 'negative' ? 'text-red-600' : 'text-gray-500'
                    }`}>
                    {trend}
                </p>
            </CardContent>
        </Card>
    );
};

export default AnalyticsPage;
