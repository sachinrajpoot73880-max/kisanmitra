let bhasha = 'hi'; // shuru me Hindi rahegi
let lastResult = null;
let batayaHua = { samadhan: false, matra: false, kab: false };
let lastCrop = '';
let bolCount = { samadhan: 0, matra: 0, kab: 0 };
let lastJawab = { samadhan: '', matra: '', kab: '' };
let sabText = {
    hi: {
        title: '🌾Fasal Doctor',
        subtitle: 'Photo daalo, bimari jaano, ilaaj paao',
        fasalChuno: 'Fasal Chunein',
        photo: 'Fasal ki Photo',
        dikkat: 'Kya Dikkat Dikhi?',
        bol: '🎤 Bol ke Batao',
        samadhan: '💡 Samadhan Kya Hai?',
        matra: '⚖️ Matra Kitni?',
        kab: '📅 Kab Thik Hoga?',
        check: '🔍 Bimari Check Karo',
        wajah: 'Wajah',
        ilaaj: 'Ilaaj / Dawa',
        kitniMatra: 'Kitni Matra',
        kitneDin: 'Kitne Din Me Thik'
    },
    en: {
        title: 'Crop Doctor',
        subtitle: '🌾Upload photo, know disease, get treatment',
        fasalChuno: 'Select Crop',
        photo: 'Crop Photo',
        dikkat: 'What Problem Did You See?',
        bol: '🎤 Speak & Ask',
        samadhan: '💡 What is Solution?',
        matra: '⚖️ How Much Dose?',
        kab: '📅 When Will It Recover?',
        check: '🔍 Check Disease',
        wajah: 'Reason',
        ilaaj: 'Treatment / Medicine',
        kitniMatra: 'Dose',
        kitneDin: 'Recovery In'
    }
};
function bhashaBadlo(l) {
    bhasha = l;
    document.getElementById('btnHi').style.background = l === 'hi' ? '#2e7d32' : '#ccc';
    document.getElementById('btnEn').style.background = l === 'en' ? '#2e7d32' : '#ccc';
    // Agar result pehle se dikh raha hai, to usko bhi nayi bhasha me dikha do
    let t = sabText[l];
    document.getElementById('title').innerText = t.title;
    document.getElementById('subtitle').innerText = t.subtitle;
    document.getElementById('lblCrop').innerText = t.fasalChuno;
    document.getElementById('lblPhoto').innerText = t.photo;
    document.getElementById('lblSymptom').innerText = t.dikkat;
    document.getElementById('btnCheck').innerText = t.check;
    document.getElementById('btnBol').innerText = t.bol;
    document.getElementById('btnSamadhan').innerText = t.samadhan;
    document.getElementById('btnMatra').innerText = t.matra;
    document.getElementById('btnKab').innerText = t.kab;
    document.getElementById('lblWajah').innerText = t.wajah;
    document.getElementById('lblDawa').innerText = t.ilaaj;
    document.getElementById('lblMatra').innerText = t.kitniMatra;
    document.getElementById('lblTime').innerText = t.kitneDin;
    if (lastResult) checkFasal();
}
document.getElementById('photo').addEventListener('change', function (e) {
    let file = e.target.files[0];
    if (file) {
        let url = URL.createObjectURL(file);
        let img = document.getElementById('preview');
        img.src = url; img.style.display = 'block';
    }
});
function photoKaRangCheck() {
    let file = document.getElementById('photo').files[0];
    if (!file) return;
    let img = new Image();
    img.onload = function () {
        let c = document.createElement('canvas');
        c.width = 100; c.height = 100;
        let ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 100, 100);
        let data = ctx.getImageData(0, 0, 100, 100).data;
        let peela = 0, sookha = 0, hara = 0;
        for (let i = 0; i < data.length; i += 4) {
            let r = data[i], g = data[i + 1], b = data[i + 2];
            if (r > 180 && g > 150 && b < 100) peela++;
            if (r > 130 && g > 100 && b < 80) sookha++;
            if (g > 100 && g > r) hara++;
        }
        // Photo se hi symptom chun lo
        if (peela > sookha && peela > 1000) {
            document.getElementById('symptom').value = 'peela';
            alert('Photo me Peela pan dikh raha hai, maine apne aap chun liya!');
        } else if (sookha > 1000) {
            document.getElementById('symptom').value = 'sukh';
            alert('Photo me Sukha pan dikh raha hai!');
        }
    };
    img.src = URL.createObjectURL(file);
}
function chatMeDikhao(sawal, jawab) {
    let box = document.getElementById('chatBox');
    box.innerHTML += '<p><b>Tum:</b> ' + sawal + '</p><p style="background:#e8f5e9; padding:8px; border-radius:8px;"><b>Doctor:</b> ' + jawab + '</p>';
}
function checkFasal() {
    let photoInput = document.getElementById('photo');
    if (photoInput.files.length === 0) {
        alert('Bhai, pehle Fasal ki Photo to daalo! Bina photo ke Doctor kaise dekhege?');
        photoInput.scrollIntoView({ behavior: 'smooth' });
        return;
    }
    let crop = document.getElementById('crop').value;
    let symptom = document.getElementById('symptom').value;
    let data = {
        'peela': {
            hi: { d: 'Peelapan / Poshan Ki Kami', r: 'Zameen me Nitrogen ya Zinc ki kami hai.', dawa: 'Urea + Zinc ka chhidkav karo', matra: 'Urea ek kilo, Zinc sau gram, pandrah litre paani me', time: '5-7 din' },
            en: { d: 'Yellowing / Nutrition Deficiency', r: 'Nitrogen or Zinc deficiency in soil.', dawa: 'Spray Urea + Zinc', matra: 'Urea 1 kg, Zinc 100 gram, in 15 litre water', time: '5-7 days' }
        },
        'daag': {
            hi: { d: 'Patti Daag Rog', r: 'Fungus / Nami zyada hone se hua hai.', dawa: 'Mancozeb 75% WP ka chhidkav karo', matra: 'Mancozeb dhaai sau gram, pandrah litre paani me', time: '7-10 din' },
            en: { d: 'Leaf Spot Disease', r: 'Caused by fungus due to excess moisture.', dawa: 'Spray Mancozeb 75% WP', matra: 'Mancozeb 250 gram, in 15 litre water', time: '7-10 days' }
        },
        'keeda': {
            hi: { d: 'Keeda / Mahu Rog', r: 'Keedon ne ras choos liya hai.', dawa: 'Neem Tel + Imidacloprid ka chhidkav karo', matra: 'Neem Tel 5 ml, 1 litre paani me', time: '3-5 din' },
            en: { d: 'Pest / Aphid Attack', r: 'Insects sucked the sap.', dawa: 'Spray Neem Oil + Imidacloprid', matra: 'Neem Oil 5 ml, in 1 litre water', time: '3-5 days' }
        },
        'sukh': {
            hi: { d: 'Jad Sadhan / Paani Ki Kami', r: 'Jad me sadhan ya paani ki kami hai.', dawa: 'Paani dein + Trichoderma mitti me milayein', matra: 'Trichoderma ek kilo, ek ekad ke liye', time: '7-10 din' },
            en: { d: 'Root Rot / Water Shortage', r: 'Root rotting due to water shortage.', dawa: 'Give water + Mix Trichoderma in soil', matra: 'Trichoderma 1 kg, for 1 acre', time: '7-10 days' }
        },
        'chhota': {
            hi: { d: 'Badhwar Rukna', r: 'Zameen me poshan kam hai.', dawa: 'NPK 19:19:19 ka chhidkav karo', matra: '5 gram, 1 litre paani me', time: '10-12 din' },
            en: { d: 'Stunted Growth', r: 'Nutrition is low in soil.', dawa: 'Spray NPK 19:19:19', matra: '5 gram, in 1 litre water', time: '10-12 days' }
        }
    };
    let res = data[symptom][bhasha];
    let cropName = { gehun: { hi: 'Gehun', en: 'Wheat' }, dhaan: { hi: 'Dhaan', en: 'Paddy' }, sarso: { hi: 'Sarso', en: 'Mustard' }, aloo: { hi: 'Aloo', en: 'Potato' }, makka: { hi: 'Makka', en: 'Maize' } }[crop][bhasha];

    document.getElementById('disease').innerText = cropName + '-' + res.d;
    document.getElementById('reason').innerText = res.r;
    document.getElementById('dawa').innerText = res.dawa;
    document.getElementById('matra').innerText = res.matra;
    document.getElementById('time').innerText = res.time;
    lastResult = res; //01
    batayaHua = { samadhan: false, matra: false, kab: false };
    document.getElementById('btnSamadhan').disabled = false;
    document.getElementById('btnMatra').disabled = false;
    document.getElementById('btnKab').disabled = false;
    document.getElementById('btnSamadhan').style.opacity = '1';
    document.getElementById('btnMatra').style.opacity = '1';
    document.getElementById('btnKab').style.opacity = '1';
    document.getElementById('chatBox').innerHTML = '';
    lastCrop = cropName;
    document.getElementById('result').style.display = 'block';
    document.getElementById('result').scrollIntoView({ behavior: 'smooth' });
} // checkFasal band

function sunoAwaz() {
    let Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { alert('Chrome me kholo'); return; }
    let rec = new Speech();
    rec.lang = bhasha === 'hi' ? 'hi-IN' : 'en-IN';
    rec.onresult = function (e) {
        let bola = e.results[0][0].transcript.toLowerCase();
        document.getElementById('sunaHua').innerText = 'Tune bola: ' + bola;

        // 1. Agar ilaaj pehle se bata diya hai, to ye FOLLOW-UP sawal hai
        if (lastResult) {

            // A. SAMADHAN / UPAY / DUR / DOOR / KAISE - Sabka ek hi jawab
            if (bola.includes('samadhan') || bola.includes('samasya') || bola.includes('upay') || bola.includes('upaye') || bola.includes('upaay') || bola.includes('dur') || bola.includes('door') || bola.includes('duur') || bola.includes('kaise') || bola.includes('kya kare') || bola.includes('thik kaise') || bola.includes('bachav') || bola.includes('rok')) {
                if (batayaHua['samadhan']) { boloIlaaj('Ye to pehle hi bata diya hai.'); return; }
                batayaHua['samadhan'] = true;
                boloIlaaj(bhasha === 'hi' ? 'Samadhan ye hai. Pehle khet me halka paani dein. Phir ' + lastResult.dawa + '.' : 'Solution is. First give light water. Then ' + lastResult.dawa + '.');
                return;
            }

            // B. MATRA / KITNA / MILANA
            if (bola.includes('matra') || bola.includes('kitna') || bola.includes('kitni') || bola.includes('milana') || bola.includes('mila') || bola.includes('kitne')) {
                if (batayaHua['matra']) { boloIlaaj('Ye to pehle hi bata diya hai.'); return; }
                batayaHua['matra'] = true;
                boloIlaaj('Matra ye hai. ' + lastResult.matra + '. Isko paani me mila ke chhidkav karo.');
                return;
            }

            // C. KAB THIK HOGA / KITNE DIN
            if (bola.includes('kab') || bola.includes('din') || bola.includes('thik')) {
                if (batayaHua['kab']) { boloIlaaj('Ye to pehle hi bata diya hai.'); return; }
                batayaHua['kab'] = true;
                boloIlaaj(lastResult.time + ' me thik ho jayega.');
                return;
            }

            // D. WAJAH / KYU HUA
            if (bola.includes('wajah') || bola.includes('kyu') || bola.includes('kaaran') || bola.includes('kisliye')) {
                boloIlaaj('Wajah ye hai. ' + lastResult.r);
                return;
            }

            // E. DAWA KAUN SI HAI
            if (bola.includes('dawa') || bola.includes('kaun')) {
                boloIlaaj('Dawa ye hai. ' + lastResult.dawa + '. Shaam ko chhidkav karna.');
                return;
            }

            // F. Koi bhi naya word bola, jo upar nahi mila - tab bhi samadhan hi bolega, purana wala nahi
            boloIlaaj('Samadhan ye hai. ' + lastResult.dawa + '. Matra ' + lastResult.matra + '. ' + lastResult.time + ' me thik ho jayega.');
            return;
        }

        // 2. Agar ilaaj abhi tak nahi bataya, tabhi naya check karo
        if (bola.includes('peela')) document.getElementById('symptom').value = 'peela';
        if (bola.includes('sukh')) document.getElementById('symptom').value = 'sukh';
        if (bola.includes('keeda')) document.getElementById('symptom').value = 'keeda';
        if (bola.includes('daag')) document.getElementById('symptom').value = 'daag';
        if (document.getElementById('photo').files.length > 0) {
            checkFasal();
        }
    };
    rec.onerror = function () {
        alert('Mic Block hai. Upar Allow karo.');
    }
    rec.start();
    function boloIlaaj(text) {
        if (!('speechSynthesis' in window)) {
            alert('Is brower me bolne wala nahi hai, Chrome me kholo.');
            return;
        }
        window.speechSynthesis.cancel();
        let bol = new SpeechSynthesisUtterance(text);
        bol.lang = bhasha === 'hi' ? 'hi-IN' : 'en-IN';
        bol.rate = 0.85;
        bol.volume = 1;
        bol.onstart = function () { console.log('Bol raha hai...'); };
        bol.onstart = function () { alert('Awaaz nahi aayi. Laptop ka volume check karo, aur chrome me kholo.'); };
        // Hindi wali awaaz dhoondho
        let voices = window.speechSynthesis.getVoices();
        let v = voices.find(v => v.lang === bol.lang) || voices.find(x => x.lang.startsWith('en')) || voices[0];
        if (v) bol.voice = v;
        window.speechSynthesis.speak(bol);
    }
    window.speechSynthesis.onvoiceschanged = function () {
        window.speechSynthesis.getVoices();
    }
}
function sawalPuchho(type) {
    if (!lastResult) { boloIlaaj('Pehle Bimari Check Karo dabao.'); return; }

    if (bolCount[type] >= 2) {
        document.getElementById('sunaHua').innerText = '2 baar bata diya hai, upar Chat me padh lo.';
        return;
    }
    bolCount[type]++;

    // Pehli baar dabate hi button halka ho jayega
    if (type === 'samadhan') document.getElementById('btnSamadhan').style.opacity = '0.5';
    if (type === 'matra') document.getElementById('btnMatra').style.opacity = '0.5';
    if (type === 'kab') document.getElementById('btnKab').style.opacity = '0.5';

    let j = '';
    if (type === 'samadhan') j = bhasha === 'hi' ? 'Samadhan ye hai. Pehle khet me halka paani dein. Phir ' + lastResult.dawa + '.' : 'Solution is. First give light water. Then ' + lastResult.dawa + '.';
    if (type === 'matra') j = bhasha === 'hi' ? 'Matra ye hai. ' + lastResult.matra + '. Bas itna hi milana hai.' : 'Dose is. ' + lastResult.matra;
    if (type === 'kab') j = bhasha === 'hi' ? lastResult.time + ' me paudha thik ho jayega.' : 'It will recover in ' + lastResult.time + '.';
    lastJawab[type] = j;

    // Chat me 1 hi baar dikhega, dobara update hoga
    let purana = document.getElementById('chat-' + type);
    let html = '<p><b>Tum:</b> ' + type + '</p><p style="background:#e8f5e9; padding:8px; border-radius:8px;"><b>Doctor:</b> ' + j + '</p>';
    if (purana) { purana.innerHTML = html; }
    else {
        let div = document.createElement('div');
        div.id = 'chat-' + type;
        div.innerHTML = html;
        document.getElementById('chatBox').appendChild(div);
    }
    boloIlaaj(j);
}
