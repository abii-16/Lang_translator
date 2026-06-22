from transformers import MarianMTModel, MarianTokenizer
import os

MODEL_MAP = {
    "hi_IN": "Helsinki-NLP/opus-mt-en-hi",
    "fr_XX": "Helsinki-NLP/opus-mt-en-fr",
    "de_DE": "Helsinki-NLP/opus-mt-en-de",
    "ja_XX": "Helsinki-NLP/opus-mt-en-jap",
}

BASE_DIR = "./local_models"
os.makedirs(BASE_DIR, exist_ok=True)

for lang_code, model_name in MODEL_MAP.items():
    print(f"📦 Downloading model for {lang_code} ({model_name})...")
    lang_path = os.path.join(BASE_DIR, lang_code)

    try:
        tokenizer = MarianTokenizer.from_pretrained(model_name)
        tokenizer.save_pretrained(lang_path)

        model = MarianMTModel.from_pretrained(model_name)
        model.save_pretrained(lang_path)

        print(f"✅ Saved model to {lang_path}")
    except Exception as e:
        print(f"❌ Failed to download model for {lang_code}: {e}")
