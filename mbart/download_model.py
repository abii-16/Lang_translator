from transformers import MBartForConditionalGeneration, MBart50Tokenizer

model_name = "facebook/mbart-large-50-many-to-many-mmt"
local_dir = "./mbart50_local"

# Download and save model and tokenizer locally
tokenizer = MBart50Tokenizer.from_pretrained(model_name)
tokenizer.save_pretrained(local_dir)

model = MBartForConditionalGeneration.from_pretrained(model_name)
model.save_pretrained(local_dir)
