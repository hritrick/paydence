from typing import Dict, List, Any
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Constants for ROI calculation
COST_PER_CALL = 50  # Cost per voice call in INR
COST_PER_SMS = 1    # Cost per automated SMS in INR
AGENT_HOURLY_RATE = 250  # Agent cost per hour in INR
LEGAL_NOTICE_COST = 1500  # Cost to send a legal notice
TRADITIONAL_CALLS_PER_USER = 5  # Blind strategy: call everyone 5 times
CALL_DURATION_MINUTES = 8  # Average call duration including prep and wrap-up

class ROIEngine:
    """
    Calculates the Return on Investment (ROI), Cost Savings, and Efficiency Delta
    between Traditional Collections (Brute Force) and Paydence AI (Targeted).
    """

    def __init__(self, customers: List[Dict[str, Any]]):
        self.customers = customers
        self.df = pd.DataFrame(customers)

    def calculate_impact(self) -> Dict[str, Any]:
        """
        Main calculation engine comparing Scenario A (Traditional) vs Scenario B (Paydence).
        """
        total_customers = len(self.customers)
        if total_customers == 0:
            return self._get_empty_metrics()

        # ---------------------------------------------------------
        # SCENARIO A: TRADITIONAL / BRUTE FORCE
        # ---------------------------------------------------------
        # Strategy: Call everyone 5 times blindly.
        # Cost: (Users * 5 Calls * Cost/Call)
        
        trad_total_calls = total_customers * TRADITIONAL_CALLS_PER_USER
        trad_outreach_cost = trad_total_calls * COST_PER_CALL
        
        # Traditional Manpower Hours: (Total Calls * 8 mins) / 60
        trad_agent_hours = (trad_total_calls * CALL_DURATION_MINUTES) / 60
        trad_manpower_cost = trad_agent_hours * AGENT_HOURLY_RATE
        
        # Traditional Legal: Sue everyone who is > 90 days overdue (blind application)
        # Assuming 20% of total base usually gets legal notices in brute force models
        # or simplified: anyone > 90 DPD gets a notice.
        trad_legal_cases = len([c for c in self.customers if c.get('days_overdue', 0) > 90])
        trad_legal_cost = trad_legal_cases * LEGAL_NOTICE_COST

        total_cost_traditional = trad_outreach_cost + trad_manpower_cost + trad_legal_cost

        # ---------------------------------------------------------
        # SCENARIO B: PAYDENCE AI (TARGETED)
        # ---------------------------------------------------------
        
        paydence_outreach_cost = 0
        paydence_agent_hours = 0
        paydence_legal_cost = 0
        
        # Iterate through customers and apply AI logic
        for customer in self.customers:
            risk_category = customer.get('risk_category', 'Medium Risk')
            sub_segment = customer.get('sub_segment', '')

            if risk_category == 'High Risk' and sub_segment == 'WONT_PAY':
                # Strategy: 5 Calls + Legal Notice
                calls = 5
                legal = 1
                cost = (calls * COST_PER_CALL) + (legal * LEGAL_NOTICE_COST)
                paydence_legal_cost += (legal * LEGAL_NOTICE_COST)
                
            elif risk_category == 'High Risk': # Implies CAN'T PAY / Payment Fatigue
                # Strategy: 2 Empathetic Calls + 0 Legal (Restructuring instead)
                calls = 2
                legal = 0
                cost = (calls * COST_PER_CALL)
                
            elif risk_category == 'Medium Risk':
                # Strategy: 3 Calls + SMS reminders
                calls = 3
                legal = 0
                cost = (calls * COST_PER_CALL) + (2 * COST_PER_SMS) # Add 2 SMS
                
            else: # Low Risk
                # Strategy: 0 Calls (Automated SMS Nudges)
                calls = 0
                legal = 0
                cost = (3 * COST_PER_SMS) # 3 SMS nudges
            
            # Aggregate Paydence Costs
            paydence_outreach_cost += cost
            
            # Manpower Logic: Only calls take human hours
            hours = (calls * CALL_DURATION_MINUTES) / 60
            paydence_agent_hours += hours

        paydence_manpower_cost = paydence_agent_hours * AGENT_HOURLY_RATE
        total_cost_paydence = paydence_outreach_cost + paydence_manpower_cost # Legal already in outreach loop above? No wait. 
        # Fix: In the loop above, 'cost' included legal for 'WONT_PAY'. 
        # Let's separate it properly for the chart breakdown.
        
        # Re-calculating cleanly with breakdown
        paydence_outreach_cost = 0 
        paydence_legal_cost = 0
        paydence_agent_hours = 0
        
        for customer in self.customers:
            risk_category = customer.get('risk_category', 'Medium Risk')
            sub_segment = customer.get('sub_segment', '')
            
            if risk_category == 'High Risk' and sub_segment == 'WONT_PAY':
                calls = 5
                legal = 1
                sms = 0
            elif risk_category == 'High Risk': # CAN'T PAY
                calls = 2
                legal = 0
                sms = 1
            elif risk_category == 'Medium Risk':
                calls = 3
                legal = 0
                sms = 2
            else: # Low Risk
                calls = 0
                legal = 0
                sms = 3
                
            paydence_outreach_cost += (calls * COST_PER_CALL) + (sms * COST_PER_SMS)
            paydence_legal_cost += (legal * LEGAL_NOTICE_COST)
            paydence_agent_hours += (calls * CALL_DURATION_MINUTES) / 60

        paydence_manpower_cost = paydence_agent_hours * AGENT_HOURLY_RATE
        
        # IMPORTANT: Fix double counting if any
        # Total Paydence = Outreach (Calls+SMS) + Manpower (internal rate) + Legal (External)
        # Note: Usually "Outreach Cost" in BPOs includes manpower, but here we separate "Telecom Cost" and "Manpower Cost" for granularity if needed.
        # However, to keep it simple and comparative:
        # Traditional: (Calls * 50) includes telecom + tech cost. Agent cost is separate.
        
        total_cost_paydence = paydence_outreach_cost + paydence_manpower_cost + paydence_legal_cost

        # ---------------------------------------------------------
        # FINAL METRICS
        # ---------------------------------------------------------
        
        money_saved = total_cost_traditional - total_cost_paydence
        hours_saved = trad_agent_hours - paydence_agent_hours
        legal_cost_avoided = trad_legal_cost - paydence_legal_cost
        
        efficiency_boost = 0
        if total_cost_traditional > 0:
            efficiency_boost = (money_saved / total_cost_traditional) * 100

        return {
            "summary": {
                "total_money_saved": round(money_saved, 2),
                "agent_hours_saved": round(hours_saved, 1),
                "legal_cost_avoided": round(legal_cost_avoided, 2),
                "efficiency_boost_percent": round(efficiency_boost, 1)
            },
            "chart_data": [
                {
                    "category": "Outreach Cost",
                    "Traditional": round(trad_outreach_cost, 2),
                    "Paydence AI": round(paydence_outreach_cost, 2),
                    "amt": round(trad_outreach_cost, 2) # for scaling
                },
                {
                    "category": "Manpower Cost",
                    "Traditional": round(trad_manpower_cost, 2),
                    "Paydence AI": round(paydence_manpower_cost, 2),
                    "amt": round(trad_manpower_cost, 2)
                },
                {
                    "category": "Legal Expenses",
                    "Traditional": round(trad_legal_cost, 2),
                    "Paydence AI": round(paydence_legal_cost, 2),
                    "amt": round(trad_legal_cost, 2)
                }
            ]
        }

    def _get_empty_metrics(self):
        return {
            "summary": {
                "total_money_saved": 0,
                "agent_hours_saved": 0,
                "legal_cost_avoided": 0,
                "efficiency_boost_percent": 0
            },
            "chart_data": []
        }
