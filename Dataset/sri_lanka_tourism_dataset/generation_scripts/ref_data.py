# Reference geographic data for Sri Lanka tourism dataset
# Coordinates are approximate town-center values; district/province groupings are
# best-effort for dataset-construction purposes and should be spot-checked before
# any production / publication use.

LOCATIONS = [
    # name, district, province, lat, lon, region_type
    ("Colombo", "Colombo", "Western", 6.9271, 79.8612, "city"),
    ("Negombo", "Gampaha", "Western", 7.2083, 79.8358, "beach"),
    ("Bentota", "Kalutara", "Western", 6.4260, 79.9955, "beach"),
    ("Kalutara", "Kalutara", "Western", 6.5854, 79.9607, "beach"),
    ("Galle", "Galle", "Southern", 6.0535, 80.2210, "heritage"),
    ("Unawatuna", "Galle", "Southern", 6.0108, 80.2489, "beach"),
    ("Mirissa", "Matara", "Southern", 5.9483, 80.4589, "beach"),
    ("Tangalle", "Hambantota", "Southern", 6.0242, 80.7936, "beach"),
    ("Hikkaduwa", "Galle", "Southern", 6.1408, 80.1017, "beach"),
    ("Arugam Bay", "Ampara", "Eastern", 6.8400, 81.8360, "beach"),
    ("Trincomalee", "Trincomalee", "Eastern", 8.5874, 81.2152, "beach"),
    ("Nilaveli", "Trincomalee", "Eastern", 8.6960, 81.1900, "beach"),
    ("Pasikuda", "Batticaloa", "Eastern", 7.9270, 81.5620, "beach"),
    ("Jaffna", "Jaffna", "Northern", 9.6615, 80.0255, "heritage"),
    ("Anuradhapura", "Anuradhapura", "North Central", 8.3114, 80.4037, "heritage"),
    ("Polonnaruwa", "Polonnaruwa", "North Central", 7.9403, 81.0188, "heritage"),
    ("Sigiriya", "Matale", "Central", 7.9570, 80.7603, "heritage"),
    ("Dambulla", "Matale", "Central", 7.8675, 80.6517, "heritage"),
    ("Kandy", "Kandy", "Central", 7.2906, 80.6337, "city"),
    ("Nuwara Eliya", "Nuwara Eliya", "Central", 6.9497, 80.7891, "hill_country"),
    ("Ella", "Badulla", "Uva", 6.8667, 81.0466, "hill_country"),
    ("Haputale", "Badulla", "Uva", 6.7663, 80.9564, "hill_country"),
    ("Badulla", "Badulla", "Uva", 6.9934, 81.0550, "hill_country"),
    ("Bandarawela", "Badulla", "Uva", 6.8319, 80.9877, "hill_country"),
    ("Horton Plains", "Nuwara Eliya", "Central", 6.8021, 80.8046, "nature"),
    ("Yala", "Hambantota", "Southern", 6.3725, 81.5185, "nature"),
    ("Udawalawe", "Ratnapura", "Sabaragamuwa", 6.4408, 80.8890, "nature"),
    ("Wilpattu", "Puttalam", "North Western", 8.4593, 80.0480, "nature"),
    ("Sinharaja", "Ratnapura", "Sabaragamuwa", 6.4064, 80.4930, "nature"),
    ("Kitulgala", "Kegalle", "Sabaragamuwa", 6.9908, 80.4198, "adventure"),
    ("Belihuloya", "Ratnapura", "Sabaragamuwa", 6.6667, 80.7667, "hill_country"),
    ("Adam's Peak", "Ratnapura", "Sabaragamuwa", 6.8096, 80.4994, "pilgrimage"),
    ("Matale", "Matale", "Central", 7.4675, 80.6234, "heritage"),
    ("Ratnapura", "Ratnapura", "Sabaragamuwa", 6.6828, 80.4012, "city"),
]

LOCATION_NAMES = [l[0] for l in LOCATIONS]

NATIONALITIES = [
    ("Sri Lanka", "domestic", 0.30), ("India", "international", 0.10),
    ("United Kingdom", "international", 0.09), ("Germany", "international", 0.07),
    ("Australia", "international", 0.06), ("United States", "international", 0.06),
    ("France", "international", 0.05), ("Russia", "international", 0.05),
    ("China", "international", 0.04), ("Netherlands", "international", 0.03),
    ("Canada", "international", 0.03), ("Japan", "international", 0.03),
    ("South Korea", "international", 0.02), ("Poland", "international", 0.02),
    ("Maldives", "international", 0.02), ("UAE", "international", 0.01),
    ("Switzerland", "international", 0.01), ("Italy", "international", 0.01),
]

TRIP_PURPOSES = ["Leisure", "Honeymoon", "Family Vacation", "Business", "Adventure",
                  "Wellness Retreat", "Cultural Exploration", "Wildlife Tour",
                  "Backpacking", "Pilgrimage", "Beach Holiday", "Eco Tourism"]

TRAVEL_COMPANIONS = ["Solo", "Couple", "Family with Children", "Friends Group", "Business Colleagues", "Family without Children"]

ACTIVITY_PREFS = ["Surfing", "Whale Watching", "Dolphin Watching", "Scuba Diving", "Snorkeling",
                   "Boat Safari", "Village Tour", "Tea Factory Tour", "Hiking", "Camping",
                   "Bird Watching", "Hot Air Balloon", "Rock Climbing", "Kayaking", "Cycling",
                   "Cooking Class", "Fishing", "Spa", "Yoga", "Cultural Shows",
                   "Wildlife Safari", "Historical Sightseeing", "Temple Visits", "White Water Rafting"]

FOOD_PREFS = ["Sri Lankan", "Indian", "Chinese", "Continental", "Seafood", "Vegetarian", "Western", "Fusion"]
DIETARY = ["None", "Vegetarian", "Vegan", "Halal", "Gluten-Free", "Pescatarian"]
BUDGETS = ["Low", "Medium", "High", "Luxury"]
HOTEL_TYPES = ["Boutique Hotel", "Beach Resort", "City Hotel", "Eco Lodge", "Hill Country Villa",
               "Heritage Hotel", "Budget Guesthouse", "Mid-Range Resort"]
MOBILITY = ["None", "Wheelchair Assistance", "Limited Mobility", "Elderly Assistance", "Stroller Access"]
TRANSPORT_PREFS = ["Private Car", "Tuk Tuk", "Train", "Public Bus", "Rental Car", "Taxi App", "Van with Driver"]
ROOM_VIEWS = ["Sea View", "Garden View", "Mountain View", "Pool View", "City View", "Lake View"]
SEASONS = ["Dec-Mar (West/South Peak)", "Apr-Sep (East Coast Peak)", "Inter-monsoon", "Year-round"]
MONTHS = ["January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"]
