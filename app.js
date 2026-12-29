const el=id=>document.getElementById(id);
const fmt=[0,1,2].map(n=>new Intl.NumberFormat("tr-TR",{minimumFractionDigits:n,maximumFractionDigits:n}));
const money=x=>(x<0?"−":"")+fmt[x%100?2:0].format(Math.abs(x)/100)+" TL";
const neg=x=>x<0?"negative":"";
const announce=s=>{el("live").textContent=s};
let data=ledger(),active=1042,filter="all",metric="rev",subset=[],ascending=null;
const selected=()=>data.rows.find(o=>o.id===active);
const visible=()=>data.rows.filter(o=>filter==="all"||o.result===filter);
const desc=o=>`#${o.id}, ${o.label}${o.returned?", iade":""}, katkı ${money(o.contribution)}`;
const groups={all:"Tümü",plus:"Artıda",minus:"Ekside",even:"Başa baş"};
const filters=Object.keys(groups).map(key=>{
  const btn=document.createElement("button");
  btn.className=key;
  btn.addEventListener("click",()=>{
    filter=key;
    if(!visible().some(o=>o.id===active))active=visible()[0].id;
    paintMap();
    announce(`${groups[key]}, ${visible().length} sipariş. ${desc(selected())}`);
  });
  el("filter").append(btn);
  return btn;
});
const boxes=orders.map(o=>{
  const b=document.createElement("button");
  b.addEventListener("click",()=>choose(o.id,true));
  el("tiles").append(b);
  return b;
});
function paintMap(){
  const a=data.all;
  el("pos").textContent=a.plus;
  el("returns").textContent=a.returned;
  for(const b of filters){
    const key=b.className,n=key==="all"?a.n:a[key];
    b.hidden=!n;
    b.setAttribute("aria-pressed",filter===key);
    b.innerHTML=`${key==="all"?"":'<span class="dot"></span>'}${groups[key]} ${n}`;
  }
  data.rows.forEach((o,i)=>{
    const b=boxes[i];
    b.className=o.result;
    b.disabled=filter!=="all"&&o.result!==filter;
    b.title=desc(o);
    b.setAttribute("aria-label",b.title);
    b.innerHTML=o.returned?'<svg aria-hidden="true" class="i"><use href="#icon-ret"/></svg>':({plus:"+",minus:"−",even:"="})[o.result];
  });
  el("totals").innerHTML=[["Net satış",money(a.rev)],["Toplam katkı",money(a.total)],["Katkı oranı","%"+fmt[1].format(a.margin)]]
    .map(([name,value])=>`<div class="total"><span>${name}</span><b>${value}</b></div>`).join("");
  showReceipt();
}
function barcode(id){
  let x=0,bars="",seed=id;
  while(x<280){
    seed=seed*37%7919;
    const width=1+seed%4;
    bars+=`<rect x="${x}" width="${width}" height="20"/>`;
    x+=width+1+seed%3;
  }
  return `<svg class="barcode" aria-hidden="true" fill="currentColor" viewBox="0 0 280 20" preserveAspectRatio="none">${bars}</svg>`;
}
function showReceipt(){
  const o=selected(),group=visible(),i=group.findIndex(v=>v.id===active);
  boxes.forEach((b,i)=>{
    const selected=data.rows[i].id===active;
    b.tabIndex=selected?0:-1;
    b.setAttribute("aria-pressed",selected);
  });
  const line=(name,value,css="")=>`<div class="row ${css}"><dt>${name}</dt><dd>${money(value)}</dd></div>`;
  el("receipt").innerHTML=`<div class="rhead"><b>Fiş #${o.id}</b><span class="${o.returned?"back":""}">${o.returned?"İade":"Teslim edildi"}</span></div>
    <div class="rdesc"><b>${o.product}</b><p>${o.label}${o.partner?" · Ortak kodu "+o.code:""}</p></div>
    <dl>${line("Liste fiyatı",o.list)}${line("İndirim",-o.discount)}
    ${o.returned?line("Geri ödeme",-o.refund):""}${line("Net satış",o.revenue,"base")}
    ${line("Ürün maliyeti",-o.goods)}${line("Kargo ve paket",-o.outbound)}
    ${o.reverse?line("İade kargosu",-o.reverse):""}${line("Ödeme ücreti",-o.processing)}
    ${o.partner?line("Ortak komisyonu",-o.commission):""}${line(o.expense,-o.share)}</dl>
    <div class="rtotal ${o.result}"><span>Sipariş katkısı</span><b>${money(o.contribution)}</b></div>${barcode(o.id)}
    ${o.partner&&o.channel==="meta"?'<p class="double">Son tıklama Meta’da. İZ12 kodu '+(o.returned?"iade nedeniyle komisyon doğurmadı.":"için komisyon düşüldü. Satış yalnızca bir kez sayıldı.")+'</p>':""}`;
  el("position").textContent=`${i+1} / ${group.length}`;
  el("prev").disabled=el("next").disabled=group.length<2;
}
function choose(id,scroll=false){
  active=id;
  showReceipt();
  announce(desc(selected()));
  if(scroll)el("receipt").scrollIntoView({block:"nearest"});
}
function jump(id){
  active=id;
  filter="all";
  paintMap();
  const receipt=el("receipt");
  receipt.tabIndex=-1;
  receipt.focus({preventScroll:true});
  receipt.scrollIntoView({block:"center"});
  announce(desc(selected()));
}
function step(by){
  const a=visible(),i=a.findIndex(o=>o.id===active);
  choose(a[(i+by+a.length)%a.length].id);
}
el("prev").onclick=()=>step(-1);
el("next").onclick=()=>step(1);
el("overlap").onclick=()=>jump(1013);
el("see42").onclick=()=>jump(1042);
el("tiles").addEventListener("keydown",e=>{
  const cols=getComputedStyle(el("tiles")).gridTemplateColumns.split(" ").length;
  const change={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];
  if(!change)return;
  e.preventDefault();
  let i=boxes.indexOf(e.target)+change;
  while(boxes[i]?.disabled)i+=change;
  if(boxes[i]){choose(data.rows[i].id);boxes[i].focus()}
});
for(const id of ["how","formula"])el(id).onclick=()=>{el("hesap").open=true};

function paintChart(){
  const channels=[...data.byChannel].sort((a,b)=>b[metric]-a[metric]);
  const meta=data.byChannel[0],email=data.byChannel[3];
  const leader=[...channels].sort((a,b)=>b.total-a.total)[0];
  const max=channels[0][metric],min=Math.min(0,channels.at(-1)[metric]);
  const width=x=>100*x/(max-min)+"%";
  const metricName=metric==="rev"?"Net satış":"Katkı";
  el("scale").textContent=`Çubuklar · ${metricName} (TL)`;
  el("insight").innerHTML=`Meta, <b>${money(meta.rev)}</b> ile en çok net satışı getirdi. ${leader.key==="meta"?
    `Bu senaryoda toplam katkıda da ilk sırada (<b>${money(meta.total)}</b>).${email.avg>meta.avg?" Sipariş başına en yüksek katkı ise e-postada.":""}`:
    `Katkısı <b class="${neg(meta.total)}">${money(meta.total)}</b>. Toplam katkıda <b>${money(leader.total)}</b> ile ${leader.label.toLocaleLowerCase("tr-TR")} önde.`}`;
  el("action").textContent=leader.key!=="meta"?
    "Meta bütçesini artırmadan önce 8 iadeyi ürün bazında inceleyin. E-postada yalnızca 15 sipariş var. İzinli kitlenin rastgele seçilen bir bölümüne gönderim yapmayın. İade süresi bitince iki grubun kişi başına katkısını karşılaştırın.":
    "Bu sonuç, daha düşük reklam harcamasıyla aynı 40 siparişi alabileceğimizi varsayıyor. Küçük bir kitlede mevcut bütçeyle düşük bütçeyi karşılaştırın. İadeler tamamlandığında toplam katkı artmış mı, kontrol edin.";
  const head=["Kampanya","Sipariş","İade","", "Net satış","Katkı","Sipariş başı"];
  el("chart").innerHTML=`<div class="charthead">${head.map(h=>"<span>"+h+"</span>").join("")}</div>`+channels.map((c,i)=>{
    const value=c[metric];
    const stat=(label,k)=>`<span class="stat ${neg(c[k])}" data-key="${label}" data-active="${metric===k}">${money(c[k])}</span>`;
    return `<button class="chartrow" data-channel="${c.key}" aria-label="${c.label}, ${c.n} sipariş, ${c.returned} iade, net satış ${money(c.rev)}, katkı ${money(c.total)}, sipariş başı ${money(c.avg)}. Siparişleri aç.">
      <span class="campaign"><small>0${i+1}</small><b>${c.label}</b></span>
      <span class="stat">${c.n}</span><span class="stat">${c.returned}</span>
      <span class="track ${value<0?"deficit":""}"><i style="left:${width(Math.min(value,0)-min)};width:${width(Math.abs(value))}"></i><mark style="left:${width(-min)}"></mark></span>
      ${stat("Net satış","rev")}${stat("Katkı","total")}${stat("Sipariş başı","avg")}
    </button>`;
  }).join("");
}
el("metric").onclick=e=>{
  const b=e.target.closest("[data-sort]");
  if(!b)return;
  metric=b.dataset.sort;
  for(const item of el("metric").children)item.setAttribute("aria-pressed",b===item);
  paintChart();
  announce(el("chart").querySelector(".chartrow").getAttribute("aria-label"));
};
function scenario(){
  const slide=el("budget"),share=slide.valueAsNumber*100;
  data=ledger(share);
  const meta=data.byChannel[0],sample=data.rows.find(o=>o.id===1042);
  if(!visible().some(o=>o.id===active))filter="all";
  el("version").textContent=share===defaultShare?"İlk senaryo":"Meta · "+money(share);
  el("version").classList.toggle("changed",share!==defaultShare);
  slide.style.setProperty("--at",100*(slide.valueAsNumber-Number(slide.min))/(slide.max-slide.min)+"%");
  slide.setAttribute("aria-valuetext",money(share));
  el("current").textContent=money(share);
  el("effects").innerHTML=`<div>#1042 katkısı<b class="${neg(sample.contribution)}">${money(sample.contribution)}</b></div>
    <div>Meta toplam katkısı<b class="${neg(meta.total)}">${money(meta.total)}</b></div>`;
  el("expenses").innerHTML=`<b>Dağıtılan kampanya giderleri</b> · ${data.byChannel.map(c=>c.short+" "+money(c.cost)).join(" · ")}. Toplam ${money(data.all.cost)}. Ortak komisyonları ayrıca ${money(data.all.commission)}.`;
  paintMap();paintChart();
}
el("budget").oninput=scenario;
function setSpend(amount){
  el("budget").value=amount;
  filter="all";active=1042;
  scenario();announce(el("effects").innerText);
}
el("breakpoint").onclick=()=>setSpend(294);
el("reset").onclick=()=>setSpend(defaultShare/100);
el("budget").onchange=()=>announce(el("effects").innerText);

const drawer=el("ledger"),download=drawer.querySelector(".export");
channels.forEach(c=>el("channel").add(new Option(c.label,c.key)));
function normalize(s){
  return s.toLocaleLowerCase("tr-TR").replaceAll("ı","i").normalize("NFD").replace(/\p{M}/gu,"").trim();
}
function listOrders(){
  const query=normalize(el("query").value),channel=el("channel").value,status=el("outcome").value;
  subset=data.rows.filter(o=>(!channel||channel===o.channel)&&
    (!status||(status==="returned"?o.returned:status===o.result))&&
    normalize(`#${o.id} ${o.product} ${o.code} ${o.label}`).includes(query));
  if(ascending!==null)subset.sort((a,b)=>(a.contribution-b.contribution)*(ascending?1:-1));
  el("sequence").textContent="Katkı "+(ascending===null?"↕":ascending?"↑":"↓");
  el("sequence").setAttribute("aria-label","Katkıya göre "+(ascending?"azalan":"artan")+" sırala");
  const s=summary(subset);
  el("subset").textContent=`${s.n} sipariş · Katkı ${money(s.total)}`;
  download.disabled=!s.n;
  download.querySelector("span").textContent=`CSV indir (${s.n})`;
  el("list").innerHTML=subset.map(o=>`<button class="orderrow" data-id="${o.id}">
    <span><b>#${o.id}</b>${o.returned?" · İade":""}<small>${o.product}</small></span>
    <span>${o.label}${o.code?"<small>"+o.code+"</small>":""}</span>
    <span>${money(o.revenue)}</span><span class="${neg(o.contribution)}">${money(o.contribution)}</span></button>`).join("")||
    '<p class="empty">Eşleşen sipariş yok. Filtreleri değiştirin veya temizleyin.</p>';
  drawer.querySelector(".listwrap").scrollTop=0;
}
function resetList(key=""){
  el("channel").value=key;
  el("query").value=el("outcome").value="";
  ascending=null;listOrders();
}
function openList(key){
  resetList(key);drawer.showModal();
}
el("listBtn").onclick=()=>openList("");
el("chart").onclick=e=>{
  const row=e.target.closest(".chartrow");
  if(row)openList(row.dataset.channel);
};
el("close").onclick=()=>drawer.close();
el("clear").onclick=()=>resetList();
el("query").oninput=el("channel").onchange=el("outcome").onchange=listOrders;
el("sequence").onclick=()=>{ascending=!ascending;listOrders()};
el("list").onclick=e=>{
  const row=e.target.closest("[data-id]");
  if(!row)return;
  drawer.close();
  jump(Number(row.dataset.id));
};
document.querySelectorAll(".export").forEach(btn=>btn.onclick=()=>{
  const rows=btn===download?subset:data.rows;
  if(!rows.length)return;
  const blob=new Blob([report(rows)],{type:"text/csv;charset=utf-8"});
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download=`Kalan-${rows.length}-siparis-meta-${el("budget").value}TL.csv`;
  btn.parentElement.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),15000);
});
const film=el("film"),play=el("play");
function playbackError(){
  play.hidden=true;film.controls=false;el("filmerror").hidden=false;
}
play.onclick=async()=>{
  play.hidden=true;film.controls=true;
  try{
    if(film.ended)film.currentTime=0;
    await film.play();
    film.focus({preventScroll:true});
  }catch{playbackError()}
};
film.onended=()=>{
  film.controls=false;play.hidden=false;
  play.setAttribute("aria-label","Filmi tekrar oynat");
};
film.onerror=playbackError;
el("budget").value=defaultShare/100;
scenario();
