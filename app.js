const tools = {
  charging: {
    title:"EV charging cost", description:"Estimate how much you’ll pay to charge your electric vehicle.", icon:"₹",
    fields:[
      ["battery","Battery capacity","kWh", "60", "Usable or total battery capacity"],
      ["from","Current battery level","%", "20", "Starting state of charge"],
      ["to","Target battery level","%", "100", "Desired state of charge"],
      ["rate","Electricity price","₹ / kWh", "8", "Your home or public charging tariff"]
    ],
    calc:v=>{const energy=v.battery*(v.to-v.from)/100;const cost=energy*v.rate;return [`₹${fmt(cost)}`,`${fmt(energy)} kWh of energy needed · approx. ${fmt(cost/Math.max(v.battery*(v.to-v.from)/100,0.001))} ₹/kWh`]}
  },
  range:{
    title:"EV driving range",description:"Estimate the distance your EV can cover with the available battery charge.",icon:"↗",
    fields:[["battery","Battery capacity","kWh","60","Usable battery capacity"],["soc","Current battery level","%","90","Battery charge available"],["eff","Efficiency","km / kWh","6","Typical efficiency for your driving conditions"]],
    calc:v=>{const energy=v.battery*v.soc/100;return [`${fmt(energy*v.eff)} km`,`${fmt(energy)} kWh available at ${fmt(v.eff)} km per kWh`]}
  },
  time:{
    title:"EV charging time",description:"Get an approximate charging time based on battery size and charger power.",icon:"◷",
    fields:[["battery","Battery capacity","kWh","60","Usable battery capacity"],["from","Current battery level","%","20","Starting state of charge"],["to","Target battery level","%","80","Desired state of charge"],["power","Charger power","kW","7.2","AC or DC charger rated power"],["eff","Charging efficiency","%","90","Typical energy transfer efficiency"]],
    calc:v=>{const energy=v.battery*(v.to-v.from)/100;const hours=energy/(v.power*v.eff/100);return [`${fmt(hours)} hours`,`${fmt(energy)} kWh to add · about ${fmt(hours*60)} minutes. Actual charging may slow near full.`]}
  },
  efficiency:{
    title:"EV efficiency",description:"Calculate how efficiently your vehicle uses battery energy.",icon:"⚡",
    fields:[["distance","Distance driven","km","250","Distance travelled"],["energy","Energy used","kWh","42","Battery energy consumed"]],
    calc:v=>{const per100=v.energy/v.distance*100;return [`${fmt(v.distance/v.energy)} km/kWh`,`${fmt(per100)} kWh per 100 km · lower kWh/100 km means better efficiency`]}
  },
  loss:{
    title:"EV charging losses",description:"Estimate how much electricity is lost between the charger and your battery.",icon:"↯",
    fields:[["drawn","Energy drawn from grid","kWh","50","Electricity measured at the meter"],["eff","Charging efficiency","%","90","Energy that reaches the battery"]],
    calc:v=>{const stored=v.drawn*v.eff/100;const loss=v.drawn-stored;return [`${fmt(loss)} kWh lost`,`${fmt(stored)} kWh stored in the battery · ${fmt(100-v.eff)}% estimated loss`]}
  },
  trip:{
    title:"Trip energy planner",description:"Estimate the energy and charging cost needed for your next journey.",icon:"⌁",
    fields:[["distance","Trip distance","km","350","One-way or total journey distance"],["eff","Vehicle efficiency","km / kWh","6","Expected real-world efficiency"],["rate","Electricity price","₹ / kWh","8","Average charging tariff"],["buffer","Extra energy buffer","%","15","Add a buffer for traffic, weather and detours"]],
    calc:v=>{const base=v.distance/v.eff;const energy=base*(1+v.buffer/100);return [`${fmt(energy)} kWh`,`${fmt(base)} kWh estimated driving energy · approx. ₹${fmt(energy*v.rate)} including buffer`]}
  }
};
const tabs=[...document.querySelectorAll(".tool-tab")], title=document.getElementById("calc-title"), desc=document.getElementById("calc-description"), icon=document.getElementById("calc-icon"), fields=document.getElementById("calc-fields"), result=document.getElementById("result-panel"), main=document.getElementById("result-main"), detail=document.getElementById("result-detail");
let current="charging";
function fmt(n){return Number(n).toLocaleString("en-IN",{maximumFractionDigits:2})}
function render(key){current=key;const t=tools[key];tabs.forEach(b=>b.classList.toggle("active",b.dataset.tool===key));title.textContent=t.title;desc.textContent=t.description;icon.textContent=t.icon;document.getElementById("calc-kicker").textContent=`CALCULATOR 0${Object.keys(tools).indexOf(key)+1}`;fields.innerHTML=t.fields.map(([id,label,unit,value,hint])=>`<div class="field"><label for="${id}">${label} (${unit})</label><input id="${id}" type="number" min="0" step="any" value="${value}" inputmode="decimal"><small>${hint}</small></div>`).join("");main.textContent="—";detail.textContent="Enter your details and calculate to see the result.";result.classList.remove("has-result")}
function values(){const v={};for(const [id] of tools[current].fields){const el=document.getElementById(id);v[id]=Number(el.value);if(el.value.trim()===""||!Number.isFinite(v[id])||v[id]<0)throw new Error("Please enter valid positive numbers in all fields.");}return v}
function calculate(){try{const v=values();if(current==="charging"||current==="time"){if(v.to<=v.from||v.to>100||v.from>100)throw new Error("Target charge must be greater than current charge and no more than 100%.");}if(current==="range"&&v.soc>100)throw new Error("Battery level cannot exceed 100%.");if(current==="efficiency"&&(v.distance<=0||v.energy<=0))throw new Error("Distance and energy must be greater than zero.");if(current==="time"&&(v.power<=0||v.eff<=0||v.eff>100))throw new Error("Charger power must be above zero and efficiency must be 1–100%.");if(current==="charging"&&v.rate<0)throw new Error("Electricity price cannot be negative.");if(current==="loss"&&(v.eff<=0||v.eff>100))throw new Error("Charging efficiency must be between 1 and 100%.");if(current==="trip"&&(v.eff<=0||v.buffer>200))throw new Error("Efficiency must be above zero and buffer cannot exceed 200%.");const [a,b]=tools[current].calc(v);main.textContent=a;detail.textContent=b;result.classList.add("has-result")}catch(e){main.textContent="Check your inputs";detail.textContent=e.message;result.classList.add("has-result")}}
tabs.forEach(b=>b.addEventListener("click",()=>render(b.dataset.tool)));document.getElementById("calculate").addEventListener("click",calculate);document.getElementById("reset").addEventListener("click",()=>render(current));document.getElementById("year").textContent=new Date().getFullYear();render("charging");
