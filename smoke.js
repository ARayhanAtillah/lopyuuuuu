// Smoke test without a browser: uses mocked DOM/Canvas for state and draw logic.
// Run: node tests/smoke.js
"use strict";
const vm = require("node:vm"), fs = require("node:fs"), path = require("node:path"), assert=require("node:assert/strict");
const source = name => fs.readFileSync(path.join(__dirname,"..",name),"utf8");
let currentURL = "http://localhost:5500/?to=Rani&message=Always";
let draws=0;
const context2d = new Proxy({
  measureText: str => ({width:str.length*19}),
  createRadialGradient:()=>({addColorStop(){}}),
  drawImage(){draws++}
}, {get(target,key){return target[key]??(()=>{});}});
function element(){
  return {paused:true,play(){this.paused=false;this.events.play?.();return Promise.resolve();},pause(){this.paused=true;this.events.pause?.();},textContent:"",value:"",attrs:{},hidden:false,events:{},classList:{add(){},remove(){}},style:{setProperty(){}},getContext:()=>context2d,getBoundingClientRect:()=>({width:500,height:520}),addEventListener(type,fn){this.events[type]=fn;},setAttribute(key,val){this.attrs[key]=val;},showModal(){this.open=true;},close(){this.open=false;},setPointerCapture(){}};
}
const elements=new Map();
const document={addEventListener(){},documentElement:element(),getElementById: id=>{if(!source("index.html").includes('id="'+id+'"')) return null; if(!elements.has(id)) elements.set(id,element());return elements.get(id);},createElement:element};
const scope={document,location:new URL(currentURL),window:{},navigator:{},URL,URLSearchParams,matchMedia:()=>({matches:true}),devicePixelRatio:1,Math,ResizeObserver:class{constructor(fn){this.fn=fn;}observe(){this.fn();}},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},history:{replaceState(_,__,url){currentURL=url.href;}},console};
vm.createContext(scope);
vm.runInContext(source("config.js"),scope);
vm.runInContext(source("app.js"),scope);
const el=id=>document.getElementById(id);
assert.equal(el("headline").textContent,"For Rani.");
assert.equal(el("message").textContent,"Always");
assert.equal(el("pause-label").textContent,"Putar");
assert.ok(draws>100,"heart should draw many text particles");
el("replay").events.click();assert.equal(el("pause-label").textContent,"Jeda");
el("pause").events.click();assert.equal(el("pause-label").textContent,"Putar");
assert.doesNotMatch(source("index.html"), /id="(?:customize|share|edit-dialog)"/);
assert.equal(elements.has("customize"),false);
assert.equal(elements.has("share"),false);
assert.match(source("index.html"), /src="assets\/background\.mp3" loop/);
assert.equal(el("background-music").paused,false);
assert.equal(el("background-music").volume,.65);
assert.equal(el("music-toggle").attrs["aria-pressed"],"true");
el("music-toggle").events.click();
assert.equal(el("background-music").paused,true);
assert.equal(el("music-toggle").attrs["aria-pressed"],"false");
el("music-toggle").events.click();
assert.equal(el("background-music").paused,false);
assert.equal(el("music-toggle").attrs["aria-pressed"],"true");
console.log("PASS: mocked Canvas drawing, URL parameters, replay and pause; edit and share controls removed; music autoplay and toggle.");
