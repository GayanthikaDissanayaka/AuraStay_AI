# AuraStay AI — Implementation & Setup Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [What Was Implemented](#what-was-implemented)
3. [Files Created](#files-created)
4. [Files Modified](#files-modified)
5. [How It Works](#how-it-works)
6. [Setup & Run Guide](#setup--run-guide)
7. [Testing the API](#testing-the-api)
8. [Troubleshooting](#troubleshooting)
9. [Future Work](#future-work)

---

## Project Overview

AuraStay AI is a hotel booking and tourism recommendation app for Sri Lanka. The project has 4 components:

```mermaid
graph TB
    subgraph "Frontend"
        A["Mobile App<br/>(Expo / React Native)"]
        B["Admin Panel<br/>(React.js)"]
    end
    subgraph "Backend Services"
        C["Node.js Backend<br/>(Express + MongoDB)"]
        D["ML API<br/>(Flask + Python)"]
    end
    subgraph "External"
        E["Firebase<br/>(Auth + Firestore)"]
        F["Trained ML Model<br/>(Random Forest)"]
    end

    A -->|"Auth, Bookings"| C
    A -->|"Chat, Recommendations"| D
    A -->|"Auth, Data"| E
    B -->|"Admin Operations"| C
    D --- F
```

| Component | Tech Stack | Directory |
|-----------|-----------|-----------|
| Mobile App | Expo (React Native) + TypeScript | `AuraStay/` |
| Node.js Backend | Express + MongoDB + Firebase Admin | `HotelBackend/` |
| Admin Panel | React.js + Firebase | `Admin_panel/` |
| **ML API (NEW)** | **Flask + scikit-learn + pandas** | `ml-api/` |
| Local ML Notebook | Python (Jupyter) | `AuraStay_Chatbot_Local.ipynb` |
| Colab ML Notebook | Python (Google Colab) | `AuraStay_Chatbot.ipynb` |

---

## What Was Implemented

### Problem
The project had a trained **Random Forest ML model** for recommending tourism places, but it was stuck inside a Google Colab notebook. The mobile app's chatbot used **hardcoded keyword-matching** instead of real AI recommendations. There was no connection between the ML model and the app.

### Solution
We implemented **Option B — Standalone Flask ML API**:

1. **Created a Flask API** (`ml-api/app.py`) that loads the trained model and serves recommendations via HTTP endpoints.
2. **Rewrote the Chatbot component** (`Chatbot.tsx`) to call the Flask API instead of using hardcoded responses.
3. **Added API configuration** (`constants/api.ts`) for seamless dev/production URL switching.
4. **Created a local Jupyter notebook** (`AuraStay_Chatbot_Local.ipynb`) to train the model and save output datasets directly to `ml-api/data/`.
5. **Added graceful error handling** — the chatbot falls back to local FAQ answers if the API is unreachable.

---

## Files Created

### 1. `AuraStay_Chatbot_Local.ipynb` — Local Jupyter Training Notebook
Configured specifically for local execution. Generates synthetic datasets (`guest_profiles.csv`, `tourism_places.csv`, `training_interactions.csv`), trains the Random Forest classifier, and saves `random_forest_model.joblib` directly into `ml-api/data/`.

### 2. `ml-api/app.py` — Flask ML API Server
The core backend service. Contains ~460 lines with:

**Endpoints:**

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/` | Health check — confirms API is running and model is loaded |
| `POST` | `/recommend` | Raw ML endpoint — takes a full guest profile, returns top 5 places |
| `POST` | `/chat` | Smart chatbot endpoint — detects intent, returns FAQ or ML recommendations |

**Key components inside the file:**
- **`load_resources()`** — Loads the trained model (`.joblib`) and 3 CSV data files on startup.
- **`get_guest_recommendations()`** — The ML prediction function. Scores tourism places using the Random Forest model and returns top N places with probabilities.
- **`detect_intent()`** — Keyword-based intent classifier to route to FAQ or ML predictions.
- **`DEFAULT_GUEST_PROFILE`** — Demo guest profile for testing.
- **CORS enabled** via `flask-cors`.

### 3. `ml-api/requirements.txt` — Python Dependencies
```
flask==3.1.*
flask-cors==5.0.*
pandas==2.2.*
scikit-learn==1.6.*
joblib==1.4.*
gunicorn==23.0.*
```

### 4. `ml-api/.gitignore`
Ignores Python cache and generated model/data files.

### 5. `ml-api/data/README.md`
Instructions for local notebook execution and Colab export.

### 6. `AuraStay/constants/api.ts` — API URL Configuration
```typescript
import { Platform } from 'react-native';

const DEV_API_URL = Platform.select({
  android: 'http://10.0.2.2:5000',  // Android emulator -> host localhost
  ios: 'http://localhost:5000',      // iOS simulator
  default: 'http://localhost:5000',  // Web / fallback
});

const PROD_API_URL = 'https://your-production-api-url.com';

export const ML_API_URL = __DEV__ ? DEV_API_URL : PROD_API_URL;
```

---

## Files Modified

### `AuraStay/components/Chatbot.tsx` — Complete Rewrite

**New features:**
- **API integration**: `fetchBotResponse()` calls `POST /chat` on the Flask API.
- **Loading indicator**: Shows "Aura is thinking..." spinner.
- **Recommendation cards**: Displays match score %, location, and activity emoji.
- **Error fallback**: Graceful degradation to local FAQ responses if the API is offline.
- **Auto-scroll**: Keeps chat scrolled to bottom.

---

## How It Works

### End-to-End Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Chatbot.tsx
    participant F as Flask API
    participant M as ML Model

    U->>C: Types "Recommend places to visit"
    C->>C: Show user message in chat
    C->>C: Show "Aura is thinking..." spinner
    C->>F: POST /chat {"message": "Recommend places to visit"}
    F->>F: detect_intent() -> "recommendation"
    F->>F: Use DEFAULT_GUEST_PROFILE
    F->>M: get_guest_recommendations()
    M->>M: Score all 10 tourism places
    M->>M: Sort by probability, take top 5
    M-->>F: Top 5 places with probabilities
    F-->>C: {"response": "...", "recommendations": [...]}
    C->>C: Hide spinner
    C->>C: Render text + recommendation cards
    C-->>U: Sees styled recommendation cards
```

---

## Setup & Run Guide

### Step 1: Clone the Repository

```bash
git clone https://github.com/GayanthikaDissanayaka/AuraStay_AI.git
cd AuraStay_AI
```

---

### Step 2: Train Model & Generate Datasets Locally

Run `AuraStay_Chatbot_Local.ipynb` using Jupyter Notebook:

```bash
jupyter notebook
```
- Open `AuraStay_Chatbot_Local.ipynb`.
- Click **Kernel -> Restart & Run All**.

This will automatically create and save all 4 required files directly inside `ml-api/data/`:
- `random_forest_model.joblib`
- `guest_profiles.csv`
- `training_interactions.csv`
- `tourism_places.csv`

---

### Step 3: Set Up & Run the ML API (Flask)

```bash
cd ml-api

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python app.py
```

The API will start on `http://localhost:5000`.

---

### Step 4: Set Up & Run the Node.js Backend

```bash
cd HotelBackend

# Install dependencies
npm install

# Create .env file
echo "MONGODB_URI=mongodb://localhost:27017/aurastay" > .env
echo "PORT=5001" >> .env

# Start server
npm run dev
```

---

### Step 5: Set Up & Run the Mobile App (Expo)

```bash
cd AuraStay

# Install dependencies
npm install

# Start Expo app
npx expo start
```

Press `a` for Android Emulator, `i` for iOS Simulator, or `w` for Web.

---

### Step 6: Set Up & Run the Admin Panel (Optional)

```bash
cd Admin_panel

# Install dependencies
npm install

# Start admin panel
npm start
```

---

## Testing the API

### Health Check

```bash
# PowerShell
Invoke-RestMethod -Uri "http://localhost:5000/" | ConvertTo-Json

# curl
curl http://localhost:5000/
```

### Chat — Recommendation Request

```bash
# PowerShell
Invoke-RestMethod -Uri "http://localhost:5000/chat" -Method Post `
  -ContentType "application/json" `
  -Body '{"message": "recommend places to visit"}' | ConvertTo-Json

# curl
curl -X POST http://localhost:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "recommend places to visit"}'
```

**Sample Output:**
```json
{
  "recommendations": [
    { "place_name": "Little Adams Peak", "location": "Ella", "activity": "Adventure", "recommendation_probability": 0.78 },
    { "place_name": "Whale Watching Mirissa", "location": "Mirissa", "activity": "Wildlife", "recommendation_probability": 0.71 },
    { "place_name": "Arugam Bay Surfing", "location": "Arugam Bay", "activity": "Adventure", "recommendation_probability": 0.68 },
    { "place_name": "Horton Plains", "location": "Nuwara Eliya", "activity": "Nature", "recommendation_probability": 0.63 },
    { "place_name": "Yala Safari", "location": "Yala", "activity": "Wildlife", "recommendation_probability": 0.59 }
  ]
}
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ModuleNotFoundError: No module named 'flask'` | Run `pip install -r requirements.txt` |
| `FileNotFoundError: random_forest_model.joblib` | Run `AuraStay_Chatbot_Local.ipynb` in Jupyter to generate model files |
| `Address already in use: port 5000` | Kill process running on 5000 or change port in `app.py` |
| Chatbot shows "trouble connecting" | Make sure Flask server (`python app.py`) is running |

---

## Future Work

1. **Dynamic guest profiles** — Pull preferences from Firebase user profile instead of using default profile.
2. **Cloud deployment** — Deploy Flask API to Cloud Run, Render, or Railway.
3. **Enhanced NLP** — Integrate LLM or fine-tuned intent classifier.
4. **Interactive Cards** — Click recommendation card to navigate to place details.
