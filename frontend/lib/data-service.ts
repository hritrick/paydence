
export interface Customer {
    id: number;
    customer_name: string;
    risk_score: number;
    risk_category: 'High Risk' | 'Medium Risk' | 'Low Risk';
    days_overdue: number;
    amount_due: number;
    calls_made: number;
    last_payment_amount: number;
    estimated_annual_income: number;
    missed_payments: number;
    response_rate: string;
    risk_factors: string[];
    recommended_action: string;
    sub_segment?: string | null;
    sub_segment_reasoning?: string[];
}

import { API_BASE_URL } from "@/lib/config";

// Generate 1000 mock customers
export const generateMockCustomers = (): Customer[] => {
    const customers: Customer[] = [];
    const firstNames = ["Rahul", "Priya", "Amit", "Sneha", "Vikram", "Anjali", "Rajesh", "Pooja", "Manish", "Suresh", "Kavita", "Arjun", "Deepa", "Sanjay", "Meera"];
    const lastNames = ["Sharma", "Patel", "Verma", "Iyer", "Singh", "Gupta", "Kumar", "Reddy", "Malhotra", "Raina", "Joshi", "Das", "Nair", "Mehta", "Shah"];

    for (let i = 1; i <= 1000; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

        const riskScore = Math.floor(Math.random() * 100) + 1;
        let riskCategory: 'High Risk' | 'Medium Risk' | 'Low Risk';
        if (riskScore >= 70) riskCategory = 'High Risk';
        else if (riskScore >= 40) riskCategory = 'Medium Risk';
        else riskCategory = 'Low Risk';

        const daysOverdue = Math.floor(Math.random() * 180);
        const amountDue = Math.floor(Math.random() * 500000) + 5000; // 5k to 5L

        let recommendedAction = "No Action";
        if (riskCategory === "High Risk") recommendedAction = "Legal Notice";
        else if (riskCategory === "Medium Risk") recommendedAction = "Restructuring";
        else recommendedAction = "SMS Reminder";

        customers.push({
            id: i,
            customer_name: `${firstName} ${lastName}`,
            risk_score: riskScore,
            risk_category: riskCategory,
            days_overdue: daysOverdue,
            amount_due: amountDue,
            calls_made: Math.floor(Math.random() * 20),
            last_payment_amount: Math.floor(Math.random() * amountDue * 0.5),
            estimated_annual_income: Math.floor(Math.random() * 1500000) + 300000,
            missed_payments: Math.floor(Math.random() * 12),
            response_rate: ['High', 'Medium', 'Low', 'None'][Math.floor(Math.random() * 4)],
            risk_factors: riskCategory === 'High Risk' ? ["High DTI", "Frequent Misses"] : [],
            recommended_action: recommendedAction,
            sub_segment: riskCategory === 'High Risk' ? (Math.random() > 0.5 ? 'WONT_PAY' : 'CANT_PAY') : null,
            sub_segment_reasoning: []
        });
    }
    return customers;
};

export const fetchCustomers = async (): Promise<Customer[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
        // Try fetching from API if available
        const response = await fetch(`${API_BASE_URL}/api/customers?limit=1000`);
        if (response.ok) {
            return await response.json();
        }
        throw new Error("API fallthrough");
    } catch {
        console.warn("Using mock data generator");
        return generateMockCustomers();
    }
};
