// 1. DATA PANDUAN TANAMAN
const CROP_GUIDES = {
    cabai: {
        name: "Cabai Rawit",
        emoji: "🌶️",
        harvestRange: "75 - 85 Hari",
        harvestDays: 80,
        tasks: [
            { dayOffset: 0, title: "Persiapan Media Tanam & Semai Benih", desc: "Campur tanah gembur, kompos matang, dan sekam bakar (1:1:1). Semai benih sedalam 0,5 cm.", aiPrompt: "Bagaimana cara menyemai benih cabai rawit agar cepat berkecambah?" },
            { dayOffset: 7, title: "Pengecekan Kecambah & Penyiraman Pagi", desc: "Pastikan media tetap lembap namun tidak tergenang. Kenalkan sinar matahari pagi secara bertahap.", aiPrompt: "Seberapa sering bibit cabai rawit disiram saat umur 1 minggu?" },
            { dayOffset: 14, title: "Pindah Tanam ke Pot Besar / Polybag", desc: "Pindahkan bibit berdaun sejati 4 helai ke pot minimal diameter 25 cm dengan drainase baik.", aiPrompt: "Apa itu drainase pot dan bagaimana cara memindahkan bibit cabai agar tidak stres?" },
            { dayOffset: 21, title: "Pemasangan Mulsa & Pemupukan Vegetatif", desc: "Tambahkan mulsa organik di permukaan tanah dan beri pupuk NPK seimbang dosis rendah.", aiPrompt: "Apa fungsi mulsa pada tanaman cabai rawit dan bahan apa yang bisa dipakai?" },
            { dayOffset: 35, title: "Perempelan Tunas Air & Pasang Ajir", desc: "Buang tunas air di bawah cabang utama (cabang Y) dan pasang ajir bambu penyangga batang.", aiPrompt: "Apa itu perempelan tunas air pada cabai dan mengapa perlu dilakukan?" },
            { dayOffset: 50, title: "Pemupukan Fase Pembungaan", desc: "Ganti ke pupuk tinggi Kalium dan Fosfat untuk memperkuat bakal bunga agar tidak rontok.", aiPrompt: "Mengapa bunga cabai sering rontok dan bagaimana cara mencegahnya?" },
            { dayOffset: 75, title: "Panen Perdana Cabai Rawit", desc: "Petik buah cabai yang sudah berwarna merah cerah beserta tangkainya pada pagi hari.", aiPrompt: "Kapan waktu terbaik memanen cabai rawit agar tanaman tetap produktif?" }
        ]
    },
    tomat: {
        name: "Tomat Ceri",
        emoji: "🍅",
        harvestRange: "60 - 70 Hari",
        harvestDays: 65,
        tasks: [
            { dayOffset: 0, title: "Semai Benih Tomat Ceri", desc: "Gunakan tray semai dengan media kompos halus dan cocopeat. Simpan di tempat teduh lembap.", aiPrompt: "Bagaimana media semai terbaik untuk benih tomat ceri?" },
            { dayOffset: 10, title: "Pindah Tanam & Penyiapan Ajir", desc: "Pindahkan ke pot dalam (minimal 30 cm). Tanam batang agak dalam agar akar tumbuh kuat.", aiPrompt: "Mengapa batang tomat ceri ditanam agak dalam saat pindah tanam?" },
            { dayOffset: 20, title: "Pemangkasan Tunas Samping (Pruning)", desc: "Pangkas tunas ketiak daun bagian bawah agar sirkulasi udara lancar dan mencegah jamur.", aiPrompt: "Bagaimana cara melakukan pruning atau pangkas tunas samping pada tomat ceri?" },
            { dayOffset: 32, title: "Pengikatan Batang & Pupuk Bunga", desc: "Ikat batang utama ke ajir secara longgar dan berikan pupuk kaya Kalium serta Kalsium.", aiPrompt: "Apa manfaat kalsium bagi tanaman tomat ceri saat mulai berbunga?" },
            { dayOffset: 48, title: "Pengecekan Hama Daun & Penyiraman Stabil", desc: "Siram langsung ke pangkal akar (hindari membasahi daun) secara rutin agar buah tidak pecah.", aiPrompt: "Mengapa buah tomat ceri bisa pecah kulitnya sebelum matang?" },
            { dayOffset: 60, title: "Panen Buah Tomat Ceri", desc: "Petik tomat ceri yang sudah merah merata dan terasa sedikit lunak saat ditekan lembut.", aiPrompt: "Bagaimana cara menyimpan hasil panen tomat ceri agar tahan lama?" }
        ]
    },
    selada: {
        name: "Selada Hijau",
        emoji: "🥬",
        harvestRange: "35 - 45 Hari",
        harvestDays: 40,
        tasks: [
            { dayOffset: 0, title: "Sebar Benih Selada di Media Gembur", desc: "Tabur benih di permukaan tanah gembur tanpa ditutup tanah terlalu tebal karena butuh cahaya.", aiPrompt: "Mengapa benih selada tidak boleh dikubur terlalu dalam saat disemai?" },
            { dayOffset: 7, title: "Penjarangan Bibit & Naungan Parsial", desc: "Sisakan bibit paling sehat dengan jarak 15-20 cm dan lindungi dari terik siang ekstrem.", aiPrompt: "Berapa lama sinar matahari yang dibutuhkan selada hijau setiap hari?" },
            { dayOffset: 15, title: "Pemupukan Daun (Nitrogen Alami)", desc: "Berikan pupuk organik cair atau kompos kaya Nitrogen agar daun tumbuh lebar dan renyah.", aiPrompt: "Pupuk apa yang paling bagus untuk membuat daun selada tumbuh lebat dan tidak pahit?" },
            { dayOffset: 25, title: "Jaga Kelembapan Konsisten", desc: "Pastikan tanah selalu lembap; kekurangan air membuat daun selada cepat tua dan terasa pahit.", aiPrompt: "Apa penyebab daun selada terasa pahit saat dipanen?" },
            { dayOffset: 35, title: "Panen Selada Hijau", desc: "Panen seluruh tanaman atau petik daun bagian luar pada pagi hari saat daun masih segar.", aiPrompt: "Bagaimana cara memanen selada sistem petik daun luar agar bisa tumbuh lagi?" }
        ]
    }
};

// 2. STATE APLIKASI
const STORAGE_KEY = "kebuncuaca_plans_v1";
const APIKEY_STORAGE_KEY = "kebuncuaca_gemini_key";
const USER_STORAGE_KEY = "kebuncuaca_user";

let plans = [];
let activePlanId = null;
let selectedCropKey = "cabai";
let taskFilter = "all";
let weatherSimMode = "live";
let liveForecast = [];
let chatMessagesHistory = [];
let isRegisterMode = false;
let currentUser = null;

try {
    currentUser = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || "null");
} catch (_) {
    currentUser = null;
}

// 3. UTILITAS TANGGAL & HELPER
function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}

function addDays(isoDate, days) {
    const parts = isoDate.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    return d;
}

function formatDateID(dateObj) {
    return dateObj.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function formatShortDay(isoDate) {
    const parts = isoDate.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
}

function createPlanObject(label, locationName, lat, lon, cropKey, startDate) {
    const guide = CROP_GUIDES[cropKey] || CROP_GUIDES.cabai;
    return {
        id: "plan_" + Date.now(),
        label: label.trim() || (guide.name + " — Kebun Rumah"),
        locationName: locationName,
        lat: lat,
        lon: lon,
        cropKey: cropKey,
        startDate: startDate,
        tasks: guide.tasks.map(function (t, idx) {
            return {
                id: "task_" + idx + "_" + Date.now(),
                dayOffset: t.dayOffset,
                title: t.title,
                desc: t.desc,
                aiPrompt: t.aiPrompt,
                done: false
            };
        })
    };
}

function normalizePlanFromServer(item) {
    let cropKey = item.cropKey || "cabai";
    if (!item.cropKey && item.plantName) {
        const lower = item.plantName.toLowerCase();
        if (lower.indexOf("tomat") !== -1) cropKey = "tomat";
        else if (lower.indexOf("selada") !== -1) cropKey = "selada";
    }
    const guide = CROP_GUIDES[cropKey] || CROP_GUIDES.cabai;
    return {
        id: item.id,
        label: item.label || item.plantName || guide.name,
        locationName: item.locationName || item.location || "Jimbaran, Bali",
        lat: typeof item.lat === "number" ? item.lat : -8.7907,
        lon: typeof item.lon === "number" ? item.lon : 115.1768,
        cropKey: cropKey,
        startDate: item.startDate || todayISO(),
        tasks: Array.isArray(item.tasks) && item.tasks.length > 0
            ? item.tasks
            : guide.tasks.map(function (t, idx) {
                return {
                    id: "task_" + idx + "_" + Date.now(),
                    dayOffset: t.dayOffset,
                    title: t.title,
                    desc: t.desc,
                    aiPrompt: t.aiPrompt,
                    done: false
                };
            })
    };
}

function loadPlansLocal() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
        const defaultPlan = createPlanObject("Cabai Rawit — Pot Teras Depan", "Jimbaran, Bali", -8.7907, 115.1768, "cabai", todayISO());
        plans = [defaultPlan];
        savePlansLocal();
    } else {
        try {
            const parsed = JSON.parse(raw);
            plans = Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            plans = [];
        }
    }
    activePlanId = plans.length > 0 ? plans[0].id : null;
}

function savePlansLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

function getActivePlan() {
    if (!plans || plans.length === 0) return null;
    return plans.find(function (p) { return p.id === activePlanId; }) || plans[0];
}

// 4. SINKRONISASI DATABASE.JSON VIA API.PHP
async function loadPlantsFromPHP() {
    if (!currentUser) {
        loadPlansLocal();
        renderAll();
        loadWeatherForActivePlan();
        return;
    }

    try {
        const res = await fetch("api.php?action=get_plants&userId=" + encodeURIComponent(currentUser.id));
        const data = await res.json();
        plans = Array.isArray(data) ? data.map(normalizePlanFromServer) : [];
        activePlanId = plans.length > 0 ? plans[0].id : null;
        renderAll();
        loadWeatherForActivePlan();
    } catch (_) {
        loadPlansLocal();
        renderAll();
        loadWeatherForActivePlan();
    }
}

async function savePlantToPHP(planObj) {
    if (!currentUser) {
        plans.unshift(planObj);
        activePlanId = planObj.id;
        savePlansLocal();
        renderAll();
        loadWeatherForActivePlan();
        return planObj;
    }

    try {
        const res = await fetch("api.php?action=add_plant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: currentUser.id,
                plantName: planObj.label,
                label: planObj.label,
                location: planObj.locationName,
                locationName: planObj.locationName,
                lat: planObj.lat,
                lon: planObj.lon,
                cropKey: planObj.cropKey,
                startDate: planObj.startDate,
                tasks: planObj.tasks
            })
        });
        const saved = await res.json();
        const normalized = normalizePlanFromServer(saved);
        plans.unshift(normalized);
        activePlanId = normalized.id;
        renderAll();
        loadWeatherForActivePlan();
        return normalized;
    } catch (_) {
        alert("Gagal menyimpan rencana ke database.json.");
        return null;
    }
}

async function updatePlantInPHP(planId, updatedFields) {
    if (!currentUser) {
        savePlansLocal();
        return;
    }
    try {
        await fetch("api.php?action=update_plant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.assign({ id: planId }, updatedFields))
        });
    } catch (_) {}
}

async function deletePlantInPHP(planId) {
    if (!currentUser) return;
    try {
        await fetch("api.php?action=delete_plant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: planId })
        });
    } catch (_) {}
}

// 5. RENDER KALENDER & RENCANA TANAM
function renderPlanSwitcher() {
    const container = document.getElementById("plan-switcher");
    if (!container) return;

    if (!plans || plans.length === 0) {
        container.innerHTML = "";
        return;
    }

    container.innerHTML = plans.map(function (p) {
        const guide = CROP_GUIDES[p.cropKey] || CROP_GUIDES.cabai;
        const isActive = p.id === activePlanId;
        const cls = isActive
            ? "bg-forest text-white border-forest shadow-sm"
            : "bg-cream text-ink border-black/15 hover:border-forest";
        return '<button type="button" data-plan-id="' + p.id + '" class="plan-switch-btn px-3.5 py-2 rounded-full border text-xs font-semibold transition-all flex items-center gap-1.5 ' + cls + '">' +
            '<span>' + guide.emoji + '</span>' +
            '<span>' + p.label + '</span>' +
            '</button>';
    }).join("");

    container.querySelectorAll(".plan-switch-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            activePlanId = btn.dataset.planId;
            if (!currentUser) savePlansLocal();
            renderAll();
            loadWeatherForActivePlan();
        });
    });
}

function renderCalendarSection() {
    const plan = getActivePlan();
    const delBtn = document.getElementById("btn-delete-plan");
    const listEl = document.getElementById("schedule-list");

    if (!plan) {
        document.getElementById("active-crop-emoji").textContent = "🌱";
        document.getElementById("active-plan-title").textContent = "Belum Ada Rencana Kebun Aktif";
        document.getElementById("active-plan-meta").textContent = currentUser
            ? "Akun " + currentUser.nama + " belum memiliki tanaman yang sedang ditumbuhkan."
            : "Pilih tanaman dan tanggal mulai tanam pada formulir di atas untuk membuat jadwal.";
        document.getElementById("progress-bar-fill").style.width = "0%";
        document.getElementById("progress-text").textContent = "0% Selesai (0/0)";
        if (delBtn) delBtn.classList.add("hidden");

        listEl.innerHTML = '<div class="text-center py-10 px-4 text-xs text-muted bg-white/70 rounded-2xl border border-dashed border-black/15">' +
            '<p class="font-semibold text-ink mb-1">Daftar tanaman kebun masih kosong</p>' +
            '<p>Silakan pilih jenis tanaman pada bagian <strong>Rencana Tanam</strong> di atas lalu klik <strong>Susun Jadwal Kalender Kebunku</strong>.</p>' +
            '</div>';
        if (window.lucide) window.lucide.createIcons();
        return;
    }

    if (delBtn) delBtn.classList.remove("hidden");

    const guide = CROP_GUIDES[plan.cropKey] || CROP_GUIDES.cabai;
    document.getElementById("active-crop-emoji").textContent = guide.emoji;
    document.getElementById("active-plan-title").textContent = plan.label;

    const startObj = addDays(plan.startDate, 0);
    const harvestObj = addDays(plan.startDate, guide.harvestDays);
    document.getElementById("active-plan-meta").textContent =
        "Lokasi: " + plan.locationName + " • Mulai tanam: " + formatDateID(startObj) + " • Estimasi panen: " + formatDateID(harvestObj) + " (" + guide.harvestRange + ")";

    const doneCount = plan.tasks.filter(function (t) { return t.done; }).length;
    const pct = plan.tasks.length > 0 ? Math.round((doneCount / plan.tasks.length) * 100) : 0;
    document.getElementById("progress-bar-fill").style.width = pct + "%";
    document.getElementById("progress-text").textContent = pct + "% Selesai (" + doneCount + "/" + plan.tasks.length + ")";

    const filteredTasks = plan.tasks.filter(function (t) {
        if (taskFilter === "done") return t.done;
        if (taskFilter === "pending") return !t.done;
        return true;
    });

    if (filteredTasks.length === 0) {
        listEl.innerHTML = '<div class="text-center py-8 text-xs text-muted bg-white/60 rounded-2xl border border-dashed border-black/15">Tidak ada jadwal pada filter ini.</div>';
        return;
    }

    listEl.innerHTML = filteredTasks.map(function (task) {
        const dueDate = addDays(plan.startDate, task.dayOffset);
        const cardBg = task.done ? "bg-white/60 border-black/10 opacity-75" : "bg-white border-black/10 shadow-sm";
        const titleCls = task.done ? "line-through text-muted" : "text-ink";
        const checkedAttr = task.done ? "checked" : "";
        return '<div class="p-3.5 rounded-2xl border ' + cardBg + ' transition-all flex items-start justify-between gap-3">' +
            '<div class="flex items-start gap-3">' +
            '<input type="checkbox" data-task-id="' + task.id + '" ' + checkedAttr + ' class="task-checkbox mt-1 w-4 h-4 accent-[#163628] rounded cursor-pointer" />' +
            '<div>' +
            '<div class="flex flex-wrap items-center gap-2 mb-1">' +
            '<span class="px-2 py-0.5 rounded-md bg-sageLight text-forest text-[11px] font-bold">Hari ke-' + task.dayOffset + '</span>' +
            '<span class="text-[11px] text-muted font-medium">' + formatDateID(dueDate) + '</span>' +
            '</div>' +
            '<h4 class="text-sm font-bold ' + titleCls + '">' + task.title + '</h4>' +
            '<p class="text-xs text-muted mt-0.5 leading-relaxed">' + task.desc + '</p>' +
            '</div>' +
            '</div>' +
            '<button type="button" data-ai-prompt="' + task.aiPrompt.replace(/"/g, "&quot;") + '" class="ask-task-ai-btn shrink-0 px-2.5 py-1.5 rounded-xl bg-creamDark hover:bg-limeSoft text-forest text-[11px] font-semibold transition-all flex items-center gap-1">' +
            '<i data-lucide="sparkles" class="w-3 h-3"></i> Tanya AI' +
            '</button>' +
            '</div>';
    }).join("");

    listEl.querySelectorAll(".task-checkbox").forEach(function (cb) {
        cb.addEventListener("change", async function () {
            const target = plan.tasks.find(function (t) { return t.id === cb.dataset.taskId; });
            if (target) {
                target.done = cb.checked;
                renderCalendarSection();
                await updatePlantInPHP(plan.id, { tasks: plan.tasks });
            }
        });
    });

    listEl.querySelectorAll(".ask-task-ai-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const prompt = btn.dataset.aiPrompt;
            document.getElementById("asisten-ai").scrollIntoView({ behavior: "smooth" });
            submitAIQuestion(prompt);
        });
    });

    if (window.lucide) window.lucide.createIcons();
}

// 6. PRAKIRAAN CUACA 5 HARI & REKOMENDASI OTOMATIS
function mapWeatherCode(code) {
    if (code === 0) return { label: "Cerah", icon: "sun" };
    if (code >= 1 && code <= 3) return { label: "Berawan", icon: "cloud-sun" };
    if (code >= 45 && code <= 48) return { label: "Berkabut", icon: "cloud" };
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: "Hujan", icon: "cloud-rain" };
    if (code >= 95) return { label: "Badai Petir", icon: "cloud-lightning" };
    return { label: "Cerah Berawan", icon: "cloud-sun" };
}

function buildFallbackForecast() {
    const base = new Date();
    const sample = [
        { maxTemp: 31, rainProb: 20, rainMm: 0.4, label: "Cerah Berawan", icon: "cloud-sun" },
        { maxTemp: 29, rainProb: 65, rainMm: 8.2, label: "Hujan Ringan", icon: "cloud-rain" },
        { maxTemp: 32, rainProb: 15, rainMm: 0.0, label: "Cerah", icon: "sun" },
        { maxTemp: 30, rainProb: 40, rainMm: 2.1, label: "Berawan", icon: "cloud-sun" },
        { maxTemp: 31, rainProb: 25, rainMm: 0.5, label: "Cerah Berawan", icon: "cloud-sun" }
    ];
    return sample.map(function (item, idx) {
        const d = new Date(base);
        d.setDate(base.getDate() + idx);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return Object.assign({ date: y + "-" + m + "-" + day }, item);
    });
}

async function loadWeatherForActivePlan() {
    const plan = getActivePlan();
    const locName = plan ? plan.locationName : "Jimbaran, Bali";
    const lat = plan ? plan.lat : -8.7907;
    const lon = plan ? plan.lon : 115.1768;

    const locLabelEl = document.getElementById("weather-location-label");
    if (locLabelEl) locLabelEl.textContent = "Lokasi kebun: " + locName;

    try {
        const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&daily=weather_code,temperature_2m_max,precipitation_sum,precipitation_probability_max&timezone=auto&forecast_days=5";
        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather fetch failed");
        const data = await res.json();
        const d = data.daily;

        liveForecast = d.time.map(function (dateStr, i) {
            const info = mapWeatherCode(d.weather_code[i]);
            return {
                date: dateStr,
                maxTemp: Math.round(d.temperature_2m_max[i]),
                rainProb: d.precipitation_probability_max[i] || 0,
                rainMm: Number((d.precipitation_sum[i] || 0).toFixed(1)),
                label: info.label,
                icon: info.icon
            };
        });
    } catch (_) {
        liveForecast = buildFallbackForecast();
    }

    renderWeatherSection();
}

function getEffective5DayForecast() {
    if (weatherSimMode === "rain") {
        return liveForecast.map(function (d, i) {
            if (i < 2) {
                return Object.assign({}, d, { maxTemp: 25, rainProb: 90, rainMm: 32.0, label: "Hujan Lebat", icon: "cloud-lightning" });
            }
            return Object.assign({}, d, { maxTemp: 27, rainProb: 65, rainMm: 12.0, label: "Hujan Ringan", icon: "cloud-rain" });
        });
    }
    if (weatherSimMode === "heat") {
        return liveForecast.map(function (d, i) {
            if (i < 3) {
                return Object.assign({}, d, { maxTemp: 35, rainProb: 5, rainMm: 0.0, label: "Terik Panas", icon: "sun" });
            }
            return Object.assign({}, d, { maxTemp: 33, rainProb: 15, rainMm: 0.0, label: "Cerah Terik", icon: "sun" });
        });
    }
    return liveForecast;
}

function renderWeatherSection() {
    const plan = getActivePlan();
    const guide = plan ? (CROP_GUIDES[plan.cropKey] || CROP_GUIDES.cabai) : { name: "Tanaman Kebun" };
    const days = getEffective5DayForecast();
    if (!days || days.length === 0) return;

    const cardsEl = document.getElementById("weather-cards");
    cardsEl.innerHTML = days.map(function (day, idx) {
        const dayTitle = idx === 0 ? "Hari Ini" : formatShortDay(day.date);
        const cardStyle = idx === 0 ? "bg-forest text-white border-forest" : "bg-white text-ink border-black/10";
        const subColor = idx === 0 ? "text-white/75" : "text-muted";
        return '<div class="p-3 rounded-2xl border ' + cardStyle + ' text-center flex flex-col items-center justify-between">' +
            '<span class="text-[11px] font-bold ' + subColor + '">' + dayTitle + '</span>' +
            '<div class="my-2"><i data-lucide="' + day.icon + '" class="w-6 h-6 mx-auto"></i></div>' +
            '<div class="text-base font-extrabold">' + day.maxTemp + '°C</div>' +
            '<div class="text-[11px] font-medium mt-0.5">' + day.label + '</div>' +
            '<div class="text-[10px] ' + subColor + ' mt-1">Hujan ' + day.rainProb + '% (' + day.rainMm + ' mm)</div>' +
            '</div>';
    }).join("");

    const alertBox = document.getElementById("weather-alert-box");
    const alertTitle = document.getElementById("weather-alert-title");
    const alertDesc = document.getElementById("weather-alert-desc");

    const heavyRainSoon = days.slice(0, 2).some(function (d) { return d.rainProb >= 70 || d.rainMm >= 15; });
    const hotDrySoon = days.slice(0, 3).some(function (d) { return d.maxTemp >= 33 && d.rainProb <= 20; });

    if (heavyRainSoon) {
        alertBox.className = "rounded-2xl p-4 border border-sky-300 bg-sky-50 text-sky-950 flex items-start gap-3";
        alertTitle.textContent = "Peringatan Hujan Lebat — Sesuaikan Perawatan " + guide.name;
        alertDesc.textContent = "Tunda penyiraman manual dan pemupukan daun agar pupuk tidak hanyut tercuci hujan. Pastikan lubang drainase pot terbuka dan pindahkan bibit muda ke bawah naungan.";
    } else if (hotDrySoon) {
        alertBox.className = "rounded-2xl p-4 border border-amber-300 bg-amber-50 text-amber-950 flex items-start gap-3";
        alertTitle.textContent = "Cuaca Terik & Kering — Jaga Kelembapan " + guide.name;
        alertDesc.textContent = "Suhu mencapai >= 33°C dengan peluang hujan rendah. Siram pagi sebelum pukul 08.00 dan tambahkan siraman sore ringan jika permukaan tanah mengering.";
    } else {
        alertBox.className = "rounded-2xl p-4 border border-emerald-200 bg-sageLight/60 text-forest flex items-start gap-3";
        alertTitle.textContent = "Cuaca Mendukung untuk Jadwal " + guide.name;
        alertDesc.textContent = "Kondisi suhu dan curah hujan 5 hari ke depan tergolong stabil. Lanjutkan jadwal penyiraman, pemupukan, atau perempelan sesuai kalender hari ini.";
    }

    if (window.lucide) window.lucide.createIcons();
}

// 7. ASISTEN BUDIDAYA AI (OPENAI GPT, GEMINI, GROQ, OPENROUTER, DAN LOKAL)
const AI_KNOWLEDGE = [
    {
        keys: ["mulsa", "penutup tanah"],
        answer: "Mulsa adalah bahan penutup permukaan tanah di sekitar pangkal tanaman (seperti jerami kering, sekam padi, atau daun kering). Fungsinya menjaga kelembapan tanah agar tidak cepat menguap saat terik, menekan pertumbuhan gulma, serta mencegah percikan tanah saat hujan yang bisa membawa jamur ke daun."
    },
    {
        keys: ["drainase", "genangan", "menggenang"],
        answer: "Drainase adalah jalur pembuangan kelebihan air dari media tanam. Pada pot atau polybag, drainase yang baik berarti lubang di dasar pot tidak tersumbat dan campuran tanah diberi sekam bakar atau pasir agar air siraman langsung mengalir keluar dan akar tidak membusuk."
    },
    {
        keys: ["perempelan", "tunas air", "pruning", "pangkas"],
        answer: "Perempelan (pruning) adalah pemangkasan tunas-tunas kecil yang tumbuh di ketiak daun di bawah cabang utama. Tujuannya agar nutrisi fokus pada pembentukan batang utama, bunga, dan buah, sekaligus memperlancar sirkulasi udara sehingga tanaman tidak lembap dan terserang jamur."
    },
    {
        keys: ["ajir", "penyangga"],
        answer: "Ajir adalah bilah bambu atau kayu yang ditancapkan di samping batang tanaman (seperti cabai dan tomat) lalu diikat longgar. Ajir menopang tanaman agar tidak roboh saat tertiup angin atau saat mulai berbuah lebat."
    },
    {
        keys: ["rontok", "bunga"],
        answer: "Kerontokan bunga umumnya dipicu oleh fluktuasi air (terlalu kering lalu tiba-tiba basah kuyup), kekurangan unsur Kalium/Kalsium, atau suhu terlalu panas. Jaga penyiraman tetap konsisten di pangkal akar dan kurangi pupuk Nitrogen berlebih saat tanaman mulai berbunga."
    },
    {
        keys: ["pahit", "selada"],
        answer: "Daun selada terasa pahit biasanya karena tanaman mengalami stres panas, kekurangan air, atau terlambat dipanen sehingga mulai membentuk tangkai bunga (bolting). Simpan selada di tempat yang mendapat naungan saat siang terik dan panen pada umur 35-45 hari."
    },
    {
        keys: ["apel"],
        answer: "Cara menanam apel: (1) Gunakan bibit okulasi/cangkok varietas dataran sedang-tinggi (seperti Apel Manalagi atau Rome Beauty) karena menanam dari biji membutuhkan waktu sangat lama; (2) Siapkan lubang tanam 60x60x60 cm dengan campuran tanah gembur, kompos matang, dan sekam; (3) Tanam di area sinar matahari penuh dengan drainase baik, siram rutin tanpa menggenang, beri pupuk NPK & Kalium bertahap, serta lakukan pemangkasan cabang air dan perompesan daun untuk merangsang pembungaan."
    },
    {
        keys: ["jeruk", "mangga", "jambu", "alpukat", "anggur", "kelengkeng", "durian"],
        answer: "Untuk menanam tanaman buah tersebut di pekarangan atau pot besar (tabulampot): pilih bibit okulasi/sambung pucuk agar cepat berbuah, gunakan media campuran tanah gembur, kompos matang, dan sekam bakar (1:1:1), pastikan sinar matahari penuh minimal 6-8 jam/hari, siram rutin pagi/sore, dan berikan pupuk NPK tinggi Kalium serta Fosfat saat memasuki fase pembungaan."
    },
    {
        keys: ["padi", "sawah", "gabah"],
        answer: "Untuk menanam padi secara dasar: (1) Rendam benih unggul 24 jam lalu semai di persemaian selama 15-20 hari; (2) Pindahkan bibit ke lahan berlumpur gembur dengan jarak tanam 20x20 cm; (3) Jaga ketinggian air macak-macak hingga fase pengisian bulir, beri pupuk N-P-K bertahap, lalu keringkan lahan 10 hari sebelum panen (umur 90-115 hari)."
    },
    {
        keys: ["jagung", "kangkung", "bayam", "terong", "timun", "bawang", "stroberi", "sawi", "pakcoy"],
        answer: "Untuk budidaya tanaman sayuran tersebut: semai benih pada media gembur kaya kompos (tanah + kompos + sekam bakar), tempatkan di lokasi dengan sinar matahari 6-8 jam/hari, siram pagi dan sore secukupnya tanpa menggenang, serta beri pupuk kaya Nitrogen (seperti kompos atau POC) pada masa pertumbuhan daun dan pupuk Kalium saat berbuah."
    },
    {
        keys: ["semai", "benih", "berkecambah", "bibit"],
        answer: "Agar benih cepat berkecambah: rendam benih dalam air hangat kuku selama 3-6 jam untuk mematahkan masa dormansi, semai pada media halus (cocopeat dan kompos ayakan) sedalam 0,5 cm, semprot halus menggunakan sprayer agar lembap merata, dan simpan di tempat teduh hingga muncul tunas pertama."
    },
    {
        keys: ["kompos", "media tanam", "tanah gembur", "sekam"],
        answer: "Racikan media tanam ideal untuk kebun pot/polybag adalah campuran tanah gembur (topsoil), kompos/pupuk kandang matang, dan sekam bakar dengan perbandingan 1:1:1. Kompos menyediakan nutrisi alami, sedangkan sekam bakar menjaga porositas agar akar mudah bernapas dan tidak busuk."
    },
    {
        keys: ["hidroponik", "nft", "wick", "rockwool"],
        answer: "Untuk memulai hidroponik sederhana (sistem sumbu/wick): semai benih di media rockwool yang dibasahi air bersih hingga berdaun 3-4 helai, pindahkan ke netpot berisi kain flanel di atas bak larutan nutrisi AB Mix (PPM 600-900 untuk sayuran daun), dan pastikan mendapat cahaya matahari minimal 5-6 jam/hari."
    }
];

function renderQuickAIChips() {
    const plan = getActivePlan();
    const guide = plan ? (CROP_GUIDES[plan.cropKey] || CROP_GUIDES.cabai) : CROP_GUIDES.cabai;
    const chips = [
        "Apa itu mulsa dan manfaatnya?",
        "Bagaimana cara menjaga drainase pot?",
        "Cara merawat " + guide.name + " saat hujan lebat",
        guide.tasks[0].aiPrompt
    ];
    const container = document.getElementById("ai-quick-chips");
    if (!container) return;
    container.innerHTML = chips.map(function (c) {
        return '<button type="button" data-q="' + c.replace(/"/g, "&quot;") + '" class="ai-chip-btn px-3 py-1 rounded-full bg-creamDark hover:bg-limeSoft text-forest text-[11px] font-semibold transition-all">' + c + '</button>';
    }).join("");

    container.querySelectorAll(".ai-chip-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            submitAIQuestion(btn.dataset.q);
        });
    });
}

function appendChatBubble(sender, text, isUser) {
    const box = document.getElementById("ai-chat-history");
    if (!box) return null;
    const div = document.createElement("div");
    if (isUser) {
        div.className = "bg-forest text-white rounded-2xl p-3 text-xs leading-relaxed ml-8";
        div.innerHTML = '<span class="font-bold text-limeSoft block mb-1">' + sender + '</span><div>' + text + '</div>';
    } else {
        div.className = "bg-creamDark rounded-2xl p-3 text-xs text-ink leading-relaxed mr-6";
        div.innerHTML = '<span class="font-bold text-forest block mb-1">' + sender + '</span><div>' + text + '</div>';
    }
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    return div;
}

async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, timeoutMs);
    try {
        const res = await fetch(url, Object.assign({}, options, { signal: controller.signal }));
        clearTimeout(timer);
        return res;
    } catch (err) {
        clearTimeout(timer);
        throw err;
    }
}

async function fetchWikipediaSummaryID(question) {
    try {
        const cleaned = question
            .toLowerCase()
            .replace(/^(bagaimana|gimana|apa itu|apa yang dimaksud|jelaskan|cara|tips|mengapa|kenapa|berapa|kapan|sebutkan|tolong)\s+/gi, "")
            .replace(/[?.,!]/g, "")
            .trim();
        if (!cleaned) return null;

        const searchUrl = "https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(cleaned) + "&format=json&origin=*&srlimit=1";
        const searchRes = await fetchWithTimeout(searchUrl, {}, 4000);
        if (!searchRes.ok) return null;
        const searchData = await searchRes.json();
        const firstHit = searchData && searchData.query && searchData.query.search && searchData.query.search[0];
        if (!firstHit) return null;

        const summaryUrl = "https://id.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(firstHit.title);
        const sumRes = await fetchWithTimeout(summaryUrl, {}, 4000);
        if (!sumRes.ok) return null;
        const sumData = await sumRes.json();
        if (sumData && sumData.extract && sumData.extract.length > 40) {
            const sentences = sumData.extract.split(". ").slice(0, 3).join(". ");
            return sentences.endsWith(".") ? sentences : (sentences + ".");
        }
    } catch (_) {}
    return null;
}

async function buildSmartLocalAnswer(question) {
    const qLower = question.toLowerCase();
    const plan = getActivePlan();
    const guide = plan ? (CROP_GUIDES[plan.cropKey] || CROP_GUIDES.cabai) : CROP_GUIDES.cabai;
    const locName = plan ? plan.locationName : "lokasi kebun Anda";
    const days = getEffective5DayForecast();
    const todayWeather = days[0] ? (days[0].label + " (" + days[0].maxTemp + "°C, peluang hujan " + days[0].rainProb + "%)") : "cerah berawan";

    for (let i = 0; i < AI_KNOWLEDGE.length; i++) {
        const item = AI_KNOWLEDGE[i];
        const matched = item.keys.some(function (k) { return qLower.indexOf(k) !== -1; });
        if (matched) {
            return item.answer;
        }
    }

    if (qLower.indexOf("umur") !== -1 || qLower.indexOf("panen") !== -1 || qLower.indexOf("berapa hari") !== -1 || qLower.indexOf("lama") !== -1) {
        return 'Untuk <strong>' + guide.name + '</strong>, estimasi masa tanam hingga panen adalah <strong>' + guide.harvestRange + '</strong> (rata-rata ' + guide.harvestDays + ' hari setelah semai), dengan penyinaran matahari 6–8 jam/hari dan pemupukan teratur.';
    }

    if (qLower.indexOf("hujan") !== -1 || qLower.indexOf("cuaca") !== -1 || qLower.indexOf("siram") !== -1 || qLower.indexOf("panas") !== -1) {
        return 'Untuk tanaman <strong>' + guide.name + '</strong> di <strong>' + locName + '</strong> (prakiraan hari ini: <strong>' + todayWeather + '</strong>), sesuaikan penyiraman dengan kelembapan tanah: jika curah hujan tinggi, tunda penyiraman manual dan pastikan lubang drainase pot lancar; jika cuaca terik, siram pada pagi hari sebelum pukul 08.00.';
    }

    if (qLower.indexOf("pupuk") !== -1 || qLower.indexOf("nutrisi") !== -1) {
        return 'Gunakan pupuk kaya Nitrogen (seperti kompos matang atau POC daun) pada fase awal pertumbuhan daun, lalu beralih ke pupuk tinggi Kalium dan Fosfat saat tanaman memasuki fase pembungaan hingga panen agar bunga tidak rontok dan buah tumbuh optimal.';
    }

    if (qLower.indexOf("hama") !== -1 || qLower.indexOf("kutu") !== -1 || qLower.indexOf("jamur") !== -1 || qLower.indexOf("daun kuning") !== -1 || qLower.indexOf("ulat") !== -1) {
        return 'Untuk mengatasi serangan hama atau jamur pada tanaman: pangkas daun yang terinfeksi parah, perbaiki sirkulasi udara dan jarak antar pot, kurangi penyiraman pada daun di sore hari, serta semprotkan pestisida nabati (larutan ekstrak bawang putih atau minyak neem) secara berkala.';
    }

    const wikiAnswer = await fetchWikipediaSummaryID(question);
    if (wikiAnswer) {
        return wikiAnswer;
    }

    return 'Untuk topik <strong>"' + question + '"</strong>: jika berkaitan dengan budidaya tanaman, pastikan menggunakan media tanam gembur berdrainase baik, pencahayaan matahari cukup (6–8 jam/hari), serta penyiraman dan pemupukan bertahap sesuai fase tumbuh.';
}

async function submitAIQuestion(question) {
    if (!question.trim()) return;
    appendChatBubble("Anda", question, true);

    const apiKeyInput = document.getElementById("gemini-api-key");
    const rawKey = apiKeyInput ? apiKeyInput.value : "";
    const cleanKey = rawKey.replace(/[^\x21-\x7E]/g, "");
    const keyLower = cleanKey.toLowerCase();

    const plan = getActivePlan();
    const guide = plan ? (CROP_GUIDES[plan.cropKey] || CROP_GUIDES.cabai) : null;
    const days = getEffective5DayForecast();
    const weatherToday = days[0] ? (days[0].label + " " + days[0].maxTemp + "°C") : "Cerah";

    const loadingBubble = appendChatBubble("Asisten KebunCuaca", "Sedang berpikir...", false);

    const contextKebun = guide && plan
        ? "(" + guide.name + " di " + plan.locationName + ", cuaca hari ini " + weatherToday + ")"
        : "(cuaca hari ini " + weatherToday + ")";

    const systemInstruction =
        "Kamu adalah asisten AI cerdas, ramah, dan natural di dalam aplikasi KebunCuaca. " +
        "Jawab SETIAP pertanyaan pengguna secara langsung, akurat, singkat (2-4 kalimat), dan jelas dalam Bahasa Indonesia—baik pertanyaan pertanian/berkebun maupun pertanyaan umum apa pun di luar pertanian. " +
        "ATURAN PENTING: Hanya kaitkan jawaban dengan kebun aktif pengguna " + contextKebun + " APABILA pertanyaan pengguna memang berkaitan dengan tanaman, berkebun, atau cuaca. Jika pertanyaan di luar topik pertanian/cuaca, jawab langsung sesuai topik pertanyaannya tanpa membawa-bawa tanaman kebun.";

    chatMessagesHistory.push({ role: "user", content: question });
    if (chatMessagesHistory.length > 8) {
        chatMessagesHistory = chatMessagesHistory.slice(-8);
    }

    if (cleanKey) {
        // JALUR A: OPENAI / OPENROUTER / GROQ (Format Chat Completions)
        const isOpenRouter = keyLower.startsWith("sk-or-");
        const isGroq = keyLower.startsWith("gsk_");
        const isOpenAI = keyLower.startsWith("sk-") && !isOpenRouter;

        if (isOpenAI || isOpenRouter || isGroq) {
            let endpoint = "https://api.openai.com/v1/chat/completions";
            let modelId = "gpt-4o-mini";
            let providerLabel = "Asisten KebunCuaca (GPT)";

            if (isOpenRouter) {
                endpoint = "https://openrouter.ai/api/v1/chat/completions";
                modelId = "openai/gpt-4o-mini";
                providerLabel = "Asisten KebunCuaca (OpenRouter)";
            } else if (isGroq) {
                endpoint = "https://api.groq.com/openai/v1/chat/completions";
                modelId = "llama-3.3-70b-versatile";
                providerLabel = "Asisten KebunCuaca (Groq)";
            }

            try {
                const res = await fetchWithTimeout(endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + cleanKey
                    },
                    body: JSON.stringify({
                        model: modelId,
                        messages: [
                            { role: "system", content: systemInstruction },
                            { role: "user", content: question }
                        ],
                        temperature: 0.7
                    })
                }, 15000);

                const data = await res.json();
                const replyText = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;

                if (res.ok && replyText) {
                    chatMessagesHistory.push({ role: "assistant", content: replyText });
                    loadingBubble.innerHTML = '<span class="font-bold text-forest block mb-1">' + providerLabel + '</span><div>' + replyText.replace(/\r?\n/g, "<br>") + '</div>';
                    return;
                } else {
                    const errDetail = (data && data.error && data.error.message) ? data.error.message : ("HTTP " + res.status);
                    loadingBubble.innerHTML = '<span class="font-bold text-red-700 block mb-1">Gagal Memanggil ' + providerLabel + '</span><div class="text-red-600">' + errDetail + '</div>';
                    return;
                }
            } catch (err) {
                loadingBubble.innerHTML = '<span class="font-bold text-red-700 block mb-1">Koneksi Gagal (' + providerLabel + ')</span><div class="text-red-600">' + err.message + '</div>';
                return;
            }
        }

        // JALUR B: GOOGLE GEMINI API (jika API Key diawali "AIza")
        let lastGeminiError = "";
        let availableModels = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro"];

        try {
            const listRes = await fetchWithTimeout(
                "https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(cleanKey),
                {},
                5000
            );
            const listData = await listRes.json();
            if (listRes.ok && listData && Array.isArray(listData.models)) {
                const validFlash = listData.models
                    .filter(function (m) {
                        return m.supportedGenerationMethods &&
                            m.supportedGenerationMethods.indexOf("generateContent") !== -1 &&
                            m.name.indexOf("gemini") !== -1 &&
                            m.name.indexOf("embedding") === -1;
                    })
                    .map(function (m) { return m.name.replace("models/", ""); });

                if (validFlash.length > 0) {
                    validFlash.sort(function (a, b) {
                        const aFlash = a.indexOf("flash") !== -1 ? 0 : 1;
                        const bFlash = b.indexOf("flash") !== -1 ? 0 : 1;
                        return aFlash - bFlash;
                    });
                    availableModels = validFlash;
                }
            } else if (listData && listData.error && listData.error.message) {
                lastGeminiError = listData.error.message;
            }
        } catch (e) {
            lastGeminiError = e.name === "AbortError" ? "Timeout" : e.message;
        }

        if (!lastGeminiError || lastGeminiError.toLowerCase().indexOf("api key") === -1) {
            for (let m = 0; m < availableModels.length; m++) {
                try {
                    const modelName = availableModels[m];
                    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + modelName + ":generateContent?key=" + encodeURIComponent(cleanKey);
                    const res = await fetchWithTimeout(url, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            contents: [{ parts: [{ text: systemInstruction + "\n\nPertanyaan pengguna: " + question }] }]
                        })
                    }, 8000);

                    const data = await res.json();

                    if (res.ok) {
                        const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
                        if (text) {
                            chatMessagesHistory.push({ role: "assistant", content: text });
                            loadingBubble.innerHTML = '<span class="font-bold text-forest block mb-1">Asisten KebunCuaca (Gemini)</span><div>' + text.replace(/\r?\n/g, "<br>") + '</div>';
                            return;
                        }
                    } else {
                        lastGeminiError = (data && data.error && data.error.message) ? data.error.message : ("HTTP " + res.status);
                        if (lastGeminiError.toLowerCase().indexOf("api key") !== -1) break;
                    }
                } catch (_) {}
            }
        }

        if (lastGeminiError) {
            loadingBubble.innerHTML = '<span class="font-bold text-red-700 block mb-1">Gagal Memanggil Gemini API</span><div class="text-red-600">' + lastGeminiError + '</div>';
            return;
        }
    }

    // JALUR C: AI PUBLIK GRATIS TANPA KEY (jika kolom API Key dikosongkan)
    try {
        const promptEncoded = encodeURIComponent(systemInstruction + "\n\nPertanyaan: " + question);
        const resFree = await fetchWithTimeout(
            "https://text.pollinations.ai/" + promptEncoded + "?model=openai&seed=" + Date.now(),
            {},
            4500
        );
        if (resFree.ok) {
            const replyFree = await resFree.text();
            if (replyFree && replyFree.trim() && replyFree.toLowerCase().indexOf("error") === -1) {
                const cleanReply = replyFree.trim();
                chatMessagesHistory.push({ role: "assistant", content: cleanReply });
                loadingBubble.innerHTML = '<span class="font-bold text-forest block mb-1">Asisten KebunCuaca</span><div>' + cleanReply.replace(/\r?\n/g, "<br>") + '</div>';
                return;
            }
        }
    } catch (_) {}

    // JALUR D: PANDUAN BUDIDAYA LOKAL + WIKIPEDIA
    const fallbackReply = await buildSmartLocalAnswer(question);
    chatMessagesHistory.push({ role: "assistant", content: fallbackReply });
    loadingBubble.innerHTML = '<span class="font-bold text-forest block mb-1">Asisten KebunCuaca</span><div>' + fallbackReply + '</div>';
}

// 8. AUTENTIKASI LOGIN & REGISTER (PHP + DATABASE.JSON)
function openAuthModal() {
    if (currentUser) {
        if (confirm("Keluar dari akun " + currentUser.nama + " (" + currentUser.email + ")?")) {
            currentUser = null;
            localStorage.removeItem(USER_STORAGE_KEY);
            updateAuthUI();
            loadPlansLocal();
            renderAll();
            loadWeatherForActivePlan();
        }
        return;
    }
    const modal = document.getElementById("authModal");
    if (modal) {
        modal.classList.remove("hidden");
        modal.classList.add("flex");
    }
}

function closeAuthModal() {
    const modal = document.getElementById("authModal");
    if (modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
    const errEl = document.getElementById("authErrorMsg");
    if (errEl) errEl.classList.add("hidden");
}

function toggleAuthMode() {
    isRegisterMode = !isRegisterMode;
    document.getElementById("authModalTitle").textContent = isRegisterMode ? "Daftar Akun Baru" : "Masuk ke KebunCuaca";
    document.getElementById("namaFieldGroup").classList.toggle("hidden", !isRegisterMode);
    document.getElementById("authSubmitBtn").textContent = isRegisterMode ? "Daftar" : "Masuk";
    document.getElementById("authSwitchText").textContent = isRegisterMode ? "Sudah punya akun?" : "Belum punya akun?";
    document.getElementById("authSwitchBtn").textContent = isRegisterMode ? "Masuk di sini" : "Daftar sekarang";
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    const nama = document.getElementById("authNama").value.trim();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const errEl = document.getElementById("authErrorMsg");

    const action = isRegisterMode ? "register" : "login";
    const payload = isRegisterMode ? { nama: nama, email: email, password: password } : { email: email, password: password };

    try {
        const res = await fetch("api.php?action=" + action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok) {
            errEl.textContent = data.error || "Terjadi kesalahan.";
            errEl.classList.remove("hidden");
            return;
        }

        currentUser = data.user;
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
        updateAuthUI();
        closeAuthModal();
        await loadPlantsFromPHP();
    } catch (err) {
        errEl.textContent = "Gagal terhubung ke api.php (" + err.message + ").";
        errEl.classList.remove("hidden");
    }
}

function updateAuthUI() {
    const btn = document.getElementById("authNavBtn");
    if (!btn) return;
    btn.textContent = currentUser ? ("Halo, " + currentUser.nama + " (Keluar)") : "Masuk / Daftar";
}

// 9. EVENT LISTENERS FORM & UI
function renderAll() {
    renderPlanSwitcher();
    renderCalendarSection();
    renderQuickAIChips();
}

document.addEventListener("DOMContentLoaded", function () {
    const startDateEl = document.getElementById("start-date");
    if (startDateEl) startDateEl.value = todayISO();

    const apiKeyInput = document.getElementById("gemini-api-key");
    if (apiKeyInput) {
        const savedApiKey = localStorage.getItem(APIKEY_STORAGE_KEY);
        if (savedApiKey) apiKeyInput.value = savedApiKey;
        apiKeyInput.addEventListener("input", function (e) {
            localStorage.setItem(APIKEY_STORAGE_KEY, e.target.value.replace(/[^\x21-\x7E]/g, ""));
        });
    }

    const locSelect = document.getElementById("location-select");
    if (locSelect) {
        locSelect.addEventListener("change", function (e) {
            const coordsBox = document.getElementById("custom-coords");
            if (!coordsBox) return;
            if (e.target.value.startsWith("custom")) {
                coordsBox.classList.remove("hidden");
                coordsBox.classList.add("grid");
            } else {
                coordsBox.classList.add("hidden");
                coordsBox.classList.remove("grid");
            }
        });
    }

    document.querySelectorAll(".crop-choice-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".crop-choice-btn").forEach(function (b) {
                b.className = "crop-choice-btn p-2.5 rounded-2xl border border-black/15 bg-white text-ink hover:border-forest text-left transition-all";
            });
            btn.className = "crop-choice-btn p-2.5 rounded-2xl border-2 border-forest bg-forest text-white text-left transition-all";
            selectedCropKey = btn.dataset.crop;
        });
    });

    const planForm = document.getElementById("plan-form");
    if (planForm) {
        planForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const label = document.getElementById("plan-label").value;
            const locVal = document.getElementById("location-select").value;
            let locationName = "Jimbaran, Bali";
            let lat = -8.7907;
            let lon = 115.1768;

            if (locVal.startsWith("custom")) {
                lat = parseFloat(document.getElementById("custom-lat").value) || -8.7907;
                lon = parseFloat(document.getElementById("custom-lon").value) || 115.1768;
                locationName = "Koordinat (" + lat.toFixed(2) + ", " + lon.toFixed(2) + ")";
            } else {
                const parts = locVal.split("|");
                const coords = parts[0].split(",").map(Number);
                lat = coords[0];
                lon = coords[1];
                locationName = parts[1];
            }

            const startDate = document.getElementById("start-date").value || todayISO();
            const newPlan = createPlanObject(label, locationName, lat, lon, selectedCropKey, startDate);

            document.getElementById("plan-label").value = "";
            await savePlantToPHP(newPlan);

            const kalEl = document.getElementById("kalender-kebunku");
            if (kalEl) kalEl.scrollIntoView({ behavior: "smooth" });
        });
    }

    const delBtn = document.getElementById("btn-delete-plan");
    if (delBtn) {
        delBtn.addEventListener("click", async function () {
            if (!activePlanId) return;
            const deletedId = activePlanId;
            plans = plans.filter(function (p) { return p.id !== deletedId; });
            activePlanId = plans.length > 0 ? plans[0].id : null;

            if (currentUser) {
                await deletePlantInPHP(deletedId);
            } else {
                savePlansLocal();
            }

            renderAll();
            loadWeatherForActivePlan();
        });
    }

    document.querySelectorAll(".task-filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".task-filter-btn").forEach(function (b) {
                b.className = "task-filter-btn px-2.5 py-1 rounded-lg text-xs font-semibold text-muted hover:bg-creamDark";
            });
            btn.className = "task-filter-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-forest text-white";
            taskFilter = btn.dataset.filter;
            renderCalendarSection();
        });
    });

    document.querySelectorAll(".weather-sim-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".weather-sim-btn").forEach(function (b) {
                b.className = "weather-sim-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold text-ink hover:bg-white/60 transition-all";
            });
            btn.className = "weather-sim-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-forest text-white transition-all";
            weatherSimMode = btn.dataset.sim;
            renderWeatherSection();
        });
    });

    const toggleKeyBtn = document.getElementById("btn-toggle-apikey");
    if (toggleKeyBtn) {
        toggleKeyBtn.addEventListener("click", function () {
            const keyBox = document.getElementById("ai-key-box");
            if (keyBox) keyBox.classList.toggle("hidden");
        });
    }

    const aiForm = document.getElementById("ai-chat-form");
    if (aiForm) {
        aiForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const input = document.getElementById("ai-question-input");
            if (!input) return;
            const q = input.value.trim();
            if (!q) return;
            input.value = "";
            submitAIQuestion(q);
        });
    }

    // INISIALISASI AWAL
    updateAuthUI();
    if (currentUser) {
        loadPlantsFromPHP();
    } else {
        loadPlansLocal();
        renderAll();
        loadWeatherForActivePlan();
    }

    if (window.lucide) window.lucide.createIcons();
});