const $=id=>document.getElementById(id);
const views={chat:$("chatView"),browser:$("browserView"),tools:$("toolsView"),saved:$("savedView"),history:$("historyView")};
let historyChats=[];
let privateMode=false;
let selectedProvider="dax";
let tabs=[{label:"New tab",url:""}],activeTab=0;
let saved=readStore("daxSaved",[]),visited=readStore("daxVisited",[]);
function readStore(key,fallback){try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}catch{return fallback}}
function persist(){if(!privateMode){localStorage.setItem("daxSaved",JSON.stringify(saved));localStorage.setItem("daxVisited",JSON.stringify(visited))}}
function showView(name){Object.entries(views).forEach(([key,node])=>node.hidden=key!==name);document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("topTitle").textContent=({chat:"AI Chat",browser:"Dax Browser",tools:"Tools",saved:"Bookmarks",history:"History"})[name];$("sidebar").classList.remove("open");$("scrim").classList.remove("show");if(name==="saved")renderSaved();if(name==="history")renderHistory()}
function addMessage(role,text){const row=document.createElement("div");row.className="message "+role;const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=role==="user"?"Y":"D";const content=document.createElement("div");content.className="message-content";content.textContent=text;row.append(avatar,content);$("messages").append(row);row.scrollIntoView({behavior:"smooth",block:"end"});return content}
function updateRecent(title){historyChats.unshift(title.slice(0,42));historyChats=historyChats.slice(0,8);$("recentChats").innerHTML="";historyChats.forEach(t=>{const b=document.createElement("button");b.textContent=t;b.onclick=()=>newChat();$("recentChats").append(b)})}
function newChat(){$("messages").innerHTML="";$("welcome").hidden=false;$("promptInput").value="";showView("chat");$("promptInput").focus()}
async function ask(text){const question=text.trim();if(!question)return;showView("chat");$("welcome").hidden=true;addMessage("user",question);updateRecent(question);const loading=addMessage("assistant","Dax is thinking…");$("sendBtn").disabled=true;try{const response=await fetch("/api/ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,provider:selectedProvider})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Dax couldn't answer right now.");loading.textContent=data.answer||"I didn't receive a text response."}catch(error){loading.textContent=error.message||"Couldn't connect to Dax. Please try again."}finally{$("sendBtn").disabled=false;$("promptInput").focus()}}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const value=$("promptInput").value;$("promptInput").value="";$("promptInput").style.height="auto";ask(value)});
$("promptInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,140)+"px"});
$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
$("newChat").onclick=newChat;
$("aiProvider").addEventListener("change",e=>{selectedProvider=e.target.value;$("poweredLabel").textContent=selectedProvider==="gemini"?"Gemini mode · Uses the configured Gemini connection":"Dax assistant · Uses the configured Gemini connection";});
document.querySelectorAll(".side-link").forEach(b=>b.onclick=()=>showView(b.dataset.view));
document.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>ask(b.dataset.prompt));
document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>{showView("chat");$("welcome").hidden=false;$("promptInput").value=b.dataset.tool;$("promptInput").focus()});
function destinationFor(raw){const value=raw.trim();if(!value)return"";if(/^https?:\/\//i.test(value))return value;if(/^(localhost|[\w-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(value)&&!value.includes(" "))return"https://"+value;return"https://duckduckgo.com/?q="+encodeURIComponent(value)}
function openWebAddress(raw){const value=raw.trim(),destination=destinationFor(value);if(!destination)return;const label=value.length>28?value.slice(0,28)+"…":value;tabs[activeTab]={label,url:destination};$("tabName").textContent=label;$("addressInput").value=destination;$("browserHome").hidden=false;$("browserEmpty").hidden=true;if(!privateMode){visited.unshift({label,url:destination,at:Date.now()});visited=visited.slice(0,80);persist()}window.open(destination,"_blank","noopener,noreferrer")}
function newBrowserTab(){tabs.push({label:"New tab",url:""});activeTab=tabs.length-1;$("tabName").textContent="New tab";$("addressInput").value="";$("homeSearchInput").value="";$("browserHome").hidden=false;$("browserEmpty").hidden=true;$("privateBadge").hidden=!privateMode;$("addressInput").focus()}
function renderSaved(){const host=$("savedList");host.innerHTML="";if(!saved.length){host.innerHTML='<p class="muted">No bookmarks yet. Open a website and tap ☆ Save.</p>';return}saved.forEach((item,i)=>{const row=document.createElement("div");row.className="saved-row";const link=document.createElement("a");link.href=item.url;link.target="_blank";link.rel="noopener";link.textContent=item.label;const del=document.createElement("button");del.textContent="Remove";del.onclick=()=>{saved.splice(i,1);persist();renderSaved()};row.append(link,del);host.append(row)})}
function renderHistory(){const host=$("historyList");host.innerHTML="";if(!visited.length){host.innerHTML='<p class="muted">No recent activity saved.</p>';return}visited.forEach(item=>{const row=document.createElement("div");row.className="saved-row";const link=document.createElement("a");link.href=item.url;link.target="_blank";link.rel="noopener";link.textContent=item.label;const date=document.createElement("small");date.textContent=new Date(item.at).toLocaleString();row.append(link,date);host.append(row)})}
$("addressForm").addEventListener("submit",e=>{e.preventDefault();openWebAddress($("addressInput").value)});
$("homeSearchForm").addEventListener("submit",e=>{e.preventDefault();openWebAddress($("homeSearchInput").value)});
$("newTab").onclick=newBrowserTab;
$("closeTab").onclick=()=>{if(tabs.length>1){tabs.splice(activeTab,1);activeTab=Math.max(0,activeTab-1);$("tabName").textContent=tabs[activeTab].label;$("addressInput").value=tabs[activeTab].url}else{$("browserHome").hidden=true;$("browserEmpty").hidden=false}};
$("restoreTab").onclick=newBrowserTab;
$("reloadBtn").onclick=()=>{const url=tabs[activeTab]?.url;if(url)window.open(url,"_blank","noopener,noreferrer");else newBrowserTab()};
$("backBtn").onclick=()=>history.back();$("forwardBtn").onclick=()=>history.forward();
$("saveSiteBtn").onclick=()=>{const item=tabs[activeTab];if(!item?.url)return; if(saved.some(x=>x.url===item.url))return; saved.unshift(item);persist();$("saveSiteBtn").textContent="★ Saved";};
$("incognitoBtn").onclick=()=>{privateMode=!privateMode;$("incognitoBtn").setAttribute("aria-pressed",String(privateMode));$("incognitoBtn").classList.toggle("active",privateMode);$("privateBadge").hidden=!privateMode;$("privateNotice").hidden=!privateMode;document.body.classList.toggle("incognito-mode",privateMode);if(privateMode){$("tabName").textContent="Incognito tab";$("addressInput").value="";$("homeSearchInput").value="";$("saveSiteBtn").disabled=true}else{$("tabName").textContent=tabs[activeTab]?.label||"New tab";$("saveSiteBtn").disabled=false}};
$("clearHistory").onclick=()=>{visited=[];persist();renderHistory()};
$("menuBtn").onclick=()=>{$("sidebar").classList.toggle("open");$("scrim").classList.toggle("show")};
$("scrim").onclick=()=>{$("sidebar").classList.remove("open");$("scrim").classList.remove("show")};
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("daxTheme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("daxTheme")==="light")document.body.classList.add("light");
