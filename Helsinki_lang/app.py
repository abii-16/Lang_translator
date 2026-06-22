from flask import Flask, request, jsonify, render_template
from transformers import MarianMTModel, MarianTokenizer
import torch
import os

app = Flask(__name__, static_url_path='/static')

# Updated MODEL_MAP with local paths
MODEL_MAP = {
    "hi_IN": "./local_models/hi_IN",
    "fr_XX": "./local_models/fr_XX",
    "de_DE": "./local_models/de_DE",
    "ja_XX": "./local_models/ja_XX",
}

models = {}
tokenizers = {}

def initialize_models():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    for lang, model_path in MODEL_MAP.items():
        try:
            print(f"Loading model from {model_path} for {lang}...")
            tokenizer = MarianTokenizer.from_pretrained(model_path)
            model = MarianMTModel.from_pretrained(model_path)

            if device.type == 'cuda':
                model = model.to(device)

            models[lang] = model
            tokenizers[lang] = tokenizer
            print(f"✅ Loaded model for {lang}")
        except Exception as e:
            print(f"❌ Failed to load model for {lang}: {str(e)}")
            models[lang] = None
            tokenizers[lang] = None

initialize_models()

def translate_text(text, target_lang):
    try:
        if target_lang not in models or not models[target_lang]:
            return text

        model = models[target_lang]
        tokenizer = tokenizers[target_lang]

        inputs = tokenizer([text], return_tensors="pt", truncation=True, padding=True)
        if next(model.parameters()).is_cuda:
            inputs = {k: v.to('cuda') for k, v in inputs.items()}

        outputs = model.generate(**inputs)
        translated = tokenizer.decode(outputs[0], skip_special_tokens=True)

        return translated
    except Exception as e:
        print(f"Translation error for {target_lang}: {str(e)}")
        return text

@app.route("/")
def home():
    return render_template("form.html")

@app.route("/translate", methods=["POST"])
def translate():
    data = request.json
    text = data.get("text", "")
    target_lang = data.get("target_lang", "hi_IN")
    translated = translate_text(text, target_lang)
    return jsonify({"translation": translated})

if __name__ == "__main__":
    app.run(debug=True)

#####################if it is required to run the model online#########################333333333333333333
# from flask import Flask, request, jsonify, render_template
# from transformers import MarianMTModel, MarianTokenizer
# import torch

# app = Flask(__name__, static_url_path='/static')

# # Valid Helsinki-NLP models for our supported languages
# MODEL_MAP = {
#     "hi_IN": "Helsinki-NLP/opus-mt-en-hi",
#     "fr_XX": "Helsinki-NLP/opus-mt-en-fr", 
#     "de_DE": "Helsinki-NLP/opus-mt-en-de",
#     "ja_XX": "Helsinki-NLP/opus-mt-en-jap",
# }

# # Initialize models and tokenizers at startup
# models = {}
# tokenizers = {}

# def initialize_models():
#     device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    
#     for lang, model_name in MODEL_MAP.items():
#         try:
#             print(f"Loading model for {lang}...")
#             tokenizer = MarianTokenizer.from_pretrained(model_name)
#             model = MarianMTModel.from_pretrained(model_name)
            
#             # Handle device placement properly
#             if device.type == 'cuda':
#                 model = model.to(device)
            
#             models[lang] = model
#             tokenizers[lang] = tokenizer
#             print(f"Successfully loaded model for {lang}")
#         except Exception as e:
#             print(f"Failed to load model for {lang}: {str(e)}")
#             models[lang] = None
#             tokenizers[lang] = None

# # Initialize models when starting up
# initialize_models()

# def translate_text(text, target_lang):
#     try:
#         if target_lang not in models or not models[target_lang]:
#             return text
            
#         model = models[target_lang]
#         tokenizer = tokenizers[target_lang]
        
#         inputs = tokenizer([text], return_tensors="pt", truncation=True, padding=True)
        
#         # Move inputs to same device as model
#         if next(model.parameters()).is_cuda:
#             inputs = {k: v.to('cuda') for k, v in inputs.items()}
            
#         outputs = model.generate(**inputs)
#         translated = tokenizer.decode(outputs[0], skip_special_tokens=True)
        
#         return translated
#     except Exception as e:
#         print(f"Translation error for {target_lang}: {str(e)}")
#         return text

# @app.route("/")
# def home():
#     return render_template("form.html")

# @app.route("/translate", methods=["POST"])
# def translate():
#     data = request.json
#     text = data.get("text", "")
#     target_lang = data.get("target_lang", "hi_IN")
#     translated = translate_text(text, target_lang)
#     return jsonify({"translation": translated})

# if __name__ == "__main__":
#     app.run(debug=True)