document.addEventListener('DOMContentLoaded', () => {
    // Create translation UI (will remain in English)
    const container = document.createElement('div');
    container.className = 'translation-widget';
    container.style.position = 'fixed';
    container.style.top = '10px';
    container.style.right = '10px';
    container.style.zIndex = '9999';
    container.style.background = 'white';
    container.style.padding = '10px';
    container.style.borderRadius = '5px';
    container.style.boxShadow = '0 0 10px rgba(0,0,0,0.2)';
    container.innerHTML = `
        <div style="font-weight:bold;margin-bottom:5px;">Translate Page:</div>
        <select id="languageDropdown">
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="ja">Japanese</option>
        </select>
        <div id="translation-status" style="font-size:12px;color:#666;margin-top:5px;"></div>
    `;
    document.body.appendChild(container);

    // Store original English content
    const originalContents = {
        texts: [],       // {element, originalText}
        placeholders: [], // {element, originalPlaceholder}
        options: []      // {selectElement, originalOptions}
    };

    // Track current language
    let currentLang = 'en';

    function storeOriginals() {
        // Store all text nodes (excluding the translation widget)
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function(node) {
                    if (
                        node.parentNode.closest('.translation-widget') ||
                        node.parentNode.nodeName === 'SCRIPT' ||
                        node.parentNode.nodeName === 'STYLE' ||
                        node.parentNode.isContentEditable
                    ) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            },
            false
        );

        let node;
        while ((node = walker.nextNode())) {
            if (node.textContent.trim()) {
                originalContents.texts.push({
                    element: node.parentNode,
                    original: node.textContent
                });
            }
        }

        // Store all input placeholders (excluding translation widget)
        document.querySelectorAll('input, textarea').forEach(el => {
            if (!el.closest('.translation-widget') && el.placeholder) {
                originalContents.placeholders.push({
                    element: el,
                    original: el.placeholder
                });
            }
        });

        // Store all select options (excluding the language dropdown)
        document.querySelectorAll('select').forEach(select => {
            if (!select.closest('.translation-widget')) {
                originalContents.options.push({
                    selectElement: select,
                    originalOptions: Array.from(select.options).map(opt => ({
                        text: opt.text,
                        value: opt.value
                    })),
                    selectedIndex: select.selectedIndex
                });
            }
        });
    }

    async function translatePage(targetLang) {
        if (targetLang === currentLang) return;

        const status = document.getElementById('translation-status');

        if (targetLang === 'en') {
            status.textContent = 'Restoring English...';
            resetToOriginal();
            currentLang = 'en';
            status.textContent = 'English restored';
            setTimeout(() => status.textContent = '', 2000);
            return;
        }

        status.textContent = 'Translating...';

        try {
            for (const item of originalContents.texts) {
                try {
                    if (item.original.trim()) {
                        const response = await fetch('/translate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                text: item.original,
                                target_lang: targetLang
                            })
                        });

                        const data = await response.json();
                        if (data.translation) {
                            item.element.textContent = data.translation;
                        }
                    }
                } catch (e) {
                    console.error('Error translating text:', e);
                }
            }

            for (const item of originalContents.placeholders) {
                try {
                    if (item.original.trim()) {
                        const response = await fetch('/translate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                text: item.original,
                                target_lang: targetLang
                            })
                        });

                        const data = await response.json();
                        if (data.translation) {
                            item.element.placeholder = data.translation;
                        }
                    }
                } catch (e) {
                    console.error('Error translating placeholder:', e);
                }
            }

            for (const item of originalContents.options) {
                try {
                    item.selectElement.innerHTML = '';

                    for (const option of item.originalOptions) {
                        const response = await fetch('/translate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                text: option.text,
                                target_lang: targetLang
                            })
                        });

                        const data = await response.json();
                        const newOption = document.createElement('option');
                        newOption.value = option.value;
                        newOption.textContent = data.translation || option.text;
                        item.selectElement.add(newOption);
                    }

                    item.selectElement.selectedIndex = item.selectedIndex;
                } catch (e) {
                    console.error('Error translating options:', e);
                }
            }

            currentLang = targetLang;
            status.textContent = 'Translation complete';
            setTimeout(() => status.textContent = '', 2000);
        } catch (e) {
            console.error('Translation error:', e);
            status.textContent = 'Translation failed';
        }
    }

    function resetToOriginal() {
        originalContents.texts.forEach(item => {
            item.element.textContent = item.original;
        });

        originalContents.placeholders.forEach(item => {
            item.element.placeholder = item.original;
        });

        originalContents.options.forEach(item => {
            item.selectElement.innerHTML = '';
            item.originalOptions.forEach(option => {
                const newOption = document.createElement('option');
                newOption.value = option.value;
                newOption.textContent = option.text;
                item.selectElement.add(newOption);
            });
            item.selectElement.selectedIndex = item.selectedIndex;
        });
    }

    // Initialize
    storeOriginals();
    document.getElementById('languageDropdown').addEventListener('change', function () {
        translatePage(this.value);
    });
});
