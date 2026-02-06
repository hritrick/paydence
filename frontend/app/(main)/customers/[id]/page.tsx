"use client";

import { useState, use } from "react";
import {
    Phone, Mail, MapPin, AlertCircle, AlertTriangle,
    MessageSquare, PhoneOff, Send, Clock, Calendar,
    CheckCircle2, TrendingUp, TrendingDown, Activity,
    FileText, Shield, ArrowUpRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { NegotiationModal } from "@/components/negotiation-modal";
import {
    ComposedChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, Line
} from "recharts";

// Mock Data
const MOCK_CUSTOMER = {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul.sharma@email.com",
    phone: "+91 98765 43210",
    location: "Mumbai, Maharashtra",
    avatar_initials: "RS",
    role: "Senior Software Engineer",
    company: "TechFlow Systems",
    amount_due: 50000,
    risk_score: 78,
    risk_category: "High Risk",
    sub_segment: "WONT_PAY",
    intent_score: 20,
    ability_score: 85,
    last_contact: "2 hours ago",
    next_action: "Call at 4:00 PM Today",
    spending_data: [
        { month: "Aug", income: 85000, luxurySpend: 32000, emiPayment: 5000 },
        { month: "Sep", income: 82000, luxurySpend: 28000, emiPayment: 0 },
        { month: "Oct", income: 80000, luxurySpend: 35000, emiPayment: 0 }
    ],
    history: [
        { date: "Today, 10:30 AM", type: "WhatsApp", result: "Read, No Reply", icon: "MessageSquare", agent: "AI Agent" },
        { date: "Yesterday, 4:15 PM", type: "Call Attempt", result: "Rejected", icon: "PhoneOff", agent: "System" },
        { date: "Oct 24, 2025", type: "SMS", result: "Delivered", icon: "Send", agent: "System" }
    ],
    ai_analysis: {
        signals: [
            "Income stable but EMI stopped",
            "Luxury spending increased 40%",
            "Rejected last 5 consecutive calls",
            "Payment fatigue detected"
        ],
        script: "Offer a one-time settlement of ₹45,000 (₹5,000 waiver) if paid today. Emphasize legal consequences if ignored.",
        action: "Call Now",
        channel: "Voice Call"
    }
};

const TAB_OPTIONS = [
    { id: 'action', label: 'Action Plan' },
    { id: 'negotiation', label: 'Negotiation' },
    { id: 'history', label: 'History & Logs' }
];

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [activeTab, setActiveTab] = useState('action');
    const customer = MOCK_CUSTOMER; // In real app, fetch by ID

    return (
        <div className="min-h-screen bg-[#F4F7FE] p-4 md:p-6 lg:p-8 font-sans text-[#2B3674]">
            {/* ---------------- HEADER ---------------- */}
            <div className="relative mb-6 md:mb-8 rounded-[30px] bg-[#2B3674] p-6 md:p-8 text-white shadow-lg overflow-hidden">
                {/* Background Pattern for Texture */}
                <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12 blur-3xl" />

                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
                    {/* Avatar */}
                    <div className="flex h-16 w-16 md:h-20 md:w-20 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl md:text-2xl font-bold backdrop-blur-sm border-2 border-white/20">
                        {customer.avatar_initials}
                    </div>

                    {/* Basic Info */}
                    <div className="flex-1">
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">{customer.name}</h1>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-300 font-medium opacity-90">
                            <span className="flex items-center gap-1.5">
                                <span className="bg-[#00BFA5] w-2 h-2 rounded-full" />
                                ID: #{customer.id}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4" /> {customer.location}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Phone className="h-4 w-4" /> {customer.phone}
                            </span>
                        </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex flex-col items-end gap-2">
                        <Badge className="bg-[#00BFA5] hover:bg-[#00A693] text-white px-4 py-1.5 text-sm rounded-full border-0">
                            Active Case
                        </Badge>
                        <p className="text-xs text-gray-400">Last updated: Just now</p>
                    </div>
                </div>
            </div>

            {/* ---------------- MAIN GRID LAYOUT ---------------- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* === LEFT COLUMN: WORKBENCH (Span 8) === */}
                <div className="lg:col-span-8 flex flex-col gap-8">

                    {/* 1. MAIN WORKBENCH CARD (Tabs) */}
                    <Card className="rounded-[30px] border-none shadow-soft bg-white overflow-hidden min-h-[500px]">
                        <CardHeader className="border-b border-gray-100">
                            <div className="flex items-center gap-8">
                                {TAB_OPTIONS.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`pb-2 text-base md:text-lg font-bold transition-all relative ${activeTab === tab.id
                                            ? "text-[#2B3674]"
                                            : "text-gray-400 hover:text-gray-500"
                                            }`}
                                    >
                                        {tab.label}
                                        {activeTab === tab.id && (
                                            <span className="absolute bottom-[-0.1rem] left-0 w-full h-1 bg-[#00BFA5] rounded-t-full" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardHeader>

                        <CardContent className="px-4 md:px-8">
                            {/* ACTION PLAN TAB */}
                            {activeTab === 'action' && (
                                <div className="space-y-8 animate-in fade-in duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-xl font-bold text-[#2B3674] mb-2">Recommended Strategy</h3>
                                            <p className="text-[#A3AED0] font-medium">AI-driven next best action based on recent behavior.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <Button className="bg-[#4318FF] hover:bg-[#3311CC] text-white shadow-md rounded-[14px] px-6 py-5">
                                                <Phone className="h-4 w-4" /> Call Now
                                            </Button>
                                        </div>
                                    </div>

                                    {/* AI Script Box */}
                                    <div className="bg-[#F4F7FE] rounded-[20px] p-6 border border-[#E0E5F2]">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                                                <div className="h-4 w-4 rounded-full bg-gradient-to-tr from-[#00BFA5] to-[#4318FF]" />
                                            </div>
                                            <span className="font-bold text-[#2B3674]">AI Suggests</span>
                                        </div>
                                        <p className="text-base md:text-lg text-gray-600 leading-relaxed font-medium">
                                            "{customer.ai_analysis.script}"
                                        </p>
                                    </div>

                                    {/* Spending Trends Chart */}
                                    <div className="mt-6">
                                        <h4 className="text-lg font-bold text-[#2B3674] mb-4">Financial Behavior Analysis</h4>
                                        <div className="h-[250px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <ComposedChart data={customer.spending_data}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E5F2" />
                                                    <XAxis
                                                        dataKey="month"
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{ fill: '#A3AED0', fontSize: 12 }}
                                                        dy={10}
                                                    />
                                                    <YAxis
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{ fill: '#A3AED0', fontSize: 12 }}
                                                    />
                                                    <Tooltip
                                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                                                    />
                                                    <Legend />
                                                    <Bar dataKey="income" name="Income" fill="#E6E8EC" radius={[4, 4, 0, 0]} barSize={20} />
                                                    <Bar dataKey="luxurySpend" name="Discretionary Spend" fill="#4318FF" radius={[4, 4, 0, 0]} barSize={20} />
                                                    <Line type="monotone" dataKey="emiPayment" name="EMI" stroke="#00BFA5" strokeWidth={3} dot={{ r: 4, fill: '#00BFA5' }} />
                                                </ComposedChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* NEGOTIATION TAB */}
                            {activeTab === 'negotiation' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <div className="h-16 w-16 bg-[#EFF4FB] rounded-full flex items-center justify-center mb-4 text-[#00BFA5]">
                                            <Shield className="h-8 w-8" />
                                        </div>
                                        <h3 className="text-xl font-bold text-[#2B3674]">Negotiation Hub</h3>
                                        <p className="text-[#A3AED0] max-w-md mt-2">
                                            Launch the structured payment plan generator to see tailored options for {customer.name}.
                                        </p>
                                        <div className="mt-6">
                                            <NegotiationModal
                                                customerName={customer.name}
                                                amountDue={customer.amount_due}
                                                riskScore={customer.risk_score}
                                                income={85000 * 12}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* HISTORY TAB */}
                            {activeTab === 'history' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    <h3 className="text-xl font-bold text-[#2B3674]">Activity Log</h3>
                                    <div className="space-y-4">
                                        {customer.history.map((item, i) => (
                                            <div key={i} className="flex items-start gap-4 p-4 rounded-[20px] bg-gray-50 hover:bg-[#F4F7FE] transition-colors">
                                                <div className="h-10 w-10 shrink-0 rounded-full bg-white shadow-sm flex items-center justify-center text-[#4318FF]">
                                                    <Clock className="h-5 w-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <h4 className="font-bold text-[#2B3674]">{item.type}</h4>
                                                        <span className="text-xs font-bold text-[#A3AED0]">{item.date}</span>
                                                    </div>
                                                    <p className="text-sm text-gray-500 mt-1">Result: {item.result}</p>
                                                    <p className="text-xs text-[#00BFA5] mt-2 font-medium">Logged by {item.agent}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* 2. CRITICAL CONTEXT CARD (Signals) */}
                    <Card className="rounded-[30px] border-none shadow-soft bg-white p-8">
                        <div className="flex items-center gap-3 mb-0">
                            <AlertCircle className="h-6 w-6 text-[#FF3B30]" />
                            <h3 className="text-xl font-bold text-[#2B3674]">Critical Signals</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {customer.ai_analysis.signals.map((signal, i) => (
                                <div key={i} className="flex items-start gap-3 p-4 rounded-[14px] bg-[#FFF5F5] border border-red-100">
                                    <AlertTriangle className="h-5 w-5 text-[#FF3B30] shrink-0 mt-0.5" />
                                    <span className="text-[#2B3674] font-medium text-sm">{signal}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* === RIGHT COLUMN: VITALS (Span 4) === */}
                <div className="lg:col-span-4 flex flex-col gap-6">

                    {/* 1. RISK SCORE CARD (Small/Square) */}
                    <Card className="rounded-[30px] border-none shadow-soft bg-white p-5 md:p-6 flex flex-col items-center justify-center text-center">
                        <p className="text-[#A3AED0] font-bold text-sm uppercase tracking-wider mb-4">Risk Profile</p>

                        <div className="relative h-32 w-32 mb-4">
                            {/* Simple circular indicator using SVG */}
                            <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#F4F7FE" strokeWidth="3" />
                                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#FF3B30" strokeWidth="3" strokeDasharray={`${customer.risk_score}, 100`} />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-bold text-[#2B3674]">{customer.risk_score}</span>
                                <span className="text-xs text-[#A3AED0] font-bold">HIGH</span>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-[#2B3674]">{customer.sub_segment.replace('_', ' ')}</h3>
                        <p className="text-gray-500 text-sm mt-1">Probability of Default</p>
                    </Card>

                    {/* 2. INTENT VS ABILITY (Gauge) */}
                    <Card className="rounded-[30px] border-none shadow-soft bg-white p-5 md:p-6">
                        <h4 className="text-lg font-bold text-[#2B3674] mb-0">Strategic Matrix</h4>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-bold text-[#A3AED0]">Ability to Pay</span>
                                    <span className="text-sm font-bold text-[#00BFA5]">{customer.ability_score}%</span>
                                </div>
                                <Progress value={customer.ability_score} className="h-3 bg-[#F4F7FE]" indicatorClassName="bg-[#00BFA5]" />
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-bold text-[#A3AED0]">Intent to Pay</span>
                                    <span className="text-sm font-bold text-[#FF3B30]">{customer.intent_score}%</span>
                                </div>
                                <Progress value={customer.intent_score} className="h-3 bg-[#F4F7FE]" indicatorClassName="bg-[#FF3B30]" />
                            </div>
                        </div>

                        <div className="mt-0 p-4 rounded-[14px] bg-[#F4F7FE] text-center">
                            <span className="text-xs font-bold text-[#A3AED0] uppercase">Strategic Verdict</span>
                            <p className="text-lg font-bold text-[#2B3674] mt-1">Aggressive Settlement</p>
                        </div>
                    </Card>

                    {/* 3. QUICK CONTACT */}
                    <Card className="rounded-[30px] border-none shadow-soft bg-white p-5 md:p-6">
                        <div className="flex items-center justify-between mb-0">
                            <h4 className="text-lg font-bold text-[#2B3674]">Next Action</h4>
                            <Badge className="bg-[#FFF5F5] text-[#FF3B30] hover:bg-[#FFF5F5] border-none">Urgent</Badge>
                        </div>

                        <div className="p-4 rounded-[20px] bg-gradient-to-br from-[#4318FF] to-[#6d4aff] text-white shadow-lg mb-0">
                            <p className="opacity-80 text-xs font-medium mb-1">Recommended</p>
                            <p className="font-bold text-lg">{customer.next_action}</p>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <Button className="h-12 w-full rounded-[14px] bg-[#F4F7FE] hover:bg-white border-none shadow-sm text-[#2B3674]">
                                <Phone className="h-5 w-5" />
                            </Button>
                            <Button className="h-12 w-full rounded-[14px] bg-[#F4F7FE] hover:bg-white border-none shadow-sm text-[#2B3674]">
                                <MessageSquare className="h-5 w-5" />
                            </Button>
                            <Button className="h-12 w-full rounded-[14px] bg-[#F4F7FE] hover:bg-white border-none shadow-sm text-[#2B3674]">
                                <Mail className="h-5 w-5" />
                            </Button>
                        </div>
                    </Card>

                </div>
            </div>
        </div>
    );
}
