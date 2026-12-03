// =========================================================
// KEBUNCUACA — LOGIC, LOCALSTORAGE, OPEN-METEO & AI HELPER
// =========================================================

lucide.createIcons();

// 1. PANDUAN BUDIDAYA TERVERIFIKASI (3 TANAMAN FOKUS PEMULA)
const CROP_GUIDES = {
    cabai: {
        name: 'Cabai Rawit',
        emoji: '🌶️',
        harvestRange: '70–80 hari',
        harvestDays: 75,
        tasks: [
            { dayOffset: 0, phase: 'Tanam', title: 'Penanaman Bibit & Cek Drainase Pot', detail: 'Gunakan pot berdiameter minimal 25–30 cm dengan lubang drainase lancar. Siram secukupnya setelah pindah tanam di sore hari.' },
            { dayOffset: 7, phase: 'Perawatan', title: 'Pemeriksaan Adaptasi Akar & Penyiraman Pagi', detail: 'Pastikan daun tidak layu berkepanjangan. Siram pagi hari saat permukaan media tanam mulai mengering.' },
            { dayOffset: 14, phase: 'Nutrisi', title: 'Pemupukan Susulan Pertama (Vegetatif)', detail: 'Berikan pupuk kompos matang atau NPK seimbang dosis ringan di sekeliling tepi pot.' },
            { dayOffset: 25, phase: 'Perawatan', title: 'Pemasangan Ajir & Perempelan Tunas Air', detail: 'Pasang penyangga (ajir) agar batang tidak rebah saat angin kencang, dan buang tunas air di bawah cabang Y.' },
            { dayOffset: 40, phase: 'Pemeriksaan', title: 'Cek Hama Kutu Kebul & Keriting Daun', detail: 'Periksa bagian bawah daun. Semprot pestisida nabati (air bawang putih/neem oil) bila ditemukan kutu.' },
            { dayOffset: 55, phase: 'Nutrisi', title: 'Pupuk Fase Pembungaan & Pembuahan', detail: 'Tambahkan nutrisi tinggi kalium/fosfor agar bunga cabai tidak mudah rontok.' },
            { dayOffset: 75, phase: 'Panen', title: 'Rentang Perkiraan Panen Perdana', detail: 'Petik buah cabai yang sudah berwarna merah merata pada pagi hari beserta tangkainya.' }
        ]
    },
    tomat: {
        name: 'Tomat Ceri',
        emoji: '🍅',
        harvestRange: '55–65 hari',
        harvestDays: 60,
        tasks: [
            { dayOffset: 0, phase: 'Tanam', title: 'Tanam Bibit Tomat & Penempatan Sinar Matahari', detail: 'Tanam bibit agak dalam agar akar batang tumbuh kuat. Letakkan pot di area yang mendapat matahari minimal 6 jam.' },
            { dayOffset: 10, phase: 'Perawatan', title: 'Pemasangan Ajir & Ikatan Batang Longgar', detail: 'Ikat batang utama ke ajir membentuk angka 8 agar tidak melukai batang seiring pertumbuhan.' },
            { dayOffset: 18, phase: 'Nutrisi', title: 'Pemupukan Organik & Penambahan Mulsa Tipis', detail: 'Beri kompos/pupuk kandang matang dan tutup permukaan pot dengan daun kering tipis untuk menjaga kelembapan.' },
            { dayOffset: 30, phase: 'Perawatan', title: 'Pemangkasan Daun Bawah & Tunas Samping', detail: 'Pangkas daun tua dekat permukaan tanah untuk mencegah jamur akibat percikan air siraman atau hujan.' },
            { dayOffset: 45, phase: 'Pemeriksaan', title: 'Cek Kelembapan Konsisten (Cegah Buah Pecah)', detail: 'Jaga penyiraman teratur di pangkal akar—jangan menyiram daun—agar buah hijau tidak pecah atau busuk ujung.' },
            { dayOffset: 60, phase: 'Panen', title: 'Rentang Perkiraan Panen Tomat Ceri', detail: 'Panen buah yang sudah berwarna merah cerah dan terasa kenyal saat disentuh.' }
        ]
    },
    selada: {
        name: 'Selada Hijau',
        emoji: '🥬',
        harvestRange: '30–40 hari',
        harvestDays: 35,
        tasks: [
            { dayOffset: 0, phase: 'Tanam', title: 'Tanam Bibit Selada di Media Gembur', detail: 'Gunakan campuran tanah, kompos, dan sekam bakar (1:1:1). Tempatkan di lokasi teduh-terang.' },
            { dayOffset: 5, phase: 'Pemeriksaan', title: 'Cek Kelembapan Media & Naungan Siang', detail: 'Akar selada dangkal; pastikan media tetap lembap namun tidak becek.' },
            { dayOffset: 12, phase: 'Nutrisi', title: 'Pemberian Pupuk Daun Organik / POC Ringan', detail: 'Siramkan pupuk organik cair encer di pagi hari untuk mempercepat pertumbuhan daun hijau.' },
            { dayOffset: 22, phase: 'Pemeriksaan', title: 'Pemeriksaan Ulat Daun & Siput', detail: 'Periksa sela-sela daun di pagi atau malam hari dan bersihkan gulma kecil di sekitar pot.' },
            { dayOffset: 35, phase: 'Panen', title: 'Rentang Perkiraan Panen Selada', detail: 'Panen sebelum batang memanjang (bolting) agar rasa daun tetap renyah dan tidak pahit.' }
        ]
    }
};

// 2. STATE & STORAGE
const STORAGE_KEY = 'kebuncuaca_plans_v1';
let plans = [];
let activePlanId = null;
let selectedCropKey = 'cabai';
let taskFilter = 'all';
let weatherSimMode = 'live'; // 'live' | 'rain' | 'heat'
let liveForecast = [];

const todayISO = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().split('T')[0];
};

function addDays(dateStr, days) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return dt;
}

function formatDateID(dateObj) {
    return dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function savePlans() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans, activePlanId }));
}

function loadPlans() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.plans) && parsed.plans.length > 0) {
                plans = parsed.plans;
                activePlanId = parsed.activePlanId || plans[0].id;
                return;
            }
        }
    } catch (_) { }

    // Buat 1 rencana contoh awal agar pengguna langsung melihat cara kerjanya
    const defaultPlan = createPlanObject(
        'Pot Teras Depan',
        'Jimbaran, Bali',
        -8.7907,
        115.1768,
        'cabai',
        todayISO()
    );
    plans = [defaultPlan];
    activePlanId = defaultPlan.id;
    savePlans();
}

function createPlanObject(label, locationName, lat, lon, cropKey, startDate) {
    const guide = CROP_GUIDES[cropKey] || CROP_GUIDES.cabai;
    return {
        id: 'plan_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        label: label.trim() || `Pot ${guide.name}`,
        locationName,
        lat,
        lon,
        cropKey,
        startDate,
        tasks: guide.tasks.map((t, idx) => ({
            id: `t_${idx}`,
            dayOffset: t.dayOffset,
            phase: t.phase,
            title: t.title,
            detail: t.detail,
            done: false,
            note: ''
        }))
    };
}

function getActivePlan() {
    return plans.find(p => p.id === activePlanId) || plans[0];
}

// 3. RENDER SWITCHER & KALENDER KEBUNKU
function renderPlanSwitcher() {
    const container = document.getElementById('plan-switcher');
    container.innerHTML = plans.map(p => {
        const guide = CROP_GUIDES[p.cropKey];
        const isActive = p.id === activePlanId;
        return `
            <button type="button" data-plan-id="${p.id}" class="plan-switch-btn px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${isActive
                ? 'bg-limeAccent text-forest shadow-sm'
                : 'bg-forestDark text-cream/85 border border-white/15 hover:text-white'
            }">
                ${guide.emoji} ${p.label}
            </button>
        `;
    }).join('');

    container.querySelectorAll('.plan-switch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            activePlanId = btn.dataset.planId;
            savePlans();
            renderAll();
            loadWeatherForActivePlan();
        });
    });
}

function renderCalendarSection() {
    const plan = getActivePlan();
    if (!plan) return;
    const guide = CROP_GUIDES[plan.cropKey];

    document.getElementById('active-crop-emoji').textContent = guide.emoji;
    document.getElementById('active-plan-title').textContent = `${guide.name} — ${plan.label}`;

    const startObj = addDays(plan.startDate, 0);
    const harvestObj = addDays(plan.startDate, guide.harvestDays);
    document.getElementById('active-plan-meta').textContent =
        `Lokasi: ${plan.locationName} • Mulai tanam: ${formatDateID(startObj)} • Estimasi panen: ${formatDateID(harvestObj)} (${guide.harvestRange})`;

    // Hitung progres
    const doneCount = plan.tasks.filter(t => t.done).length;
    const pct = Math.round((doneCount / plan.tasks.length) * 100);
    document.getElementById('progress-bar-fill').style.width = `${pct}%`;
    document.getElementById('progress-text').textContent = `${pct}% Selesai (${doneCount}/${plan.tasks.length})`;

    // Filter daftar kegiatan
    const filteredTasks = plan.tasks.filter(t => {
        if (taskFilter === 'done') return t.done;
        if (taskFilter === 'pending') return !t.done;
        return true;
    });

    const listEl = document.getElementById('schedule-list');
    if (filteredTasks.length === 0) {
        listEl.innerHTML = `<div class="text-center py-8 text-xs text-muted bg-white rounded-2xl border editorial-border">Tidak ada kegiatan pada filter ini.</div>`;
        return;
    }

    listEl.innerHTML = filteredTasks.map(task => {
        const dueDate = addDays(plan.startDate, task.dayOffset);
        const phaseBadgeColor = {
            'Tanam': 'bg-emerald-100 text-emerald-900',
            'Perawatan': 'bg-sky-100 text-sky-900',
            'Nutrisi': 'bg-amber-100 text-amber-900',
            'Pemeriksaan': 'bg-purple-100 text-purple-900',
            'Panen': 'bg-limeAccent text-forest'
        }[task.phase] || 'bg-creamDark text-ink';

        return `
            <div class="bg-white border editorial-border rounded-2xl p-4 transition-all ${task.done ? 'opacity-75' : ''}">
                <div class="flex items-start gap-3">
                    <input type="checkbox" data-task-id="${task.id}" ${task.done ? 'checked' : ''} class="task-checkbox mt-1 w-4 h-4 accent-[#2D4739] rounded cursor-pointer shrink-0">

                    <div class="flex-1 min-w-0 space-y-1.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${phaseBadgeColor}">${task.phase}</span>
                                <span class="text-[11px] font-semibold text-forest">Hari ke-${task.dayOffset} • ${formatDateID(dueDate)}</span>
                            </div>

                            <button type="button" data-ask-task="${task.title}" class="ask-task-ai-btn inline-flex items-center gap-1 text-[11px] font-semibold text-forest bg-limeAccent/45 hover:bg-limeAccent px-2.5 py-1 rounded-lg transition-colors cursor-pointer">
                                <i data-lucide="sparkles" class="w-3 h-3"></i>
                                <span>Tanya AI</span>
                            </button>
                        </div>

                        <h4 class="font-display font-bold text-sm text-ink ${task.done ? 'line-through text-muted' : ''}">
                            ${task.title}
                        </h4>
                        <p class="text-xs text-muted leading-relaxed">
                            ${task.detail}
                        </p>

                        <!-- Catatan singkat pengguna -->
                        <div class="pt-1.5">
                            <input
                                type="text"
                                data-note-task-id="${task.id}"
                                value="${task.note.replace(/"/g, '&quot;')}"
                                placeholder="Tambah catatan singkat (misal: daun segar, sudah diberi kompos)..."
                                class="task-note-input w-full bg-cream/70 border border-black/10 rounded-xl px-3 py-1.5 text-[11px] text-ink placeholder-muted/75 focus:outline-none focus:border-forest focus:bg-white"
                            >
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons();

    // Event listener checkbox selesai
    listEl.querySelectorAll('.task-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            const target = plan.tasks.find(t => t.id === cb.dataset.taskId);
            if (target) {
                target.done = cb.checked;
                savePlans();
                renderCalendarSection();
            }
        });
    });

    // Event listener catatan singkat
    listEl.querySelectorAll('.task-note-input').forEach(inp => {
        inp.addEventListener('input', () => {
            const target = plan.tasks.find(t => t.id === inp.dataset.noteTaskId);
            if (target) {
                target.note = inp.value;
                savePlans();
            }
        });
    });

    // Event listener Tanya AI per tugas
    listEl.querySelectorAll('.ask-task-ai-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = `Jelaskan langkah praktis dan hal yang perlu diperhatikan saat melakukan "${btn.dataset.askTask}" pada tanaman ${guide.name} di pot.`;
            submitAIQuestion(question);
            document.getElementById('asisten-ai').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    });
}

// 4. CUACA 5 HARI (OPEN-METEO API + SIMULASI)
function describeWmoCode(code) {
    if (code === 0) return { label: 'Cerah', icon: 'sun' };
    if (code <= 3) return { label: 'Berawan', icon: 'cloud-sun' };
    if (code >= 51 && code <= 67) return { label: 'Gerimis / Hujan', icon: 'cloud-rain' };
    if (code >= 80 && code <= 99) return { label: 'Hujan Lebat', icon: 'cloud-lightning' };
    return { label: 'Lembap', icon: 'cloud' };
}

async function loadWeatherForActivePlan() {
    const plan = getActivePlan();
    if (!plan) return;

    document.getElementById('weather-location-subtitle').textContent = `Lokasi: ${plan.locationName}`;

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${plan.lat}&longitude=${plan.lon}&daily=weather_code,temperature_2m_max,precipitation_probability_max,precipitation_sum&timezone=auto&forecast_days=5`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();

        liveForecast = data.daily.time.slice(0, 5).map((dateStr, idx) => {
            const dObj = addDays(dateStr, 0);
            const dayName = idx === 0
                ? 'Hari Ini'
                : dObj.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
            const info = describeWmoCode(data.daily.weather_code[idx]);
            return {
                dayName,
                maxTemp: Math.round(data.daily.temperature_2m_max[idx]),
                rainProb: data.daily.precipitation_probability_max[idx] ?? 0,
                rainMm: data.daily.precipitation_sum[idx] ?? 0,
                label: info.label,
                icon: info.icon
            };
        });
    } catch (_) {
        liveForecast = [
            { dayName: 'Hari Ini', maxTemp: 30, rainProb: 25, rainMm: 1.0, label: 'Cerah Berawan', icon: 'sun' },
            { dayName: 'Besok', maxTemp: 29, rainProb: 35, rainMm: 2.5, label: 'Berawan', icon: 'cloud-sun' },
            { dayName: 'Hari +2', maxTemp: 28, rainProb: 45, rainMm: 5.0, label: 'Gerimis', icon: 'cloud-rain' },
            { dayName: 'Hari +3', maxTemp: 30, rainProb: 20, rainMm: 0.5, label: 'Cerah', icon: 'sun' },
            { dayName: 'Hari +4', maxTemp: 31, rainProb: 15, rainMm: 0.0, label: 'Cerah', icon: 'sun' }
        ];
    }

    renderWeatherSection();
}

function getEffective5DayForecast() {
    if (weatherSimMode === 'rain') {
        return liveForecast.map((d, i) => i < 2
            ? { ...d, maxTemp: 25, rainProb: 90, rainMm: 32.0, label: 'Hujan Lebat', icon: 'cloud-lightning' }
            : { ...d, maxTemp: 27, rainProb: 65, rainMm: 12.0, label: 'Hujan Ringan', icon: 'cloud-rain' }
        );
    }
    if (weatherSimMode === 'heat') {
        return liveForecast.map((d, i) => i < 3
            ? { ...d, maxTemp: 35, rainProb: 5, rainMm: 0.0, label: 'Terik Panas', icon: 'sun' }
            : { ...d, maxTemp: 33, rainProb: 15, rainMm: 0.0, label: 'Cerah Terik', icon: 'sun' }
        );
    }
    return liveForecast;
}

function renderWeatherSection() {
    const plan = getActivePlan();
    const guide = CROP_GUIDES[plan.cropKey];
    const days = getEffective5DayForecast();

    const badgeEl = document.getElementById('weather-badge');
    badgeEl.textContent = weatherSimMode === 'live'
        ? 'Open-Meteo Live'
        : (weatherSimMode === 'rain' ? 'Simulasi Hujan Lebat' : 'Simulasi Terik Panas');

    // Render 5 kartu hari
    const gridEl = document.getElementById('forecast-5day-grid');
    gridEl.innerHTML = days.map(d => `
        <div class="bg-white border editorial-border rounded-2xl p-3 flex flex-col justify-between">
            <div class="flex items-center justify-between mb-1.5">
                <span class="text-[11px] font-bold text-forest">${d.dayName}</span>
                <i data-lucide="${d.icon}" class="w-4 h-4 text-forest"></i>
            </div>
            <div class="text-lg font-display font-bold text-ink">${d.maxTemp}°C</div>
            <div class="text-[11px] text-muted truncate">${d.label}</div>
            <div class="mt-2 pt-1.5 border-t editorial-border text-[10px] font-semibold text-forest flex items-center justify-between">
                <span>Hujan</span>
                <span>${d.rainProb}%</span>
            </div>
        </div>
    `).join('');

    // Evaluasi Pengingat Cerdas
    const maxRainProb = Math.max(...days.slice(0, 2).map(d => d.rainProb));
    const maxRainMm = Math.max(...days.slice(0, 2).map(d => d.rainMm));
    const maxTemp = Math.max(...days.slice(0, 2).map(d => d.maxTemp));

    const alertIcon = document.getElementById('weather-alert-icon');
    const alertTitle = document.getElementById('weather-alert-title');
    const alertTag = document.getElementById('weather-alert-tag');
    const alertDesc = document.getElementById('weather-alert-desc');

    if (maxRainProb >= 70 || maxRainMm >= 15) {
        alertIcon.className = 'w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0 mt-0.5';
        alertIcon.innerHTML = `<i data-lucide="cloud-rain" class="w-5 h-5"></i>`;
        alertTitle.textContent = 'Peringatan Hujan Lebat: Cek Saluran Air & Keamanan Pot';
        alertTag.className = 'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-100 text-sky-900';
        alertTag.textContent = `Peluang Hujan ${maxRainProb}%`;
        alertDesc.textContent = `Pastikan lubang drainase bawah pot ${guide.name} tidak tersumbat tanah, geser pot ke area semi-teduh jika angin kencang, dan tunda pemupukan tabur agar nutrisi tidak hanyut.`;
    } else if (maxTemp >= 33) {
        alertIcon.className = 'w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5';
        alertIcon.innerHTML = `<i data-lucide="flame" class="w-5 h-5"></i>`;
        alertTitle.textContent = 'Peringatan Cuaca Terik: Jaga Kelembapan Media Pot';
        alertTag.className = 'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900';
        alertTag.textContent = `Suhu Hingga ${maxTemp}°C`;
        alertDesc.textContent = `Media tanam di pot ${guide.name} lebih cepat mengering. Siram pada pagi hari sebelum pukul 08.00 dan tambahkan mulsa daun kering tipis di permukaan media.`;
    } else {
        alertIcon.className = 'w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5';
        alertIcon.innerHTML = `<i data-lucide="sun" class="w-5 h-5"></i>`;
        alertTitle.textContent = 'Cuaca Bersahabat untuk Jadwal Kebun';
        alertTag.className = 'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800';
        alertTag.textContent = 'Kondisi Ideal';
        alertDesc.textContent = `Suhu harian sekitar ${maxTemp}°C dengan curah hujan rendah. Anda dapat menjalankan jadwal penyiraman, pemupukan, atau pemeriksaan ${guide.name} seperti rencana.`;
    }

    lucide.createIcons();
}

// 5. ASISTEN BUDIDAYA AI (KONTEKSTUAL & GEMINI API OPSIONAL)
function renderQuickAIChips() {
    const plan = getActivePlan();
    const guide = CROP_GUIDES[plan.cropKey];
    const chips = [
        `Cara cek drainase pot ${guide.name}?`,
        `Tanda ${guide.name} siap panen?`,
        `Apa itu mulsa dan ajir?`
    ];

    const container = document.getElementById('quick-ai-chips');
    container.innerHTML = chips.map(q => `
        <button type="button" class="quick-chip text-[11px] font-medium bg-white hover:bg-limeAccent/60 text-ink border editorial-border px-2.5 py-1 rounded-full transition-colors cursor-pointer">
            ${q}
        </button>
    `).join('');

    container.querySelectorAll('.quick-chip').forEach(btn => {
        btn.addEventListener('click', () => submitAIQuestion(btn.textContent.trim()));
    });
}

function appendChatBubble(sender, text, isUser = false) {
    const history = document.getElementById('ai-chat-history');
    const div = document.createElement('div');
    if (isUser) {
        div.className = 'bg-forest text-white rounded-2xl rounded-tr-sm p-3 ml-6';
        div.textContent = text;
    } else {
        div.className = 'bg-creamDark/80 text-ink rounded-2xl rounded-tl-sm p-3 mr-4';
        div.innerHTML = `<span class="font-bold text-forest block mb-1">${sender}</span>${text.replace(/\n/g, '<br>')}`;
    }
    history.appendChild(div);
    history.scrollTop = history.scrollHeight;
    return div;
}

function buildVerifiedLocalAnswer(question) {
    const plan = getActivePlan();
    const guide = CROP_GUIDES[plan.cropKey];
    const q = question.toLowerCase();

    if (q.includes('drainase')) {
        return `<strong>Drainase pot</strong> adalah kelancaran aliran air berlebih keluar dari dasar pot. Pastikan terdapat 3–5 lubang di dasar pot ${guide.name} dan beri lapisan kerikil atau sekam kasar di dasar pot agar akar tidak terendam saat hujan lebat.`;
    }
    if (q.includes('mulsa') || q.includes('ajir')) {
        return `<strong>Ajir</strong> adalah tongkat penyangga (bambu/kayu) untuk menopang batang agar tidak rebah tertiup angin. Sedangkan <strong>mulsa</strong> adalah penutup permukaan media tanam (seperti daun kering atau sekam) untuk menahan penguapan air saat cuaca terik.`;
    }
    if (q.includes('panen')) {
        const harvestTask = guide.tasks.find(t => t.phase === 'Panen');
        return `Untuk <strong>${guide.name}</strong>, estimasi panen berada di rentang <strong>${guide.harvestRange}</strong> setelah tanam. ${harvestTask ? harvestTask.detail : ''}`;
    }
    if (q.includes('hama') || q.includes('kutu') || q.includes('daun')) {
        return `Periksa bagian balik daun ${guide.name} setiap 3–4 hari. Jika terlihat kutu putih atau daun keriting, pangkas daun yang parah dan semprotkan larutan pestisida nabati (air rendaman bawang putih + sedikit sabun cuci piring cair) pada sore hari.`;
    }
    return `Untuk perawatan <strong>${guide.name}</strong> di ${plan.locationName}: jaga penyiraman di pagi hari, pastikan pot mendapat sinar matahari cukup, dan sesuaikan jadwal pemupukan dengan kondisi cuaca 5 hari di atas. Anda bisa mengeklik tombol <strong>"Tanya AI"</strong> pada tiap item jadwal untuk penjelasan langkah spesifik.`;
}

async function submitAIQuestion(question) {
    if (!question.trim()) return;
    appendChatBubble('Anda', question, true);

    const apiKey = document.getElementById('gemini-api-key').value.trim();
    const plan = getActivePlan();
    const guide = CROP_GUIDES[plan.cropKey];
    const days = getEffective5DayForecast();

    if (!apiKey) {
        const answer = buildVerifiedLocalAnswer(question);
        appendChatBubble('Asisten KebunCuaca', answer, false);
        return;
    }

    const loadingBubble = appendChatBubble('Asisten KebunCuaca', 'Menyusun penjelasan budidaya...', false);

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        const prompt = `Kamu adalah asisten pendamping berkebun rumahan untuk pemula bernama KebunCuaca.
Konteks kebun pengguna:
- Tanaman: ${guide.name} (estimasi panen ${guide.harvestRange})
- Lokasi: ${plan.locationName}
- Prakiraan cuaca 2 hari ke depan: ${days[0].label} (${days[0].maxTemp}°C, hujan ${days[0].rainProb}%), Besok ${days[1].label} (${days[1].maxTemp}°C, hujan ${days[1].rainProb}%)

Pertanyaan pengguna: "${question}"

Jawab dalam Bahasa Indonesia yang ramah, praktis untuk tanaman di pot/pekarangan, maksimal 3-4 kalimat singkat tanpa jargon rumit.`;

        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        if (!res.ok) throw new Error('API Error');
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || buildVerifiedLocalAnswer(question);
        loadingBubble.innerHTML = `<span class="font-bold text-forest block mb-1">Asisten KebunCuaca (Gemini)</span>${text.replace(/\n/g, '<br>')}`;
    } catch (_) {
        loadingBubble.innerHTML = `<span class="font-bold text-forest block mb-1">Asisten KebunCuaca</span>${buildVerifiedLocalAnswer(question)}`;
    }
}

// 6. EVENT LISTENERS FORM & UI
function renderAll() {
    renderPlanSwitcher();
    renderCalendarSection();
    renderQuickAIChips();
}

document.getElementById('start-date').value = todayISO();

document.getElementById('location-select').addEventListener('change', (e) => {
    const coordsBox = document.getElementById('custom-coords');
    if (e.target.value.startsWith('custom')) {
        coordsBox.classList.remove('hidden');
        coordsBox.classList.add('grid');
    } else {
        coordsBox.classList.add('hidden');
        coordsBox.classList.remove('grid');
    }
});

document.querySelectorAll('.crop-choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.crop-choice-btn').forEach(b => {
            b.className = 'crop-choice-btn p-2.5 rounded-2xl border border-black/15 bg-white text-ink hover:border-forest text-left transition-all';
        });
        btn.className = 'crop-choice-btn p-2.5 rounded-2xl border-2 border-forest bg-forest text-white text-left transition-all';
        selectedCropKey = btn.dataset.crop;
    });
});

document.getElementById('plan-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = document.getElementById('plan-label').value;
    const locVal = document.getElementById('location-select').value;
    let locationName = 'Jimbaran, Bali';
    let lat = -8.7907;
    let lon = 115.1768;

    if (locVal.startsWith('custom')) {
        lat = parseFloat(document.getElementById('custom-lat').value) || -8.7907;
        lon = parseFloat(document.getElementById('custom-lon').value) || 115.1768;
        locationName = `Koordinat (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
    } else {
        const [coords, name] = locVal.split('|');
        [lat, lon] = coords.split(',').map(Number);
        locationName = name;
    }

    const startDate = document.getElementById('start-date').value || todayISO();
    const newPlan = createPlanObject(label, locationName, lat, lon, selectedCropKey, startDate);

    plans.unshift(newPlan);
    activePlanId = newPlan.id;
    savePlans();

    document.getElementById('plan-label').value = '';
    renderAll();
    loadWeatherForActivePlan();
    document.getElementById('kalender-kebunku').scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('btn-delete-plan').addEventListener('click', () => {
    if (plans.length <= 1) {
        alert('Minimal harus terdapat 1 rencana kebun aktif. Buat rencana baru terlebih dahulu jika ingin menghapus rencana ini.');
        return;
    }
    plans = plans.filter(p => p.id !== activePlanId);
    activePlanId = plans[0].id;
    savePlans();
    renderAll();
    loadWeatherForActivePlan();
});

document.querySelectorAll('.task-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.task-filter-btn').forEach(b => {
            b.className = 'task-filter-btn px-2.5 py-1 rounded-lg text-xs font-semibold text-muted hover:bg-creamDark';
        });
        btn.className = 'task-filter-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-forest text-white';
        taskFilter = btn.dataset.filter;
        renderCalendarSection();
    });
});

document.querySelectorAll('.weather-sim-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.weather-sim-btn').forEach(b => {
            b.className = 'weather-sim-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold text-ink hover:bg-white/60 transition-all';
        });
        btn.className = 'weather-sim-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-forest text-white transition-all';
        weatherSimMode = btn.dataset.sim;
        renderWeatherSection();
    });
});

document.getElementById('btn-toggle-apikey').addEventListener('click', () => {
    document.getElementById('ai-key-box').classList.toggle('hidden');
});

document.getElementById('ai-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('ai-question-input');
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    submitAIQuestion(q);
});

// INISIALISASI AWAL
loadPlans();
renderAll();
loadWeatherForActivePlan();
