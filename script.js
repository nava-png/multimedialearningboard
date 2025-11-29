/* ---------------------------
   1. Tailwind Configuration
   --------------------------- */
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Quicksand"', 'sans-serif'],
                display: ['"Fredoka"', 'sans-serif'],
                mono: ['"Space Mono"', 'monospace'],
            },
            colors: {
                'fun-yellow': '#ffd43b',
                'fun-pink': '#ff9cc7',
                'fun-blue': '#8ce9ff',
                'fun-mint': '#96f2d7',
                'fun-black': '#1a1a1a',
                'fun-white': '#ffffff',
                'fun-bg': '#fff9db', // Light yellow paper
            },
            boxShadow: {
                'hard': '4px 4px 0px 0px #1a1a1a',
                'hard-sm': '2px 2px 0px 0px #1a1a1a',
                'hard-lg': '8px 8px 0px 0px #1a1a1a',
            },
            borderRadius: {
                'blob': '20px',
            },
            animation: {
                'wiggle': 'wiggle 1s ease-in-out infinite',
            },
            keyframes: {
                wiggle: {
                    '0%, 100%': { transform: 'rotate(-1deg)' },
                    '50%': { transform: 'rotate(1deg)' },
                }
            }
        }
    }
}

/* ---------------------------
   2. Application Logic
   --------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    // --- CONFIGURATION ---
    // REPLACE WITH YOUR GOOGLE SCRIPT URL AFTER DEPLOYING
    const SCRIPT_URL = "YOUR_WEB_APP_URL_HERE";
    const IS_DEMO = SCRIPT_URL === "YOUR_WEB_APP_URL_HERE";

    // --- DOM ELEMENTS ---
    const fileInput = document.getElementById('fileInput');
    const previewImg = document.getElementById('preview-img');
    const placeholder = document.getElementById('preview-placeholder');
    const locationSelect = document.getElementById('locationSelect');
    const otherInputContainer = document.getElementById('otherInputContainer');
    const otherLocationInput = document.getElementById('otherLocationInput');
    const refreshBtn = document.getElementById('refreshBtn');
    let compressedImageBase64 = "";

    // 1. Logic for "Other" field
    locationSelect.addEventListener('change', (e) => {
        if(e.target.value.includes("Other")) {
            otherInputContainer.classList.remove('hidden');
            otherLocationInput.required = true;
        } else {
            otherInputContainer.classList.add('hidden');
            otherLocationInput.required = false;
            otherLocationInput.value = ""; // clear it
        }
    });

    // 2. Handle File Selection
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const maxWidth = 1200;
                    const scaleSize = maxWidth / img.width;
                    canvas.width = maxWidth;
                    canvas.height = img.height * scaleSize;

                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    compressedImageBase64 = canvas.toDataURL('image/jpeg', 0.85);

                    previewImg.src = compressedImageBase64;
                    previewImg.classList.remove('hidden');
                    placeholder.classList.add('hidden');
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    // 3. Handle Submission
    document.getElementById('scoutForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!compressedImageBase64 && !IS_DEMO) { alert("Snap a pic first! 📸"); return; }

        const btn = document.getElementById('submitBtn');
        const originalText = btn.innerText;
        btn.innerText = "Submitting...";
        btn.disabled = true;

        const formData = new FormData(e.target);

        // Logic to handle "Other"
        let finalLocation = formData.get("location");
        if (finalLocation.includes("Other")) {
            finalLocation = otherLocationInput.value || "Mystery Object";
        }

        const payload = {
            image: compressedImageBase64 || "https://placehold.co/800x600/f1f5f9/1e293b?text=DEMO",
            filename: "quirky_drop_" + Date.now() + ".jpg",
            name: formData.get("name"),
            location: finalLocation,
            concept: formData.get("concept"),
            critique: formData.get("critique")
        };

        const handleSuccess = () => {
            closeUpload();
            document.getElementById('scoutForm').reset();
            otherInputContainer.classList.add('hidden'); // reset visibility
            compressedImageBase64 = "";
            previewImg.classList.add('hidden');
            placeholder.classList.remove('hidden');

            renderCard({
                imageUrl: payload.image,
                location: payload.location,
                concept: payload.concept,
                critique: payload.critique,
                name: payload.name
            }, true);

            btn.innerText = originalText;
            btn.disabled = false;
        };

        if (IS_DEMO) {
            setTimeout(handleSuccess, 1200);
        } else {
            fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) })
                .then(res => res.json()).then(handleSuccess)
                .catch(err => { console.error(err); btn.disabled = false; btn.innerText = "Error 💀"; });
        }
    });

    // 4. Load Feed
    window.loadFeed = function() { // Made global to be accessible by inline onclick
        const feed = document.getElementById('feed');
        feed.innerHTML = `
            <div class="col-span-full py-40 flex flex-col items-center justify-center">
                <div class="text-6xl mb-4 animate-bounce">👾</div>
                <span class="font-display text-2xl bg-fun-white px-4 py-2 border-4 border-fun-black shadow-hard transform -rotate-2">Loading...</span>
            </div>
        `;

        if (IS_DEMO) {
            setTimeout(() => {
                feed.innerHTML = "";
                const demoData = [
                    { imageUrl: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80", location: "App UI", concept: "Aesthetic-Usability", critique: "Clean interface implies high usability, loving the whitespace!", name: "D. Chen" },
                    { imageUrl: "https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?auto=format&fit=crop&w=800&q=80", location: "Signage", concept: "Coherence Principle", critique: "Removes extraneous decoration. Super clear!", name: "S. Miller" },
                    { imageUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80", location: "Video", concept: "Temporal Contiguity", critique: "Narration aligns with animation perfectly.", name: "A. Rossi" },
                    { imageUrl: "https://images.unsplash.com/photo-1586282391129-76a6df840fd0?auto=format&fit=crop&w=800&q=80", location: "Job Aid", concept: "Dual Coding", critique: "Effective use of diagrams and text together.", name: "M. Thompson" },
                    { imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80", location: "App UI", concept: "Syntax Highlight", critique: "Color coding reduces cognitive load. So good.", name: "J. Kim" },
                    { imageUrl: "https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80", location: "VR Headset", concept: "Immersion", critique: "Great example of immersive learning but potential for motion sickness.", name: "R. Singh" },
                ];
                demoData.forEach(post => renderCard(post));
            }, 1000);
        } else {
            fetch(SCRIPT_URL + "?action=read")
                .then(res => res.json())
                .then(data => {
                    feed.innerHTML = "";
                    data.forEach(post => renderCard(post));
                });
        }
    }
    
    // Wire up Refresh Button manually since we are inside DOMContentLoaded
    if(refreshBtn) refreshBtn.onclick = loadFeed;

    // 5. Render Card (Quirky Style)
    function renderCard(post, prepend = false) {
        const feed = document.getElementById('feed');
        const div = document.createElement('div');

        // Random slight rotation for messy look
        const rot = (Math.random() * 4 - 2).toFixed(1) + 'deg';

        div.className = "break-inside relative group cursor-pointer transition-transform duration-300 hover:-translate-y-2 hover:rotate-1";
        div.onclick = () => openDetail(post);

        div.innerHTML = `
            <div class="bg-fun-white border-4 border-fun-black p-3 pb-5 shadow-hard rounded-2xl transform" style="transform: rotate(${rot})">
                <div class="relative overflow-hidden border-2 border-fun-black rounded-lg mb-3 bg-gray-100">
                    <img src="${post.imageUrl}" class="w-full h-auto object-cover" loading="lazy">
                </div>
                <div class="px-1">
                    <span class="inline-block bg-fun-yellow border-2 border-fun-black px-2 py-0.5 text-xs font-display font-bold uppercase tracking-widest mb-2 shadow-hard-sm transform -rotate-1 rounded-md">
                        ${post.location.split(' ')[0]}
                    </span>
                    <h3 class="font-display text-xl font-bold leading-none mb-1 text-fun-black">${post.concept}</h3>
                    <p class="font-sans text-sm font-bold text-gray-400">by ${post.name}</p>
                </div>
            </div>
            <div class="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-fun-blue/40 rotate-2 z-10"></div>
        `;

        if (prepend) feed.prepend(div);
        else feed.appendChild(div);
    }

    // 6. Open Detail
    function openDetail(post) {
        document.getElementById('detail-img').src = post.imageUrl;
        document.getElementById('detail-concept').innerText = post.concept;
        document.getElementById('detail-type').innerText = post.location;
        document.getElementById('detail-critique').innerText = post.critique;
        document.getElementById('detail-name').innerText = post.name;

        // Fun caption update
        const caption = document.getElementById('detail-polaroid-caption');
        if(caption) caption.innerText = "#" + post.location.split(' ')[0] + "Vibes";

        document.getElementById('detailModal').classList.add('active');
    }

    // 7. UI Helpers - Made Global
    window.openUpload = function() { document.getElementById('uploadModal').classList.add('active'); }
    window.closeUpload = function() { document.getElementById('uploadModal').classList.remove('active'); }

    // Start
    loadFeed();
});
