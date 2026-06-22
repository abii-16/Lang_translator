from flask import Flask, request, jsonify, render_template
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
import torch
import os

app = Flask(__name__, static_folder='static', template_folder='templates')

MODEL_PATH = "C:/nllb_model_cache"

# Verify model files exist
required_files = ["config.json", "pytorch_model.bin", "tokenizer.json"]
if not all(os.path.exists(os.path.join(MODEL_PATH, f)) for f in required_files):
    raise FileNotFoundError(f"Model files missing in {MODEL_PATH}")

device = "cuda" if torch.cuda.is_available() else "cpu"
model = None
tokenizer = None

try:
    print(f"Loading model from {MODEL_PATH}...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
    model = AutoModelForSeq2SeqLM.from_pretrained(
        MODEL_PATH,
        torch_dtype=torch.float16 if device == "cuda" else torch.float32
    ).to(device)
    print(f"Model loaded on {device.upper()}!")
except Exception as e:
    print(f"Model loading failed: {e}")
    raise

# Language code mapping (BCP-47 format)
LANG_MAP = {
    "en": {"code": "eng_Latn"},  # English
    "hi": {"code": "hin_Deva"},  # Hindi
    "fr": {"code": "fra_Latn"},  # French
    "de": {"code": "deu_Latn"},  # German
    "ja": {"code": "jpn_Jpan"}   # Japanese
}

# Fixed: Use convert_tokens_to_ids instead of lang_code_to_id
if tokenizer:
    for lang_data in LANG_MAP.values():
        lang_data["token_id"] = tokenizer.convert_tokens_to_ids(lang_data["code"])

def translate_text(text, target_lang):
    if not model or not tokenizer or target_lang == "en":
        return text
        
    try:
        lang_info = LANG_MAP.get(target_lang, LANG_MAP["en"])
        inputs = tokenizer(text, return_tensors="pt").to(device)
        outputs = model.generate(
            **inputs,
            forced_bos_token_id=lang_info["token_id"],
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
    target_lang = data.get("target_lang", "hi")
    
    translated = translate_text(text, target_lang)
    return jsonify({"translation": translated})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
