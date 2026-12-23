const $ = id => document.getElementById(id);
const homeView=$("homeView"), browserView=$("browserView"), bookmarksView=$("bookmarksView");
let tabs=[{url:"",title:"New tab"}], activeTab=0;
let bookmarks=JSON.parse(localStorage.getItem("daxBookmarks")||"[]");
let historyItems=JSON.parse(localStorage.getItem("daxHistory")||"[]");
function normalize(value){let v=value.trim();if(!v)return "";if(/\s/.test(v)||(!v.includes(".")&&!/^https?:\/\//i.test(v)))return "https://www.google.com/search?q="+encodeURIComponent(v);if(!/^https?:\/\//i.test(v))v="https://"+v;try{const u=new URL(v);if(!["http:","https:"].includes(u.protocol))return "";return u.href}catch{return ""}}
function show(view){homeView.hidden=view!=="home";browserView.hidden=view!=="browser";bookmarksView.hidden=view!=="bookmarks";document.querySelectorAll(".nav-item").forEach(b=>b.classList.remove("active"));if(view==="home")$("navHome").classList.add("active");if(view==="browser")$("navTabs").classList.add("active");if(view==="bookmarks")$("navBookmarks").classList.add("active")}
function renderBookmarks(){const html=bookmarks.length?bookmarks.map((b,i)=>`<div class="bookmark-row"><a href="${escapeAttr(b.url)}" target="_blank" rel="noopener">${escapeHtml(b.title||b.url)}</a><button data-remove="${i}" aria-label="Remove bookmark">✕</button></div>`).join(""):'<p class="muted">No bookmarks saved yet. Open a page and tap ☆.</p>';$("bookmarkList").innerHTML=html;$("allBookmarks").innerHTML=html;document.querySelectorAll("[data-remove]").forEach(btn=>btn.onclick=()=>{bookmarks.splice(Number(btn.dataset.remove),1);saveBookmarks()})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function escapeAttr(s){return escapeHtml(s)}
function saveBookmarks(){localStorage.setItem("daxBookmarks",JSON.stringify(bookmarks));renderBookmarks()}
function loadTab(){const t=tabs[activeTab];$("navInput").value=t.url;$("pageLabel").textContent=t.title||t.url||"New tab";$("pageFrame").src=t.url||"about:blank";$("tabCount").textContent=tabs.length;show("browser")}
function navigate(raw){const url=normalize(raw);if(!url)return;tabs[activeTab]={url,title:new URL(url).hostname};historyItems.unshift({url,at:Date.now()});historyItems=historyItems.slice(0,100);localStorage.setItem("daxHistory",JSON.stringify(historyItems));loadTab()}
$("searchForm").onsubmit=e=>{e.preventDefault();const url=normalize($("addressInput").value);if(url){tabs[0]={url,title:new URL(url).hostname};activeTab=0;loadTab()}};
$("navForm").onsubmit=e=>{e.preventDefault();navigate($("navInput").value)};
$("backBtn").onclick=()=>{try{$("pageFrame").contentWindow.history.back()}catch{}};
$("homeBtn").onclick=()=>show("home");$("navHome").onclick=()=>show("home");$("navTabs").onclick=()=>{if(tabs.length>1){activeTab=(activeTab+1)%tabs.length;loadTab()}else loadTab()};
$("newTabBtn").onclick=()=>{tabs.push({url:"",title:"New tab"});activeTab=tabs.length-1;loadTab()};
$("bookmarkBtn").onclick=()=>{const t=tabs[activeTab];if(!t.url)return; if(!bookmarks.some(b=>b.url===t.url)){bookmarks.unshift(t);saveBookmarks();$("bookmarkBtn").textContent="★"}};
$("openExternal").onclick=()=>{const u=tabs[activeTab]?.url;if(u)window.open(u,"_blank","noopener")};
$("navBookmarks").onclick=()=>show("bookmarks");$("manageBookmarks").onclick=()=>show("bookmarks");$("backHomeFromBookmarks").onclick=()=>show("home");
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("daxTheme",document.body.classList.contains("light")?"light":"dark")};if(localStorage.getItem("daxTheme")==="light")document.body.classList.add("light");
$("askBtn").onclick=async()=>{const question=$("aiQuestion").value.trim();if(!question)return;const btn=$("askBtn"),answer=$("aiAnswer");btn.disabled=true;btn.textContent="Thinking…";answer.hidden=false;answer.textContent="Dax is thinking…";try{const r=await fetch("/api/ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question})});const d=await r.json();answer.textContent=r.ok?d.answer:(d.error||"Something went wrong.");}catch{answer.textContent="Couldn't connect to Dax. Check your internet connection."}finally{btn.disabled=false;btn.innerHTML='Ask Dax <span>↗</span>'}};
fetch("/api/status").then(r=>r.json()).then(s=>$("aiStatus").classList.toggle("ready",s.aiConfigured)).catch(()=>{});
renderBookmarks();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
