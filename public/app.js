const $=id=>document.getElementById(id);
const STORE={engine:"daxSearchEngine"};
let tabs=[{title:"Start Page",url:"",kind:"start"}],active=0,privateMode=false,provider="dax",installPrompt=null;
const views={start:$("startPage"),empty:$("emptyPage")};
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2800)}
function showStage(which){Object.entries(views).forEach(([k,v])=>v.hidden=k!==which)}
function renderTabs(){
 const host=$("tabs");host.innerHTML="";
 tabs.forEach((tab,i)=>{const b=document.createElement("button");b.className="tab"+(i===active?" active":"");b.dataset.tab=i;const icon=document.createElement("span");icon.className="tab-favicon";icon.textContent=tab.kind==="start"?"D":"◉";const title=document.createElement("span");title.className="tab-title";title.textContent=tab.title;const close=document.createElement("span");close.className="tab-close";close.textContent="×";close.onclick=e=>{e.stopPropagation();closeTab(i)};b.append(icon,title,close);b.onclick=()=>switchTab(i);host.append(b)});
}
function switchTab(i){active=i;renderTabs();const t=tabs[active];$("addressInput").value=t.url;showStage(t.kind==="start"?"start":t.kind==="library"?"library":"empty");}
function newTab(){tabs.push({title:"Start Page",url:"",kind:"start"});active=tabs.length-1;renderTabs();switchTab(active);$("homeSearchInput").focus()}
function closeTab(i){if(tabs.length===1){tabs[0]={title:"Start Page",url:"",kind:"start"};active=0}else{tabs.splice(i,1);active=Math.max(0,Math.min(active,tabs.length-1))}switchTab(active)}
function normalize(raw){const v=raw.trim();if(!v)return"";if(/^https?:\/\//i.test(v))return v;if(/^(localhost|[\w-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(v)&&!v.includes(" "))return"https://"+v;const engine=$("searchEngine")?.value||localStorage.getItem(STORE.engine)||"google";const base=engine==="duck"?"https://duckduckgo.com/?q=":engine==="bing"?"https://www.bing.com/search?q=":"https://www.google.com/search?q=";return base+encodeURIComponent(v)}
function navigate(raw){const url=normalize(raw);if(!url)return;const label=raw.trim().replace(/^https?:\/\//,"").slice(0,32)||"Website";tabs[active]={title:label,url,kind:"site"};renderTabs();$("addressInput").value=url;showStage("empty");window.open(url,"_blank","noopener,noreferrer");toast("Opened in your device browser")}
$("addressForm").onsubmit=e=>{e.preventDefault();navigate($("addressInput").value)};
$("homeSearchForm").onsubmit=e=>{e.preventDefault();navigate($("homeSearchInput").value)};
$("clearAddress").onclick=()=>{$("addressInput").value="";$("addressInput").focus()};
$("newTab").onclick=newTab;$("restoreTab").onclick=newTab;
$("backBtn").onclick=()=>toast("Back navigation is handled by the page opened in your device browser.");
$("forwardBtn").onclick=()=>toast("Forward navigation is handled by the page opened in your device browser.");
$("reloadBtn").onclick=()=>{const t=tabs[active];if(t.url)window.open(t.url,"_blank","noopener,noreferrer");else toast("Start page is ready.")};
$("privateBtn").onclick=()=>{privateMode=!privateMode;$("privateBtn").classList.toggle("selected",privateMode);$("privateBtn").setAttribute("aria-pressed",String(privateMode));$("browserApp")?.classList.toggle("private-mode",privateMode);toast(privateMode?"Incognito session is on. Dax won’t store browsing history in this app. Websites open in your device browser, so its privacy settings still apply.":"Incognito session is off.")};
$("homeNav").onclick=()=>{tabs[active]={title:"Start Page",url:"",kind:"start"};renderTabs();$("addressInput").value="";showStage("start")};
document.querySelectorAll(".speed-tile").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate(a.href)}));
$("editSpeedDial").onclick=()=>{const name=prompt("Website name (for example, News):");if(!name)return;const raw=prompt("Website address:");if(!raw)return;const url=normalize(raw);const a=document.createElement("a");a.className="speed-tile";a.href=url;a.target="_blank";a.rel="noopener";const icon=document.createElement("span");icon.className="tile-icon custom";icon.textContent=name.trim().slice(0,1).toUpperCase();const label=document.createElement("span");label.textContent=name.trim();a.append(icon,label);a.onclick=e=>{e.preventDefault();navigate(url)};$("speedDial").append(a);};
function toggleAI(open){$("aiPanel").classList.toggle("open",open)}
$("aiToggle").onclick=()=>toggleAI(!$("aiPanel").classList.contains("open"));$("aiTopBtn").onclick=()=>toggleAI(true);$("closeAI").onclick=()=>toggleAI(false);
$("aiProvider").onchange=e=>{provider=e.target.value;$("aiStatus").textContent=provider==="gemini"?"Gemini selected · Uses the configured Gemini connection.":"Dax selected · Uses the configured Gemini connection."};
function addAIMessage(role,text){const row=document.createElement("div");row.className="ai-message "+role;const bubble=document.createElement("div");bubble.className="ai-bubble";bubble.textContent=text;row.append(bubble);$("aiMessages").append(row);row.scrollIntoView({block:"end",behavior:"smooth"});return bubble}
$("aiForm").onsubmit=async e=>{e.preventDefault();const question=$("aiPrompt").value.trim();if(!question)return;$("aiPrompt").value="";const welcome=$("aiMessages").querySelector(".ai-welcome");if(welcome)welcome.remove();addAIMessage("user",question);const pending=addAIMessage("assistant","Thinking…");$("aiSend").disabled=true;try{const r=await fetch("/api/ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,provider})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Assistant unavailable.");pending.textContent=data.answer||"No answer received."}catch(err){pending.textContent=err.message||"Could not connect to the assistant."}finally{$("aiSend").disabled=false}};

// Three local tools: encyclopedia (includes dictionary lookups), sentence answers, and notes.
const offlineData=[
{title:"Aeroplane flight",terms:["aeroplane","airplane","flight","fly","stay up","stays up"],answer:"An aeroplane stays in the air because its wings create lift as air flows around them. Its engines provide thrust to move it forward. The wing shape and angle help push air downward, creating an upward force. During steady level flight, lift balances much of the plane's weight."},
{title:"Gravity",terms:["gravity","fall","weight"],answer:"Gravity is the attraction between objects that have mass. Earth's gravity pulls objects toward its centre and gives objects weight."},
{title:"Roman Empire",terms:["roman empire","rome","romans","fall of rome"],answer:"The Western Roman Empire weakened over time because of political instability, economic difficulties, military pressures and invasions. In 476 CE, the last western emperor was removed. The Eastern Roman Empire continued for many centuries."},
{title:"Photosynthesis",terms:["photosynthesis","plants","sunlight"],answer:"Photosynthesis is how plants, algae and some bacteria use light energy to make sugars from water and carbon dioxide. Oxygen is released during the process."},
{title:"Water cycle",terms:["water cycle","evaporation","condensation","precipitation"],answer:"The water cycle is the continuous movement of water through evaporation, condensation, precipitation and collection. Energy from the Sun drives much of this cycle."},
{title:"Solar system",terms:["solar system","planets","sun"],answer:"The Solar System includes the Sun and the objects held by its gravity, including eight planets, dwarf planets, moons, asteroids and comets."},
{title:"Day and night",terms:["day and night","earth rotation","earth rotate"],answer:"Earth rotates around its axis about once every 24 hours. The side facing the Sun has day, while the side facing away has night."},
{title:"United States and United Kingdom",terms:["usa and uk","us and uk","united states and united kingdom","america and britain"],answer:"The United States and the United Kingdom have a long and changing relationship. They fought on opposing sides during the American War of Independence, then gradually developed close trade, cultural and diplomatic ties."},
{title:"Electricity",terms:["electricity","electric current","circuit"],answer:"Electricity involves electric charge. In a simple circuit, a power source creates a potential difference that can drive current through a connected conducting path."},
{title:"Sound",terms:["sound","vibration","hearing"],answer:"Sound is a vibration that travels through a material as a wave. It needs a medium such as air, water or a solid, so ordinary sound cannot travel through a vacuum."},
{title:"Volcanoes",terms:["volcano","volcanoes","lava","magma"],answer:"A volcano is an opening in Earth's crust through which molten rock, gases and ash may escape. Molten rock below the surface is magma; once it reaches the surface it is called lava."},
{title:"Fiji",terms:["fiji","suva"],answer:"Fiji is an island country in the South Pacific. Its capital city is Suva, on the island of Viti Levu."},
{title:"Democracy",terms:["democracy","election"],answer:"Democracy is a system of government in which people have a role in choosing leaders or making decisions, commonly through elections and representative institutions."},
{title:"Fractions",terms:["fraction","numerator","denominator"],answer:"A fraction represents part of a whole or a ratio. The numerator is the top number and the denominator is the bottom number; the denominator cannot be zero."}
];
const offlineDictionary={aeroplane:"A powered aircraft with fixed wings.",gravity:"The force of attraction between objects that have mass.",empire:"A group of territories or peoples ruled by one central authority.",photosynthesis:"The process by which plants use light energy to make sugars.",orbit:"The path one object follows around another due to gravity.",evaporation:"The change of a liquid into a gas.",democracy:"A system in which people have a say in how they are governed.",ecosystem:"Living things interacting with each other and their environment.",fraction:"A number representing part of a whole.",volcano:"An opening in Earth's crust through which lava, ash or gases can escape."};
let offlineTool="encyclopedia";
function showOfflineTool(name){offlineTool=name;document.querySelectorAll("[data-offline-tool]").forEach(b=>b.classList.toggle("selected",b.dataset.offlineTool===name));const host=$("offlineToolContent");host.innerHTML="";
if(name==="encyclopedia"){host.innerHTML='<form id="offlineEncyclopediaForm"><input id="offlineEncyclopediaQuery" placeholder="Search topics or dictionary words"><button type="submit">Search</button></form><div id="offlineEncyclopediaResult" class="offline-tool-result">Search the offline reference library.</div>'; $("offlineEncyclopediaForm").onsubmit=e=>{e.preventDefault();const q=$("offlineEncyclopediaQuery").value.toLowerCase().trim();const hit=offlineData.find(x=>x.terms.some(t=>q.includes(t)||t.includes(q))||x.title.toLowerCase().includes(q));const result=$("offlineEncyclopediaResult");if(hit)result.innerHTML="<b>"+hit.title+"</b><p>"+hit.answer+"</p>";else if(offlineDictionary[q])result.textContent=offlineDictionary[q];else result.textContent="No matching entry in this starter library yet. Try a topic such as gravity, aeroplane or Fiji.";};}
if(name==="answers"){host.innerHTML='<form id="offlineAnswerForm"><input id="offlineSentenceQuery" placeholder="Ask: Why do aeroplanes stay up?"><button type="submit">Answer</button></form><div id="offlineSentenceResult" class="offline-tool-result">Ask a question using the saved offline facts.</div>';$("offlineAnswerForm").onsubmit=e=>{e.preventDefault();const q=$("offlineSentenceQuery").value.toLowerCase().trim();const hit=offlineData.find(x=>x.terms.some(t=>q.includes(t)));$("offlineSentenceResult").textContent=hit?hit.answer:"I don't have a verified offline answer for that question yet. Try aeroplanes, gravity, the Roman Empire or photosynthesis.";};}
if(name==="notes"){host.innerHTML='<p class="offline-note-hint">Notes are saved on this device and stay available offline.</p><textarea id="offlineNotesArea" rows="8" placeholder="Write your notes here..."></textarea><small id="offlineNotesStatus">Saved on this device</small>';$("offlineNotesArea").value=localStorage.getItem("daxBrowserOfflineNotes")||"";$("offlineNotesArea").oninput=()=>{localStorage.setItem("daxBrowserOfflineNotes",$("offlineNotesArea").value);$("offlineNotesStatus").textContent="Saved";};}
}
$("offlineToolsToggle").onclick=()=>{$("offlineTools").hidden=!$("offlineTools").hidden;if(!$("offlineTools").hidden)showOfflineTool(offlineTool);};
$("closeOfflineTools").onclick=()=>{$("offlineTools").hidden=true};
document.querySelectorAll("[data-offline-tool]").forEach(b=>b.onclick=()=>showOfflineTool(b.dataset.offlineTool));

$("mainBrowserBtn").onclick=()=>openDefaultGuide();$("settingsNav").onclick=()=>openDefaultGuide();$("menuBtn").onclick=()=>openDefaultGuide();
function openDefaultGuide(){$("modalBackdrop").hidden=false}
function closeModal(){$("modalBackdrop").hidden=true}
$("modalClose").onclick=closeModal;$("closeModalBottom").onclick=closeModal;$("modalBackdrop").onclick=e=>{if(e.target===$("modalBackdrop"))closeModal()};
function install(){if(installPrompt){installPrompt.prompt();installPrompt.userChoice.then(choice=>{if(choice.outcome==="accepted")toast("Dax Browser installation started.");installPrompt=null;updateInstallButtons()})}else{toast("In Chrome on Android, open ⋮ and choose Install app or Add to Home screen.")}}
function updateInstallButtons(){const ready=!!installPrompt;$("installNav").classList.toggle("ready",ready);$("installBtn").textContent=ready?"Install Dax Browser":"How to install"}
$("installNav").onclick=install;$("installBtn").onclick=install;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;updateInstallButtons()});
window.addEventListener("appinstalled",()=>{installPrompt=null;updateInstallButtons();toast("Dax Browser installed.")});

if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
$("searchEngine").value=localStorage.getItem(STORE.engine)||"google";$("searchEngine").onchange=e=>localStorage.setItem(STORE.engine,e.target.value);
renderTabs();showStage("start");