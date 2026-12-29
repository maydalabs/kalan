import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";
const read=name=>readFileSync(new URL("../"+name,import.meta.url),"utf8");
const template=read("template.html"),app=read("app.js");
const matches=(s,re)=>[...s.matchAll(re)].map(m=>m[1]);
test("IDs are unique, referenced elements exist, and controls never resolve to icons",()=>{
  const ids=matches(template,/\bid="([^"]+)"/g);
  assert.equal(ids.length,new Set(ids).size);
  for(const id of matches(app,/\bel\("([^"]+)"\)/g)){
    assert.ok(ids.includes(id),id);assert.ok(!id.startsWith("icon-"));
  }
  for(const id of matches(template+app,/href="#([^"]+)"/g))assert.ok(ids.includes(id),id);
});
test("both versions have a working entry script and the offline copy embeds all five assets",()=>{
  const offline=read("Kalan.html"),page=read("docs/index.html");
  const script=s=>s.split("<script>")[1].split("</script>")[0];
  assert.equal(script(page),script(offline));
  assert.ok(script(offline).includes(app.trim()));
  new Script(script(offline));
  assert.ok(!offline.includes("media/"));
  assert.equal((offline.match(/;base64,/g)||[]).length,5);
  for(const file of matches(page,/(media\/[\w.-]+)/g)){
    const b64=readFileSync(new URL("../docs/"+file,import.meta.url)).toString("base64");
    assert.ok(offline.includes(b64),file);
  }
});
