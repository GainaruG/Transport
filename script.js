const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Tabs (camion cu/fara manipulator)
const tabs = document.querySelectorAll('.tab');
const imgManip = document.getElementById('imgManip');
const imgFara = document.getElementById('imgFara');

tabs.forEach(btn => {
    btn.addEventListener('click', () => {
        tabs.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const tab = btn.dataset.tab;
        if (tab === 'manip') {
            imgManip?.classList.remove('is-hidden');
            imgFara?.classList.add('is-hidden');
        } else {
            imgFara?.classList.remove('is-hidden');
            imgManip?.classList.add('is-hidden');
        }
    });
});

// UI manipulator fields
const truckType = document.getElementById('truckType');
const manipFields = document.getElementById('manipFields');
truckType?.addEventListener('change', () => {
    const isManip = truckType.value === 'manip';
    manipFields?.classList.toggle('is-hidden', !isManip);
});

function toMoneyMDL(value) {
    return new Intl.NumberFormat('ro-MD', {
        style: 'currency',
        currency: 'MDL',
        maximumFractionDigits: 0
    }).format(value);
}

// Tarife (poți schimba aici)
const RATES = {
    fara: { perKm: 18, min: 450, perTon: 35 },
    manip: { perKm: 22, min: 700, perTon: 35, perHour: 350, perLift: 120 }
};

function calcTotalMDL(data) {
    const type = data.truckType;
    const km = Math.max(0, Number(data.km || 0));
    const tons = Math.max(0, Number(data.tons || 0));
    const cfg = RATES[type];

    if (!cfg || km <= 0) return null;

    let total = km * cfg.perKm;
    if (tons > 0) total += tons * cfg.perTon;

    if (type === 'manip') {
        const hours = Math.max(0, Number(data.manipHours || 0));
        const lifts = Math.max(0, Number(data.lifts || 0));
        total += hours * cfg.perHour;
        total += lifts * cfg.perLift;
    }

    total = Math.max(cfg.min, total);
    return Math.round(total);
}

// ======= Salvare în browser (LocalStorage) =======
const LS_KEY = "orders";

function loadOrders() {
    try {
        const raw = localStorage.getItem(LS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
}

function saveOrders(orders) {
    localStorage.setItem(LS_KEY, JSON.stringify(orders));
}

function nextId(orders) {
    const max = orders.reduce((m, o) => Math.max(m, Number(o.id) || 0), 0);
    return max + 1;
}

function required(v) {
    return String(v ?? "").trim().length > 0;
}

const priceForm = document.getElementById('priceForm');
const priceResult = document.getElementById('priceResult');

priceForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(priceForm);
    const data = Object.fromEntries(fd.entries());

    // Validări minime
    if (!required(data.customerName) || !required(data.customerPhone) || !required(data.fromAddress) || !required(data.toAddress)) {
        priceResult.textContent = "Completează: Nume, Telefon, Adresa A, Adresa B.";
        return;
    }

    const totalMDL = calcTotalMDL(data);
    if (totalMDL == null) {
        priceResult.textContent = "Distanță (km) invalidă sau tip camion invalid.";
        return;
    }

    const orders = loadOrders();
    const id = nextId(orders);

    const order = {
        id,
        createdAt: new Date().toISOString(),
        truckType: String(data.truckType || "fara"),
        km: Number(data.km || 0) || 0,
        tons: Number(data.tons || 0) || 0,
        manipHours: Number(data.manipHours || 0) || 0,
        lifts: Number(data.lifts || 0) || 0,
        when: String(data.when || "").trim(),

        customerName: String(data.customerName || "").trim(),
        customerPhone: String(data.customerPhone || "").trim(),
        fromAddress: String(data.fromAddress || "").trim(),
        toAddress: String(data.toAddress || "").trim(),

        totalMDL
    };

    orders.push(order);
    saveOrders(orders);

    // Afișează + log în Console (Ctrl+Shift+I)
    priceResult.textContent = `Comanda #${id} salvată în browser. Total estimat: ${toMoneyMDL(totalMDL)}. (Vezi DevTools → Application → Local Storage → "${LS_KEY}")`;
    console.log("[ORDER SAVED]", order);

    priceForm.reset();
    manipFields?.classList.add('is-hidden');
});

// Contact demo
const contactForm = document.getElementById('contactForm');
const contactResult = document.getElementById('contactResult');
contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = new FormData(contactForm).get('name');
    contactResult.textContent = `Mulțumim, ${name}! Mesaj trimis (demo).`;
    contactForm.reset();
});