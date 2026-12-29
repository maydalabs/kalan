import test from "node:test";
import assert from "node:assert/strict";
import {ledger,report,orders,calc,summary,channels,defaultShare} from "../ledger.mjs";
const {rows,byChannel,all}=ledger();
const sum=(arr,key)=>arr.reduce((a,b)=>a+b[key],0);
const find=id=>rows.find(o=>o.id===id);
test("100 distinct order IDs, one attribution per sale",()=>{
  assert.equal(rows.length,100);
  assert.deepEqual(rows.map(o=>o.id),Array.from({length:100},(_,i)=>i+1001));
  assert.equal(sum(byChannel,"n"),100);
  assert.deepEqual(channels.map(c=>rows.filter(r=>c.key===r.channel).length),[40,25,20,15]);
});
test("source totals and sign split",()=>{
  assert.deepEqual([all.gross,all.paid,all.refund,all.rev],[18455000,15792500,2741000,13051500]);
  assert.deepEqual([all.plus,all.minus,all.even,all.returned],[68,32,0,16]);
  assert.deepEqual([all.total,all.cost,all.commission],[1854280,2121000,443940]);
});
test("every kuruş reconciles, including discounts and the full marketing spend",()=>{
  for(const o of rows){
    for(const n of Object.values(o).filter(v=>typeof v==="number"))assert.ok(Number.isSafeInteger(n));
    assert.equal(o.list-o.discount,o.paid);
    assert.equal(o.paid-o.refund,o.revenue);
    assert.equal(o.revenue-o.goods-o.outbound-o.reverse-o.processing-o.commission-o.share,o.contribution);
    assert.equal(o.processing,Math.round(o.paid*3/100));
    assert.equal(o.commission,o.partner?Math.round(o.revenue*12/100):0);
  }
  for(const c of byChannel)assert.equal(c.cost,c.budget);
  for(const k of ["rev","paid","cost","total","plus","minus","returned","refund","commission"])assert.equal(sum(byChannel,k),all[k]);
});
test("sales and contribution rank differently",()=>{
  assert.deepEqual(byChannel.map(c=>[c.rev,c.total,c.returned,c.avg]),[
    [4928000,-43120,8,-1078],[3187500,492827,3,19713],[2897500,697258,3,34863],[2038500,707315,2,47154]]);
});
test("film and default receipt agree",()=>{
  const o=find(1042);
  assert.deepEqual([o.list,o.discount,o.revenue,o.goods,o.outbound,o.processing,o.before,o.share,o.contribution],
    [150000,30000,120000,78000,9000,3600,29400,35400,-6000]);
});
test("shared code is a cost, not an extra sale",()=>{
  assert.deepEqual(rows.filter(o=>o.channel==="meta"&&o.partner).map(o=>o.id),[1013,1075,1091,1097]);
  const o=find(1013);
  assert.deepEqual([o.code,o.commission,o.revenue,o.contribution],["İZ12",19200,160000,3600]);
});
test("resalable returns reverse cost of goods and commission, preserve logistics, fees and acquisition",()=>{
  for(const o of rows.filter(o=>o.returned)){
    assert.deepEqual([o.revenue,o.refund,o.goods,o.commission,o.reverse],[0,o.paid,0,0,6500]);
    assert.equal(o.contribution,-15500-o.processing-o.share);
  }
  assert.equal(find(1097).contribution,-56660);
});
test("one kuruş on either side of the break-even share",()=>{
  assert.deepEqual([29399,29400,29401].map(n=>calc(find(1042),n).result),["plus","even","minus"]);
  const s=ledger(29400);
  assert.equal(s.all.even,12);
  assert.equal(s.all.total,2094280);
  assert.equal(s.byChannel[0].total,196880);
});
test("all 351 selectable ad costs affect only the 40 Meta allocations",()=>{
  for(let k=15000;k<=50000;k+=100){
    const s=ledger(k);
    assert.equal(s.all.total,all.total+(defaultShare-k)*40);
    assert.equal(s.all.rev,all.rev);
    assert.deepEqual(s.byChannel.slice(1),byChannel.slice(1));
    assert.equal(s.all.plus+s.all.minus+s.all.even,100);
  }
  assert.deepEqual(ledger(defaultShare),{rows,byChannel,all});
});
test("empty view and invalid input",()=>{
  for(const n of [NaN,-1,0.1,Infinity])assert.throws(()=>calc(orders[0],n),RangeError);
  assert.deepEqual([summary([]).margin,summary([]).avg,summary([]).total],[null,null,0]);
});
test("Turkish CSV export reconciles both full and filtered datasets, including adjusted spend",()=>{
  for(const group of [rows,rows.filter(o=>o.partner),ledger(29400).rows.filter(o=>o.channel==="meta"),[]]){
    const csv=report(group);
    assert.ok(csv.startsWith("\ufeffSipariş;"));
    const lines=csv.trimEnd().split("\r\n").slice(1).map(l=>l.split(";"));
    assert.equal(lines.length,group.length);
    assert.ok(lines.every(l=>l.length===17));
    const cents=x=>Number(x.replace(",",""));
    assert.equal(lines.reduce((n,l)=>n+cents(l.at(-1)),0),summary(group).total);
    assert.equal(lines.reduce((n,l)=>n+cents(l[9]),0),summary(group).rev);
  }
});
