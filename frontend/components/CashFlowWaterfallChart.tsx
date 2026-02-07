
"use client";

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardTitle, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Plot = dynamic(async () => {
    const Plotly = await import("plotly.js-dist-min");
    const createPlotlyComponent = (await import("react-plotly.js/factory")).default;
    return createPlotlyComponent(Plotly.default as any || Plotly as any);
}, { ssr: false });

import { API_BASE_URL } from "@/lib/config";

interface WaterfallData {
    x: string[];
    y: number[];
    measure: string[];
}

export default function CashFlowWaterfallChart({ customerId }: { customerId: number }) {
    const [data, setData] = useState<WaterfallData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/customers/${customerId}/cash-flow-waterfall`);
                if (response.ok) {
                    const result = await response.json();
                    setData(result);
                }
            } catch (error) {
                console.error("Error fetching waterfall data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [customerId]);

    if (loading) {
        return (
            <div className="h-[300px] w-full flex items-center justify-center bg-slate-50/50 rounded-3xl border border-dashed border-indigo-200">
                <p className="text-indigo-400 font-bold animate-pulse">Loading Cash Flow Analysis...</p>
            </div>
        );
    }

    if (!data) return null;

    return (
        <Card className="lg:col-span-2 rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden p-8 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <CardTitle className="text-lg font-bold text-gray-800">Borrower Cash Flow Analysis: The 'Intent' Leak</CardTitle>
                <Badge className="bg-[#8E56E2] hover:bg-[#7a48c6] px-4 py-1 text-xs font-bold rounded-lg border-none">
                    Cash Flow
                </Badge>
            </div>

            <div className="w-full flex-1" style={{ minHeight: '350px' }}>
                <Plot
                    data={[
                        {
                            type: 'waterfall',
                            orientation: 'v',
                            measure: data.measure,
                            x: data.x,
                            textposition: 'outside',
                            text: data.y.map((v, i) => i === data.y.length - 1 ? "" : (v > 0 ? `+₹${v.toLocaleString()}` : `-₹${Math.abs(v).toLocaleString()}`)),
                            y: data.y,
                            connector: {
                                line: {
                                    color: 'rgb(63, 63, 63)'
                                }
                            },
                            decreasing: { marker: { color: "#FB7185" } }, // Reddish
                            increasing: { marker: { color: "#34D399" } }, // Greenish
                            totals: { marker: { color: "#6366F1" } }     // Indigo/Blue
                        } as any
                    ]}
                    layout={{
                        autosize: true,
                        margin: { l: 50, r: 20, t: 20, b: 80 },
                        showlegend: false,
                        xaxis: {
                            type: 'category',
                            tickfont: { size: 11, color: '#64748B' },
                            tickangle: -45,
                            gridcolor: '#F1F5F9',
                            automargin: true
                        },
                        yaxis: {
                            tickfont: { size: 10, color: '#94A3B8' },
                            gridcolor: '#F1F5F9',
                            title: { text: "Amount (₹)", font: { size: 12, color: '#94A3B8' } }
                        },
                        plot_bgcolor: 'rgba(0,0,0,0)',
                        paper_bgcolor: 'rgba(0,0,0,0)',
                        font: { family: 'inherit' }
                    }}
                    style={{ width: '100%', height: '100%' }}
                    config={{ responsive: true, displayModeBar: false }}
                />
            </div>
        </Card>
    );
}
