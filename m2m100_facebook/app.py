from flask import Flask, request, jsonify, render_template
from transformers import M2M100ForConditionalGeneration, M2M100Tokenizer
import torch
import warnings

warnings.filterwarnings("ignore")

app = Flask(__name__, static_folder='static', template_folder='templates')

# Language code mapping
LANG_MAP = {
    "hi_IN": "hi",  # Hindi
    "fr_XX": "fr",  # French
    "de_DE": "de",  # German
    "ja_XX": "ja",  # Japanese
    "es_XX": "es",  # Spanish
}

# Initialize model
device = "cuda" if torch.cuda.is_available() else "cpu"
try:
    print("Loading translation model...")
    model = M2M100ForConditionalGeneration.from_pretrained(
        "facebook/m2m100_418M",
        torch_dtype=torch.float16 if device == "cuda" else torch.float32
    ).to(device)
    tokenizer = M2M100Tokenizer.from_pretrained("facebook/m2m100_418M")
    print(f"Model loaded successfully on {device.upper()}!")
except Exception as e:
    print(f"Failed to load model: {e}")
    model = None
    tokenizer = None

def translate_text(text, target_lang):
    if not model or not tokenizer:
        return text
        
    try:
        lang_code = LANG_MAP.get(target_lang, "en")
        tokenizer.src_lang = "en"
        inputs = tokenizer(text, return_tensors="pt").to(device)
        outputs = model.generate(
            **inputs,
            forced_bos_token_id=tokenizer.get_lang_id(lang_code),
            max_length=200
        )
        return tokenizer.decode(outputs[0], skip_special_tokens=True)
    except Exception as e:
        print(f"Translation error: {e}")
        return text

@app.route("/")
def home():
    return render_template("form.html")

@app.route("/translate", methods=["POST"])
def translate():
    if not model:
        return jsonify({"error": "Model not loaded"}), 503
        
    data = request.get_json()
    if not data:
        return jsonify({"error": "No JSON data"}), 400
        
    text = data.get("text", "")
    target_lang = data.get("target_lang", "hi_IN")
    
    translated = translate_text(text, target_lang)
    return jsonify({"translation": translated})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)