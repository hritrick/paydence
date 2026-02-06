from typing import Dict, List, Any
import pandas as pd
import numpy as np
from datetime import datetime

class AnalyticsEngine:
    """
    Backend engine for agregating risk, recovery, and strategic data 
    for the Manager's Analytics Dashboard.
    """

    def __init__(self, customers: List[Dict[str, Any]]):
        self.customers = customers

    def generate_dashboard_data(self) -> Dict[str, Any]:
        """
        Generates aggregated metrics for:
        1. Risk Distribution
        2. Intent vs Ability Scatter Plot
        3. Recovery Trends (Mocked for demo)
        4. Action Breakdown
        5. Top Level KPIs
        """
        
        # 1. Risk Distribution
        risk_counts = {"Low Risk": 0, "Medium Risk": 0, "High Risk": 0}
        for c in self.customers:
            cat = c.get('risk_category', 'Medium Risk')
            if cat in risk_counts:
                risk_counts[cat] += 1
        
        risk_distribution = [
            {"name": k, "value": v, "color": self._get_risk_color(k)} 
            for k, v in risk_counts.items()
        ]

        # 2. Intent vs Ability (Scatter Plot Data)
        # In a real ML engine, these are predicted scores. 
        # Here we mock them based on risk profile for the visualization.
        quadrant_data = []
        for c in self.customers:
            # Simulate scores based on risk (High risk = low scores usually)
            risk_score = c.get('risk_score', 50)
            
            # Add some randomness to create a nice scatter
            # High Risk (score > 70) -> Low Ability/Intent
            # Low Risk (score < 30) -> High Ability/Intent
            
            base_ability = 100 - risk_score
            # Add noise (-15 to +15)
            ability = max(5, min(95, base_ability + np.random.randint(-15, 15)))
            
            # Intent is sometimes uncorrelated (Wont Pay vs Cant Pay)
            # If "Wont Pay" (High Risk), Intent is low even if ability is high-ish
            if c.get('sub_segment') == 'WONT_PAY':
                intent = np.random.randint(10, 40)
            elif c.get('sub_segment') == 'CANT_PAY':
                intent = np.random.randint(60, 90) # Wants to pay but broke
            else:
                # Correlated with ability generally
                intent = max(5, min(95, ability + np.random.randint(-10, 20)))

            quadrant_data.append({
                "id": c.get('id'),
                "name": c.get('name'),
                "ability_score": int(ability),
                "intent_score": int(intent),
                "risk_category": c.get('risk_category')
            })

        # 3. Action Breakdown
        actions = {"Automated SMS": 0, "Human Call": 0, "Legal Notice": 0, "Restructuring": 0}
        for c in self.customers:
            action = c.get('recommended_action', 'Call')
            # Normalize to categories
            if "Legal" in action:
                actions["Legal Notice"] += 1
            elif "Restructuring" in action or "Plan" in action:
                actions["Restructuring"] += 1
            elif c.get('risk_category') == 'Low Risk':
                actions["Automated SMS"] += 1
            else:
                actions["Human Call"] += 1
                
        action_distribution = [
            {"name": k, "value": v} for k, v in actions.items() if v > 0
        ]

        # 4. Recovery Trends (Mocked Mockup Data)
        # Simulating a 6-month upward trend
        recovery_trends = [
            {"month": "Mar", "recovered": 850000, "target": 800000},
            {"month": "Apr", "recovered": 920000, "target": 850000},
            {"month": "May", "recovered": 880000, "target": 900000}, # Miss
            {"month": "Jun", "recovered": 1150000, "target": 950000}, # Big jump (AI deployed)
            {"month": "Jul", "recovered": 1280000, "target": 1000000},
            {"month": "Aug", "recovered": 1450000, "target": 1100000},
        ]

        # 5. KPI Summary
        total_debt = sum(c.get('amount_due', 0) for c in self.customers)
        avg_calls = 3.2 # Mock efficiency metric
        accuracy = 94.5 # Mock ML metric

        return {
            "kpis": {
                "total_active_debt": total_debt,
                "recovery_rate": 78.4,
                "avg_calls_per_case": avg_calls,
                "ai_accuracy": accuracy
            },
            "risk_distribution": risk_distribution,
            "quadrant_data": quadrant_data,
            "recovery_trends": recovery_trends,
            "action_distribution": action_distribution
        }

    def _get_risk_color(self, category):
        if category == "High Risk": return "#ef4444"
        if category == "Medium Risk": return "#f59e0b"
        return "#10b981"
