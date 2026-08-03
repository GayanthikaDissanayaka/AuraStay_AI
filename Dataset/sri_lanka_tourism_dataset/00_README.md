# Sri Lanka Tourism Recommendation Dataset

Synthetic dataset built for training a hotel-guest recommendation model / AI tour guide
assistant, covering 34 major Sri Lankan tourism destinations.

## Files

| File | Rows | Purpose |
|---|---|---|
| `01_attractions.csv` | 49 | Real, named attractions (Sigiriya, Galle Fort, Yala NP, etc.) with location, cost, ratings, tags |
| `02_activities.csv` | 73 | Activity catalog (surfing, safaris, hiking, wellness, etc.) mapped to locations |
| `03_restaurants.csv` | 188 | Synthetic but realistically-structured restaurants, ~5–7 per destination |
| `04_hotels.csv` | 186 | Synthetic medium-range hotels, ~5–7 per destination, 2–4 star |
| `05_transportation.csv` | 130 | Trains, buses, taxis, tuk tuks, car rental, boats per destination |
| `06_emergency_services.csv` | 204 | Hospitals, police, tourist police, pharmacies, ATMs, fuel stations |
| `07_weather.csv` | 408 | Monthly climate profile (34 locations × 12 months) |
| `08_festivals_events.csv` | 20 | Major national and regional festivals |
| `09_guest_profiles.csv` | 10,000 | Synthetic guest demographic/preference profiles |
| `10_guest_interactions.csv` | 100,000 | **Main ML training table** — guest × hotel × attraction × activity × restaurant interactions with a `recommended` (0/1) label and a `guest_rating_after_visit` (1–5) target |

All files are also zipped together in `sri_lanka_tourism_dataset.zip`.

## How the data was built (important — read before using)

This is a **synthetic dataset engineered for ML pipeline development**, not a scraped or
verified real-world dataset. Specifically:

- **Attractions, locations, districts/provinces, and GPS coordinates** are based on real,
  well-known Sri Lankan places (curated from general knowledge). Coordinates are
  town-center approximations with small random jitter — good enough for distance/region
  features, **not** for turn-by-turn navigation. District/province groupings should be
  spot-checked if used in any published or customer-facing product.
- **Hotels and restaurants** have realistic *structure* (pricing bands, star ratings,
  amenities, cuisine types) but **synthetic (invented) names** — they are not real
  businesses. Replace with your real property/restaurant inventory before production use.
- **Guest profiles and interactions** are fully synthetic, generated with weighted random
  distributions (e.g. nationality mix skewed toward realistic tourist source markets,
  age via a normal distribution, budget/activity preferences correlated with trip
  purpose and companion type).
- **The `recommended` label in the interactions table is not random** — it's computed
  from a scoring function that rewards: activity-tag match with guest preference,
  same-region hotel/attraction pairing, short distance, budget-cost alignment, and
  family-friendliness match for families, with Gaussian noise added and a rain-penalty
  for hiking-tagged attractions. This gives the table real learnable signal (~31%
  positive rate) so a recommender trained on it will pick up sensible patterns —
  but the *specific* weights are illustrative, not derived from real guest behavior.
- **Weather** uses a simplified two-monsoon model (SW monsoon wet season for the
  west/south/hill country, NE monsoon wet season for the east coast) with randomized
  temperature/humidity within realistic ranges per region type — not actual
  meteorological records.

## Suggested next steps

1. **Validate anchor data**: if this feeds a customer-facing app, verify attraction
   opening hours/entry fees and hotel/restaurant listings against current sources —
   these change over time and this file was generated from general knowledge, not a
   live source.
2. **Swap in real inventory**: replace `03_restaurants.csv` and `04_hotels.csv` with your
   actual partner hotel and restaurant data, keeping the same schema so the interaction
   table logic still works.
3. **Model training**: `10_guest_interactions.csv` is ready for a standard recommender
   pipeline — use `recommended` as a binary classification target or
   `guest_rating_after_visit` for a regression/ranking target. `guest_id`,
   `attraction_id`, `hotel_id`, etc. are ready-made categorical IDs for embedding layers
   (e.g. matrix factorization, two-tower models, LightGBM ranker).
4. **Scale further**: the generation scripts (`ref_data.py`, `attractions_seed.py`,
   `generate.py`, `generate_guests.py`) are included in the zip — rerun with a different
   random seed or higher `N_GUESTS`/`N_INTERACTIONS` to regenerate at a larger scale, or
   extend `ATTRACTIONS_SEED` with more real attractions per destination.
