"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, TrendingUp, TrendingDown, Clock, Scale } from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell
} from "recharts";
import { API_BASE_URL } from "@/lib/config";

interface ROIImpactData {
    summary: {
        total_money_saved: number;
        agent_hours_saved: number;
        legal_cost_avoided: number;
        efficiency_boost_percent: number;
    };
    chart_data: Array<{
        category: string;
        Traditional: number;
        "Paydence AI": number;
    }>;
}

const ROIImpactSection = () => {
    const [data, setData] = useState<ROIImpactData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch ROI data from backend
        const fetchROI = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/analytics/roi`);
                if (response.ok) {
                    const result = await response.json();
                    setData(result);
                }
            } catch (error) {
                console.error("Failed to fetch ROI analytics:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchROI();
    }, []);

    if (loading) {
        return (
            <div className="w-full h-64 flex items-center justify-center bg-white/5 rounded-xl border border-white/10 animate-pulse">
                <span className="text-gray-400">Calculating Business Impact...</span>
            </div>
        );
    }

    if (!data) return null;

    return (
        <section className="mt-12 space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-brand-navy flex items-center gap-2">
                        <TrendingUp className="h-6 w-6 text-brand-indigo" />
                        ROI & Business Impact
                    </h2>
                    <p className="text-muted-foreground">
                        Comparative analysis: Traditional Collections vs. Paydence AI
                    </p>
                </div>
                <Button variant="outline" className="gap-2 text-brand-indigo border-brand-indigo bg-transparent hover:bg-brand-light-blue">
                    <Download className="h-4 w-4" />
                    Export CFO Report
                </Button>
            </div>

            {/* Main Container */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* KPI: Total Money Saved */}
                <Card className="border-none shadow-soft rounded-[20px]">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-green-50 flex items-center justify-center">
                                <TrendingDown className="h-5 w-5 text-green-500" />
                            </div>
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Total Cost Savings
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-brand-navy">
                            ₹{(data.summary.total_money_saved / 100000).toFixed(2)}L
                        </div>
                        <p className="text-sm text-green-500 mt-1 font-bold">
                            +{data.summary.efficiency_boost_percent}% <span className="text-muted-foreground font-normal">Efficiency</span>
                        </p>
                    </CardContent>
                </Card>

                {/* KPI: Agent Hours Saved */}
                <Card className="border-none shadow-soft rounded-[20px]">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                                <Clock className="h-5 w-5 text-blue-500" />
                            </div>
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Manpower Saved
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-brand-navy">
                            {Math.round(data.summary.agent_hours_saved)} hrs
                        </div>
                        <p className="text-sm text-blue-500 mt-1 font-medium">
                            Reinvested in negotiation
                        </p>
                    </CardContent>
                </Card>

                {/* KPI: Legal Costs Avoided */}
                <Card className="border-none shadow-soft rounded-[20px]">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-purple-50 flex items-center justify-center">
                                <Scale className="h-5 w-5 text-purple-500" />
                            </div>
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Legal Costs Avoided
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-brand-navy">
                            ₹{(data.summary.legal_cost_avoided / 1000).toFixed(1)}k
                        </div>
                        <p className="text-sm text-purple-500 mt-1 font-medium">
                            Litigation avoided
                        </p>
                    </CardContent>
                </Card>

                {/* Efficiency Chart */}
                <Card className="lg:col-span-2 border-none shadow-soft rounded-[20px]">
                    <CardHeader>
                        <CardTitle className="text-xl font-bold text-brand-navy">Cost Efficiency Model</CardTitle>
                        <CardDescription>Direct comparison</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={data.chart_data}
                                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                                    barGap={8}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E5F2" />
                                    <XAxis
                                        dataKey="category"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#A3AED0', fontSize: 12, fontWeight: 500 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#A3AED0', fontSize: 12, fontWeight: 500 }}
                                        tickFormatter={(value) => `₹${value / 1000}k`}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', color: '#2B3674' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar
                                        dataKey="Traditional"
                                        fill="#E0E5F2"
                                        radius={[4, 4, 0, 0]}
                                        name="Traditional Process"
                                    />
                                    <Bar
                                        dataKey="Paydence AI"
                                        fill="#4318FF"
                                        radius={[4, 4, 0, 0]}
                                        name="Paydence AI"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Insight Panel */}
                <Card className="bg-brand-indigo text-white flex flex-col justify-center p-6 border-none shadow-soft rounded-[20px] bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80')] bg-cover bg-center blend-multiply relative overflow-hidden">
                    <div className="absolute inset-0 bg-brand-indigo/90 z-0" />
                    <div className="relative z-10 space-y-4">
                        <h3 className="text-xl font-bold text-white">The CFO's Takeaway</h3>
                        <p className="text-gray-100 text-sm leading-relaxed font-medium">
                            "Paydence doesn't just recover more money; it dramatically reduces the 'Cost to Collect'.
                            By filtering out low-risk users and automating outreach, we achieve <span className="text-white font-extrabold">{data.summary.efficiency_boost_percent}% higher capital efficiency</span>."
                        </p>
                        <div className="pt-4">
                            <Button className="w-full bg-white text-brand-indigo hover:bg-gray-100 font-bold rounded-xl shadow-md">
                                View Full Analysis
                            </Button>
                        </div>
                    </div>
                </Card>

            </div>
        </section>
    );
};

export default ROIImpactSection;
