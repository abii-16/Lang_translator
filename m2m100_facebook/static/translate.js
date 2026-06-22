document.addEventListener('DOMContentLoaded', () => {
    // Create translation UI
    const container = document.createElement('div');
    Object.assign(container.style, {
        position: 'fixed',
        top: '10px',
        right: '10px',
        zIndex: '9999',
        background: 'white',
        padding: '10px',
        borderRadius: '5px',
        boxShadow: '0 0 10px rgba(0,0,0,0.2)'
    });

    const dropdown = document.createElement('select');
    dropdown.innerHTML = `
        <option value="en_XX">English</option>
        <option value="hi_IN">Hindi</option>
        <option value="fr_XX">French</option>
        <option value="de_DE">German</option>
        <option value="ja_XX">Japanese</option>
        <option value="es_XX">Spanish</option>
    `;

    const status = document.createElement('div');
    Object.assign(status.style, {
        marginTop: '5px',
        fontSize: '12px',
        color: '#666'
    });

    container.appendChild(dropdown);
    container.appendChild(status);
    document.body.appendChild(container);

    // Store original content
    function storeOriginals() {
        document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, button, label, li, td, th').forEach(el => {
            if (el.textContent.trim() && !el.hasAttribute('data-original') && !container.contains(el)) {
                el.setAttribute('data-original', el.textContent);
            }
        });

        document.querySelectorAll('input, textarea').forEach(el => {
            if (el.placeholder && !el.hasAttribute('data-original-placeholder')) {
                el.setAttribute('data-original-placeholder', el.placeholder);
            }
        });

        document.querySelectorAll('option').forEach(el => {
            if (el.textContent.trim() && !el.hasAttribute('data-original') && !container.contains(el)) {
                el.setAttribute('data-original', el.textContent);
            }
        });
    }

    // Translate function
    async function translatePage(targetLang) {
        if (targetLang === 'en_XX') {
            resetToOriginal();
            return;
        }

        status.textContent = 'Translating...';
        
        try {
            const elements = [
                ...document.querySelectorAll('[data-original]'),
                ...document.querySelectorAll('[data-original-placeholder]')
            ].filter(el => !container.contains(el)); // Skip dropdown and its contents

            for (const el of elements) {
                const text = el.getAttribute('data-original') || el.getAttribute('data-original-placeholder');
                if (text.trim()) {
                    try {
                        const response = await fetch('/translate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                text: text,
                                target_lang: targetLang
                            })
                        });

                        if (!response.ok) throw new Error('Network error');
                        
                        const data = await response.json();
                        if (data.translation) {
                            if (el.hasAttribute('data-original')) {
                                el.textContent = data.translation;
                            } else {
                                el.placeholder = data.translation;
                            }
                        }
                    } catch (e) {
                        console.error(`Failed to translate "${text}":`, e);
                    }
                }
            }
            
            status.textContent = 'Translation complete';
            setTimeout(() => status.textContent = '', 2000);
        } catch (e) {
            status.textContent = 'Translation failed';
            console.error('Translation error:', e);
        }
    }

    // Reset function
    function resetToOriginal() {
        document.querySelectorAll('[data-original]').forEach(el => {
            el.textContent = el.getAttribute('data-original');
        });

        document.querySelectorAll('[data-original-placeholder]').forEach(el => {
            el.placeholder = el.getAttribute('data-original-placeholder');
        });
    }

    // Initialize
    storeOriginals();
    dropdown.addEventListener('change', () => translatePage(dropdown.value));
});
