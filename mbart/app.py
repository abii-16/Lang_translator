from flask import Flask, request, jsonify, render_template
from transformers import MBartForConditionalGeneration, MBart50Tokenizer
import torch

app = Flask(__name__, static_url_path='/static')

# Load the model and tokenizer from the local directory
local_dir = "./mbart50_local"  # Make sure this directory exists and contains the downloaded model
tokenizer = MBart50Tokenizer.from_pretrained(local_dir)
model = MBartForConditionalGeneration.from_pretrained(local_dir)

# Set device to GPU if available, else CPU
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)

# Translation function
def translate_text(text, source_lang, target_lang):
    tokenizer.src_lang = source_lang
    encoded = tokenizer(text, return_tensors="pt").to(device)
    output = model.generate(**encoded, forced_bos_token_id=tokenizer.lang_code_to_id[target_lang])
    return tokenizer.decode(output[0], skip_special_tokens=True)

# Home route
@app.route("/")
def home():
    return render_template("form.html")

# Translation API route
@app.route("/translate", methods=["POST"])
def translate():
    data = request.json
    text = data.get("text", "")
    source_lang = data.get("source_lang", "en_XX")
    target_lang = data.get("target_lang", "hi_IN")
    translated = translate_text(text, source_lang, target_lang)
    return jsonify({"translation": translated})

# Run the app
if __name__ == "__main__":
    app.run(debug=True)

###################################if it is required to run the model online####################################3333
# from flask import Flask, request, jsonify, render_template
# from transformers import MBartForConditionalGeneration, MBart50Tokenizer
# import torch

# app = Flask(__name__, static_url_path='/static')
# model_name = "facebook/mbart-large-50-many-to-many-mmt"
# tokenizer = MBart50Tokenizer.from_pretrained(model_name)
# model = MBartForConditionalGeneration.from_pretrained(model_name)
# device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
# model.to(device)

# def translate_text(text, source_lang, target_lang):
#     tokenizer.src_lang = source_lang
#     encoded = tokenizer(text, return_tensors="pt").to(device)
#     output = model.generate(**encoded, forced_bos_token_id=tokenizer.lang_code_to_id[target_lang])
#     return tokenizer.decode(output[0], skip_special_tokens=True)

# @app.route("/")
# def home():
#     return render_template("form.html")

# @app.route("/translate", methods=["POST"])
# def translate():
#     data = request.json
#     text = data.get("text", "")
#     source_lang = data.get("source_lang", "en_XX")
#     target_lang = data.get("target_lang", "hi_IN")
#     translated = translate_text(text, source_lang, target_lang)
#     return jsonify({"translation": translated})

# if __name__ == "__main__":
#     app.run(debug=True)
