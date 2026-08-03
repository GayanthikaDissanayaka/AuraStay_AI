"""
Sri Lanka Tourism Recommender — Inference Demo
------------------------------------------------
Loads the trained classifier + regressor and generates ranked attraction
recommendations for a given guest profile.

USAGE (run locally, after downloading these files from Colab):
    - recommender_classifier.pkl
    - rating_regressor.pkl
    - 01_attractions.csv          (from the original dataset)
    - 04_hotels.csv               (from the original dataset)

    python3 recommend.py
"""

import joblib
import pandas as pd
import numpy as np
from math import radians, sin, cos, sqrt, atan2

# ---------------------------------------------------------------
# 1. Load trained models + reference data
# ---------------------------------------------------------------
clf_bundle = joblib.load("recommender_classifier.pkl")
reg_bundle = joblib.load("rating_regressor.pkl")

clf = clf_bundle["model"]
reg = reg_bundle["model"]
encoders = clf_bundle["encoders"]
feature_cols = clf_bundle["feature_cols"]

attractions = pd.read_csv("01_attractions.csv")
hotels = pd.read_csv("04_hotels.csv")


def haversine(lat1, lon1, lat2, lon2):
    R = 6371.0
    p1, p2 = radians(lat1), radians(lat2)
    dphi = radians(lat2 - lat1)
    dlambda = radians(lon2 - lon1)
    a = sin(dphi / 2) ** 2 + cos(p1) * cos(p2) * sin(dlambda / 2) ** 2
    return R * 2 * atan2(sqrt(a), sqrt(1 - a))


def safe_encode(encoder, value):
    """Encode a categorical value; fall back to the most common class if unseen."""
    if value in encoder.classes_:
        return encoder.transform([value])[0]
    return encoder.transform([encoder.classes_[0]])[0]


# ---------------------------------------------------------------
# 2. Define a guest profile (EDIT THIS to test different guests)
# ---------------------------------------------------------------
guest = {
    "guest_age": 34,
    "nationality": "United Kingdom",
    "trip_purpose": "Honeymoon",
    "travel_companion": "Couple",
    "preferred_activity": "Whale Watching",
    "budget": "High",
    "hotel_location": "Mirissa",   # where the guest is staying
    "weather": "Sunny",
    "season": "Dec-Mar (West/South Peak)",
}

# ---------------------------------------------------------------
# 3. Build candidate rows: this guest x every attraction
# ---------------------------------------------------------------
hotel_candidates = hotels[hotels["location"] == guest["hotel_location"]]
if hotel_candidates.empty:
    hotel_row = hotels.sample(1).iloc[0]
else:
    hotel_row = hotel_candidates.sample(1).iloc[0]

rows = []
for _, attr in attractions.iterrows():
    dist_km = round(haversine(hotel_row["latitude"], hotel_row["longitude"],
                               attr["latitude"], attr["longitude"]), 2)
    rows.append({
        "attraction_id": attr["attraction_id"],
        "attraction_name": attr["attraction_name"],
        "attraction_location": attr["location"],
        "nationality": guest["nationality"],
        "trip_purpose": guest["trip_purpose"],
        "travel_companion": guest["travel_companion"],
        "preferred_activity": guest["preferred_activity"],
        "budget": guest["budget"],
        "hotel_location": guest["hotel_location"],
        "weather": guest["weather"],
        "season": guest["season"],
        "guest_age": guest["guest_age"],
        "distance_km": dist_km,
        "attraction_rating": attr["average_rating"],
        "popularity_score": attr["popularity_score"],
        "estimated_cost_lkr": attr["estimated_cost_lkr"],
        "family_friendly": int(bool(attr["family_friendly"])),
        "same_region": int(guest["hotel_location"] == attr["location"]),
    })

cand = pd.DataFrame(rows)

# ---------------------------------------------------------------
# 4. Encode categoricals using the SAME encoders from training
# ---------------------------------------------------------------
cat_cols = ["nationality", "trip_purpose", "travel_companion", "preferred_activity",
            "budget", "hotel_location", "attraction_location", "weather", "season"]

for c in cat_cols:
    cand[c + "_enc"] = cand[c].apply(lambda v: safe_encode(encoders[c], v))

X_cand = cand[feature_cols]

# ---------------------------------------------------------------
# 5. Predict + rank
# ---------------------------------------------------------------
cand["predicted_recommend_prob"] = clf.predict_proba(X_cand)[:, 1]
cand["predicted_rating"] = reg.predict(X_cand)

ranked = cand.sort_values("predicted_recommend_prob", ascending=False)

print(f"\nGuest: {guest['nationality']} | {guest['trip_purpose']} | {guest['travel_companion']}")
print(f"Staying near: {guest['hotel_location']} | Budget: {guest['budget']} | "
      f"Prefers: {guest['preferred_activity']}\n")
print("Top 10 recommended attractions:\n")

top10 = ranked.head(10)[[
    "attraction_name", "attraction_location", "distance_km",
    "predicted_recommend_prob", "predicted_rating"
]].copy()
top10["predicted_recommend_prob"] = top10["predicted_recommend_prob"].round(3)
top10["predicted_rating"] = top10["predicted_rating"].round(2)
top10.index = range(1, len(top10) + 1)

print(top10.to_string())
