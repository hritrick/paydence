"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Save, User, Bell, Sliders } from "lucide-react";

export default function SettingsPage() {
    // Profile state
    const [agencyName, setAgencyName] = useState("Paydence Recovery Services");
    const [contactEmail, setContactEmail] = useState("admin@paydence.ai");

    // Threshold state (0-100 scale, displayed as percentage)
    const [highRiskThreshold, setHighRiskThreshold] = useState([30]);
    const [lowRiskThreshold, setLowRiskThreshold] = useState([70]);

    // Notifications state
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [dailyReports, setDailyReports] = useState(true);

    const handleSave = () => {
        // In a real app, this would save to backend
        alert("Settings saved successfully!");
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-brand-navy dark:text-white">
                    Settings
                </h1>
                <p className="text-gray-500">
                    Configure your account and preferences
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Profile Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-brand-navy dark:text-white">
                            <User className="h-5 w-5 text-brand-teal" />
                            Profile Information
                        </CardTitle>
                        <CardDescription>
                            Update your agency details and contact information
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="agency-name">Agency Name</Label>
                            <Input
                                id="agency-name"
                                value={agencyName}
                                onChange={(e) => setAgencyName(e.target.value)}
                                placeholder="Enter agency name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="contact-email">Contact Email</Label>
                            <Input
                                id="contact-email"
                                type="email"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                placeholder="Enter contact email"
                            />
                        </div>

                        <div className="pt-2">
                            <Button
                                onClick={handleSave}
                                className="w-full bg-brand-teal hover:bg-brand-navy"
                            >
                                <Save className="mr-2 h-4 w-4" />
                                Save Profile
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-brand-navy dark:text-white">
                            <Bell className="h-5 w-5 text-brand-navy" />
                            Notifications
                        </CardTitle>
                        <CardDescription>
                            Manage your email alerts and reporting preferences
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="email-alerts" className="text-base font-medium">
                                    Email Alerts
                                </Label>
                                <p className="text-sm text-gray-500">
                                    Receive notifications for high-risk accounts
                                </p>
                            </div>
                            <Switch
                                id="email-alerts"
                                checked={emailAlerts}
                                onCheckedChange={setEmailAlerts}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="daily-reports" className="text-base font-medium">
                                    Daily Reports
                                </Label>
                                <p className="text-sm text-gray-500">
                                    Get daily summary of recovery activities
                                </p>
                            </div>
                            <Switch
                                id="daily-reports"
                                checked={dailyReports}
                                onCheckedChange={setDailyReports}
                            />
                        </div>

                        <div className="pt-2">
                            <Button
                                onClick={handleSave}
                                variant="outline"
                                className="w-full border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"
                            >
                                <Save className="mr-2 h-4 w-4" />
                                Save Preferences
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Risk Thresholds Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-brand-navy dark:text-white">
                        <Sliders className="h-5 w-5 text-yellow-500" />
                        Risk Score Thresholds
                    </CardTitle>
                    <CardDescription>
                        Adjust the criteria for classifying customer risk levels
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    {/* High Risk Threshold */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="high-risk-threshold" className="text-base font-medium">
                                High Risk Threshold
                            </Label>
                            <span className="rounded-md bg-red-100 px-3 py-1 text-sm font-semibold text-red-700 dark:bg-red-900/20">
                                Below {highRiskThreshold[0]}%
                            </span>
                        </div>
                        <p className="text-sm text-gray-500">
                            Customers with payment likelihood below this threshold are marked as high risk
                        </p>
                        <Slider
                            id="high-risk-threshold"
                            min={10}
                            max={50}
                            step={5}
                            value={highRiskThreshold}
                            onValueChange={setHighRiskThreshold}
                            className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>10%</span>
                            <span>50%</span>
                        </div>
                    </div>

                    {/* Low Risk Threshold */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="low-risk-threshold" className="text-base font-medium">
                                Low Risk Threshold
                            </Label>
                            <span className="rounded-md bg-green-100 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-900/20">
                                Above {lowRiskThreshold[0]}%
                            </span>
                        </div>
                        <p className="text-sm text-gray-500">
                            Customers with payment likelihood above this threshold are marked as low risk
                        </p>
                        <Slider
                            id="low-risk-threshold"
                            min={50}
                            max={90}
                            step={5}
                            value={lowRiskThreshold}
                            onValueChange={setLowRiskThreshold}
                            className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>50%</span>
                            <span>90%</span>
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/10">
                        <p className="text-sm text-blue-900 dark:text-blue-200">
                            <strong>Current Configuration:</strong> Customers with payment likelihood below{" "}
                            {highRiskThreshold[0]}% are <span className="font-semibold text-red-600">High Risk</span>,
                            between {highRiskThreshold[0]}% and {lowRiskThreshold[0]}% are{" "}
                            <span className="font-semibold text-yellow-600">Medium Risk</span>, and above{" "}
                            {lowRiskThreshold[0]}% are <span className="font-semibold text-green-600">Low Risk</span>.
                        </p>
                    </div>

                    <div className="pt-2">
                        <Button
                            onClick={handleSave}
                            className="w-full bg-brand-navy hover:bg-brand-teal"
                        >
                            <Save className="mr-2 h-4 w-4" />
                            Save Thresholds
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
