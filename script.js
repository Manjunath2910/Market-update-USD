const apiKey = "e861da91-0e07-4364-8f77-403c7db89dd8";

let dataLoaded = false;


/* FETCH RATE */

async function getRate(date = null){

let url =
"https://api.wise.com/v1/rates?source=USD&target=INR";

if(date){
url += `&time=${date}T00:00:00`;
}

const response = await fetch(url,{
headers:{
Authorization:`Bearer ${apiKey}`,
"Content-Type":"application/json"
}
});

if(!response.ok){
throw new Error("API Error");
}

const data = await response.json();

return data[0].rate;

}



/* LOAD RATES */

async function loadRates(){

try{

let history = [];

let historyHTML = `
<div class="history-title">
PREVIOUS DATA
</div>
`;

for(let i=15;i>=0;i--){

const d = new Date();

d.setDate(d.getDate()-i);

const date =
d.toISOString().split("T")[0];

const rate =
await getRate(date);

history.push({date,rate});

historyHTML += `
<div class="history-item">
<span class="history-date">${date}</span>

<span class="history-rate">
₹${rate.toFixed(2)}
</span>
</div>
`;

}


/* HISTORY */

document.getElementById("historyBox").innerHTML =
historyHTML;


/* TODAY + YESTERDAY */

const yesterdayRate = history[14].rate;
const todayRate = history[15].rate;

document.getElementById("today").innerHTML =
`₹${todayRate.toFixed(2)}`;

document.getElementById("yesterday").innerHTML =
`₹${yesterdayRate.toFixed(2)}`;


/* STATUS */

if(todayRate > yesterdayRate){

document.getElementById("status").innerHTML =
`
<div class="status-icon">↑</div>
USD HAS STRENGTHENED VS INR
`;

}
else if(todayRate < yesterdayRate){

document.getElementById("status").innerHTML =
`
<div class="status-icon">↓</div>
USD HAS WEAKENED VS INR
`;

}
else{

document.getElementById("status").innerHTML =
`
<div class="status-icon">•</div>
USD RATE UNCHANGED
`;

}

dataLoaded = true;

}
catch(error){

document.getElementById("status").innerHTML =
`
<div class="status-icon">!</div>
FAILED TO LOAD DATA
`;

console.log(error);

}

}



/* DOWNLOAD IMAGE */

async function downloadImage(){

if(!dataLoaded){

alert("Wait... market data loading");

return;

}

const card =
document.querySelector(".card");

const button =
document.querySelector(".download-btn");


button.style.visibility = "hidden";

await new Promise(resolve =>
setTimeout(resolve,700)
);

const canvas =
await html2canvas(card,{

scale:3,

useCORS:true,
allowTaint:true,

backgroundColor:"#000",

scrollX:0,
scrollY:0,

windowWidth:card.scrollWidth,
windowHeight:card.scrollHeight,

logging:false

});

button.style.visibility = "visible";


const link =
document.createElement("a");

link.href =
canvas.toDataURL("image/png");

link.download =
"usd-market-update.png";

document.body.appendChild(link);

link.click();

document.body.removeChild(link);

}



/* START */

window.onload = () => {

loadRates();

};