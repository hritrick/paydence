"use client";

import { useState, use } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Phone, Mail, MapPin, AlertCircle, AlertTriangle,
    MessageSquare, PhoneOff, Send, Lightbulb, PhoneCall, BadgeCheck
} from "lucide-react";
import {
    ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { NegotiationSheet } from "@/components/negotiation-sheet";

// Mock customers data array (matches the FALLBACK_CUSTOMERS from customers/page.tsx)
const MOCK_CUSTOMERS = [
    {
        id: 1,
        name: "Rahul Sharma",
        email: "rahul.sharma@email.com",
        phone: "+91 98765 43210",
        location: "Mumbai, Maharashtra",
        avatar_initials: "RS",
        amount_due: 50000,
        risk_score: 78,
        risk_category: "High Risk",
        sub_segment: "WONT_PAY",
        intent_score: 20,
        ability_score: 60,
        spending_data: [
            { month: "Aug", income: 85000, luxurySpend: 32000, emiPayment: 5000 },
            { month: "Sep", income: 82000, luxurySpend: 28000, emiPayment: 0 },
            { month: "Oct", income: 80000, luxurySpend: 35000, emiPayment: 0 }
        ],
        history: [
            { date: "2 hours ago", type: "WhatsApp", result: "Read, No Reply", icon: "MessageSquare" },
            { date: "Yesterday", type: "Call Attempt", result: "Rejected", icon: "PhoneOff" },
            { date: "3 days ago", type: "SMS", result: "Delivered", icon: "Send" }
        ],
        ai_analysis: {
            why: [
                "Income dropped 15% in last 3 months",
                "Luxury spending increased 40%",
                "Rejected last 5 consecutive calls",
                "Payment fatigue detected"
            ],
            script: "Offer a one-time settlement of ₹45,000 (₹5,000 waiver) if paid today. Emphasize legal consequences if ignored.",
            action: "Call Now",
            channel: "📞 Voice Call"
        }
    },
    {
        id: 2,
        name: "Priya Patel",
        email: "priya.patel@email.com",
        phone: "+91 98765 43211",
        location: "Ahmedabad, Gujarat",
        avatar_initials: "PP",
        amount_due: 35000,
        risk_score: 45,
        risk_category: "Medium Risk",
        sub_segment: "CANT_PAY",
        intent_score: 55,
        ability_score: 60,
        spending_data: [
            { month: "Aug", income: 120000, luxurySpend: 15000, emiPayment: 12000 },
            { month: "Sep", income: 115000, luxurySpend: 12000, emiPayment: 0 },
            { month: "Oct", income: 110000, luxurySpend: 10000, emiPayment: 0 }
        ],
        history: [
            { date: "1 day ago", type: "WhatsApp", result: "Replied - Medical Emergency", icon: "MessageSquare" },
            { date: "2 days ago", type: "Call Attempt", result: "Answered", icon: "Phone" },
            { date: "5 days ago", type: "SMS", result: "Delivered", icon: "Send" }
        ],
        ai_analysis: {
            why: [
                "Recent medical emergency in family",
                "Promised payment next month",
                "Good payment history before this",
                "Income slightly reduced"
            ],
            script: "Show empathy for the medical situation. Offer a restructured payment plan with smaller EMIs over 6 months.",
            action: "WhatsApp",
            channel: "💬 WhatsApp"
        }
    }
];

const getIconComponent = (iconName: string) => {
    const icons = {
        MessageSquare,
        PhoneOff,
        Send,
        Phone
    };
    return icons[iconName as keyof typeof icons] || MessageSquare;
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const [showNegotiation, setShowNegotiation] = useState(false);

    // Unwrap params Promise using React.use()
    const { id } = use(params);
    const customerId = parseInt(id);
    const customer = MOCK_CUSTOMERS.find(c => c.id === customerId) || MOCK_CUSTOMERS[0];

    return (
        <div className="space-y-6 bg-[#F4F7FE] p-6 rounded-lg min-h-screen">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-[#2B3674]">
                    Customer Profile
                </h1>
                <p className="text-gray-500">
                    Comprehensive intelligence and recommended actions
                </p>
            </div>

            {/* 3-Column Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* COLUMN 1: Identity & Verdict */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Profile Card */}
                    <Card className="bg-white rounded-[20px] border-none shadow-sm">
                        <CardHeader>
                            {/* Large Avatar with Initials */}
                            <div className="flex justify-center">
                                <div className="h-24 w-24 rounded-full bg-brand-navy text-white flex items-center justify-center">
                                    <span className="text-3xl font-bold">{customer.avatar_initials}</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-center">
                                <h2 className="text-2xl font-bold text-[#2B3674]">{customer.name}</h2>
                                <p className="text-sm text-gray-500">ID: #{customer.id}</p>
                            </div>

                            {/* Risk Score Circular Display */}
                            <div className="flex justify-center my-6">
                                <div className="relative">
                                    <svg className="w-32 h-32 transform -rotate-90">
                                        <circle
                                            cx="64"
                                            cy="64"
                                            r="56"
                                            stroke="#e5e7eb"
                                            strokeWidth="12"
                                            fill="none"
                                        />
                                        <circle
                                            cx="64"
                                            cy="64"
                                            r="56"
                                            stroke={customer.risk_score >= 70 ? "#ef4444" : customer.risk_score >= 40 ? "#f59e0b" : "#10b981"}
                                            strokeWidth="12"
                                            fill="none"
                                            strokeDasharray={`${(customer.risk_score / 100) * 352} 352`}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-3xl font-bold text-[#2B3674]">{customer.risk_score}</span>
                                        <span className="text-xs text-gray-500">Risk Score</span>
                                    </div>
                                </div>
                            </div>

                            {/* Status Badge */}
                            <div className="flex justify-center">
                                <Badge className="bg-red-100 text-red-700 border-red-300 px-4 py-1">
                                    {customer.risk_category} (Willful Defaulter)
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Contact Info Card */}
                    <Card className="bg-white rounded-[20px] border-none shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base">Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 text-gray-500 shrink-0" />
                                    <span className="text-sm">{customer.phone}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-gray-500 shrink-0" />
                                    <span className="text-sm truncate">{customer.email}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <MapPin className="h-4 w-4 text-gray-500 shrink-0" />
                                    <span className="text-sm">{customer.location}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* COLUMN 2: Intelligence Core */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Intent vs Ability Analysis */}
                    <Card className="bg-white rounded-[20px] border-none shadow-sm">
                        <CardHeader>
                            <CardTitle>Intent vs Ability Analysis</CardTitle>
                            <CardDescription>Behavioral and financial capacity assessment</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Ability Progress */}
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700 ">Ability to Pay</span>
                                    <span className="text-sm font-semibold text-blue-600">{customer.ability_score}%</span>
                                </div>
                                <Progress value={customer.ability_score} className="h-3 bg-gray-200 [&>div]:bg-green-500" />
                                <p className="text-xs text-gray-500 mt-1">Bank balance covers {customer.ability_score}% of EMI</p>
                            </div>

                            {/* Intent Progress */}
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700 ">Intent to Pay</span>
                                    <span className="text-sm font-semibold text-red-600">{customer.intent_score}%</span>
                                </div>
                                <Progress value={customer.intent_score} className="h-3 bg-gray-200 [&>div]:bg-red-500" />
                                <p className="text-xs text-gray-500 mt-1">Rejected last 5 calls</p>
                            </div>

                            {/* Strategy Alert */}
                            <Alert className="bg-red-50 border border-red-100">
                                <AlertTriangle className="h-4 w-4 text-red-600" />
                                <AlertDescription className="text-sm text-red-800">
                                    <strong>Strategy:</strong> Has money but refusing to pay. Apply hard pressure tactics.
                                </AlertDescription>
                            </Alert>

                            {/* Negotiation Assist Button */}
                            {customer.sub_segment === "CANT_PAY" && (
                                <Button
                                    className="w-full bg-[#00BFA5] hover:bg-[#00BFA5]/90 animate-pulse"
                                    size="lg"
                                    onClick={() => setShowNegotiation(true)}
                                >
                                    ✨ Negotiation Assist
                                </Button>
                            )}
                        </CardContent>
                    </Card>

                    {/* Financial DNA Chart */}
                    <Card className="bg-white rounded-[20px] border-none shadow-sm">
                        <CardHeader>
                            <CardTitle>Financial DNA</CardTitle>
                            <CardDescription>Income vs Luxury Spending Pattern</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <ComposedChart
                                    data={customer.spending_data}
                                    margin={{ top: 20, right: 30, left: 30, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" opacity={0.7} />
                                    <XAxis dataKey="month" />
                                    <YAxis width={70} />
                                    <Tooltip
                                        formatter={(value: any) => typeof value === 'number' ? `₹${value.toLocaleString()}` : value}
                                    />
                                    <Legend />
                                    <Bar dataKey="luxurySpend" fill="#ef4444" name="Luxury Spend" />
                                    <Line
                                        type="monotone"
                                        dataKey="income"
                                        stroke="#10b981"
                                        strokeWidth={2}
                                        name="Income"
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>

                            <div className="mt-4 p-4 bg-red-50 rounded-xl border border-red-100">
                                <p className="text-sm text-red-700 flex items-center gap-2">
                                    <Lightbulb className="h-4 w-4 text-yellow-500" />
                                    <span><strong>Insight:</strong> Customer is spending on luxury items instead of paying EMI</span>
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* COLUMN 3: Action Center */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Critical Context */}
                    <Card className="bg-white rounded-[20px] border-none shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <AlertCircle className="h-5 w-5 text-red-500" />
                                Critical Context
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {customer.ai_analysis.why.map((reason, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm">
                                        <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                                        <span className="text-gray-700 ">{reason}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    {/* Recommended Action - Command Module */}
                    <Card className="bg-white rounded-[20px] border border-blue-100 shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Phone className="h-5 w-5 text-teal-600" />
                                    <CardTitle className="text-navy-800 font-semibold text-base">
                                        Recommended Channel: Voice Call
                                    </CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* AI Script - Soft Gray-Blue */}
                            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm font-medium text-slate-700">AI Suggests:</p>
                                    <Button variant="ghost" size="sm" className="text-slate-600 hover:text-teal-600 hover:bg-slate-100 h-auto py-1">
                                        Copy
                                    </Button>
                                </div>
                                <p className="text-sm text-slate-700 leading-relaxed">
                                    "{customer.ai_analysis.script}"
                                </p>
                            </div>

                            {/* Action Button - Full Width, Medium Height */}
                            <Button className="w-full h-10 bg-red-600 hover:bg-red-700 rounded-lg">
                                <PhoneCall className="mr-2 h-4 w-4" />
                                {customer.ai_analysis.action}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Interaction History */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Recent Interactions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {customer.history.map((interaction, i) => {
                                    const IconComponent = getIconComponent(interaction.icon);
                                    return (
                                        <div key={i} className="flex gap-3">
                                            <div className="flex-shrink-0">
                                                <div className="h-8 w-8 rounded-full bg-gray-100  flex items-center justify-center">
                                                    <IconComponent className="h-4 w-4 text-gray-600 " />
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <p className="text-sm font-medium text-[#2B3674]">{interaction.type}</p>
                                                    <span className="text-xs text-gray-500">{interaction.date}</span>
                                                </div>
                                                <p className="text-xs text-gray-600 ">{interaction.result}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </div>

            </div>

            {/* Negotiation Sheet Modal */}
            <NegotiationSheet
                open={showNegotiation}
                onClose={() => setShowNegotiation(false)}
                customer={customer}
            />
        </div>
    );
}
