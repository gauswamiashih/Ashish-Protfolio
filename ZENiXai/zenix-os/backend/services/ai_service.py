import os
import requests
import logging
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# Load API credentials from environment
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")

def chat_complete(messages, provider="gemini", system_prompt=None):
    provider = provider.lower()
    
    # Inject system prompt if supplied
    payload_messages = []
    if system_prompt:
        payload_messages.append({"role": "system", "content": system_prompt})
    payload_messages.extend(messages)
    
    # Try preferred provider, fallback on failure
    if provider == "openai" and OPENAI_API_KEY:
        try:
            return call_openai(payload_messages)
        except Exception as e:
            logger.error(f"OpenAI completion failed, falling back to Gemini: {e}")
            
    if provider == "gemini" and GEMINI_API_KEY:
        try:
            return call_gemini(payload_messages)
        except Exception as e:
            logger.error(f"Gemini completion failed, falling back to Ollama: {e}")
            
    # Local fallback to Ollama
    try:
        return call_ollama(payload_messages)
    except Exception as e:
        logger.error(f"Ollama completion failed: {e}")
        return call_local_rule_engine(payload_messages)

def call_local_rule_engine(messages):
    user_query = ""
    for msg in reversed(messages):
        if msg["role"] == "user":
            user_query = msg["content"].lower()
            break
            
    if not user_query:
        return "Greetings! I am ready to monitor systems or process automation queries."
        
    if "help" in user_query or "what can you do" in user_query:
        return "I am your modular ZENiX OS Assistant! I can launch system apps, scan local ports, encrypt documents, analyze directory sizes, run scripts, and capture screenshots. To enable conversational deep reasoning, add your GEMINI_API_KEY to backend env."
        
    if "hello" in user_query or "hi " in user_query or user_query == "hi":
        return "Hello! How can I help you navigate your system, developer logs, or security panels today?"
        
    if "system" in user_query or "stats" in user_query:
        return "System operative telemetry is fully active. Check the left monitor panel to track active CPU, RAM, and disk volumes."

    return f"Processed directive: '{user_query}'. If you'd like deep conversational reasoning, please add GEMINI_API_KEY or OPENAI_API_KEY to your environment variables."

def call_openai(messages):
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json"
    }
    # Translate standard message formats
    formatted_messages = []
    for msg in messages:
        formatted_messages.append({
            "role": "user" if msg["role"] == "user" else "assistant",
            "content": msg["content"]
        })
    data = {
        "model": "gpt-4o-mini",
        "messages": formatted_messages,
        "max_tokens": 512
    }
    res = requests.post("https://api.openai.com/v1/chat/completions", json=data, headers=headers, timeout=10)
    res.raise_for_status()
    return res.json()["choices"][0]["message"]["content"]

def call_gemini(messages):
    # Call Gemini REST endpoint
    headers = {"Content-Type": "application/json"}
    contents = []
    for msg in messages:
        contents.append({
            "role": "user" if msg["role"] == "user" else "model",
            "parts": [{"text": msg["content"]}]
        })
    data = {
        "contents": contents,
        "generationConfig": {"maxOutputTokens": 512}
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
    res = requests.post(url, json=data, headers=headers, timeout=10)
    res.raise_for_status()
    return res.json()["candidates"][0]["content"]["parts"][0]["text"]

def call_ollama(messages):
    # Call local Ollama API
    # Try llama3 or mistral models
    headers = {"Content-Type": "application/json"}
    formatted_prompt = ""
    for msg in messages:
        formatted_prompt += f"{msg['role'].upper()}: {msg['content']}\n"
    formatted_prompt += "ASSISTANT:"
    
    data = {
        "model": "llama3",
        "prompt": formatted_prompt,
        "stream": False
    }
    res = requests.post(f"{OLLAMA_HOST}/api/generate", json=data, headers=headers, timeout=15)
    res.raise_for_status()
    return res.json()["response"]
