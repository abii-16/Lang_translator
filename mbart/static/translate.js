window.addEventListener('DOMContentLoaded', () => {
  // --- 1. Container for Dropdown & Heading ---
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.top = "10px";
  container.style.right = "10px";
  container.style.zIndex = "9999";
  container.style.display = "flex";
  container.style.flexDirection = "column";
  container.style.alignItems = "flex-end";
  container.style.backgroundColor = "white";
  container.style.padding = "8px 10px";
  container.style.borderRadius = "5px";
  container.style.boxShadow = "0 0 10px rgba(0,0,0,0.15)";
  container.style.fontFamily = "Arial, sans-serif";

  // --- 2. Dropdown (Always in English) ---
  const dropdown = document.createElement("select");
  dropdown.id = "languageDropdown";
  dropdown.style.padding = "5px";
  dropdown.style.fontSize = "14px";
  dropdown.style.marginBottom = "5px";
  dropdown.innerHTML = `
    <option value="en_XX">English</option>
    <option value="hi_IN">Hindi</option>
    <option value="fr_XX">French</option>
    <option value="de_DE">German</option>
    <option value="ja_XX">Japanese</option>
  `;

  // --- 3. Heading ---
  const heading = document.createElement("div");
  heading.innerText = "Translate Page";
  heading.style.fontSize = "13px";
  heading.style.color = "#333";
  heading.style.fontWeight = "bold";
  heading.style.textAlign = "right";

  container.appendChild(dropdown);
  container.appendChild(heading);
  document.body.appendChild(container);

  // --- 4. Spinner (Always in English) ---
  const spinner = document.createElement("div");
  spinner.id = "spinner";
  spinner.textContent = "🔄 Translating..."; // ALWAYS in English
  spinner.style.position = "fixed";
  spinner.style.top = "90px";
  spinner.style.right = "15px";
  spinner.style.zIndex = "9999";
  spinner.style.fontWeight = "bold";
  spinner.style.color = "#333";
  spinner.style.display = "none";
  document.body.appendChild(spinner);

  // --- 5. Select Translatable Elements (Exclude UI) ---
  const translatable = Array.from(document.querySelectorAll(
    "h1,h2,h3,h4,h5,h6,p,span,a,button,label,td,th,li,div,strong,b,u,i"
  )).filter(el => el.innerText.trim().length > 0 && !container.contains(el) && el.id !== "spinner");

  const optionElements = Array.from(document.querySelectorAll("select option"))
    .filter(el => el.innerText.trim().length > 0 && !container.contains(el));

  const placeholders = Array.from(document.querySelectorAll("input[placeholder],textarea[placeholder]"))
    .filter(el => !container.contains(el));

  // --- 6. Store Original Content ---
  translatable.forEach(el => {
    if (!el.hasAttribute("data-original")) {
      el.setAttribute("data-original", el.innerText.trim());
    }
  });

  optionElements.forEach(el => {
    if (!el.hasAttribute("data-original")) {
      el.setAttribute("data-original", el.innerText.trim());
    }
  });

  placeholders.forEach(el => {
    if (!el.hasAttribute("data-original-placeholder")) {
      el.setAttribute("data-original-placeholder", el.placeholder);
    }
  });

  // --- 7. Handle Language Change ---
  dropdown.addEventListener("change", async () => {
    const targetLang = dropdown.value;
    if (targetLang === "en_XX") {
      resetToOriginal();
    } else {
      showSpinner();
      await translateAll("en_XX", targetLang);
      hideSpinner();
    }
  });

  // --- 8. Restore English Content ---
  function resetToOriginal() {
    translatable.forEach(el => {
      const original = el.getAttribute("data-original");
      if (original) el.innerText = original;
    });

    optionElements.forEach(el => {
      const original = el.getAttribute("data-original");
      if (original) el.innerText = original;
    });

    placeholders.forEach(el => {
      const original = el.getAttribute("data-original-placeholder");
      if (original) el.placeholder = original;
    });
  }

  function showSpinner() {
    spinner.style.display = "block";
  }

  function hideSpinner() {
    spinner.style.display = "none";
  }

  // --- 9. Translate All Texts ---
  async function translateAll(sourceLang, targetLang) {
    const tasks = [];

    translatable.forEach(el => {
      const original = el.getAttribute("data-original");
      if (original) {
        const task = translateViaAPI(original, sourceLang, targetLang)
          .then(translated => {
            if (translated) el.innerText = translated;
          });
        tasks.push(task);
      }
    });

    optionElements.forEach(el => {
      const original = el.getAttribute("data-original");
      if (original) {
        const task = translateViaAPI(original, sourceLang, targetLang)
          .then(translated => {
            if (translated) el.innerText = translated;
          });
        tasks.push(task);
      }
    });

    placeholders.forEach(el => {
      const original = el.getAttribute("data-original-placeholder");
      if (original) {
        const task = translateViaAPI(original, sourceLang, targetLang)
          .then(translated => {
            if (translated) el.placeholder = translated;
          });
        tasks.push(task);
      }
    });

    await Promise.all(tasks);
  }

  // --- 10. API Call ---
  async function translateViaAPI(text, sourceLang, targetLang) {
    try {
      const response = await fetch("/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, source_lang: sourceLang, target_lang: targetLang })
      });
      const data = await response.json();
      return data.translation || null;
    } catch (err) {
      console.error("Translation failed:", err);
      return null;
    }
  }
});
