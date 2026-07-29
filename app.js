(function(){
  "use strict";
  var STORAGE_KEY="kingdomPortalDataV1";
  var ADMIN_KEY="kingdomPortalAdmin";
  var REFRESH_MS=60*60*1000;
  var IDLE_MS=30*60*1000;
  var WARNING_MS=25*60*1000;
  var refreshTimer=null,idleTimer=null,warningTimer=null,lastFetch=0,sessionExpired=false,activeRuleCategory="すべて";
  var data=loadData();

  function clone(obj){return JSON.parse(JSON.stringify(obj));}
  function loadData(){try{var saved=localStorage.getItem(STORAGE_KEY);return saved?JSON.parse(saved):clone(window.KINGDOM_DEFAULT_DATA);}catch(e){return clone(window.KINGDOM_DEFAULT_DATA);}}
  function saveData(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}
  function esc(v){return String(v==null?"":v).replace(/[&<>'"]/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[c];});}
  function fmt(d){if(!d)return "";var p=d.split("-");return p.length===3?p[0]+"/"+p[1]+"/"+p[2]:d;}
  function nowText(){var d=new Date();return d.getFullYear()+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
  function priorityBadge(v){return v==="高"?"danger":v==="中"?"warning":"info";}
  function statusBadge(v){return v==="完了"?"success":v==="対応中"?"warning":"info";}

  function renderAll(){renderStats();renderAnnouncements();renderTasks();renderRules();renderHistory();renderMinutes();}
  function renderStats(){
    var open=data.tasks.filter(function(t){return t.status!=="完了";});
    document.getElementById("openTaskCount").textContent=open.length;
    document.getElementById("urgentTaskCount").textContent=open.filter(function(t){return t.priority==="高";}).length;
    document.getElementById("ruleChangeCount").textContent=data.history.filter(function(h){return h.date.slice(0,7)==="2026-07";}).length;
  }
  function noticeHtml(n){return '<article class="notice-card"><div class="section-head"><span class="badge '+(n.level==="important"?'warning':'info')+'">'+(n.level==="important"?'重要':'通常')+'</span><span class="muted">'+esc(fmt(n.date))+'</span></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.body)+'</p></article>';}
  function renderAnnouncements(){var html=data.announcements.map(noticeHtml).join("")||'<div class="empty">お知らせはありません。</div>';document.getElementById("announcementList").innerHTML=html;document.getElementById("homeAnnouncements").innerHTML=data.announcements.slice(0,2).map(noticeHtml).join("");}
  function taskHtml(t){return '<article class="task-card"><h3>'+esc(t.title)+'</h3><p class="muted">'+esc(t.note||"")+'</p><div class="meta-row"><span class="badge info">担当 '+esc(t.owner)+'</span><span class="badge info">期限 '+esc(fmt(t.due))+'</span><span class="badge '+priorityBadge(t.priority)+'">優先度 '+esc(t.priority)+'</span><span class="badge '+statusBadge(t.status)+'">'+esc(t.status)+'</span></div></article>';}
  function renderTasks(){var filter=document.getElementById("taskFilter").value;var list=filter==="all"?data.tasks:data.tasks.filter(function(t){return t.status===filter;});document.getElementById("taskList").innerHTML=list.map(taskHtml).join("")||'<div class="empty">該当するタスクはありません。</div>';document.getElementById("homeTasks").innerHTML=data.tasks.filter(function(t){return t.status!=="完了";}).slice(0,3).map(taskHtml).join("");}
  function renderRules(){var cats=["すべて"].concat(data.rules.map(function(r){return r.category;}).filter(function(v,i,a){return a.indexOf(v)===i;}));document.getElementById("ruleCategories").innerHTML=cats.map(function(c){return '<button class="chip '+(c===activeRuleCategory?'active':'')+'" type="button" data-rule-category="'+esc(c)+'">'+esc(c)+'</button>';}).join("");var list=activeRuleCategory==="すべて"?data.rules:data.rules.filter(function(r){return r.category===activeRuleCategory;});document.getElementById("ruleList").innerHTML=list.map(function(r){return '<article class="rule-card"><div class="section-head"><span class="badge info">'+esc(r.category)+'</span><span class="muted">更新 '+esc(fmt(r.updated))+'</span></div><h3>'+esc(r.title)+'</h3><p>'+esc(r.body)+'</p></article>';}).join("");}
  function renderHistory(){document.getElementById("historyList").innerHTML=data.history.map(function(h){return '<article class="timeline-item"><span class="muted">'+esc(fmt(h.date))+'</span><h3>'+esc(h.title)+'</h3><p>'+esc(h.body)+'</p></article>';}).join("");}
  function renderMinutes(){document.getElementById("minutesList").innerHTML=data.minutes.map(function(m){return '<article class="minute-card"><span class="muted">'+esc(fmt(m.date))+'</span><h3>'+esc(m.title)+'</h3><p class="muted">参加：'+esc(m.participants)+'</p><strong>決定事項</strong><p>'+m.decisions.map(function(x){return '・'+esc(x);}).join('<br>')+'</p><strong>次回までのタスク</strong><p>'+m.next.map(function(x){return '・'+esc(x);}).join('<br>')+'</p></article>';}).join("");}

  function navigate(page){document.querySelectorAll(".page").forEach(function(el){el.classList.toggle("active",el.getAttribute("data-page")===page);});document.querySelectorAll(".nav-btn").forEach(function(el){el.classList.toggle("active",el.getAttribute("data-nav")===page);});window.scrollTo(0,0);}
  function fetchData(force){if(sessionExpired||document.hidden)return;if(!force&&Date.now()-lastFetch<REFRESH_MS)return;data=loadData();lastFetch=Date.now();document.getElementById("lastUpdated").textContent="最終取得："+nowText();document.getElementById("connectionBadge").textContent="1時間更新モード";renderAll();}
  function scheduleRefresh(){clearInterval(refreshTimer);refreshTimer=setInterval(function(){if(!document.hidden&&!sessionExpired)fetchData(false);},REFRESH_MS);}
  function resetIdle(){if(sessionExpired)return;clearTimeout(idleTimer);clearTimeout(warningTimer);document.getElementById("warningToast").hidden=true;warningTimer=setTimeout(function(){document.getElementById("warningToast").hidden=false;},WARNING_MS);idleTimer=setTimeout(expireSession,IDLE_MS);}
  function expireSession(){sessionExpired=true;clearInterval(refreshTimer);clearTimeout(idleTimer);clearTimeout(warningTimer);document.getElementById("warningToast").hidden=true;localStorage.removeItem(ADMIN_KEY);syncAdmin();document.getElementById("timeoutModal").hidden=false;}
  function resumeSession(){sessionExpired=false;document.getElementById("timeoutModal").hidden=true;fetchData(true);scheduleRefresh();resetIdle();}
  function syncAdmin(){var logged=localStorage.getItem(ADMIN_KEY)==="1";document.getElementById("adminLocked").hidden=logged;document.getElementById("adminPanel").hidden=!logged;}
  function uid(prefix){return prefix+Date.now().toString(36);}

  document.addEventListener("click",function(e){var nav=e.target.closest("[data-nav]");if(nav)navigate(nav.getAttribute("data-nav"));var rc=e.target.closest("[data-rule-category]");if(rc){activeRuleCategory=rc.getAttribute("data-rule-category");renderRules();}var tab=e.target.closest("[data-admin-tab]");if(tab){document.querySelectorAll("[data-admin-tab]").forEach(function(x){x.classList.toggle("active",x===tab);});document.querySelectorAll("[data-admin-form]").forEach(function(x){x.classList.toggle("active",x.getAttribute("data-admin-form")===tab.getAttribute("data-admin-tab"));});}resetIdle();});
  ["touchstart","keydown","scroll"].forEach(function(evt){document.addEventListener(evt,resetIdle,{passive:true});});
  document.getElementById("manualRefresh").addEventListener("click",function(){fetchData(true);});
  document.getElementById("resumeSession").addEventListener("click",resumeSession);
  document.getElementById("taskFilter").addEventListener("change",renderTasks);
  document.getElementById("loginForm").addEventListener("submit",function(e){e.preventDefault();if(document.getElementById("adminPasscode").value==="2580"){localStorage.setItem(ADMIN_KEY,"1");document.getElementById("loginMessage").textContent="";document.getElementById("adminPasscode").value="";syncAdmin();}else{document.getElementById("loginMessage").textContent="パスコードが違います。";}});
  document.getElementById("adminLogout").addEventListener("click",function(){localStorage.removeItem(ADMIN_KEY);syncAdmin();});
  document.getElementById("taskForm").addEventListener("submit",function(e){e.preventDefault();var f=new FormData(e.target);data.tasks.unshift({id:uid("t"),title:f.get("title"),owner:f.get("owner"),due:f.get("due"),priority:f.get("priority"),status:f.get("status"),note:f.get("note")});saveData();renderAll();e.target.reset();alert("タスクを保存しました。");});
  document.getElementById("announcementForm").addEventListener("submit",function(e){e.preventDefault();var f=new FormData(e.target);data.announcements.unshift({id:uid("a"),title:f.get("title"),body:f.get("body"),level:f.get("level"),date:new Date().toISOString().slice(0,10)});saveData();renderAll();e.target.reset();alert("お知らせを保存しました。");});
  document.getElementById("ruleForm").addEventListener("submit",function(e){e.preventDefault();var f=new FormData(e.target);data.rules.unshift({id:uid("r"),title:f.get("title"),category:f.get("category"),body:f.get("body"),updated:new Date().toISOString().slice(0,10)});data.history.unshift({id:uid("h"),date:new Date().toISOString().slice(0,10),title:f.get("title")+"を追加",body:f.get("body")});saveData();activeRuleCategory="すべて";renderAll();e.target.reset();alert("ルールを保存しました。");});
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&!sessionExpired){fetchData(true);resetIdle();}});

  syncAdmin();fetchData(true);scheduleRefresh();resetIdle();renderAll();
})();
