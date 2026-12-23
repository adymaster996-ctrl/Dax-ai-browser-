const $=id=>document.getElementById(id);
const views={chat:$("chatView"),browser:$("browserView"),tools:$("toolsView")};
let historyChats=[];
function showView(name){Object.entries(views).forEach(([key,node])=>node.hidden=key!==name);document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("topTitle").textContent=name==="chat"?"AI Chat":name==="browser"?"Dax Browser":"Tools";$("sidebar").classList.remove("open");$("scrim").classList.remove("show")}
function addMessage(role,text){const row=document.createElement("div");row.className="message "+role;const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=role==="user"?"Y":"D";const content=document.createElement("div");content.className="message-content";content.textContent=text;row.append(avatar,content);$("messages").append(row);row.scrollIntoView({behavior:"smooth",block:"end"});return content}
function updateRecent(title){historyChats.unshift(title.slice(0,42));historyChats=historyChats.slice(0,8);$("recentChats").innerHTML="";historyChats.forEach(t=>{const b=document.createElement("button");b.textContent=t;b.onclick=()=>newChat();$("recentChats").append(b)})}
function newChat(){ $("messages").innerHTML="";$("welcome").hidden=false;$("promptInput").value="";showView("chat");$("promptInput").focus()}
async function ask(text){const question=text.trim();if(!question)return;showView("chat");$("welcome").hidden=true;addMessage("user",question);updateRecent(question);const loading=addMessage("assistant","Dax is thinking…");$("sendBtn").disabled=true;try{const response=await fetch("/api/ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Dax couldn't answer right now.");loading.textContent=data.answer||"I didn't receive a text response."}catch(error){loading.textContent=error.message||"Couldn't connect to Dax. Please try again."}finally{$("sendBtn").disabled=false;$("promptInput").focus()}}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const value=$("promptInput").value;$("promptInput").value="";$("promptInput").style.height="auto";ask(value)});
$("promptInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,140)+"px"});
$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
$("newChat").onclick=newChat;
document.querySelectorAll(".side-link").forEach(b=>b.onclick=()=>showView(b.dataset.view));
document.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>ask(b.dataset.prompt));
document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>{showView("chat");$("welcome").hidden=false;$("promptInput").value=b.dataset.tool;$("promptInput").focus()});
function openWebAddress(raw){const value=raw.trim();if(!value)return;let destination;if(/^https?:\/\//i.test(value))destination=value;else if(/^(localhost|[\w-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(value)&&!value.includes(" "))destination="https://"+value;else destination="https://www.google.com/search?q="+encodeURIComponent(value);window.open(destination,"_blank","noopener,noreferrer");$("tabName").textContent=value.length>24?value.slice(0,24)+"…":value;$("addressInput").value=destination;$("browserHome").hidden=false}
function newBrowserTab(){ $("tabName").textContent="New tab";$("addressInput").value="";$("homeSearchInput").value="";$("browserHome").hidden=false;$("browserEmpty").hidden=true;$("addressInput").focus()}
$("addressForm").addEventListener("submit",e=>{e.preventDefault();openWebAddress($("addressInput").value)});
$("homeSearchForm").addEventListener("submit",e=>{e.preventDefault();openWebAddress($("homeSearchInput").value)});
$("newTab").onclick=newBrowserTab;
$("closeTab").onclick=()=>{$("browserHome").hidden=true;$("browserEmpty").hidden=false};
$("restoreTab").onclick=newBrowserTab;
$("reloadBtn").onclick=()=>{if(!$("browserHome").hidden)window.location.reload()};
$("backBtn").disabled=true;$("forwardBtn").disabled=true;
$("incognitoBtn").onclick=()=>{const on=$("incognitoBtn").getAttribute("aria-pressed")!=="true";$("incognitoBtn").setAttribute("aria-pressed",String(on));$("incognitoBtn").classList.toggle("active",on);$("privateBadge").hidden=!on;$("privateNotice").hidden=!on;document.body.classList.toggle("incognito-mode",on);if(on){$("tabName").textContent="Incognito tab";$("addressInput").value="";$("homeSearchInput").value=""}else $("tabName").textContent="New tab"};
$("menuBtn").onclick=()=>{$("sidebar").classList.toggle("open");$("scrim").classList.toggle("show")};
$("scrim").onclick=()=>{$("sidebar").classList.remove("open");$("scrim").classList.remove("show")};
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("daxTheme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("daxTheme")==="light")document.body.classList.add("light");
