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
                const response = await fetch('http://localhost:8000/analytics/roi');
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
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2 text-glow">
                        <TrendingUp className="h-6 w-6 text-primary" />
                        ROI & Business Impact
                    </h2>
                    <p className="text-muted-foreground">
                        Comparative analysis: Traditional Collections vs. Paydence AI
                    </p>
                </div>
                <Button variant="outline" className="gap-2 text-primary border-primary hover:bg-primary/10">
                    <Download className="h-4 w-4" />
                    Export CFO Report
                </Button>
            </div>

            {/* Main Glassmorphic Container */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* KPI: Total Money Saved */}
                <Card className="bg-card border border-primary/20 shadow-[0_0_15px_rgba(0,229,255,0.1)]">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-primary flex items-center gap-2">
                            <TrendingDown className="h-4 w-4" /> Total Cost Savings
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-white text-glow">
                            ₹{(data.summary.total_money_saved / 100000).toFixed(2)}L
                        </div>
                        <p className="text-sm text-primary mt-1 font-medium">
                            +{data.summary.efficiency_boost_percent}% Efficiency Boost
                        </p>
                    </CardContent>
                </Card>

                {/* KPI: Agent Hours Saved */}
                <Card className="bg-card border border-secondary/20 shadow-[0_0_15px_rgba(124,77,255,0.1)]">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-secondary flex items-center gap-2">
                            <Clock className="h-4 w-4" /> Manpower Saved
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-white text-glow">
                            {Math.round(data.summary.agent_hours_saved)} hrs
                        </div>
                        <p className="text-sm text-secondary mt-1 font-medium">
                            Reinvested in high-value negotiation
                        </p>
                    </CardContent>
                </Card>

                {/* KPI: Legal Costs Avoided */}
                <Card className="bg-card border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-purple-400 flex items-center gap-2">
                            <Scale className="h-4 w-4" /> Legal Costs Avoided
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-white text-glow">
                            ₹{(data.summary.legal_cost_avoided / 1000).toFixed(1)}k
                        </div>
                        <p className="text-sm text-purple-400 mt-1 font-medium">
                            By using restructuring vs. litigation
                        </p>
                    </CardContent>
                </Card>

                {/* Efficiency Chart - Spans 2 Columns */}
                <Card className="lg:col-span-2 shadow-lg border border-primary/10 bg-card">
                    <CardHeader>
                        <CardTitle className="text-white">Cost Efficiency Model</CardTitle>
                        <CardDescription className="text-muted-foreground">Direct comparison of operational expenses</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={data.chart_data}
                                    margin={{
                                        top: 20,
                                        right: 30,
                                        left: 20,
                                        bottom: 5,
                                    }}
                                    barGap={8} // Add gap between grouped bars
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1E2538" />
                                    <XAxis
                                        dataKey="category"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#A0AEC0', fontSize: 12 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#A0AEC0', fontSize: 12 }}
                                        tickFormatter={(value) => `₹${value / 1000}k`}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ backgroundColor: '#121624', borderRadius: '8px', border: '1px solid #1E2538', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', color: '#fff' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar
                                        dataKey="Traditional"
                                        fill="#4a5568"
                                        radius={[4, 4, 0, 0]}
                                        name="Traditional Process"
                                    />
                                    <Bar
                                        dataKey="Paydence AI"
                                        fill="#00E5FF"
                                        radius={[4, 4, 0, 0]}
                                        name="Paydence AI (Optimized)"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Insight Panel */}
                <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20 text-white flex flex-col justify-center p-6 bg-cover bg-center blend-multiply relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/60 z-0" />
                    <div className="relative z-10 space-y-4">
                        <h3 className="text-xl font-bold text-white text-glow">The CFO's Takeaway</h3>
                        <p className="text-gray-300 text-sm leading-relaxed">
                            "Paydence doesn't just recover more money; it dramatically reduces the 'Cost to Collect'.
                            By filtering out low-risk users and automating outreach, we achieve <span className="text-primary font-bold">{data.summary.efficiency_boost_percent}% higher capital efficiency</span>."
                        </p>
                        <div className="pt-4">
                            <Button className="w-full bg-primary text-black hover:bg-primary/90 font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]">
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
