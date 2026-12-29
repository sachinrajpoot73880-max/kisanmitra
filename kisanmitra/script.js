const data = {
    khaga: [
        {name: "Gehun (Wheat)", price:2425, change:"+25 ⬆️ ", cls:"up"},
        {name: "Dhaan (Paddy)", price:2180, change:"-10 ⬇️ " , cls:"down"},
        {name: "Sarso (Mustard)", price:5650, change:"+120 ⬆️ ", cls:"up"},
        {name: "Makka (Maize)", price:2090, change:"+15 ⬆️ ", cls:"up"},
        {name: "Aloo (Potato)", price:1150, change:"-50 ⬇️ ", cls:"down"},
    ],
    fatehpur: [
        {name: "Gehu (Wheat)", price:2400, change:"+10 ⬆️ ", cls:"up"},
        {name: "Dhaan (Paddy)", price:2200, change:"+20 ⬆️ ", cls:"up"},
        {name: "Sarso (Mustard)", price:5600, change:"+80 ⬆️ ", cls:"up"},
        {name: "Makka (Maize)", price:2050, change:"-10 ⬇️ ", cls:"down"},
        {name: "Aloo (Potato)", price:1100, change:"-30 ⬇️ ", cls:"down"},
    ],
    kanpur: [
        {name: "Gehu (Wheat)", price:2450, change:"+30 ⬆️ ", cls:"up"},
        {name: "Dhaan (Paddy)", price:2220, change:"+15 ⬆️ ", cls:"up"},
        {name: "Sarso (Mustard)", price:5750, change:"+150 ⬆️ ", cls:"up"},
        {name: "Makka (Maize)", price:2120, change:"+25 ⬆️ ", cls:"up"},
        {name: "Aloo (Potato)", price:1250, change:"+40 ⬆️ ", cls:"up"},
    ]
};
const salahData = {
    khaga: "Khaga me aaj Sarso ka bhav badha hai (Rs.5,650). Agar appko paiso ki jaldi nahi hai to 2-3 din ruk sakte ho. Gehun ka bhav stable hai. bech sakte ho. Aloo ka bhav gira hai, isliye aaj mat becho.",
    fatehpur:"Fatehpur me Dhaan aur Sarso me tezi hai. Dhaan bechne ka sahi time hai. Aloo ka bhav kam hai, thoda ruk jao.",
    kanpur:"Kanpur me sabhi fasalo me tezi hai. Aaj bechna faydemand rahega, khaas kar Sarso aur Gehun."
};
function changeMandi(){
    let m = document.getElementById("mandi").value;
    let html = "";
    data[m].forEach(item=>{
        html += `<div class="card">
        <h3>${item.name}</h3>
        <div class="row">
        <span>Rate / Quintal</span>
        <span class="price">${item.price}</span>
        </div>
        <div class="row">
        <span>Kal se</span>
        <span class="${item.cls}">${item.change}</span>
        </div>
        </div>
        `;
    });
    document.getElementById("list").innerHTML = html;
    document.getElementById("salahText").innerText = salahData[m];
}
let d = new Date();
document.getElementById("dataBox").innerText = " 🗓️ " + d.toLocaleDateString("hi-IN",{day:"numeric",month:"long",year:"numeric"});
changeMandi();
function calcKhaad(){
    let crop = document.getElementById("crop").value;
    let acre = document.getElementById("acre").value;
    let urea = 0, dap = 0, potash = 0;
    if (crop == "gehun"){
        urea = 50*acre;
        dap = 25*acre;
        potash = 15*acre;
    }
    if (crop == "dhaan"){
        urea = 55*acre;
        dap = 30*acre;
        potash = 20*acre;
    }
    if (crop == "sarso"){
        urea = 35*acre;
        dap = 20*acre;
        potash = 10*acre;
    }
    document.getElementById("khaadResult").innerHTML = "Aapke" + acre + "Acre ke liye:<b>Urea: "+urea+"Kg<b>DAP:"+dap+"Kg<b>Potash: "+potash+"Kg";
}
