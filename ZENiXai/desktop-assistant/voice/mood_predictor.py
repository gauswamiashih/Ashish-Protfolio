import joblib
import numpy as np
import os

# Dummy mood model (simulated)
# You must have "mood_model_simulated.pkl" created by training earlier

def predict_mood_from_features(features):
    try:
        model_path = os.path.join(os.path.dirname(__file__), "mood_model_simulated.pkl")
        if os.path.exists(model_path):
            model = joblib.load(model_path)
            mood = model.predict([features])[0]
            return mood
    except Exception as e:
        print("Mood predictor model load notice:", e)
    return "happy"

def mood_reply(mood):
    if mood == "happy":
        return "You sound cheerful! That's awesome 😄"
    elif mood == "confused":
        return "Let me help you figure things out 🤔"
    elif mood == "neutral":
        return "I'm here whenever you need me."
    else:
        return "Hmm... can't quite read that mood!"
   
   