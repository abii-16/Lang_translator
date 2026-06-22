# 🌍 Multilingual Language Translation Application

A Flask-based multilingual translation web application that dynamically translates web forms and UI elements using state-of-the-art Hugging Face language models. The system supports real-time translation through multiple multilingual models, enabling seamless language switching without page reloads.

## 🚀 Features

* Real-time webpage translation
* Dynamic translation of labels, buttons, placeholders, and form elements
* No page refresh required
* Multiple translation model support
* User-friendly language selection interface
* REST API-based architecture
* Modular frontend and backend design

## 🤖 Supported Models

* Helsinki-NLP OPUS-MT
* Facebook mBART
* Facebook M2M100
* Meta NLLB-200

## 🌐 Supported Languages

* English
* Hindi
* French
* German
* Japanese

## 🛠️ Tech Stack

### Backend

* Flask
* Flask-CORS
* Python

### AI/ML

* Hugging Face Transformers
* PyTorch
* SentencePiece

### Frontend

* HTML
* CSS
* JavaScript

## 📂 Project Structure

```text
Lang_translator/
│
├── translator_new/
│   ├── backend/
│   └── frontend/
│
├── Helsinki_lang/
├── m2m100_facebook/
├── mbart/
├── nllb200/
├── all_lang_models/
│
├── requirements.txt
├── README.md
└── .gitignore
```

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/abii-16/Lang_translator.git
cd Lang_translator
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

## ▶️ Run the Application

Navigate to the backend directory and start the Flask server:

```bash
python app.py
```

Open the frontend in your browser and select:

* Translation Model
* Target Language

The application will automatically translate webpage content in real time.

## 🔄 Workflow

1. User selects a translation model.
2. User selects a target language.
3. Frontend sends translation requests to Flask APIs.
4. Hugging Face models process the text.
5. Translated content is dynamically updated on the webpage.

## 📊 Model Comparison

| Model        | Languages Supported |
| ------------ | ------------------- |
| Helsinki-NLP | 100+                |
| mBART        | 50                  |
| M2M100       | 100+                |
| NLLB-200     | 200+                |

## 🎯 Applications

* Multilingual Websites
* International Forms
* Educational Platforms
* Localization Systems
* Cross-Language User Interfaces

## 🔮 Future Enhancements

* Additional language support
* GPT-based translation models
* Translation confidence scoring
* Translation caching
* Cloud deployment
* User-entered text translation


