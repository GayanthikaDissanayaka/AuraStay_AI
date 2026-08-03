import numpy as np
import pandas as pd
import random
from ref_data import *
from attractions_seed import ATTRACTIONS_SEED

random.seed(42)
np.random.seed(42)

OUT = "/mnt/user-data/outputs"
import os
os.makedirs(OUT, exist_ok=True)

loc_lookup = {l[0]: l for l in LOCATIONS}

def jitter(lat, lon, scale=0.01):
    return round(lat + np.random.uniform(-scale, scale), 5), round(lon + np.random.uniform(-scale, scale), 5)

# ---------------------------------------------------------------
# 1. ATTRACTIONS
# ---------------------------------------------------------------
attractions = []
for i, (name, loc, atype, unesco, tags, tod, diff, dur, desc) in enumerate(ATTRACTIONS_SEED, start=1):
    district, province = loc_lookup[loc][1], loc_lookup[loc][2]
    lat, lon = jitter(loc_lookup[loc][3], loc_lookup[loc][4])
    cost = 0 if "National Park" not in atype and random.random() < 0.35 else random.choice([500, 1000, 1500, 2000, 2500, 3000, 4000, 5500, 8500, 10000, 15000, 25000, 30000])
    # national parks / heritage UNESCO sites cost more (foreigner pricing in LKR-equivalent placeholder)
    if "National Park" in atype:
        cost = random.choice([25000, 30000, 35000, 40000])
    elif unesco == "Yes":
        cost = random.choice([1000, 1500, 3000, 4500, 6000])
    suitable_for = random.sample(TRAVEL_COMPANIONS, k=random.randint(2, 4))
    best_season = random.choice(SEASONS)
    attractions.append({
        "attraction_id": f"ATT{i:04d}",
        "attraction_name": name,
        "location": loc,
        "district": district,
        "province": province,
        "latitude": lat,
        "longitude": lon,
        "attraction_type": atype,
        "unesco_status": unesco,
        "preferred_activity_tags": tags,
        "suitable_for": ";".join(suitable_for),
        "best_season": best_season,
        "best_time_of_day": tod,
        "average_visit_duration_hours": dur,
        "difficulty_level": diff,
        "estimated_cost_lkr": cost,
        "opening_hours": "06:00-18:00" if "Beach" not in atype else "00:00-23:59",
        "entry_fee_lkr": cost,
        "weather_suitability": "Clear;Partly Cloudy" if "Hiking" in tags or "hiking" in tags else "Clear;Partly Cloudy;Light Rain",
        "accessibility": random.choice(["Easy Access", "Moderate Walk Required", "Steep/Uneven Terrain"]),
        "family_friendly": random.choice([True, True, True, False]),
        "wheelchair_accessible": random.choice([True, False, False, False]),
        "parking_available": random.choice([True, True, False]),
        "washroom_available": random.choice([True, True, False]),
        "popularity_score": round(random.uniform(60, 99), 1),
        "average_rating": round(random.uniform(3.8, 4.9), 1),
        "review_count": random.randint(150, 25000),
        "image_url_placeholder": f"https://images.example.com/attractions/{i:04d}.jpg",
        "google_maps_link_placeholder": f"https://maps.google.com/?q={lat},{lon}",
        "description": desc,
    })
df_attractions = pd.DataFrame(attractions)
df_attractions.to_csv(f"{OUT}/01_attractions.csv", index=False)

# ---------------------------------------------------------------
# 2. ACTIVITIES
# ---------------------------------------------------------------
activity_catalog = [
    ("Surfing", "Water Sports", "Moderate", 12, ["Arugam Bay", "Hikkaduwa", "Mirissa", "Weligama"]),
    ("Whale Watching", "Marine Wildlife", "Easy", 5, ["Mirissa", "Trincomalee"]),
    ("Dolphin Watching", "Marine Wildlife", "Easy", 5, ["Kalpitiya", "Trincomalee", "Mirissa"]),
    ("Scuba Diving", "Water Sports", "Challenging", 14, ["Hikkaduwa", "Trincomalee", "Nilaveli", "Unawatuna"]),
    ("Snorkeling", "Water Sports", "Easy", 8, ["Hikkaduwa", "Nilaveli", "Pasikuda", "Unawatuna"]),
    ("Boat Safari", "Nature", "Easy", 5, ["Bentota", "Trincomalee", "Negombo"]),
    ("Village Tour", "Culture", "Easy", 6, ["Sigiriya", "Habarana", "Polonnaruwa"]),
    ("Tea Factory Tour", "Culture", "Easy", 6, ["Nuwara Eliya", "Ella", "Haputale", "Bandarawela"]),
    ("Hiking", "Adventure", "Moderate", 8, ["Ella", "Horton Plains", "Adam's Peak", "Knuckles"]),
    ("Camping", "Adventure", "Moderate", 10, ["Belihuloya", "Yala", "Kitulgala"]),
    ("Bird Watching", "Nature", "Easy", 6, ["Sinharaja", "Udawalawe", "Wilpattu", "Kitulgala"]),
    ("Hot Air Balloon", "Adventure", "Easy", 10, ["Dambulla", "Kandalama"]),
    ("Rock Climbing", "Adventure", "Challenging", 12, ["Kitulgala", "Ella"]),
    ("Kayaking", "Water Sports", "Moderate", 10, ["Bentota", "Kitulgala", "Trincomalee"]),
    ("Cycling", "Adventure", "Easy", 8, ["Anuradhapura", "Polonnaruwa", "Ella"]),
    ("Cooking Class", "Culture", "Easy", 5, ["Galle", "Kandy", "Colombo", "Ella"]),
    ("Fishing", "Water Sports", "Easy", 5, ["Negombo", "Trincomalee", "Bentota"]),
    ("Spa", "Wellness", "Easy", 5, ["Bentota", "Kandy", "Nuwara Eliya", "Colombo"]),
    ("Yoga", "Wellness", "Easy", 5, ["Mirissa", "Ella", "Colombo", "Bentota"]),
    ("Cultural Shows", "Culture", "Easy", 5, ["Kandy", "Colombo"]),
    ("Wildlife Safari", "Nature", "Easy", 5, ["Yala", "Udawalawe", "Wilpattu"]),
    ("White Water Rafting", "Adventure", "Moderate", 8, ["Kitulgala"]),
    ("Elephant Watching", "Nature", "Easy", 5, ["Udawalawe", "Minneriya"]),
    ("Stand Up Paddleboarding", "Water Sports", "Easy", 8, ["Bentota", "Mirissa"]),
]
activities = []
aid = 1
for name, cat, diff, min_age, locs in activity_catalog:
    for loc in locs:
        base = loc_lookup.get(loc)
        if base is None:
            # nearby-cluster location not in master list; approximate to nearest known anchor
            base = random.choice(LOCATIONS)
        lat, lon = jitter(base[3], base[4], 0.02)
        activities.append({
            "activity_id": f"ACT{aid:04d}",
            "activity_name": name,
            "location": loc,
            "latitude": lat,
            "longitude": lon,
            "activity_category": cat,
            "difficulty": diff,
            "minimum_age": min_age,
            "recommended_age_group": "12+" if min_age >= 12 else "All Ages",
            "duration_hours": random.choice([1, 2, 3, 4, 6, 8]),
            "estimated_cost_lkr": random.choice([2000, 3500, 5000, 7500, 10000, 15000, 20000, 30000]),
            "best_season": random.choice(SEASONS),
            "weather_suitability": "Clear;Partly Cloudy",
            "family_friendly": random.choice([True, True, False]),
            "booking_required": random.choice([True, True, False]),
            "guide_required": random.choice([True, False]),
            "rating": round(random.uniform(3.9, 4.9), 1),
            "description": f"{name} experience offered in the {loc} area, suitable for {'beginners and experienced participants' if diff!='Challenging' else 'physically fit participants'}.",
        })
        aid += 1
df_activities = pd.DataFrame(activities)
df_activities.to_csv(f"{OUT}/02_activities.csv", index=False)

# ---------------------------------------------------------------
# 3. RESTAURANTS (synthetic names, realistic structure)
# ---------------------------------------------------------------
rest_prefixes = ["Spice", "Ocean", "Lagoon", "Ceylon", "Palm", "Cinnamon", "Sunset", "Golden", "Blue Wave",
                  "Village", "Heritage", "Coral", "Tuk Tuk", "Jungle", "Mango Tree", "Coconut", "Lotus",
                  "Elephant Walk", "Green Leaf", "Saffron", "Curry Leaf", "Banyan", "Driftwood", "Pearl"]
rest_suffixes = ["Restaurant", "Kitchen", "Bistro", "Grill", "Cafe", "Beach House", "Terrace", "Eatery", "Garden Restaurant"]
cuisines = ["Sri Lankan", "Seafood", "Indian", "Chinese", "Italian", "Continental", "Fusion", "BBQ & Grill"]

restaurants = []
rid = 1
for loc_name, district, province, lat0, lon0, rtype in LOCATIONS:
    n = random.randint(4, 7)
    for _ in range(n):
        lat, lon = jitter(lat0, lon0, 0.015)
        budget = random.choices(BUDGETS, weights=[0.3, 0.4, 0.2, 0.1])[0]
        price_map = {"Low": (400, 1200), "Medium": (1200, 3000), "High": (3000, 6500), "Luxury": (6500, 15000)}
        lo, hi = price_map[budget]
        restaurants.append({
            "restaurant_id": f"RES{rid:04d}",
            "restaurant_name": f"{random.choice(rest_prefixes)} {random.choice(rest_suffixes)}",
            "location": loc_name,
            "latitude": lat,
            "longitude": lon,
            "cuisine": random.choice(cuisines),
            "dietary_options": ";".join(random.sample(DIETARY, k=random.randint(1, 3))),
            "average_price_lkr": random.randint(lo, hi),
            "budget_category": budget,
            "opening_hours": random.choice(["07:00-22:00", "11:00-23:00", "08:00-21:30", "12:00-23:30"]),
            "delivery": random.choice([True, False]),
            "takeaway": random.choice([True, True, False]),
            "reservation_required": random.choice([True, False, False]),
            "family_friendly": random.choice([True, True, False]),
            "rating": round(random.uniform(3.5, 4.9), 1),
            "description": f"{cuisines[0] if False else ''}".strip() or f"Popular dining spot in {loc_name} known for {random.choice(cuisines).lower()} cuisine and a relaxed atmosphere.",
        })
        rid += 1
df_restaurants = pd.DataFrame(restaurants)
df_restaurants.to_csv(f"{OUT}/03_restaurants.csv", index=False)

# ---------------------------------------------------------------
# 4. HOTELS (medium-range focus, synthetic names)
# ---------------------------------------------------------------
hotel_prefixes = ["Ceylon", "Serendib", "Cinnamon", "Palm Grove", "Ocean View", "Hillcrest", "Lakeview",
                   "Heritage", "Tea Valley", "Coral Bay", "Misty Mountain", "Golden Sands", "Riverside",
                   "Kandyan", "Emerald", "Amber", "Spice Garden", "Jungle Retreat", "Sapphire", "Breeze"]
hotel_suffixes = ["Resort", "Hotel", "Villas", "Inn", "Boutique Stay", "Retreat", "Guesthouse", "Residency"]

hotels = []
hid = 1
for loc_name, district, province, lat0, lon0, rtype in LOCATIONS:
    n = random.randint(4, 7)
    for _ in range(n):
        lat, lon = jitter(lat0, lon0, 0.02)
        star = random.choices([2, 3, 4], weights=[0.2, 0.55, 0.25])[0]
        price_map = {2: (3500, 7000), 3: (7000, 15000), 4: (15000, 28000)}
        lo, hi = price_map[star]
        category = "Medium-Range" if star in (2, 3) else "Upper Mid-Range"
        hotels.append({
            "hotel_id": f"HTL{hid:04d}",
            "hotel_name": f"{random.choice(hotel_prefixes)} {random.choice(hotel_suffixes)}",
            "hotel_category": category,
            "location": loc_name,
            "latitude": lat,
            "longitude": lon,
            "star_rating": star,
            "price_range_lkr": f"{lo}-{hi}",
            "available_services": ";".join(random.sample(
                ["Airport Pickup", "Laundry", "Room Service", "Tour Desk", "Bicycle Rental", "Currency Exchange"],
                k=random.randint(2, 4))),
            "room_types": ";".join(random.sample(
                ["Standard", "Deluxe", "Family Suite", "Superior", "Triple", "Twin"], k=random.randint(2, 4))),
            "family_friendly": random.choice([True, True, False]),
            "pet_friendly": random.choice([True, False, False, False]),
            "swimming_pool": random.choice([True, True, False]),
            "spa": random.choice([True, False]),
            "restaurant": random.choice([True, True, False]),
            "gym": random.choice([True, False, False]),
            "airport_pickup": random.choice([True, False]),
            "wifi": True,
            "parking": random.choice([True, True, False]),
            "rating": round(random.uniform(3.6, 4.8), 1),
        })
        hid += 1
df_hotels = pd.DataFrame(hotels)
df_hotels.to_csv(f"{OUT}/04_hotels.csv", index=False)

# ---------------------------------------------------------------
# 5. TRANSPORTATION
# ---------------------------------------------------------------
transport_types = [
    ("Train Station", "Sri Lanka Railways", [8000, 0]),
    ("Bus Station", "Sri Lanka Transport Board (SLTB)", [0]),
    ("Taxi Service", "Local Taxi Operator", [1500, 6000]),
    ("Airport Transfer", "Private Transfer Service", [4000, 12000]),
    ("Car Rental", "Local Car Rental Agency", [6000, 15000]),
    ("Tuk Tuk", "Independent Operator", [500, 3000]),
    ("Boat Service", "Local Boat Operator", [1000, 8000]),
]
transportation = []
tid = 1
for loc_name, district, province, lat0, lon0, rtype in LOCATIONS:
    picks = random.sample(transport_types, k=random.randint(3, 5))
    for ttype, provider, costrange in picks:
        lat, lon = jitter(lat0, lon0, 0.015)
        cost = random.randint(min(costrange) if costrange[0] else 100, max(costrange) if max(costrange) else 500)
        transportation.append({
            "transport_id": f"TRN{tid:04d}",
            "transport_type": ttype,
            "provider": provider,
            "location": loc_name,
            "latitude": lat,
            "longitude": lon,
            "operating_hours": "24 Hours" if ttype in ("Taxi Service", "Tuk Tuk", "Airport Transfer") else "05:00-22:00",
            "estimated_cost_lkr": cost,
            "booking_required": ttype in ("Airport Transfer", "Car Rental", "Boat Service"),
        })
        tid += 1
df_transport = pd.DataFrame(transportation)
df_transport.to_csv(f"{OUT}/05_transportation.csv", index=False)

# ---------------------------------------------------------------
# 6. EMERGENCY SERVICES
# ---------------------------------------------------------------
service_types = ["Hospital", "Police", "Tourist Police", "Pharmacy", "ATM", "Fuel Station"]
name_map = {
    "Hospital": "{loc} General Hospital",
    "Police": "{loc} Police Station",
    "Tourist Police": "{loc} Tourist Police Unit",
    "Pharmacy": "{loc} Central Pharmacy",
    "ATM": "Commercial Bank ATM - {loc}",
    "Fuel Station": "Ceypetco Filling Station - {loc}",
}
emergency = []
eid = 1
for loc_name, district, province, lat0, lon0, rtype in LOCATIONS:
    for stype in service_types:
        lat, lon = jitter(lat0, lon0, 0.01)
        phone = f"+94{random.randint(11,91)}{random.randint(1000000,9999999)}"
        emergency.append({
            "service_id": f"SVC{eid:04d}",
            "service_type": stype,
            "name": name_map[stype].format(loc=loc_name),
            "location": loc_name,
            "latitude": lat,
            "longitude": lon,
            "phone": phone,
            "opening_hours": "24 Hours" if stype in ("Hospital", "Police", "Tourist Police") else "08:00-20:00",
        })
        eid += 1
df_emergency = pd.DataFrame(emergency)
df_emergency.to_csv(f"{OUT}/06_emergency_services.csv", index=False)

# ---------------------------------------------------------------
# 7. WEATHER (monthly, by location)
# ---------------------------------------------------------------
# Simplified climate model: SW monsoon (May-Sep) wet on west/south/hill-country;
# NE monsoon (Oct-Jan) wet on east coast; dry zone hot & drier year round.
weather = []
for loc_name, district, province, lat, lon, rtype in LOCATIONS:
    for m_idx, month in enumerate(MONTHS, start=1):
        if rtype == "hill_country" or loc_name in ("Horton Plains", "Adam's Peak"):
            base_temp = random.uniform(14, 20)
            humidity = random.uniform(70, 90)
        elif rtype in ("beach", "nature") and lon > 81.0:  # east coast
            base_temp = random.uniform(26, 32)
            humidity = random.uniform(65, 85)
        else:
            base_temp = random.uniform(27, 33)
            humidity = random.uniform(60, 85)

        east_coast = lon > 81.0 and lat > 6.5
        if east_coast:
            rain_prob = 70 if m_idx in (10, 11, 12, 1) else 25
            season = "Apr-Sep (East Coast Peak)" if m_idx in (4,5,6,7,8,9) else "NE Monsoon (Wet)"
        else:
            rain_prob = 65 if m_idx in (5, 6, 7, 8, 9) else 25
            season = "Dec-Mar (West/South Peak)" if m_idx in (12,1,2,3) else "SW Monsoon (Wet)"

        weather_type = "Rainy" if rain_prob > 55 else random.choice(["Sunny", "Partly Cloudy", "Sunny"])
        weather.append({
            "location": loc_name,
            "month": month,
            "avg_temperature_c": round(base_temp, 1),
            "humidity_pct": round(humidity, 1),
            "rain_probability_pct": rain_prob,
            "weather_type": weather_type,
            "tourist_season": season,
        })
df_weather = pd.DataFrame(weather)
df_weather.to_csv(f"{OUT}/07_weather.csv", index=False)

# ---------------------------------------------------------------
# 8. FESTIVALS & EVENTS
# ---------------------------------------------------------------
festivals = [
    ("Esala Perahera", "Kandy", "July/August", "Religious/Cultural", "Grand procession of dancers, drummers and illuminated elephants honouring the Sacred Tooth Relic."),
    ("Sinhala & Tamil New Year", "Nationwide", "April", "Cultural", "Traditional New Year celebrated with games, sweets and family rituals across the island."),
    ("Vesak Festival", "Nationwide", "May", "Religious", "Buddhist festival marking the birth, enlightenment and passing of the Buddha, with lanterns and pandals."),
    ("Poson Festival", "Anuradhapura / Mihintale", "June", "Religious", "Commemorates the introduction of Buddhism to Sri Lanka, with major observances at Mihintale."),
    ("Kataragama Festival", "Kataragama", "July/August", "Religious", "Multi-faith festival featuring fire-walking and elaborate processions honouring the deity Kataragama."),
    ("Nallur Festival", "Jaffna", "August", "Religious/Cultural", "25-day Hindu festival at Nallur Kandaswamy Kovil featuring chariot processions."),
    ("Galle Literary Festival", "Galle", "January", "Cultural", "International literary festival hosted within the historic Galle Fort."),
    ("Negombo Beach Music Festival", "Negombo", "December", "Music/Entertainment", "Beachside music festival featuring local and international DJs and bands."),
    ("Arugam Bay Surf Festival", "Arugam Bay", "July", "Sports", "Surf competition and beach festival held during the east coast's peak surf season."),
    ("Colombo Food Festival", "Colombo", "September", "Food", "Culinary showcase featuring Sri Lankan and international cuisine from top chefs and restaurants."),
    ("Duruthu Perahera", "Colombo (Kelaniya)", "January", "Religious/Cultural", "Perahera commemorating the Buddha's first visit to Sri Lanka, held at Kelaniya Temple."),
    ("Navam Perahera", "Colombo", "February", "Religious/Cultural", "One of Colombo's grandest peraheras, held at Gangaramaya Temple."),
    ("Deepavali", "Jaffna / Colombo", "October/November", "Religious", "Hindu festival of lights celebrated with oil lamps, sweets and family gatherings."),
    ("Christmas", "Nationwide", "December", "Religious/Cultural", "Widely celebrated across the island with decorations, carols and festive meals."),
    ("Hikkaduwa Beach Festival", "Hikkaduwa", "August", "Music/Entertainment", "Beach party and cultural showcase celebrating Hikkaduwa's surf and coral reef heritage."),
    ("Ramadan / Eid Celebrations", "Nationwide", "Varies (Lunar Calendar)", "Religious", "Observed by Sri Lanka's Muslim community with fasting, prayer and festive gatherings at Eid."),
    ("Ella Flower Festival", "Ella", "March", "Cultural", "Community festival celebrating the hill country's flowering season with local crafts and food stalls."),
    ("Mahiyangana Perahera", "Mahiyangana", "September", "Religious/Cultural", "Perahera honouring the ancient Mahiyangana Stupa, one of the earliest Buddhist sites."),
    ("Trincomalee Kite Festival", "Trincomalee", "June", "Sports/Entertainment", "Coastal kite-flying festival held during the dry, windy inter-monsoon period."),
    ("Sigiriya Cultural Pageant", "Sigiriya", "November", "Cultural", "Evening cultural show recreating royal court life of the ancient Sigiriya kingdom."),
]
df_festivals = pd.DataFrame([{
    "event_id": f"EVT{i+1:03d}", "name": n, "location": l, "month": m, "category": c, "description": d
} for i, (n, l, m, c, d) in enumerate(festivals)])
df_festivals.to_csv(f"{OUT}/08_festivals_events.csv", index=False)

print("Modules 1-8 done:")
for name, df in [("attractions", df_attractions), ("activities", df_activities), ("restaurants", df_restaurants),
                  ("hotels", df_hotels), ("transportation", df_transport), ("emergency", df_emergency),
                  ("weather", df_weather), ("festivals", df_festivals)]:
    print(f"  {name}: {len(df)} rows")
