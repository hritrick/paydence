"use client";

import { useEffect, useState } from "react";
import { Sparkles, X, Copy, Check, Bot } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";

interface NegotiationPlan {
    title: string;
    amount_highlight: string;
    script: string;
    details: Record<string, string>;
    theme: "green" | "blue" | "orange";
}

interface NegotiationResponse {
    customer_name: string;
    plans: NegotiationPlan[];
}

// Custom Modal Component since Dialog is not available
export default function NegotiationModal({ customerId, isOpen, onClose }: { customerId: number | null, isOpen: boolean, onClose: () => void }) {
    const [data, setData] = useState<NegotiationResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    useEffect(() => {
        if (isOpen && customerId) {
            setLoading(true);
            fetch(`${API_BASE_URL}/api/negotiate/${customerId}`)
                .then(res => res.json())
                .then(data => setData(data))
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        } else {
            setData(null);
        }
    }, [isOpen, customerId]);

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    // Theme mappings for the cards
    const themes = {
        green: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-800", badge: "bg-emerald-100 text-emerald-700", btn: "bg-emerald-600 hover:bg-emerald-700" },
        blue: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-800", badge: "bg-blue-100 text-blue-700", btn: "bg-blue-600 hover:bg-blue-700" },
        orange: { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-800", badge: "bg-orange-100 text-orange-700", btn: "bg-orange-600 hover:bg-orange-700" },
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 md:p-8">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-6xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-full">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-white flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-600 shadow-sm border border-indigo-200">
                            <Bot className="w-8 h-8" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight">AI-Generated Restructuring Options</h2>
                            {data ? (
                                <p className="text-sm font-medium text-slate-500">Personalized for <span className="text-indigo-600 font-bold">{data.customer_name}</span> based on live financial data.</p>
                            ) : (
                                <p className="text-sm font-medium text-slate-500">Analyzing financial DNA...</p>
                            )}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600">
                        <X className="w-8 h-8" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 bg-[#F8F7FF] overflow-y-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-80 gap-6">
                            <Sparkles className="w-12 h-12 text-indigo-500 animate-spin" />
                            <div className="text-center">
                                <p className="text-lg font-bold text-slate-700 animate-pulse">Designing Payment Plans...</p>
                                <p className="text-sm text-slate-400">Crunching Income vs. Spend models</p>
                            </div>
                        </div>
                    ) : data ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {data.plans.map((plan, idx) => {
                                const theme = themes[plan.theme as keyof typeof themes] || themes.blue;
                                return (
                                    <div key={idx} className={`relative flex flex-col rounded-3xl border-2 ${theme.border} ${theme.bg} p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl`}>
                                        <div className="mb-6">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-sm ${theme.badge}`}>
                                                    {plan.title}
                                                </span>
                                            </div>
                                            <div className={`mt-4 text-4xl font-black ${theme.text} tracking-tight`}>
                                                {plan.amount_highlight}
                                            </div>
                                        </div>

                                        {/* Key Metrics */}
                                        <div className="space-y-3 mb-6 bg-white/80 p-5 rounded-2xl shadow-sm backdrop-blur-sm">
                                            {Object.entries(plan.details).map(([key, val]) => (
                                                <div key={key} className="flex justify-between text-sm items-center border-b border-dashed border-gray-100 last:border-0 pb-2 last:pb-0">
                                                    <span className="text-gray-500 font-bold uppercase text-xs tracking-wide">{key}</span>
                                                    <span className="font-extrabold text-gray-800">{val}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Script Box */}
                                        <div className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 relative group shadow-inner mb-6">
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Copy className="h-3 w-3 text-gray-300" />
                                            </div>
                                            <p className="text-[15px] italic text-gray-600 leading-relaxed font-semibold font-serif">"{plan.script}"</p>
                                        </div>

                                        {/* Action */}
                                        <button
                                            onClick={() => handleCopy(plan.script, idx)}
                                            className={`w-full py-4 rounded-2xl font-black text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 hover:shadow-xl ${theme.btn}`}
                                        >
                                            {copiedIndex === idx ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                            {copiedIndex === idx ? "Copied to Clipboard!" : "Copy Offer Script"}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="bg-red-50 p-6 rounded-2xl border border-red-100 text-center">
                            <p className="text-red-500 font-bold mb-2">Failed to load negotiation plans.</p>
                            <button onClick={onClose} className="text-sm text-red-600 underline">Close</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
