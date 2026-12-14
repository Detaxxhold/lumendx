/* ===== Header ===== */
var ico=function(p,s){return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
document.querySelector("header").innerHTML=`<div class="hb2"><button onclick="setTab(5)">${ico('<path d="M4 7h16M4 12h16M4 17h16"/>',26)}</button><div class="logo2" onclick="home()"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f5c242"><path d="M3 18h18l-1.5-9-4.5 4-3-6-3 6-4.5-4z"/></svg><b>LUMEN<i>DX</i></b><small>FOOTBALL • LIVE • MORE</small></div><div class="hic"><button onclick="srToggle()">${ico('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',24)}</button><button onclick="thToggle()">${ico('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',24)}</button></div></div><div id="srb"><input id="q" placeholder="Messi, Real Madrid, World Cup..." onkeydown="if(event.key=='Enter')search()"><button id="go" onclick="search()">Search</button></div><div class="langs" id="langs" style="display:none"></div>`;
function srToggle(){var s=document.getElementById("srb");s.classList.toggle("on");if(s.classList.contains("on"))document.getElementById("q").focus()}
function thToggle(){var l=document.body.classList.contains("light");sSet("mode",l?"dark":"light");applyAll()}

/* ===== Bottom navigation ===== */
var NAVI=[
 ["Home",ic('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>')],
 ["Matches",BALL],
 ["Calendar",ic('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')],
 ["Favorites",ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>')],
 ["Statistics",ic('<path d="M5 20V10M12 20V4M19 20v-7"/>')],
 ["Settings",ic('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>')]
];
function buildNav(){
 var d=document.createElement("div");d.id="bn";
 d.innerHTML=NAVI.map(function(t,i){return `<button id="bt${i}" class="${i==0?"on":""}" onclick="setTab(${i})"><b>${t[1]}</b>${t[0]}</button>`}).join("");
 document.body.appendChild(d);
}
function navOn(i){for(var k=0;k<6;k++){var e=document.getElementById("bt"+k);if(e)e.classList.toggle("on",k==i)}}
function setTab(i){
 navOn(i);cur="";setupLeagues();
 document.getElementById("srb").classList.remove("on");
 if(i==0)home();else if(i==1)gridPage("Matches","m");else if(i==2)calPage();else if(i==3)favPage();else if(i==4)statsPage();else setPage();
 window.scrollTo(0,0);
}

/* ===== Home ===== */
var HM=null,hmC="PD";
function hmLoad(){
 if(HM)return Promise.resolve(HM);
 return Promise.all(Object.keys(LG).map(function(c){
  return fdc(c,"matches").then(function(d){return {c:c,m:d.matches||[],e:(d.competition&&d.competition.emblem)||""}}).catch(function(){return {c:c,m:[],e:""}});
 })).then(function(r){HM=r;return r});
}
function gridPage(title,t){
 document.getElementById("app").innerHTML=`<div class="art"><h1>${title}</h1><div class="lts" id="gp"><div class="msg">Loading...</div></div></div>`;
 hmLoad().then(function(r){
  var g=document.getElementById("gp");if(!g)return;
  g.innerHTML=r.map(function(L){return `<div class="lt" onclick="lgOpen('${L.c}','${t}')">${L.e?`<img src="${L.e}" onerror="this.style.display='none'">`:""}${LG[L.c].n}</div>`}).join("");
 });
}
function lgOpen(code,t){
 cur=code;setupLeagues();
 shell(code,"setTab(1)","← Back");
 navOn(1);
 tabMatches();
 window.scrollTo(0,0);
}
function hmGo(code,id){cur=code;setupLeagues();shell(code,"home()","← Back to Home");navOn(0);openMatch(id);window.scrollTo(0,0)}
function heroSlide(c,e,m){
 MM[m.id]=m;
 var dt=new Date(m.utcDate);
 var today=calKey(dt)==calKey(new Date());
 var when=(today?"Today":dt.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"}))+", "+dt.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
 return `<div class="hero">${e?`<img class="wm" src="${e}" onerror="this.style.display='none'">`:""}<span class="bdg">${LG[c].n}</span><div class="hcs"><img src="${m.homeTeam.crest||""}" onerror="this.style.display='none'"><img src="${m.awayTeam.crest||""}" onerror="this.style.display='none'"></div><h2>${nm(m.homeTeam)}<br><span>vs ${nm(m.awayTeam)}</span></h2><div class="hd">${when}</div><button class="hb" onclick="hmGo('${c}',${m.id})">View Match →</button></div>`;
}
function tcard(c,m){
 MM[m.id]=m;
 var h=m.score.fullTime.home,a=m.score.fullTime.away;
 var has=h!==null&&h!==undefined;
 var tm=new Date(m.utcDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
 var lab=m.status=="FINISHED"?"FT":(has?"In play":tm);
 return `<div class="tc" onclick="hmGo('${c}',${m.id})"><div class="tl">${LG[c].n} · ${lab}</div><div class="tr">${cr(m.homeTeam)}<span>${nm(m.homeTeam)}</span><b>${has?h:""}</b></div><div class="tr">${cr(m.awayTeam)}<span>${nm(m.awayTeam)}</span><b>${has?a:""}</b></div></div>`;
}
function pickHero(r){
 var now=Date.now(),up=[];
 r.forEach(function(L){L.m.forEach(function(m){
  if(m.status=="FINISHED"||m.status=="CANCELLED"||m.status=="POSTPONED")return;
  var t=new Date(m.utcDate).getTime();
  if(t<now-3*3600000)return;
  up.push({c:L.c,e:L.e,m:m,t:t});
 })});
 up.sort(function(a,b){return a.t-b.t});
 var out=[],seen={};
 up.forEach(function(x){if(out.length<4&&!seen[x.c]){seen[x.c]=1;out.push(x)}});
 return {hero:out,up:up};
}
function hmFill(r){
 var box=document.getElementById("hmH");if(!box)return;
 var P=pickHero(r);
 box.innerHTML=P.hero.length?P.hero.map(function(x){return heroSlide(x.c,x.e,x.m)}).join(""):`<div class="hero"><span class="bdg">LUMENDX</span><h2>Football<br><span>world</span></h2><div class="hd">No upcoming matches yet.</div></div>`;
 var dots=document.getElementById("hmD");
 dots.innerHTML=P.hero.map(function(x,i){return `<i class="${i==0?"on":""}"></i>`}).join("");
 box.onscroll=function(){var i=Math.round(box.scrollLeft/(box.clientWidth+10));Array.prototype.forEach.call(dots.children,function(d,k){d.classList.toggle("on",k==i)})};
 var tk=calKey(new Date()),today=[];
 r.forEach(function(L){L.m.forEach(function(m){if(calKey(new Date(m.utcDate))==tk)today.push({c:L.c,m:m,t:new Date(m.utcDate).getTime()})})});
 var list=today.length?today:P.up.slice(0,10);
 list.sort(function(a,b){return a.t-b.t});
 var th=document.getElementById("hmTT");if(th)th.textContent=today.length?"Matches today":"Upcoming matches";
 var tb=document.getElementById("hmT");
 if(tb)tb.innerHTML=list.map(function(x){return tcard(x.c,x.m)}).join("")||`<div class="msg">No matches.</div>`;
 var lb=document.getElementById("hmL");
 if(lb)lb.innerHTML=r.filter(function(L){return MAIN.indexOf(L.c)>=0}).map(function(L){return `<div class="lt" onclick="openLeague('${L.c}')">${L.e?`<img src="${L.e}" onerror="this.style.display='none'">`:""}${LG[L.c].n}</div>`}).join("")+`<div class="lt" onclick="openMore()">${ico('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',34)}All Leagues</div>`;
 hmTab(hmC);
}
function hmTab(c){
 hmC=c||hmC;
 var el=document.getElementById("hmS");if(!el)return;
 var em="";(HM||[]).forEach(function(L){if(L.c==hmC)em=L.e});
 var chips=["PD","PL","SA","BL1","FL1"].map(function(k){return `<button class="liga-btn${k==hmC?" sel":""}" onclick="hmTab('${k}')">${LG[k].n}</button>`}).join("");
 el.innerHTML=`<div class="hch">${em?`<img src="${em}" onerror="this.style.display='none'">`:""}<b>${LG[hmC].n}</b><button class="btn2" onclick="openLeague('${hmC}')">Standings →</button></div><div class="hs" style="margin-bottom:10px">${chips}</div><div id="hmST"><div class="msg">Loading...</div></div>`;
 var want=hmC;
 fdc(hmC,"standings").then(function(d){
  var e=document.getElementById("hmST");if(!e||want!=hmC)return;
  var t=d.standings[0].table.slice(0,5);
  var s="<div class='tw'><table class='st'><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>PTS</th></tr>";
  t.forEach(function(r){
   var p=r.position,c2=p<=4?"cl":p==5?"el":p==6?"co":"";
   var gd=r.goalDifference>0?"+"+r.goalDifference:r.goalDifference;
   s+="<tr class='"+c2+"'><td>"+p+"</td><td>"+cr(r.team)+nm(r.team)+"</td><td>"+r.playedGames+"</td><td>"+r.won+"</td><td>"+r.draw+"</td><td>"+r.lost+"</td><td>"+gd+"</td><td class='pts'>"+r.points+"</td></tr>";
  });
  e.innerHTML=s+"</table></div>";
 }).catch(function(){var e=document.getElementById("hmST");if(e)e.innerHTML="<div class='msg'>Data is not ready yet.</div>"});
}
function home(){
 cur="";navOn(0);setupLeagues();
 document.getElementById("srb").classList.remove("on");
 var q=document.getElementById("q");if(q)q.value="";
 document.getElementById("app").innerHTML=`<div id="hh"><div class="hrs" id="hmH"><div class="hero"><div class="msg">Loading...</div></div></div><div class="dots" id="hmD"></div><div class="hsec"><b><i class="dot"></i><span id="hmTT">Matches</span></b><button class="hl" onclick="setTab(2)">See all →</button></div><div class="hs" id="hmT"></div><div class="hsec"><b>Leagues</b></div><div class="hs" id="hmL"></div><div class="hc" id="hmS"></div></div>`;
 hmLoad().then(hmFill);
}

/* ===== Settings ===== */
var sI={
 pal:ic('<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>'),
 glb:ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'),
 db:ic('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'),
 home:ic('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
 eye:ic('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 lst:ic('<path d="M4 6h16M4 12h16M4 18h16"/>'),
 str:ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
 trs:ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
