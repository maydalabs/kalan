import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ledger, report } from "./ledger.mjs";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const read=file=>readFileSync(file,"utf8");
const script=read("ledger.mjs").replace(/^export /gm,"")+"\n"+read("app.js");
const base=read("template.html").replace("/*STYLE*/",()=>read("style.css"))
  .replace("/*APP*/",()=>'(()=>{\n"use strict";\n'+script+"\n})();");
const mime={woff2:"font/woff2",jpg:"image/jpeg",mp4:"video/mp4",vtt:"text/vtt"};
const preview=base.replace(/^<meta property="og:image".*$/gm,"").replace(/media\/[\w-]+\.(woff2|jpg|mp4|vtt)/g,(file,ext)=>
  "data:"+mime[ext]+";base64,"+readFileSync("docs/"+file).toString("base64"));
if(preview.includes("media/"))throw new Error("Missing inline asset");
writeFileSync("docs/index.html",base);
writeFileSync("Kalan.html",preview.replace("</head>",()=>"<!--\n"+read("docs/media/Manrope-license.txt").replaceAll("--","—")+"\n-->\n</head>"));
writeFileSync("docs/100-siparis.csv",report(ledger().rows));
console.log("Kalan.html · docs/index.html · docs/100-siparis.csv");
