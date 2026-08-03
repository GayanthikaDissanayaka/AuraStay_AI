"""
AuraStay ML Recommendation API

A Flask API that serves tourism place recommendations using a trained
Random Forest model. Extracted from the AuraStay_Chatbot.ipynb notebook.

Endpoints:
    GET  /          — Health check
    POST /recommend — Get top N place recommendations for a guest profile
    POST /chat      — Chatbot endpoint (handles both FAQ and ML recommendations)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import os

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from the mobile app

# ---------------------------------------------------------------------------
# Configuration — paths to model and data files
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

MODEL_PATH = os.path.join(DATA_DIR, "random_forest_model.joblib")
GUEST_DF_PATH = os.path.join(DATA_DIR, "guest_profiles.csv")
INTERACTION_DF_PATH = os.path.join(DATA_DIR, "training_interactions.csv")
PLACE_DF_PATH = os.path.join(DATA_DIR, "tourism_places.csv")

# ---------------------------------------------------------------------------
# Global state — loaded once at startup
# ---------------------------------------------------------------------------
loaded_rf_model = None
place_df_loaded = None
final_df = None
X_train_columns = None
categorical_cols = None

# ---------------------------------------------------------------------------
# FAQ responses for general hotel questions (kept from the original chatbot)
# ---------------------------------------------------------------------------
FAQ_RESPONSES = {
    "booking": (
        "You can book a hotel by going to the Hotels tab and selecting your "
        "preferred hotel. Click \"Book Now\" to proceed with booking."
    ),
    "room service": (
        "Room service is available 24/7. Go to your booking details and "
        "click on \"Housekeeping Services\" to request room service."
    ),
    "food": (
        "You can order food from the hotel's food menu. Select your hotel "
        "and browse the Food Menu section."
    ),
    "qr": (
        "Your room access QR code is available in your booking details. "
        "Go to the Bookings tab and click \"View Room Access QR\"."
    ),
    "checkout": (
        "Checkout time is 11 AM. You can request late checkout through "
        "the housekeeping services."
    ),
    "amenities": (
        "Hotel amenities include swimming pool, gym, spa, restaurant, and "
        "free WiFi. Check the hotel details page for specifics."
    ),
    "cancel": (
        "You can cancel your booking by contacting support or through "
        "your booking details page."
    ),
    "support": (
        "You can reach customer support 24/7 at support@aurastay.com "
        "or call +1 234 567 8900."
    ),
    "check in": (
        "Check-in time is 2 PM. Early check-in may be available upon "
        "request — contact the hotel directly."
    ),
    "wifi": "Free WiFi is available in all hotel rooms and common areas.",
    "pool": (
        "The swimming pool is open from 6 AM to 10 PM. "
        "Towels are provided at the pool area."
    ),
    "spa": (
        "Spa services are available by appointment. "
        "You can book through the Services section of your hotel."
    ),
}

# Keywords that indicate the user wants ML-powered recommendations
RECOMMENDATION_KEYWORDS = [
    "recommend", "suggest", "places", "visit", "tourism",
    "where should", "what to do", "things to do", "attractions",
    "sightseeing", "explore", "adventure", "beach", "nature",
    "culture", "wildlife", "activities", "trip", "travel plan",
]

# Default hardcoded guest profile for demo purposes
# TODO: In the future, collect this from the user's Firebase profile
#       or via a chatbot questionnaire flow.
DEFAULT_GUEST_PROFILE = {
    "guest_id": "DEMO_GUEST",
    "age": 28,
    "gender": "Male",
    "nationality": "Germany",
    "trip_purpose": "Leisure",
    "travel_companion": "Solo",
    "preferred_activity": "Adventure",
    "secondary_interest": "Nature",
    "food_preference": "Local Food",
    "dietary_restriction": "Unknown",
    "preferred_budget": "Mid-range",
    "stay_duration": 5,
    "preferred_region": "Ella",
    "preferred_hotel_type": "Medium Range Hotel",
    "mobility_requirement": "Unknown",
    "past_visits": 1,
    "preferred_transport": "Tuk Tuk",
    "preferred_room_view": "Mountain",
    "travel_month": "March",
}


# ---------------------------------------------------------------------------
# Startup — load model and data
# ---------------------------------------------------------------------------
def load_resources():
    """Load the trained model and CSV data files into memory."""
    global loaded_rf_model, place_df_loaded, final_df
    global X_train_columns, categorical_cols

    print("Loading resources...")

    try:
        # Load the trained Random Forest model
        loaded_rf_model = joblib.load(MODEL_PATH)
        print("  [OK] Model loaded successfully.")

        # Load the CSV data files
        guest_df = pd.read_csv(GUEST_DF_PATH)
        interaction_df = pd.read_csv(INTERACTION_DF_PATH)
        place_df_loaded = pd.read_csv(PLACE_DF_PATH)
        print("  [OK] DataFrames loaded successfully.")

        # Reconstruct final_df (same merge logic as the notebook)
        merged_df = pd.merge(
            interaction_df, guest_df,
            on="guest_id", how="left",
            suffixes=("_interaction", "_guest"),
        )
        final_df = pd.merge(
            merged_df, place_df_loaded,
            on="place_id", how="left",
            suffixes=("_merged", "_place"),
        )

        # Handle missing values (same as notebook preprocessing)
        final_df["dietary_restriction"] = final_df["dietary_restriction"].fillna("Unknown")
        final_df["mobility_requirement"] = final_df["mobility_requirement"].fillna("Unknown")

        # Identify categorical columns (same logic as notebook)
        categorical_cols = final_df.select_dtypes(include="object").columns.tolist()
        categorical_cols = [
            col for col in categorical_cols
            if col not in ["interaction_id", "guest_id", "place_id"]
        ]

        # Get exact feature names expected by the trained model
        if hasattr(loaded_rf_model, "feature_names_in_"):
            X_train_columns = loaded_rf_model.feature_names_in_.tolist()
        else:
            final_df_encoded = pd.get_dummies(final_df, columns=categorical_cols, drop_first=True)
            X_train_columns = final_df_encoded.drop(
                columns=["interaction_id", "guest_id", "place_id", "recommended"]
            ).columns.tolist()

        print("  [OK] Preprocessing complete. API is ready.")

    except FileNotFoundError as e:
        print(f"")
        print(f"  [ERROR] File not found: {e}")
        print("  Make sure the model and CSV files are in the data/ directory.")
        print("  Download them from Google Colab first.")
        print("")
        print("  The API will still start, but /recommend and /chat")
        print("  recommendation features will not work until files are added.")
        print("")

    except Exception as e:
        print(f"")
        print(f"  [ERROR] Error loading resources: {e}")
        print("")


# ---------------------------------------------------------------------------
# Core ML function — generate recommendations
# ---------------------------------------------------------------------------
def get_guest_recommendations(
    new_guest_profile: dict,
    num_recommendations: int = 5,
) -> pd.DataFrame:
    """
    Generate tourism place recommendations for a guest profile.

    Takes a guest profile dict, scores every known tourism place using the
    trained Random Forest model, and returns the top N places ranked by
    recommendation probability.
    """
    predict_rows = []

    for idx, place_row in place_df_loaded.iterrows():
        row = {}

        # IDs
        row["interaction_id"] = f"I_NEW_{idx:04d}"
        row["guest_id"] = new_guest_profile["guest_id"]
        row["place_id"] = place_row["place_id"]

        # Guest profile fields
        row["age"] = new_guest_profile["age"]
        row["gender"] = new_guest_profile["gender"]
        row["secondary_interest"] = new_guest_profile["secondary_interest"]
        row["food_preference"] = new_guest_profile["food_preference"]
        row["dietary_restriction"] = new_guest_profile["dietary_restriction"]
        row["stay_duration"] = new_guest_profile["stay_duration"]
        row["preferred_region"] = new_guest_profile["preferred_region"]
        row["preferred_hotel_type"] = new_guest_profile["preferred_hotel_type"]
        row["mobility_requirement"] = new_guest_profile["mobility_requirement"]
        row["past_visits"] = new_guest_profile["past_visits"]
        row["preferred_transport"] = new_guest_profile["preferred_transport"]
        row["preferred_room_view"] = new_guest_profile["preferred_room_view"]
        row["travel_month"] = new_guest_profile["travel_month"]

        # Interaction-level duplicates with suffixes (matching final_df)
        row["guest_age"] = new_guest_profile["age"]
        row["nationality_interaction"] = new_guest_profile["nationality"]
        row["trip_purpose_interaction"] = new_guest_profile["trip_purpose"]
        row["travel_companion_interaction"] = new_guest_profile["travel_companion"]
        row["preferred_activity_interaction"] = new_guest_profile["preferred_activity"]
        row["budget_merged"] = new_guest_profile["preferred_budget"]

        row["nationality_guest"] = new_guest_profile["nationality"]
        row["trip_purpose_guest"] = new_guest_profile["trip_purpose"]
        row["travel_companion_guest"] = new_guest_profile["travel_companion"]
        row["preferred_activity_guest"] = new_guest_profile["preferred_activity"]
        row["preferred_budget"] = new_guest_profile["preferred_budget"]

        # Place fields
        row["place_name"] = place_row["place_name"]
        row["location"] = place_row["location"]
        row["activity"] = place_row["activity"]
        row["place_activity"] = place_row["activity"]
        row["latitude"] = place_row["latitude"]
        row["longitude"] = place_row["longitude"]
        row["budget_place"] = place_row["budget"]
        row["rating_place"] = place_row["rating"]

        # Use training-set averages for unknown interaction fields
        row["distance_km"] = final_df["distance_km"].mean()
        row["weather"] = final_df["weather"].mode()[0]
        row["rating_merged"] = final_df["rating_merged"].mean()
        row["popularity_score"] = final_df["popularity_score"].mean()
        row["guest_rating_after_visit"] = int(
            final_df["guest_rating_after_visit"].mean().round()
        )

        predict_rows.append(row)

    predict_df = pd.DataFrame(predict_rows)

    # Align columns with training data (excluding 'recommended' target)
    expected_cols = [c for c in final_df.columns if c != "recommended"]
    predict_df = predict_df[expected_cols]

    # One-hot encode categorical features without dropping columns
    predict_df_encoded = pd.get_dummies(predict_df, columns=categorical_cols)

    # Align columns precisely with X_train_columns using reindex
    X_predict = predict_df_encoded.reindex(columns=X_train_columns, fill_value=0)

    # Predict recommendation probabilities
    probabilities = loaded_rf_model.predict_proba(X_predict)[:, 1]
    predict_df["recommendation_probability"] = probabilities

    # Return top N
    top = predict_df.sort_values(
        by="recommendation_probability", ascending=False
    ).head(num_recommendations)

    return top[["place_name", "location", "activity", "recommendation_probability"]]


# ---------------------------------------------------------------------------
# Helper — detect user intent from chat message
# ---------------------------------------------------------------------------
def detect_intent(message: str) -> str:
    """
    Classify a chat message as either 'recommendation' or 'faq'.

    Returns 'recommendation' if the message contains keywords suggesting
    the user wants tourism place suggestions. Otherwise returns 'faq'.
    """
    lower = message.lower()
    for keyword in RECOMMENDATION_KEYWORDS:
        if keyword in lower:
            return "recommendation"
    return "faq"


def get_faq_response(message: str) -> str:
    """Look up a FAQ response by keyword matching."""
    lower = message.lower()
    for keyword, response in FAQ_RESPONSES.items():
        if keyword in lower:
            return response
    return (
        "I'm your AuraStay AI assistant! I can help you with:\n"
        "• Tourism place recommendations — just ask 'recommend places to visit'\n"
        "• Hotel bookings, room service, food ordering\n"
        "• QR codes, amenities, check-in/checkout info\n"
        "• Customer support\n\n"
        "What would you like to know?"
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.route("/", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "AuraStay ML API is running",
        "model_loaded": loaded_rf_model is not None,
        "data_loaded": place_df_loaded is not None,
    }), 200


@app.route("/recommend", methods=["POST"])
def recommend():
    """
    Get tourism place recommendations for a guest profile.

    Expects a JSON body with the full guest profile. Returns the top 5
    recommended places with their recommendation probabilities.
    """
    if loaded_rf_model is None or place_df_loaded is None:
        return jsonify({
            "error": "Model or data not loaded. Ensure files are in data/ directory."
        }), 503

    try:
        guest_profile = request.get_json()
        if not guest_profile:
            return jsonify({"error": "No guest profile in request body."}), 400

        recommendations = get_guest_recommendations(
            new_guest_profile=guest_profile,
            num_recommendations=5,
        )

        return jsonify({
            "recommendations": recommendations.to_dict(orient="records"),
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/chat", methods=["POST"])
def chat():
    """
    Chatbot endpoint — handles natural language messages.

    Expects JSON: { "message": "user's text", "guest_profile": {...} (optional) }

    If the message is about recommendations, runs the ML model and returns
    place suggestions. Otherwise returns a FAQ response.
    """
    if loaded_rf_model is None or place_df_loaded is None:
        # Even if model isn't loaded, still handle FAQ questions
        data = request.get_json() or {}
        message = data.get("message", "")
        intent = detect_intent(message)

        if intent == "recommendation":
            return jsonify({
                "response": (
                    "I'd love to recommend places, but my recommendation model "
                    "isn't loaded yet. Please make sure the model files are "
                    "available and restart the server."
                ),
                "recommendations": None,
            }), 200

        return jsonify({
            "response": get_faq_response(message),
            "recommendations": None,
        }), 200

    try:
        data = request.get_json()
        if not data or "message" not in data:
            return jsonify({"error": "Missing 'message' field."}), 400

        message = data["message"]
        intent = detect_intent(message)

        if intent == "recommendation":
            # Use provided guest profile or fall back to default
            guest_profile = data.get("guest_profile", DEFAULT_GUEST_PROFILE)

            recommendations = get_guest_recommendations(
                new_guest_profile=guest_profile,
                num_recommendations=5,
            )

            recs_list = recommendations.to_dict(orient="records")

            # Build a friendly text response
            response_text = "🌟 Here are my top recommendations for you:\n\n"
            for i, rec in enumerate(recs_list, 1):
                prob = int(rec["recommendation_probability"] * 100)
                response_text += (
                    f"{i}. {rec['place_name']} ({rec['location']})\n"
                    f"   Activity: {rec['activity']} • Match: {prob}%\n\n"
                )
            response_text += "Would you like to know more about any of these places?"

            return jsonify({
                "response": response_text,
                "recommendations": recs_list,
            }), 200

        else:
            # FAQ response
            return jsonify({
                "response": get_faq_response(message),
                "recommendations": None,
            }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    load_resources()
    print("")
    print("  Starting AuraStay ML API on http://localhost:5000")
    print("")
    app.run(host="0.0.0.0", port=5000, debug=True)
