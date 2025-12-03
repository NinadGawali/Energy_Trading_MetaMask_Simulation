from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
import requests

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure Gemini API
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

# Backend URL
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5000')

def get_all_listings():
    """Fetch all listings from the backend"""
    try:
        response = requests.get(f'{BACKEND_URL}/api/listings/all')
        if response.status_code == 200:
            return response.json().get('listings', [])
        return []
    except Exception as e:
        print(f"Error fetching listings: {e}")
        return []

def prepare_context(listings):
    """Prepare context for Gemini AI"""
    if not listings:
        return "No historical data available."
    
    context = "Historical Energy Trading Data:\n\n"
    
    for listing in listings:
        context += f"""
Listing ID: {listing['id']}
Provider: {listing['provider_name']}
Energy Source: {listing['energy_source']}
Energy Amount: {listing['energy_amount']} kWh
Price per kWh: {listing['price_per_kwh']} SepoliaETH
Total Price: {listing['total_price']} SepoliaETH
Duration: {listing['duration_hours']} hours
Status: {listing['status']}
Created: {listing['created_at']}
---
"""
    
    return context

def get_price_predictions(listings):
    """Get AI-powered price predictions using Gemini"""
    try:
        context = prepare_context(listings)
        
        prompt = f"""
{context}

Based on the historical energy trading data above, provide price predictions for renewable energy sources.

Analyze the patterns and provide:
1. Average price per kWh for each energy source (Solar, Wind, Hydro)
2. Predicted optimal price range for new listings
3. Price trends (increasing, stable, decreasing)
4. Recommendations for providers on competitive pricing

Format your response as a JSON object with the following structure:
{{
    "predictions": [
        {{
            "energy_source": "Solar",
            "avg_price_per_kwh": 0.0,
            "predicted_price_range": {{"min": 0.0, "max": 0.0}},
            "trend": "stable/increasing/decreasing",
            "recommendation": "text"
        }}
    ],
    "market_summary": "Overall market analysis text",
    "best_time_to_sell": "text recommendation",
    "best_time_to_buy": "text recommendation"
}}

Only return valid JSON, no additional text.
"""
        
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        response = model.generate_content(prompt)
        
        # Extract JSON from response
        response_text = response.text.strip()
        
        # Remove markdown code blocks if present
        if response_text.startswith('```json'):
            response_text = response_text[7:]
        if response_text.startswith('```'):
            response_text = response_text[3:]
        if response_text.endswith('```'):
            response_text = response_text[:-3]
        
        response_text = response_text.strip()
        
        predictions = json.loads(response_text)
        return predictions
        
    except json.JSONDecodeError as e:
        print(f"JSON decode error: {e}")
        return {
            "predictions": [],
            "market_summary": "Unable to generate predictions due to data format error.",
            "best_time_to_sell": "Not available",
            "best_time_to_buy": "Not available"
        }
    except Exception as e:
        print(f"Error getting predictions: {e}")
        return {
            "predictions": [],
            "market_summary": "Unable to generate predictions at this time.",
            "best_time_to_sell": "Not available",
            "best_time_to_buy": "Not available"
        }

@app.route('/')
def home():
    return jsonify({"message": "Energy Price Prediction Service with Gemini AI"})

@app.route('/api/predict', methods=['GET'])
def predict_prices():
    """Get price predictions endpoint"""
    try:
        # Fetch all listings
        listings = get_all_listings()
        
        if not listings:
            return jsonify({
                "predictions": [],
                "market_summary": "No historical data available yet. Start trading to generate predictions!",
                "best_time_to_sell": "Not enough data",
                "best_time_to_buy": "Not enough data",
                "data_points": 0
            }), 200
        
        # Get AI predictions
        predictions = get_price_predictions(listings)
        predictions['data_points'] = len(listings)
        
        return jsonify(predictions), 200
        
    except Exception as e:
        print(f"Error in predict endpoint: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/analyze-vendor/<int:provider_id>', methods=['GET'])
def analyze_vendor(provider_id):
    """Analyze specific vendor's pricing"""
    try:
        listings = get_all_listings()
        vendor_listings = [l for l in listings if l['provider_id'] == provider_id]
        
        if not vendor_listings:
            return jsonify({"error": "No listings found for this vendor"}), 404
        
        context = prepare_context(vendor_listings)
        
        prompt = f"""
{context}

Analyze this specific energy provider's pricing history and provide:
1. Average price they charge per kWh
2. Price consistency (stable, volatile)
3. Competitive analysis compared to market average
4. Pricing recommendation for their next listing

Return valid JSON only:
{{
    "vendor_name": "name",
    "avg_price": 0.0,
    "total_listings": 0,
    "price_consistency": "stable/volatile",
    "competitiveness": "competitive/expensive/cheap",
    "recommendation": "text"
}}
"""
        
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        response = model.generate_content(prompt)
        
        response_text = response.text.strip()
        if response_text.startswith('```json'):
            response_text = response_text[7:]
        if response_text.startswith('```'):
            response_text = response_text[3:]
        if response_text.endswith('```'):
            response_text = response_text[:-3]
        response_text = response_text.strip()
        
        analysis = json.loads(response_text)
        return jsonify(analysis), 200
        
    except Exception as e:
        print(f"Error analyzing vendor: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5001))
    app.run(debug=True, host='0.0.0.0', port=port)
