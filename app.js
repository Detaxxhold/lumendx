var lang="en";
var LANGS={en:"English",ru:"Русский",ky:"Кыргызча"};
var SUF={en:" football",ru:" футбол",ky:" футбол"};
var results=[],cur="",curTeam=null,TM={},MM={};
var LEG1="<span style='color:var(--ac)'>■</span> Champions League &nbsp;<span style='color:#f5a623'>■</span> Europa League &nbsp;<span style='color:#4caf50'>■</span> Conference League &nbsp;<span style='color:#e53935'>■</span> Relegation";
var LEG2="<span style='color:var(--ac)'>■</span> Round of 16 &nbsp;<span style='color:#f5a623'>■</span> Playoff &nbsp;<span style='color:#e53935'>■</span> Out";
var LG={
 PD:{n:"La Liga",z:[4,5,6,18],l:LEG1},
 PL:{n:"Premier League",z:[4,5,6,18],l:LEG1},
 SA:{n:"Serie A",z:[4,5,6,18],l:LEG1},
 BL1:{n:"Bundesliga",z:[4,5,6,17],l:LEG1},
 FL1:{n:"Ligue 1",z:[4,5,6,17],l:LEG1},
 CL:{n:"Champions League",z:[8,24,24,25],l:LEG2},
 DED:{n:"Eredivisie",z:[0,0,0,999],l:""},
 PPL:{n:"Primeira Liga",z:[0,0,0,999],l:""},
 ELC:{n:"Championship",z:[0,0,0,999],l:""},
 BSA:{n:"Brasileirão",z:[0,0,0,999],l:""}
};
var MAIN=["PD","PL","SA","BL1","FL1","CL"];
var OT=["DED","PPL","ELC","BSA"];

/* ===== Icons ===== */
function ic(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var BALL=ic('<circle cx="12" cy="12" r="9"/><path d="M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4z"/><path d="M12 3v5M15.5 10.5L20 9M14.2 14.5l2.8 3.8M9.8 14.5L7 18.3M8.5 10.5L4 9"/>');

/* ===== Settings core ===== */
var ACC={gold:["#d4a64a","#a8751c","#1a1200","#ffffff"],green:["#3ddc84","#12a150","#04210f","#ffffff"],blue:["#3b6bff","#2a52e0","#ffffff","#ffffff"],red:["#ff6b6b","#d62f2f","#2a0505","#ffffff"],purple:["#8b5cf6","#6d3fd6","#ffffff","#ffffff"]};
function sGet(k,d){try{var v=localStorage.getItem("s_"+k);return v===null?(k=="acc"?"blue":d):v}catch(e){return k=="acc"?"blue":d}}
function sSet(k,v){try{localStorage.setItem("s_"+k,v)}catch(e){}}
function applyAll(){
 var m=sGet("mode","dark");
 var light=m=="light"||(m=="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches);
 document.body.classList.toggle("light",light);
 var ac=ACC[sGet("acc","blue")]||ACC.blue;
 document.body.style.setProperty("--ac",light?ac[1]:ac[0]);
 document.body.style.setProperty("--acd",light?ac[3]:ac[2]);
 var z={s:"0.9",m:"1",l:"1.15"}[sGet("fs","m")]||"1";
 document.getElementById("app").style.zoom=z;
 document.body.classList.toggle("nt",sGet("nt","0")=="1");
 document.body.classList.toggle("ns",sGet("ns","0")=="1");
}

/* ===== Wikipedia search ===== */
function api(p){
 var u="https://"+lang+".wikipedia.org/w/api.php?format=json&origin=*";
 for(var k in p)u+="&"+k+"="+encodeURIComponent(p[k]);
 return fetch(u).then(function(r){return r.json()});
}
function clean(s){return s.replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').replace(/&amp;/g,"&").replace(/'/g,"'")}
function search(exact){
 var q=document.getElementById("q").value.trim();
 var app=document.getElementById("app");
 if(!q)return;
 cur="";curTeam=null;navOn(0);setupLeagues();
 app.innerHTML="<div class='msg'>Searching...</div>";
 api({action:"query",list:"search",srsearch:exact?q:q+SUF[lang],srlimit:20,srprop:"snippet"}).then(function(d){
  results=d.query.search;
  if(!results.length){app.innerHTML="<div class='msg'>Nothing found. Try another word or language.</div>";return}
  app.innerHTML=results.map(function(r,i){
   return "<div class='res' onclick='openArt("+i+")'><h3>"+clean(r.title)+"</h3><p>"+clean(r.snippet)+"...</p></div>"}).join("");
  window.scrollTo(0,0);
 }).catch(function(){app.innerHTML="<div class='msg'>No internet or error. Try again.</div>"});
}
function openArt(i){
 var title=results[i].title;
 var app=document.getElementById("app");
 app.innerHTML="<div class='msg'>Loading...</div>";
 api({action:"query",prop:"extracts|pageimages",explaintext:1,exsectionformat:"plain",piprop:"thumbnail",pithumbsize:700,titles:title,redirects:1}).then(function(d){
  var pg=d.query.pages;var p=pg[Object.keys(pg)[0]];
  var s="<div class='art'><button class='back' onclick='back()'>← Back</button>";
  if(p.thumbnail)s+="<img src='"+p.thumbnail.source+"'>";
  s+="<h1>"+p.title+"</h1>";
  (p.extract||"No text.").split("\n").forEach(function(l){
   l=l.trim();if(!l)return;
   if(l.length<60&&!/[.!?]$/.test(l))s+="<h2>"+l.replace(/=/g,"")+"</h2>";
   else s+="<p>"+l+"</p>"});
  s+="<p><a target='_blank' href='https://"+lang+".wikipedia.org/wiki/"+encodeURIComponent(p.title.replace(/ /g,"_"))+"'>Open on Wikipedia →</a></p></div>";
  app.innerHTML=s;window.scrollTo(0,0);
 }).catch(function(){app.innerHTML="<div class='msg'>Error. Try again.</div>"});
}
function back(){
 document.getElementById("app").innerHTML=results.map(function(r,i){
  return "<div class='res' onclick='openArt("+i+")'><h3>"+clean(r.title)+"</h3><p>"+clean(r.snippet)+"...</p></div>"}).join("");
}

/* ===== Top bars ===== */
function setup(){
 document.getElementById("langs").innerHTML=Object.keys(LANGS).map(function(l){
  return "<button class='"+(l==lang?"on":"")+"' onclick='setLang(\""+l+"\")'>"+LANGS[l]+"</button>"}).join("");
 setupLeagues();
}
function setupLeagues(){
 var h=MAIN.map(function(k){return "<button class='liga-btn"+(k==cur?" sel":"")+"' onclick='openLeague(\""+k+"\")'>"+LG[k].n+"</button>"}).join("");
 var more=cur&&MAIN.indexOf(cur)<0;
 h+="<button class='liga-btn"+(more?" sel":"")+"' onclick='openMore()'>More</button>";
 document.getElementById("leagues").innerHTML=h;
}
function setLang(l){lang=l;setup();if(document.getElementById("q").value)search()}
function openMore(){
 cur="MORE";curTeam=null;navOn(0);setupLeagues();
 var s="<div class='art'><button class='back' onclick='home()'>← Back to Home</button><h1>More leagues</h1><div style='display:flex;flex-wrap:wrap;gap:8px'>"+OT.map(function(k){return "<button class='liga-btn' onclick='openLeague(\""+k+"\")'>"+LG[k].n+"</button>"}).join("")+"</div></div>";
 document.getElementById("app").innerHTML=s;
 window.scrollTo(0,0);
}

/* ===== League & Team pages ===== */
function fd(name){
 return fetch("data/"+cur+"_"+name+".json?t="+Date.now()).then(function(r){
  if(!r.ok)throw new Error("Data is not ready yet. Try again later.");
  return r.json()});
}
function fdc(code,name){
 return fetch("data/"+code+"_"+name+".json?t="+Date.now()).then(function(r){if(!r.ok)throw new Error("x");return r.json()});
}
function cr(t){
 if(!t||!t.crest)return "";
 var u=t.crest,p=u.replace(/\.svg$/,".png");
 return "<img class='cr' src='"+p+"' alt='' loading='lazy' onerror=\"if(this.src!=='"+u+"'){this.src='"+u+"'}else{this.remove()}\">";
}
function nm(t){return t.shortName||t.name||"?"}

function shell(code,bk,lbl){
 document.getElementById("app").innerHTML="<div class='art'><button class='back' id='sh-bk' onclick='"+bk+"'>"+lbl+"</button><h1 id='sh-title'>"+LG[code].n+"</h1><div class='liga-nav'><button class='liga-nav-btn' id='n1' onclick='navTab1()'>Table</button><button class='liga-nav-btn' id='n2' onclick='navTab2()'>Matches</button><button class='liga-nav-btn' id='n3' onclick='navTab3()'>Scorers</button><button class='liga-nav-btn' id='n4' onclick='navTab4()'>Stats</button></div><div id='lc'></div></div>";
}

function updateHeader(){
 var bk=document.getElementById("sh-bk");
 var ti=document.getElementById("sh-title");
 var n1=document.getElementById("n1");
 if(!bk||!ti||!n1)return;
 if(curTeam){
  bk.textContent="← Back to "+LG[cur].n;
  bk.setAttribute("onclick","exitTeam()");
  ti.innerHTML=cr(curTeam)+" "+curTeam.name;
  n1.textContent="Overview";
 }else{
  bk.textContent="← Back to Home";
  bk.setAttribute("onclick","home()");
  ti.textContent=LG[cur].n;
  n1.textContent="Table";
 }
}

function exitTeam(){
 curTeam=null;
 updateHeader();
 tabTable();
 window.scrollTo(0,0);
}

function navTab1(){curTeam?teamOverview(curTeam.id):tabTable()}
function navTab2(){curTeam?teamMatches(curTeam.id):tabMatches()}
function navTab3(){curTeam?teamScorers(curTeam.id):tabScorers()}
function navTab4(){curTeam?teamStats(curTeam.id):tabStats()}

function openLeague(code){
 cur=code;curTeam=null;navOn(0);setupLeagues();
 shell(code,"home()","← Back to Home");
 tabTable();window.scrollTo(0,0);
}
function act(id){
 ["n1","n2","n3","n4"].forEach(function(x){var e=document.getElementById(x);if(e)e.classList.toggle("active",x==id)});
 document.getElementById("lc").innerHTML="<div class='msg'>Loading...</div>";
}
function fail(e){document.getElementById("lc").innerHTML="<div class='msg'>"+(e.message||"Error.")+"</div>"}
function mrow(k,v){
 return "<div style='display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--bd)'><span style='color:var(--mu)'>"+k+"</span><b style='text-align:right'>"+v+"</b></div>";
}

/* ----- Table ----- */
function tabTable(){
 curTeam=null;
 updateHeader();
 act("n1");
 var z=LG[cur].z;
 fd("standings").then(function(d){
  var t=d.standings[0].table;
  var s="<div class='sub'>Season "+d.season.startDate.slice(0,4)+"/"+d.season.endDate.slice(2,4)+(d.season.currentMatchday?" · Matchday "+d.season.currentMatchday:"")+"</div>";
  s+="<div class='tw'><table class='st'><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>PTS</th></tr>";
  t.forEach(function(r){
   var p=r.position;
   var c=p>=z[3]?"rel":p<=z[0]?"cl":p<=z[1]?"el":p<=z[2]?"co":"";
   var gd=r.goalDifference>0?"+"+r.goalDifference:r.goalDifference;
   s+="<tr class='"+c+"'><td>"+p+"</td><td style='cursor:pointer' onclick='openTeam("+r.team.id+")'>"+cr(r.team)+nm(r.team)+"</td><td>"+r.playedGames+"</td><td>"+r.won+"</td><td>"+r.draw+"</td><td>"+r.lost+"</td><td>"+gd+"</td><td class='pts'>"+r.points+"</td></tr>"});
  s+="</table></div><div class='legend'>"+LG[cur].l+"<br>Tap a team name to see its profile.</div>";
  document.getElementById("lc").innerHTML=s;
 }).catch(fail);
}

/* ----- Matches ----- */
function card(m){
 MM[m.id]=m;
 var h=m.score.fullTime.home,a=m.score.fullTime.away;
