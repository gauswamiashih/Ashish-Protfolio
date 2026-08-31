from flask import Flask, jsonify
import subprocess
import os
import json

app = Flask(__name__)

@app.route("/start_mood")
def start_mood():
    # Run mood detection script
    subprocess.Popen(
        ["python", "mood_detect.py"],
        cwd=os.path.dirname(__file__)
    )
    return jsonify({"status": "listening"})

@app.route("/mood_result")
def mood_result():
    result_file = os.path.join(os.path.dirname(__file__), "mood_result.txt")
    if os.path.exists(result_file):
        with open(result_file, "r") as f:
            try:
                data = json.load(f)
            except:
                return jsonify({"mood": "unknown", "text": ""})
        return jsonify(data)
    else:
        return jsonify({"mood": "waiting", "text": ""})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
