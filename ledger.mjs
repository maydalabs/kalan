// Kalan · independent, fictional Shopify-style data. Monetary amounts in kuruş.
export const channels = [
  {key:"meta", label:"Meta reklamı", short:"Meta", discount:20, budget:1416000, expense:"Reklam payı"},
  {key:"creator", label:"İçerik üreticisi", short:"Üretici", discount:15, budget:200000, expense:"Sabit iş birliği payı"},
  {key:"search", label:"Google Arama", short:"Arama", discount:5, budget:460000, expense:"Reklam payı"},
  {key:"email", label:"E-posta", short:"E-posta", discount:10, budget:45000, expense:"Gönderim payı"}
];
export const catalog = {
  A:["Rota · Sırt çantası",150000,78000],
  B:["Kabin · Seyahat çantası",240000,110000],
  C:["Ada · Bel çantası",95000,44000],
  D:["Pera · Omuz çantası",200000,88000],
  E:["Mini · Telefon çantası",65000,40500]
};
// Uppercase = kept, lowercase = fully returned and resalable.
// One order has one last-click acquisition channel. A partner code is a distinct cost dimension.
const cohorts = [
  ["meta","AAAAAAAAAAAABBBBBBBBBDDDDDDDDDDDaabbbbdd", [13,21,27,35]],
  ["creator","AAAABBBBBBCCCCDDDDDDEEabd",[]],
  ["search","AAABBBBBBBCCDDDEEabd",[]],
  ["email","AAABBBBCCDDDEab",[]]
];
const pct=(x,p)=>Math.floor((x*p+50)/100);
const items=cohorts.flatMap(([channel,skus,dual])=>Array.from(skus,(letter,i)=>({
  channel, sku:letter.toUpperCase(),returned:letter===letter.toLowerCase(),
  partner:channel==="creator" || dual.includes(i),count:skus.length
})));
export const orders=Array.from({length:items.length},(_,i)=>Object.freeze({
 id:1001+i,...items[(((i-41)*37%100)+100)%100]
}));
export const defaultShare=35400;
export function calc(o,metaShare=defaultShare){
  if(!Number.isSafeInteger(metaShare)||metaShare<0)throw new RangeError("Invalid Meta allocation");
  const c=channels.find(c=>c.key===o.channel);
  const [product,list,cost]=catalog[o.sku];
  const discount=pct(list,c.discount);
  const paid=list-discount;
  const refund=o.returned?paid:0, revenue=paid-refund;
  const goods=o.returned?0:cost, outbound=9000, reverse=o.returned?6500:0;
  const processing=pct(paid,3),commission=o.partner?pct(revenue,12):0;
  const share=o.channel==="meta"?metaShare:c.budget/o.count;
  const before=revenue-goods-outbound-reverse-processing-commission;
  const contribution=before-share;
  return {...o,product,label:c.label,expense:c.expense,code:o.partner?"İZ12":"",list,discount,paid,refund,
    revenue,goods,outbound,reverse,processing,commission,share,before,contribution,
    result:contribution>0?"plus":contribution<0?"minus":"even"};
}
export function summary(rows){
  const sum=k=>rows.reduce((n,o)=>n+o[k],0);
  const n=rows.length, rev=sum("revenue"), total=sum("contribution");
  return {n,rev,total,gross:sum("list"),paid:sum("paid"),refund:sum("refund"),
    cost:sum("share"),commission:sum("commission"),
    avg:n?Math.round(total/n):null,margin:rev?100*total/rev:null,
    plus:rows.filter(o=>o.result==="plus").length,minus:rows.filter(o=>o.result==="minus").length,
    even:rows.filter(o=>o.result==="even").length,returned:rows.filter(o=>o.returned).length};
}
export function ledger(share=defaultShare){
  const rows=orders.map(o=>calc(o,share));
  return {rows,all:summary(rows),byChannel:channels.map(c=>({...c,...summary(rows.filter(o=>o.channel===c.key))}))};
}
export function report(rows){
  const values=["list","discount","paid","refund","revenue","goods","outbound","reverse","processing","commission","share","contribution"];
  const headers="Sipariş;Kanal;Ürün;İade;Ortak kodu;Liste TL;İndirim TL;Tahsilat TL;Geri ödeme TL;Net satış TL;Ürün maliyeti TL;Kargo ve paket TL;İade kargosu TL;Ödeme ücreti TL;Ortak komisyonu TL;Kampanya payı TL;Katkı TL";
  const line=o=>[o.id,o.label,o.product,o.returned?"Evet":"Hayır",o.code,
    ...values.map(k=>(o[k]/100).toFixed(2).replace(".",","))].join(";");
  return "\ufeff"+[headers,...rows.map(line)].join("\r\n")+"\r\n";
}
