// 👇 Ab rate yahan fix nahi rahega, API se aayega
let data = { khaga: [], fatehpur: [], kanpur: [] };

// Purana wala:
// let mandiMap = { khaga:'Khaga', fatehpur:'Fatehpur', kanpur:'Kanpur' };

// Naya wala - Sarkari naam:
let mandiMap = { khaga: 'Khaga APMC', fatehpur: 'Fatehpur APMC', kanpur: 'Kanpur APMC' };
let cropMap = [
    { key: 'Wheat', name: 'Gehu (Wheat)' },
    { key: 'Paddy', name: 'Dhaan (Paddy)' },
    { key: 'Mustard', name: 'Sarso (Mustard)' },
    { key: 'Maize', name: 'Makka (Maize)' },
    { key: 'Potato', name: 'Aloo (Potato)' }
];

async function ekCropKaRate(cropKey, market) {
    // 1. Pehle is mandi ka try karo
    let urls = [
        'https://api.dharun.dev/v1/mandi?commodity=' + encodeURIComponent(cropKey) + '&state=Uttar Pradesh&market=' + market + '&limit=1',
        // 2. Mandi na mile to pure UP ka le lo
        'https://api.dharun.dev/v1/mandi?commodity=' + encodeURIComponent(cropKey) + '&state=Uttar Pradesh&limit=5',
        // 3. UP me bhi na mile to pure India ka le lo
        'https://api.dharun.dev/v1/mandi?commodity=' + encodeURIComponent(cropKey) + '&limit=5'
    ];
    let aaj = 0;
    for (let u of urls) {
        try {
            let r = await fetch(u).then(r => r.json());
            let arr = r.data || r.records || r;
            if (arr && arr.length > 0) {
                aaj = Math.round(Number(String(arr[0].modal_price || 0).replace(/,/g, '')));
                if (aaj > 0) break;
            }
        } catch (e) { }
    }
    // Kal API se mat maango, apne browser me save kiya hua pichhla rate lo
    let kalRate = aaj;
    let aajDate = new Date().toISOString().split('T')[0];
    let saveKey = 'rate_' + market + '_' + cropKey;
    try {
        let purana = JSON.parse(localStorage.getItem(saveKey) || 'null');
        if (purana && purana.date !== aajDate) {
            kalRate = Number(purana.price);
            localStorage.setItem(saveKey, JSON.stringify({ price: aaj, date: aajDate }));
        } else if (!purana) {
            localStorage.setItem(saveKey, JSON.stringify({ price: aaj, date: aajDate }));
            kalRate = aaj;
        } else {
            kalRate = Number(purana.prevPrice || aaj);
        }
    } catch (e) { }


    let diff = Math.round(aaj - kalRate);
    if (aaj === 0) return { price: '-', change: '-', cls: 'down', market: market, date: '' };
    return { price: aaj, change: (diff >= 0 ? '+' : '') + diff, cls: diff >= 0 ? 'up' : 'down', market: market, date: 'Aaj' };

}
document.getElementById("dataBox").innerText = '📅 ' + new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
async function changeMandi() {
    let m = document.getElementById("mandi").value;
    loadMausam(); // Mandi badalte hi Mausam bhi us mandi ka aa jayega
    let listBox = document.getElementById("list");
    listBox.innerHTML = '<p>🔄 Sarkari Mandi se aaj ka rate la raha hu...</p>';

    // 5 faslon ka live rate ek saath lao
    let items = [];
    for (let c of cropMap) {
        let r = await ekCropKaRate(c.key, mandiMap[m]);
        items.push({ name: c.name, price: r.price, change: r.change, cls: r.cls, market: r.market, date: r.date });
    }
    data[m] = items;

    let html = "";
    // AI Salah - Automatic - Rate dekh ke
    // AI Salah - Safe wala - forEach ke baad, taaki change sahi mile
    try {
        let pehli = items[0];
        let diffNum = parseInt(pehli.change) || 0;
        let aiText = "";
        if (diffNum > 0) {
            aiText = "🔥 Aaj " + m + " me tezi hai! " + pehli.name + " me kal se ₹" + diffNum + " badha hai. Bechne ka sahi time hai.";
        } else if (diffNum < 0) {
            aiText = "📉 Aaj " + m + " me mandi giri hai! " + pehli.name + " me kal se ₹" + Math.abs(diffNum) + " gira hai. Aaj mat becho, 2 din ruk jao.";
        } else {
            aiText = "➡️ Aaj " + m + " me rate stable hai. Jaldi nahi hai.";
        }
        document.getElementById("aiText").innerText = aiText;
    } catch (e) {
        document.getElementById("aiText").innerText = "➡️ Aaj rate stable hai. Bechne se pehle ek baar mandi me rate puch lein.";
    }
    data[m].forEach(item => {
        if (item.price === '-') {
            item.change = 'Is season me aavak band hai';
        }
        html += `<div class="card">
      <h3>${item.name}</h3>
      <div class="row">
        <span>Rate / Quintal</span>
        <span class="price">₹${item.price}</span>
      </div>
      <div class="row">
        <span>Pichhli report se</span>
        <span class="${item.cls}">${item.change}</span>
      </div>
      <small>${item.market} - ${item.date}</small>
    </div>`;
    });
    document.getElementById("list").innerHTML = html;

    // Salah bhi ab live rate se banegi, fix nahi
    let tez = items.filter(i => i.cls === 'up').length;
    let salah = tez >= 3 ? mandiMap[m] + ' me aaj tezi hai. Bechne ka sahi time hai.' : mandiMap[m] + ' me aaj bhav stable / halka neeche hai. 2-3 din ruk sakte ho.';
    document.getElementById("salahText").innerText = salah;
}

let d = new Date();
document.getElementById("dataBox").innerText = " 🗓️ " + d.toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" });
changeMandi();
function kgToKgGm(kg) {
    let pooraKg = Math.floor(kg);
    let gm = Math.round((kg - pooraKg) * 1000);
    if (pooraKg === 0) return gm + " Gm";
    if (gm === 0) return pooraKg + " Kg";
    return pooraKg + " Kg " + gm + " Gm";
}

function calcKhaad() {
    let val = parseFloat(document.getElementById("zameen").value) || 0;
    let unit = document.getElementById("unit").value.toLowerCase();
    let cropRaw = document.getElementById("crop").value.toLowerCase();
    // Gehun ho ya Wheat, dono ko "wheat" bana do
    let crop = "";
    if (cropRaw.includes("wheat") || cropRaw.includes("geh")) crop = "Wheat";
    else if (cropRaw.includes("paddy") || cropRaw.includes("dhaan") || cropRaw.includes("dhan")) crop = "Paddy";
    else if (cropRaw.includes("mustard") || cropRaw.includes("sarso") || cropRaw.includes("sarson")) crop = "Mustard";
    else if (cropRaw.includes("maize") || cropRaw.includes("makka")) crop = "Maize";
    else if (cropRaw.includes("potato") || cropRaw.includes("aloo")) crop = "Potato";
    else if (cropRaw.includes("chana")) crop = "Chana";
    else if (cropRaw.includes("masoor")) crop = "Masoor";
    else if (cropRaw.includes("matar") || cropRaw.includes("pea")) crop = "Matar";
    else if (cropRaw.includes("pyaz") || cropRaw.includes("onion")) crop = "Pyaz";
    else if (cropRaw.includes("arhar")) crop = "Arhar";
    else if (cropRaw.includes("urad")) crop = "Urad";
    else if (cropRaw.includes("moong")) crop = "Moong";
    else if (cropRaw.includes("bajra") || cropRaw.includes("pearl")) crop = "Bajra";
    else if (cropRaw.includes("ganna") || cropRaw.includes("sugarcane")) crop = "Ganna";
    else if (cropRaw.includes("til") || cropRaw.includes("sesame")) crop = "Til";

    let acre = val;
    if (unit === 'bigha') acre = val * 0.625;
    if (unit === 'biswa') acre = val * 0.03125;
    if (unit === 'hectare') acre = val * 2.471;

    let urea = 0, dap = 0, potash = 0;
    if (crop === "Wheat") { urea = 50 * acre; dap = 25 * acre; potash = 15 * acre; }
    else if (crop === "Paddy") { urea = 45 * acre; dap = 22 * acre; potash = 12 * acre; }
    else if (crop === "Mustard") { urea = 25 * acre; dap = 12.5 * acre; potash = 8 * acre; }
    else if (crop === "Maize") { urea = 60 * acre; dap = 30 * acre; potash = 15 * acre; }
    else if (crop === "Potato") { urea = 70 * acre; dap = 40 * acre; potash = 40 * acre; }
    else if (crop === "Chana") { urea = 10 * acre; dap = 25 * acre; potash = 10 * acre; }
    else if (crop === "Masoor") { urea = 10 * acre; dap = 20 * acre; potash = 10 * acre; }
    else if (crop === "Matar") { urea = 10 * acre; dap = 25 * acre; potash = 15 * acre; }
    else if (crop === "Pyaz") { urea = 40 * acre; dap = 25 * acre; potash = 20 * acre; }
    else if (crop === "Arhar") { urea = 10 * acre; dap = 25 * acre; potash = 10 * acre; }
    else if (crop === "Urad") { urea = 8 * acre; dap = 20 * acre; potash = 10 * acre; }
    else if (crop === "Moong") { urea = 8 * acre; dap = 20 * acre; potash = 10 * acre; }
    else if (crop === "Bajra") { urea = 30 * acre; dap = 15 * acre; potash = 10 * acre; }
    else if (crop === "Ganna") { urea = 80 * acre; dap = 40 * acre; potash = 30 * acre; }
    else if (crop === "Til") { urea = 15 * acre; dap = 10 * acre; potash = 5 * acre; }

    let beejRates = { "Wheat": 40, "Paddy": 10, "Mustard": 1.6, "Maize": 8, "Potato": 600, "Chana": 30, "Masoor": 12, "Matar": 30, "Pyaz": 3, "Arhar": 8, "Urad": 8, "Moong": 8, "Bajra": 4, "Ganna": 1200, "Til": 2 };
    let beej = (beejRates[crop] || 0) * acre;
    // Dukaan wala rate box se lo, fix wala nahi
    let ureaRate = parseFloat(document.getElementById("rateUrea").value) || 6;
    let dapRate = parseFloat(document.getElementById("rateDap").value) || 27;
    let potashRate = parseFloat(document.getElementById("ratePotash").value) || 34;

    // Rate ko phone me save kar do, taaki agli baar yaad rahe
    localStorage.setItem("rateUrea", ureaRate);
    localStorage.setItem("rateDap", dapRate);
    localStorage.setItem("ratePotash", potashRate);

    let kharcha = Math.round((urea * ureaRate) + (dap * dapRate) + (potash * potashRate));

    document.getElementById("khaadResult").innerText = "Aapke " + val + " " + unit + " ke liye:\nBeej: " + kgToKgGm(beej) + "\nUrea: " + kgToKgGm(urea) + ", DAP: " + kgToKgGm(dap) + ", Potash: " + kgToKgGm(potash) + "\nTotal Khaad Kharcha: ₹" + kharcha;
}
let mandiCoords = {
    khaga: { lat: 25.93, lon: 80.81, name: 'Khaga' },
    fatehpur: { lat: 25.93, lon: 80.81, name: 'Fatehpur' },
    kanpur: { lat: 26.44, lon: 80.33, name: 'Kanpur' }
};
// Peehle save kiya hua rate wapas lao
if (localStorage.getItem("rateUrea")) document.getElementById("rateUrea").value = localStorage.getItem("rateUrea");
if (localStorage.getItem("rateDap")) document.getElementById("rateDap").value = localStorage.getItem("rateDap");
if (localStorage.getItem("ratePotash")) document.getElementById("ratePotash").value = localStorage.getItem("ratePotash");

async function loadMausam() {
    // loadMausam() ke shuru me ye daal de:
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (pos) {
            c.lat = pos.coords.latitude;
            c.lon = pos.coords.longitude;
            // Fir wahi fetch wala code chalega, par ab exact location ka aayega
        });
    }
    let m = document.getElementById("mandi").value;
    // GPS se exact location lo - Jahan kisan khada hai, wahi ka mausam aayega
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (pos) {
            c.lat = pos.coords.latitude;
            c.lon = pos.coords.longitude;
            // GPS milne ke baad dobara mausam lao
            loadMausamGPS(c.lat, c.lon, c.name);
        });
    }
    let c = mandiCoords[m] || mandiCoords['khaga'];
    document.getElementById('mausamTitle').innerText = '🌦️ Aaj Ka Mausam - ' + c.name;
    try {
        let r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon + '&current=temperature_2m,precipitation_probability,wind_speed_10m,weather_code&timezone=Asia%2FKolkata').then(r => r.json());
        let temp = r.current.temperature_2m;
        let rain = r.current.precipitation_probability;
        let wind = r.current.wind_speed_10m;
        let code = r.current.weather_code;
        let emoji = '☀️';
        if (code === 0) emoji = '☀️';
        else if (code === 1 || code === 2) emoji = '🌤️';
        else if (code === 3) emoji = '☁️';
        else if (code === 45 || code === 48) emoji = '🌫️';
        else if (code >= 51 && code <= 67) emoji = '🌧️';
        else if (code >= 71 && code <= 77) emoji = '❄️';
        else if (code >= 80 && code <= 82) emoji = '🌦️';
        else if (code >= 95) emoji = '⛈️';
        else if (rain > 40) emoji = '🌧️';
        else if (temp > 35) emoji = '🔥';

        document.getElementById('mausamTitle').innerText = emoji + ' Aaj Ka Mausam - ' + c.name;
        document.getElementById('temp').innerText = Math.round(temp) + '°C';
        document.getElementById('rain').innerText = (code === 3 ? 'Poora Baadal, ' : code === 2 ? 'Halka Baadal, ' : 'Saaf, ') + rain + '% Baarish';
        document.getElementById('wind').innerText = Math.round(wind) + ' km/h';

        // 👇 Salah ab Mausam ke hisaab se badlegi, fix nahi rahegi
        let salah = '';
        if (rain > 40) {
            salah = 'Salah: Aaj baarish ho sakti hai (' + rain + '%). Khaad / Dawa mat daalo, beh jayegi.';
        } else if (wind > 30) {
            salah = 'Salah: Aaj hawa tez hai (' + wind + ' km/h). Chhidkav mat karo, dawa ud jayegi.';
        } else if (temp > 35) {
            salah = 'Salah: Aaj garmi bahut hai (' + temp + '°C). Khaad subah 7 baje se pehle ya shaam ko daalo.';
        } else if (temp < 10) {
            salah = 'Salah: Aaj thand bahut hai (' + temp + '°C). Paudhe ko halka paani do, khaad mat daalo.';
        } else if (code === 3) {
            salah = 'Salah: Aaj poora baadal hai, baarish nahi hogi (0%). Khaad daal sakte ho, par dhoop nahi hai to asar dheere hoga.';
        } else if (code === 1 || code === 2) {
            salah = 'Salah: Aaj halke baadal hain, baarish nahi hogi. Khaad daalne ke liye sahi din hai.';
        } else {
            salah = 'Salah: Mausam ekdum sahi hai. Aaj khaad daalne ke liye sahi din hai, baarish nahi hogi.';
        }
        document.getElementById('mausamSalah').innerText = salah;
    } catch (e) {
        document.getElementById('mausamSalah').innerText = 'Mausam abhi nahi mila, internet check karo.';
    }
}
loadMausam();
async function loadMausamGPS(lat, lon, name) {
    let r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=temperature_2m,precipitation_probability,wind_speed_10m,weather_code&timezone=Asia%2FKolkata').then(r => r.json());
    let temp = Math.round(r.current.temperature_2m);
    document.getElementById('temp').innerText = temp + '°C';
    let code2 = r.current.weather_code;
    let emoji2 = code2 === 0 ? '☀️' : code2 === 3 ? '☁️' : code2 >= 51 && code2 <= 67 ? '🌧️' : code2 >= 95 ? '⛈️' : '🌤️';
    document.getElementById('mausamTitle').innerText = emoji2 + ' Tumhari Location - ' + name;
}
