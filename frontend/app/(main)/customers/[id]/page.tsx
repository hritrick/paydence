
"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    ChevronDown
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

interface CustomerProfile {
    id: number;
    customer_name: string;
    risk_score: number;
    risk_category: string;
    risk_explanation: string;
    recommended_action: string;
    intent_type: string;
    raw_metrics: RawMetrics;
}


export default function CustomerProfilePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [customer, setCustomer] = useState<CustomerProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                const profileRes = await fetch(`http://localhost:8000/api/customers/${id}`);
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

    const initials = useMemo(() => {
        if (!customer) return "??";
        return customer.customer_name
            .split(" ")
            .map((n: string) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    }, [customer]);

    if (loading) {
        return <div className="flex h-screen items-center justify-center bg-[#fdfbff]">Loading profile...</div>;
    }

    if (error || !customer) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-4 bg-[#fdfbff]">
                <p className="text-red-500 font-medium">Error: {error}</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-indigo-600 hover:bg-indigo-700">Return to Dashboard</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F7FF] p-6 lg:p-8 font-sans transition-all duration-300">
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
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* --- COLUMN 1: SIDEBAR --- */}
                <div className="lg:col-span-1 flex flex-col gap-6">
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
                                        strokeDashoffset={471 - (471 * Math.max(0, customer.risk_score - 5)) / 100}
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
                                    <span className="text-5xl font-black text-[#1A1A1A]">{Math.max(0, customer.risk_score - 5)}</span>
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
                            <div className="flex items-center gap-4 group cursor-pointer">
                                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <MessageSquare className="h-4.5 w-4.5" />
                                </div>
                                <span className="text-sm font-bold text-gray-700">Phone Message</span>
                            </div>
                            <div className="flex items-center gap-4 group cursor-pointer">
                                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <FileText className="h-4.5 w-4.5" />
                                </div>
                                <span className="text-sm font-bold text-gray-700">Recent Engagement</span>
                            </div>
                        </div>
                    </Card>

                    {/* Card 3: Recent Interactions (LOGS) */}
                    <Card className="rounded-[2rem] border-none shadow-[0_10px_40px_rgba(0,0,0,0.04)] bg-white overflow-hidden p-8 flex flex-col h-full ring-1 ring-slate-100">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black text-slate-800">Recent Interactions</h3>
                            <div className="flex gap-1">
                                <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                                <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                                <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                            </div>
                        </div>

                        {/* Top Action Icons (From User Image) */}
                        <div className="flex gap-4 mb-10 text-indigo-600">
                            <div className="h-14 w-14 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all cursor-pointer shadow-sm">
                                <Phone className="h-6 w-6" />
                            </div>
                            <div className="h-14 w-14 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all cursor-pointer shadow-sm">
                                <Mail className="h-6 w-6" />
                            </div>
                            <div className="h-14 w-14 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all cursor-pointer shadow-sm">
                                <Plus className="h-6 w-6" />
                            </div>
                        </div>

                        {/* Iteration Logs (The Table-like view requested) */}
                        <div className="space-y-6">
                            {[
                                { mode: 'Phone Call', status: 'Responded', paid: 25000, date: '2026-02-01', icon: <Phone className="h-4 w-4" /> },
                                { mode: 'SMS Reminder', status: 'No Reply', paid: 0, date: '2026-01-25', icon: <MessageSquare className="h-4 w-4" /> },
                                { mode: 'Email Outreach', status: 'Responded', paid: 5000, date: '2026-01-15', icon: <Mail className="h-4 w-4" /> }
                            ].map((log, idx) => (
                                <div key={idx} className="group p-5 rounded-3xl bg-slate-50 hover:bg-indigo-50 transition-all cursor-default border border-slate-100">
                                    <div className="grid grid-cols-12 gap-3 items-center">
                                        {/* Col 1: Contact */}
                                        <div className="col-span-5 flex items-center gap-3">
                                            <div className="p-2.5 rounded-xl bg-white text-indigo-600 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                {log.icon}
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-black text-gray-800 uppercase tracking-tight">{log.mode}</p>
                                                <p className="text-[10px] font-bold text-gray-400">{log.date}</p>
                                            </div>
                                        </div>
                                        {/* Col 2: Status */}
                                        <div className="col-span-4 text-center">
                                            <Badge className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border-none ${log.status === 'Responded' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {log.status}
                                            </Badge>
                                        </div>
                                        {/* Col 3: Paid */}
                                        <div className="col-span-3 text-right">
                                            <p className={`text-xs font-black ${log.paid > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
                                                {log.paid > 0 ? `₹${(log.paid / 1000).toFixed(0)}k` : "—"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* --- COLUMN 2-4: MAIN AREA --- */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    {/* Top Row: Intent/Ability and Critical Context */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Intent vs Ability Card */}
                        <Card className="rounded-3xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden p-8">
                            <div className="flex justify-between items-center mb-10">
                                <CardTitle className="text-lg font-bold text-gray-800">Intent vs Ability Analysis</CardTitle>
                                <Badge className="bg-[#8E56E2] hover:bg-[#7a48c6] px-4 py-1 text-xs font-bold rounded-lg border-none">
                                    <AlertTriangle className="h-3 w-3 mr-2" /> Strategy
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
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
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
