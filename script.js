const $ = (id) => document.getElementById(id);
const density = 7850;
const ft = 304.8;
let order = [];

function dimensionsForShape() {
  const shape = $("shape").value;
  const d1 = parseFloat($("dim1").value) || 0;
  const d2 = parseFloat($("dim2").value) || 0;
  const length = (parseFloat($("length").value) || 0) * ft;
  let area = 0;
  if (shape === "round") area = Math.PI * d1 * d1 / 4;
  if (shape === "plate") area = d1 * d2;
  if (shape === "square") {
    const width = d1, wall = d2;
    area = Math.max(0, width * width - Math.max(0, width - 2 * wall) ** 2);
  }
  if (shape === "roundpipe") {
    const outer = d1, wall = d2;
    area = Math.max(0, Math.PI * (outer * outer - Math.max(0, outer - 2 * wall) ** 2) / 4);
  }
  if (shape === "angle") area = Math.max(0, d1 * d2 * 2 - d2 * d2);
  if (shape === "flat") area = d1 * d2;
  return area * 1e-6 * (length / 1000) * density;
}
function updateCalc() {
  const shape = $("shape").value;
  const labels = {
    round:["Diameter (mm)",null],
    plate:["Width (mm)","Thickness (mm)"],
    square:["Outside width (mm)","Wall thickness (mm)"],
    roundpipe:["Outside diameter (mm)","Wall thickness (mm)"],
    angle:["Leg size (mm)","Thickness (mm)"],
    flat:["Width (mm)","Thickness (mm)"]
  }[shape];
  $("dim1-label").firstChild.textContent = labels[0];
  $("dim2-label").classList.toggle("hidden", !labels[1]);
  if (labels[1]) $("dim2-label").firstChild.textContent = labels[1];
  const per = dimensionsForShape();
  const pcs = Math.max(1, parseInt($("pieces").value,10) || 1);
  $("per-piece").textContent = per.toFixed(2) + " kg";
  $("line-total").textContent = (per * pcs).toFixed(2) + " kg";
}
function renderList() {
  const box = $("items");
  if (!order.length) box.innerHTML = '<div class="empty-list">Nothing here yet. Add a section and it will show up with its weight.</div>';
  else box.innerHTML = order.map((x,i) => `<div class="item-row"><span>${x.name} · ${x.pieces} pc</span><b>${x.total.toFixed(2)} kg</b><button aria-label="Remove item ${i+1}" data-remove="${i}">×</button></div>`).join("");
  const total = order.reduce((s,x)=>s+x.total,0);
  $("grand-total").textContent = total.toFixed(2) + " kg";
}
["shape","dim1","dim2","length","pieces"].forEach(id => $(id).addEventListener("input",updateCalc));
$("shape").addEventListener("change",updateCalc);
$("add-item").addEventListener("click", () => {
  const shape = $("shape").value;
  const names = {round:"Round bar",plate:"Plate / sheet",square:"Square / rectangular pipe",roundpipe:"Round pipe",angle:"Equal angle",flat:"Flat bar"};
  const per = dimensionsForShape();
  const pieces = Math.max(1, parseInt($("pieces").value,10) || 1);
  if (!(per > 0) || !Number.isFinite(per)) { alert("Please enter valid dimensions and length."); return; }
  order.push({name:names[shape],pieces,total:per*pieces});
  renderList();
});
$("items").addEventListener("click", e => {
  const btn=e.target.closest("[data-remove]");
  if(btn){order.splice(Number(btn.dataset.remove),1);renderList();}
});
$("clear-list").addEventListener("click",()=>{order=[];renderList();});
$("send-list").addEventListener("click", e => {
  e.preventDefault();
  if(!order.length){alert("Add at least one item to your list first.");return;}
  const delivery=$("delivery").value.trim();
  const lines=order.map(x=>`${x.name}: ${x.pieces} piece(s), ${x.total.toFixed(2)} kg`);
  const total=order.reduce((s,x)=>s+x.total,0);
  const message=`Hello MSE Steel, please share today's price for:\n${lines.join("\n")}\nTotal estimated weight: ${total.toFixed(2)} kg${delivery?`\nDelivery place: ${delivery}`:""}`;
  window.open("https://wa.me/918319367896?text="+encodeURIComponent(message),"_blank","noopener");
});
$("scrap-form").addEventListener("submit",e=>{
  e.preventDefault();
  const types=[...document.querySelectorAll('input[name="scrap"]:checked')].map(x=>x.value);
  if(!types.length){alert("Please select what type of scrap you have.");return;}
  const place=$("scrap-location").value.trim();
  const weight=$("scrap-weight").value;
  const message=`Hello MSE Steel, I want to sell scrap.\nType: ${types.join(", ")}\nRough weight: ${weight}\nLocation: ${place}\nI can share photos on WhatsApp.`;
  window.open("https://wa.me/918319367896?text="+encodeURIComponent(message),"_blank","noopener");
});
const toggle=document.querySelector(".menu-toggle");
toggle.addEventListener("click",()=>{const nav=document.querySelector(".nav");const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>{document.querySelector(".nav").classList.remove("open");toggle.setAttribute("aria-expanded","false");}));
updateCalc();
