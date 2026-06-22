import os
from huggingface_hub import hf_hub_download

# Required files
ESSENTIAL_FILES = [
    "pytorch_model.bin",
    "tokenizer.json",
    "config.json",
    "sentencepiece.bpe.model",
    "special_tokens_map.json"
]

os.makedirs("C:/nllb_model_cache", exist_ok=True)

print("Downloading essential model files...")
for filename in ESSENTIAL_FILES:
    print(f"\nDownloading {filename}...")
    hf_hub_download(
        repo_id="facebook/nllb-200-distilled-1.3B",
        filename=filename,
        local_dir="C:/nllb_model_cache",
        resume_download=True
    )
print("\nAll files downloaded to C:/nllb_model_cache")