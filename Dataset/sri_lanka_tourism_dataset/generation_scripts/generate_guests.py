import numpy as np
import pandas as pd
import random
from ref_data import *
from math import radians, sin, cos, sqrt, atan2

random.seed(7)
np.random.seed(7)
OUT = "/mnt/user-data/outputs"

# ---- load previously generated reference tables ----
df_attractions = pd.read_csv(f"{OUT}/01_attractions.csv")
df_activities = pd.read_csv(f"{OUT}/02_activities.csv")
df_restaurants = pd.read_csv(f"{OUT}/03_restaurants.csv")
df_hotels = pd.read_csv(f"{OUT}/04_hotels.csv")

N_GUESTS = 10000
N_INTERACTIONS = 100000

nat_names = [n[0] for n in NATIONALITIES]
nat_weights = [n[2] for n in NATIONALITIES]
nat_weights = np.array(nat_weights) / sum(nat_weights)

def haversine(lat1, lon1, lat2, lon2):
    R = 6371.0
    p1, p2 = radians(lat1), radians(lat2)
    dphi = radians(lat2 - lat1)
    dlambda = radians(lon2 - lon1)
    a = sin(dphi/2)**2 + cos(p1)*cos(p2)*sin(dlambda/2)**2
    return R * 2 * atan2(sqrt(a), sqrt(1-a))

# ---------------------------------------------------------------
# 9. GUEST PROFILES
# ---------------------------------------------------------------
guest_nationality = np.random.choice(nat_names, size=N_GUESTS, p=nat_weights)
guest_age = np.clip(np.random.normal(38, 13, N_GUESTS).astype(int), 18, 78)
guest_gender = np.random.choice(["Male", "Female", "Other"], size=N_GUESTS, p=[0.49, 0.49, 0.02])

guests = pd.DataFrame({
    "guest_id": [f"G{100000+i}" for i in range(N_GUESTS)],
    "age": guest_age,
    "gender": guest_gender,
    "nationality": guest_nationality,
    "country": guest_nationality,  # country of residence assumed same as nationality for this dataset
    "trip_purpose": np.random.choice(TRIP_PURPOSES, size=N_GUESTS),
    "travel_companion": np.random.choice(TRAVEL_COMPANIONS, size=N_GUESTS, p=[0.22,0.25,0.22,0.16,0.07,0.08]),
    "preferred_activity": np.random.choice(ACTIVITY_PREFS, size=N_GUESTS),
    "secondary_interest": np.random.choice(ACTIVITY_PREFS, size=N_GUESTS),
    "food_preference": np.random.choice(FOOD_PREFS, size=N_GUESTS),
    "dietary_restriction": np.random.choice(DIETARY, size=N_GUESTS, p=[0.55,0.18,0.06,0.1,0.06,0.05]),
    "preferred_budget": np.random.choice(BUDGETS, size=N_GUESTS, p=[0.25,0.4,0.25,0.1]),
    "stay_duration_days": np.random.choice([2,3,4,5,6,7,8,10,14,21], size=N_GUESTS,
                                            p=[0.08,0.14,0.16,0.16,0.13,0.12,0.08,0.06,0.05,0.02]),
    "preferred_region": np.random.choice(LOCATION_NAMES, size=N_GUESTS),
    "preferred_hotel_type": np.random.choice(HOTEL_TYPES, size=N_GUESTS),
    "mobility_requirement": np.random.choice(MOBILITY, size=N_GUESTS, p=[0.82,0.03,0.05,0.06,0.04]),
    "past_visits": np.random.choice([0,1,2,3,4,5], size=N_GUESTS, p=[0.55,0.2,0.12,0.07,0.04,0.02]),
    "preferred_transport": np.random.choice(TRANSPORT_PREFS, size=N_GUESTS),
    "preferred_room_view": np.random.choice(ROOM_VIEWS, size=N_GUESTS),
    "travel_month": np.random.choice(MONTHS, size=N_GUESTS),
})
# domestic guests skew toward local budget/food preferences
domestic_mask = guests["nationality"] == "Sri Lanka"
guests.loc[domestic_mask, "food_preference"] = np.random.choice(
    ["Sri Lankan", "Indian", "Chinese"], size=domestic_mask.sum(), p=[0.7, 0.2, 0.1])

guests.to_csv(f"{OUT}/09_guest_profiles.csv", index=False)
print(f"guest_profiles: {len(guests)} rows")

# ---------------------------------------------------------------
# 10. GUEST INTERACTIONS (TRAINING DATASET)
# ---------------------------------------------------------------
# Pre-index reference tables by location for fast, location-consistent sampling
attr_by_loc = {loc: g for loc, g in df_attractions.groupby("location")}
act_by_loc = {loc: g for loc, g in df_activities.groupby("location")}
rest_by_loc = {loc: g for loc, g in df_restaurants.groupby("location")}
hotel_by_loc = {loc: g for loc, g in df_hotels.groupby("location")}
all_locations = LOCATION_NAMES

weather_types = ["Sunny", "Partly Cloudy", "Rainy", "Overcast"]
season_types = ["Dec-Mar (West/South Peak)", "Apr-Sep (East Coast Peak)", "Inter-monsoon"]

guest_idx = np.random.randint(0, N_GUESTS, size=N_INTERACTIONS)
sampled_guests = guests.iloc[guest_idx].reset_index(drop=True)

rows = []
guest_records = sampled_guests.to_dict("records")

for i, g in enumerate(guest_records):
    # Hotel location: mostly matches guest's preferred region (behavioural realism), sometimes not
    if random.random() < 0.65:
        hotel_loc = g["preferred_region"]
    else:
        hotel_loc = random.choice(all_locations)

    hotels_here = hotel_by_loc.get(hotel_loc)
    if hotels_here is None or len(hotels_here) == 0:
        hotel_loc = random.choice(list(hotel_by_loc.keys()))
        hotels_here = hotel_by_loc[hotel_loc]
    hotel = hotels_here.sample(1).iloc[0]

    # Candidate attraction: nearby location most of the time (simulate realistic guest radius)
    if random.random() < 0.7 and hotel_loc in attr_by_loc:
        attr_loc = hotel_loc
    else:
        attr_loc = random.choice(list(attr_by_loc.keys()))
    attraction = attr_by_loc[attr_loc].sample(1).iloc[0]

    act_loc = attr_loc if attr_loc in act_by_loc else random.choice(list(act_by_loc.keys()))
    activity = act_by_loc[act_loc].sample(1).iloc[0]

    rest_loc = hotel_loc if hotel_loc in rest_by_loc else random.choice(list(rest_by_loc.keys()))
    restaurant = rest_by_loc[rest_loc].sample(1).iloc[0]

    dist_km = round(haversine(hotel["latitude"], hotel["longitude"],
                               attraction["latitude"], attraction["longitude"]), 2)

    weather = random.choice(weather_types)
    season = random.choice(season_types)

    # ---- recommendation label logic (encodes realistic signal for ML training) ----
    score = 0.0
    if g["preferred_activity"] in str(attraction["preferred_activity_tags"]):
        score += 0.35
    if g["preferred_region"] == attr_loc:
        score += 0.25
    if dist_km <= 15:
        score += 0.15
    elif dist_km <= 40:
        score += 0.05
    budget_rank = {"Low": 0, "Medium": 1, "High": 2, "Luxury": 3}
    est_cost = attraction["estimated_cost_lkr"]
    cost_band = 0 if est_cost < 2000 else 1 if est_cost < 8000 else 2 if est_cost < 20000 else 3
    if abs(budget_rank[g["preferred_budget"]] - cost_band) <= 1:
        score += 0.15
    if bool(attraction["family_friendly"]) and g["travel_companion"] == "Family with Children":
        score += 0.1
    if weather == "Rainy" and "hiking" in str(attraction["preferred_activity_tags"]).lower():
        score -= 0.2
    score += np.random.normal(0, 0.12)  # noise
    recommended = 1 if score > 0.45 else 0

    base_rating = 3.2 + score * 2.2
    guest_rating = int(np.clip(round(np.random.normal(base_rating, 0.6)), 1, 5))

    rows.append({
        "interaction_id": f"INT{i+1:07d}",
        "guest_id": g["guest_id"],
        "hotel_id": hotel["hotel_id"],
        "attraction_id": attraction["attraction_id"],
        "activity_id": activity["activity_id"],
        "restaurant_id": restaurant["restaurant_id"],
        "guest_age": g["age"],
        "nationality": g["nationality"],
        "trip_purpose": g["trip_purpose"],
        "travel_companion": g["travel_companion"],
        "preferred_activity": g["preferred_activity"],
        "budget": g["preferred_budget"],
        "hotel_location": hotel_loc,
        "attraction_location": attr_loc,
        "distance_km": dist_km,
        "weather": weather,
        "season": season,
        "attraction_rating": attraction["average_rating"],
        "popularity_score": attraction["popularity_score"],
        "family_friendly": bool(attraction["family_friendly"]),
        "estimated_cost_lkr": int(est_cost),
        "recommended": recommended,
        "guest_rating_after_visit": guest_rating,
    })

    if (i + 1) % 20000 == 0:
        print(f"  {i+1}/{N_INTERACTIONS} interactions generated...")

df_interactions = pd.DataFrame(rows)
df_interactions.to_csv(f"{OUT}/10_guest_interactions.csv", index=False)
print(f"guest_interactions: {len(df_interactions)} rows")
print("Positive label rate:", df_interactions["recommended"].mean().round(3))
