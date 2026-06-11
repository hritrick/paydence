"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/config";
import {
    ArrowLeft,
    Phone,
    Mail,
    MessageSquare,
    Copy,
    Search,
    Filter,
    Plus,
    FileText,
    AlertTriangle,
    MoreHorizontal,
    User,
    ChevronDown,
    Loader2
} from "lucide-react";


import {
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Line,
    ComposedChart,
} from "recharts";

import CashFlowWaterfallChart from "@/components/CashFlowWaterfallChart";

// Mock data for Financial DNA
const financialData = [
    { name: 'Jan', income: 180, spend: 100 },
    { name: 'Feb', income: 140, spend: 80 },
    { name: 'Mar', income: 190, spend: 120 },
    { name: 'Apr', income: 160, spend: 90 },
    { name: 'May', income: 270, spend: 140 },
    { name: 'Jun', income: 240, spend: 170 },
    { name: 'Jul', income: 220, spend: 150 },
    { name: 'Aug', income: 210, spend: 200 },
    { name: 'Sep', income: 210, spend: 250 },
    { name: 'Oct', income: 230, spend: 220 },
    { name: 'Nov', income: 250, spend: 180 },
    { name: 'Dec', income: 230, spend: 240 },
];

interface RawMetrics {
    days_overdue: number;
    missed_payments: number;
    amount_due: number;
    response_rate: number;
    calls_made: number;
    last_payment_amount: number;
    estimated_annual_income: number;
}

interface Interaction {
    type: string;
    rating: number;
    label: string;
    risk_delta: number;
    timestamp: string;
}

interface CustomerProfile {
    id: number;
    customer_name: string;
    risk_score: number;
    risk_category: string;
    risk_explanation: string;
    recommended_action: string;
    intent_type: string;
    raw_metrics: RawMetrics;
    interaction_log: Interaction[];
}


export default function CustomerProfilePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [customer, setCustomer] = useState<CustomerProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Interaction Logging State
    const [interactionType, setInteractionType] = useState("Call");
    const [rating, setRating] = useState(3);
    const [isLogging, setIsLogging] = useState(false);
    const [lastDelta, setLastDelta] = useState<number | null>(null);

    useEffect(() => {
        if (!id) return;

        // Reset state when ID changes to prevent showing previous customer data
        setLoading(true);
        setCustomer(null);
        setLastDelta(null); // Reset delta animation

        const fetchData = async () => {
            try {
                const profileRes = await fetch(`${API_BASE_URL}/api/customers/${id}`);
                if (!profileRes.ok) throw new Error("Customer not found or API error");
                const profileData = await profileRes.json();
                setCustomer(profileData);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleLogInteraction = async () => {
        if (!customer) return;
        setIsLogging(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/customers/${customer.id}/interaction`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: interactionType, rating }),
            });

            if (!res.ok) {
                const errorText = await res.text();
                console.error("Link Interaction Failed:", res.status, res.statusText, errorText);
                throw new Error(`Failed to log interaction (${res.status}): ${errorText}`);
            }

            const data = await res.json();

            // Update local state with animation
            setLastDelta(data.risk_delta);

            // Optimistic update logic
            setCustomer(prev => {
                if (!prev) return null;
                return {
                    ...prev,
                    risk_score: data.updated_risk_score,
                    interaction_log: [data.interaction, ...prev.interaction_log]
                };
            });

            // Clear delta after 3 seconds
            setTimeout(() => setLastDelta(null), 3000);

        } catch (err) {
            console.error(err);
            alert("Failed to log interaction");
        } finally {
            setIsLogging(false);
        }
    };

    const getRatingLabel = (r: number) => {
        switch (r) {
            case 1: return { label: "Very Negative", desc: "Rude / hostile (+6 Risk)", color: "text-rose-600" };
            case 2: return { label: "Negative", desc: "Hung up (+4 Risk)", color: "text-orange-600" };
            case 3: return { label: "No Answer", desc: "Not picked up (+2 Risk)", color: "text-yellow-600" };
            case 4: return { label: "Neutral", desc: "Talked, no commitment (+1 Risk)", color: "text-blue-600" };
            case 5: return { label: "Positive", desc: "Cooperative / payment intent (-5 Score)", color: "text-emerald-600" };
            default: return { label: "Unknown", desc: "", color: "" };
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center space-x-2">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                <span className="text-xl font-medium text-slate-600">Loading Profile...</span>
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="flex flex-col h-screen items-center justify-center">
                <h2 className="text-2xl font-bold text-slate-800">Customer Not Found</h2>
                <Button onClick={() => router.push("/dashboard")} className="mt-4" variant="outline">
                    Return to Dashboard
                </Button>
            </div>
        );
    }

    const initials = customer.customer_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className="min-h-screen bg-[#F8F7FF] font-sans transition-all duration-300">
            <style jsx global>{`
                input[type=range]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    height: 20px;
                    width: 20px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: 4px solid #4F46E5;
                    cursor: pointer;
                    margin-top: -8px; 
                    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
                }
                input[type=range]::-webkit-slider-runnable-track {
                    width: 100%;
                    height: 6px;
                    cursor: pointer;
                    background: #E0E7FF;
                    border-radius: 4px;
                }
            `}</style>
            {/* Top Bar Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg overflow-hidden border-2 border-indigo-100">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${customer.customer_name}`} alt="avatar" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[#1A1A1A]">{customer.customer_name} Dashboard</h1>
                    </div>
                </div>
                {lastDelta !== null && (
                    <div className={`ml-auto flex items-center px-6 py-3 rounded-2xl shadow-xl animate-in slide-in-from-top-4 fade-in duration-500 ${lastDelta > 0 ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
                        <span className="text-2xl font-black ">
                            {lastDelta > 0 ? '+' : ''}{lastDelta}
                        </span>
                        <span className="font-bold text-sm uppercase tracking-wider">
                            Risk Score Updated
                        </span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* --- COLUMN 1: SIDEBAR --- */}
                <div className="lg:col-span-1 flex flex-col gap-6 h-full">
                    {/* Card 1: Customer Profile */}
                    <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden bg-white">
                        <CardHeader className="pb-2 pt-8">
                            <CardTitle className="text-lg font-bold text-gray-800 tracking-tight">Customer Profile</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center">
                            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-indigo-700 to-indigo-900 flex items-center justify-center text-white text-3xl font-bold shadow-lg mb-6 ring-4 ring-indigo-50">
                                {initials}
                            </div>
                            <h2 className="text-2xl font-extrabold text-[#1A1A1A] text-center mb-1">{customer.customer_name}</h2>
                            <p className="text-gray-400 font-semibold mb-8">ID: #{customer.id}</p>

                            <div className="relative h-48 w-48 flex items-center justify-center mb-6">
                                <svg className="transform -rotate-90 w-full h-full">
                                    <circle cx="96" cy="96" r="75" stroke="#F1F0FB" strokeWidth="12" fill="transparent" />
                                    <circle
                                        cx="96"
                                        cy="96"
                                        r="75"
                                        stroke="url(#gradient)"
                                        strokeWidth="12"
                                        fill="transparent"
                                        strokeDasharray={471}
                                        strokeDashoffset={471 - (471 * customer.risk_score) / 100}
                                        strokeLinecap="round"
                                        className="transition-all duration-1000 ease-out"
                                    />
                                    <defs>
                                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#818CF8" />
                                            <stop offset="100%" stopColor="#4F46E5" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-5xl font-black text-[#1A1A1A]">{customer.risk_score}</span>
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Risk Score</span>
                                </div>
                            </div>
                            <Badge className="px-6 py-2 rounded-full bg-[#5D55DD] text-white text-sm font-bold shadow-md border-none">
                                {customer.risk_category} ({customer.intent_type === 'Intent' ? 'Willful Defaulter' : 'Unable to Pay'})
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* Card 2: Contact Information */}
                    <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white p-8">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Contact Information</h3>
                        <div className="space-y-5">
                            <div className="flex items-center gap-4 group cursor-pointer">
                                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <Phone className="h-4.5 w-4.5" />
                                </div>
                                <span className="text-sm font-bold text-gray-700">(312) 356-7800</span>
                            </div>
                            <div className="flex items-center gap-4 group cursor-pointer">
                                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <Mail className="h-4.5 w-4.5" />
                                </div>
                                <span className="text-sm font-bold text-gray-700 truncate">{customer.customer_name.toLowerCase().replace(' ', '.') + '@paydenc...'}</span>
                            </div>
                        </div>
                    </Card>

                    {/* Card 3: Log Interaction (New Feature) */}
                    <Card className="rounded-[2rem] border-none shadow-[0_10px_40px_rgba(0,0,0,0.04)] bg-white overflow-hidden p-6 ring-1 ring-slate-100 flex flex-col">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-orange-100 p-2 rounded-xl text-orange-600">
                                <Phone className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-slate-800">Log Interaction</h3>
                                <p className="text-xs font-medium text-gray-400">Record outcome to update risk</p>
                            </div>
                        </div>

                        {/* Type Selector */}
                        <div className="flex p-1 bg-slate-50 rounded-xl mb-6">
                            {["Call", "SMS", "Email", "Visit"].map((type) => (
                                <button
                                    key={type}
                                    onClick={() => setInteractionType(type)}
                                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${interactionType === type
                                        ? 'bg-white text-indigo-700 shadow-sm'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        {/* Slider Section */}
                        <div className="mb-8 px-1">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Outcome Rating</span>
                                <span className={`text-sm font-black ${getRatingLabel(rating).color}`}>
                                    {rating} - {getRatingLabel(rating).label}
                                </span>
                            </div>

                            <input
                                type="range"
                                min="1"
                                max="5"
                                step="1"
                                value={rating}
                                onChange={(e) => setRating(parseInt(e.target.value))}
                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />

                            <div className="mt-4 p-3 bg-slate-50 rounded-xl text-center border border-slate-100">
                                <p className={`text-xs font-bold ${getRatingLabel(rating).color}`}>
                                    {getRatingLabel(rating).desc}
                                </p>
                            </div>
                        </div>

                        {/* Action Button */}
                        <Button
                            onClick={handleLogInteraction}
                            disabled={isLogging}
                            className="w-full px-6 py-6 rounded-2xl bg-[#1A1A3F] hover:bg-[#2a2a5f] text-white text-sm font-bold shadow-lg shadow-indigo-200 border-none mb-8 whitespace-normal leading-relaxed"
                        >
                            {isLogging ? (
                                <><Loader2 className=" h-4 w-4 animate-spin" /> Updating Risk Score...</>
                            ) : (
                                "Log Interaction & Update Risk"
                            )}
                        </Button>

                        {/* Recent Activity */}
                        <div>
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Recent Activity</h4>
                            {customer.interaction_log && customer.interaction_log.length > 0 ? (
                                <div className="space-y-3">
                                    {customer.interaction_log.slice(0, 3).map((log, idx) => (
                                        <div key={idx} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100/50">
                                            <div className={`p-2 rounded-lg ${log.type === 'Call' ? 'bg-blue-100 text-blue-600' :
                                                log.type === 'SMS' ? 'bg-purple-100 text-purple-600' :
                                                    'bg-orange-100 text-orange-600'
                                                }`}>
                                                {log.type === 'Call' ? <Phone className="h-3.5 w-3.5" /> :
                                                    log.type === 'SMS' ? <MessageSquare className="h-3.5 w-3.5" /> :
                                                        <User className="h-3.5 w-3.5" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-gray-800 truncate">{log.label}</p>
                                                <p className="text-[10px] font-medium text-gray-400">
                                                    {new Date(log.timestamp).toLocaleDateString()} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                            <Badge className={`px-2 py-0.5 text-[10px] font-bold border-none ${log.risk_delta > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                {log.risk_delta > 0 ? '+' : ''}{log.risk_delta} Risk
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-6 text-gray-400 text-sm italic">
                                    No recent interactions.
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* --- COLUMN 2-4: MAIN AREA --- */}
                <div className="lg:col-span-3 flex flex-col gap-6 h-full">
                    {/* Top Row: Intent/Ability and Critical Context */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Intent vs Ability Card */}
                        <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden p-8">
                            <div className="flex justify-between items-center mb-10">
                                <CardTitle className="text-lg font-bold text-gray-800">Intent vs Ability Analysis</CardTitle>
                                <Badge className="bg-[#8E56E2] hover:bg-[#7a48c6] px-4 py-1 text-xs font-bold rounded-lg border-none">
                                    <AlertTriangle className="h-3 w-3 " /> Strategy
                                </Badge>
                            </div>
                            <div className="space-y-8">
                                <div>
                                    <div className="flex justify-between mb-3 items-end">
                                        <span className="text-sm font-bold text-gray-600">Ability to Pay</span>
                                        <span className="text-lg font-black text-indigo-700">{100 - customer.risk_score + 10 > 100 ? 95 : 100 - customer.risk_score + 10}%</span>
                                    </div>
                                    <div className="h-4 w-full bg-slate-50 rounded-full overflow-hidden border border-gray-100">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-300 to-indigo-500 rounded-full transition-all duration-1000"
                                            style={{ width: `${Math.max(10, 100 - customer.risk_score + 10)}%` }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between mb-3 items-end">
                                        <span className="text-sm font-bold text-gray-600">Intent to Pay</span>
                                        <span className="text-lg font-black text-indigo-700">{customer.intent_type === 'Intent' ? '20' : '75'}%</span>
                                    </div>
                                    <div className="h-4 w-full bg-slate-50 rounded-full overflow-hidden border border-gray-100">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-300 to-indigo-500 rounded-full transition-all duration-1000"
                                            style={{ width: `${customer.intent_type === 'Intent' ? '20' : '75'}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Critical Context Card */}
                        <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden p-8">
                            <div className="flex justify-between items-center mb-8">
                                <CardTitle className="text-lg font-bold text-gray-800">Critical Context</CardTitle>
                                <Badge className="bg-[#B95BC5] hover:bg-[#a34cae] px-4 py-1 text-xs font-bold rounded-lg border-none">
                                    Insight
                                </Badge>
                            </div>
                            <div className="space-y-5">
                                {[
                                    { text: `Profile flagged as ${customer.risk_category} due to recent trends.`, level: "high" },
                                    { text: `High correlation detected with ${customer.raw_metrics.days_overdue} days overdue.`, level: "med" },
                                    { text: "Intervention script generated based on historical behavior.", level: "low" },
                                    { text: `Capacity Analysis suggests ${customer.intent_type === 'Intent' ? 'Low' : 'Moderate'} willingness.`, level: "med" }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex gap-4 items-start p-1 hover:bg-slate-50 rounded-xl transition-colors cursor-default">
                                        <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${idx === 0 ? 'bg-indigo-600 shadow-[0_0_8px_#6366f1]' :
                                            idx === 1 ? 'bg-indigo-400' : 'bg-indigo-200'
                                            }`} />
                                        <p className="text-sm font-bold text-gray-600 leading-snug">{item.text}</p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Middle Row: Financial DNA */}
                    <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden p-8">
                        <div className="flex justify-between items-center mb-8">
                            <CardTitle className="text-lg font-bold text-gray-800">Financial DNA: Spend vs Income Trends</CardTitle>
                            <Badge className="bg-indigo-100 text-indigo-700 px-4 py-1 text-xs font-bold rounded-lg border-none hover:bg-indigo-200">
                                Historical Analysis
                            </Badge>
                        </div>
                        <div className="h-[280px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={financialData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
                                        dy={10}
                                    />
                                    <YAxis hide />
                                    <Tooltip
                                        cursor={{ fill: '#F8FAFC' }}
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                                        itemStyle={{ fontWeight: 800 }}
                                    />
                                    <Bar
                                        dataKey="spend"
                                        fill="#E0E7FF"
                                        radius={[6, 6, 0, 0]}
                                        barSize={32}
                                        name="Luxury Spend"
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="income"
                                        stroke="#4F46E5"
                                        strokeWidth={4}
                                        dot={{ r: 0 }}
                                        activeDot={{ r: 8, strokeWidth: 0, fill: '#4F46E5' }}
                                        name="Income"
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-8 mt-6">
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-1 bg-indigo-600 rounded-full" />
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Income</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-4 bg-indigo-100 rounded-[4px]" />
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Luxury Spend</span>
                            </div>
                        </div>
                    </Card>

                    {/* Bottom Row: Waterfall and Recommended Channel */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch flex-1">
                        <div className="lg:col-span-2 h-full">
                            <CashFlowWaterfallChart customerId={customer.id} />
                        </div>

                        <div className="flex flex-col gap-6 h-full">
                            <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden p-8 flex-1 flex flex-col">
                                <div className="flex justify-between items-center mb-8">
                                    <CardTitle className="text-lg font-bold text-gray-800">Recommended Channel</CardTitle>
                                    <Badge className="bg-[#B95BC5] hover:bg-[#a34cae] px-4 py-1 text-xs font-bold rounded-lg border-none text-white">
                                        Contact
                                    </Badge>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                                            <Phone className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Preferred</p>
                                            <p className="text-base font-black text-gray-800">Phone Channel</p>
                                        </div>
                                    </div>

                                    <div className="bg-[#1A1A3F] rounded-2xl p-6 text-white relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-100 transition-opacity">
                                            <Copy className="h-4 w-4 cursor-pointer hover:scale-110 active:scale-95" />
                                        </div>
                                        <p className="text-sm font-bold text-indigo-300 mb-2">AI-Generated Script</p>
                                        <p className="text-xs leading-relaxed font-medium opacity-80">"Hello {customer.customer_name.split(' ')[0]}, we noticed an outstanding balance. We're here to offer a custom repayment plan that fits your current capacity..."</p>
                                        <div className="flex items-center justify-between mt-6">
                                            <span className="text-[10px] font-black uppercase tracking-tighter opacity-40">Ready to script</span>
                                            <Button size="sm" variant="ghost" className="h-8 px-2 text-white hover:bg-white/10">
                                                Copy <Copy className="ml-2 h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>

                                    <Button className="w-full py-7 rounded-2xl bg-gradient-to-r from-indigo-500 to-indigo-700 hover:from-indigo-600 hover:to-indigo-800 text-lg font-black shadow-lg shadow-indigo-200 border-none transition-all hover:scale-[1.02] active:scale-[0.98]">
                                        Call Now
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
