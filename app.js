const STORAGE_KEY = 'kingdom_ops_mobile_v1';
const initialData = {
  notices:[
    {id:1,title:'SVS都市攻撃ルールを改定しました',body:'適用開始は2026年8月1日です。灰色・赤色エリアの扱いを明確化しました。',level:'important',date:'2026/07/29'},
    {id:2,title:'移民募集の回答期限',body:'各同盟は8月3日21:00までに候補者一覧を提出してください。',level:'normal',date:'2026/07/29'},
    {id:3,title:'次回王国VCミーティング',body:'8月2日22:00開始。議題は王城担当とSVS役割分担です。',level:'normal',date:'2026/07/28'}
  ],
  tasks:[
    {id:1,title:'SVSルール英訳',owner:'外交担当',deadline:'2026-07-30',priority:'高',status:'対応中',note:'Discord投稿用'},
    {id:2,title:'王城戦の担当決定',owner:'各同盟R5',deadline:'2026-08-02',priority:'高',status:'確認待ち',note:'集結・砲台・補欠を決定'},
    {id:3,title:'同盟別戦力調査',owner:'TKN / HWS / xox',deadline:'2026-07-31',priority:'中',status:'対応中',note:'FC帯と参加可能時間'},
    {id:4,title:'移民候補者確認',owner:'移民担当',deadline:'2026-08-03',priority:'中',status:'未着手',note:'戦力・活動時間・協調性'},
    {id:5,title:'会議議事録公開',owner:'記録担当',deadline:'2026-07-27',priority:'低',status:'完了',note:'7月26日分'}
  ],
  rules:[
    {id:1,title:'SVS前の都市攻撃禁止',category:'SVS',body:'11:00 UTCから18:00 UTCまで、敵王国への都市攻撃を禁止します。',start:'2026-08-01'},
    {id:2,title:'王城戦中の禁止エリア',category:'王城戦',body:'王城戦中は、灰色エリアおよび赤色エリア内の都市攻撃を禁止します。',start:'2026-08-01'},
    {id:3,title:'攻撃可能な炉レベル差',category:'都市攻撃',body:'自身より炉レベルが4以上低いプレイヤーへの攻撃は禁止します。',start:'2026-08-01'},
    {id:4,title:'移民審査基準',category:'移民',body:'戦力だけでなく活動時間・協調性・過去のトラブル履歴を確認します。',start:'2026-07-20'}
  ],
  minutes:[
    {id:1,title:'2026年7月26日 王国VC会議',date:'2026-07-26',members:'TKN、HWS、xox、AAA 代表者',decisions:['VCミーティングを王城戦後の日曜に定期開催する。','SVSの役割分担を事前に一覧化する。','鯖ルールの改定履歴をポータル上に保存する。'],next:['外交担当：SVSルール英訳','各同盟R5：王城戦参加可能人数の提出']}
  ],
  history:[
    {id:1,date:'2026/07/29',title:'SVS都市攻撃ルール改定',body:'灰色・赤色エリアでの攻撃禁止を明文化。適用開始は8月1日。'},
    {id:2,date:'2026/07/20',title:'移民審査基準を更新',body:'活動時間・協調性・過去のトラブル履歴を確認項目に追加。'},
    {id:3,date:'2026/07/12',title:'季節イベント温存方針',body:'箱主優先、指名枠は最低限タスクのみとする方針を追加。'}
  ]
};
let data = loadData();
let adminUnlocked = false;
function loadData(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(initialData)}catch{return structuredClone(initialData)}}
function saveData(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll()}
function uid(){return Date.now()+Math.floor(Math.random()*1000)}
function esc(v=''){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function fmtDate(v){if(!v)return '未設定';const d=new Date(v+'T00:00:00');return `${d.getMonth()+1}/${d.getDate()}`}
function pillClass(value){return value==='高'?'high':value==='中'?'medium':value==='低'?'low':value==='完了'?'done':value==='対応中'?'warning':'info'}
function go(page){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.dataset.page===page));document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===page || (['history','events','admin'].includes(page)&&b.dataset.go==='more')));document.getElementById('pageTitle').textContent=page==='home'?'王国運営ポータル':document.querySelector(`.page[data-page="${page}"] h2`)?.textContent||'王国運営ポータル';window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function renderNotices(){const html=data.notices.map(n=>`<article class="notice-card ${n.level==='important'?'important':''}"><div class="task-footer" style="margin:0 0 9px;padding:0;border:0"><span class="pill ${n.level==='important'?'important':'info'}">${n.level==='important'?'重要':'お知らせ'}</span><small>${esc(n.date)}</small></div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p>${adminUnlocked?`<button class="delete-button" onclick="removeItem('notices',${n.id})">削除</button>`:''}</article>`).join('');document.getElementById('noticeList').innerHTML=html||empty('お知らせはありません');document.getElementById('dialogNoticeList').innerHTML=html||empty('お知らせはありません')}
function taskCard(t){return `<article class="task-card"><div class="task-footer" style="margin:0 0 8px;padding:0;border:0"><span class="pill ${pillClass(t.priority)}">優先度 ${esc(t.priority)}</span><span class="pill ${pillClass(t.status)}">${esc(t.status)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.note||'備考なし')}</p><div class="task-meta"><span class="pill info">担当 ${esc(t.owner)}</span><span class="pill info">期限 ${fmtDate(t.deadline)}</span></div>${adminUnlocked?`<div class="task-footer"><select onchange="changeTaskStatus(${t.id},this.value)">${['未着手','対応中','確認待ち','完了'].map(s=>`<option ${s===t.status?'selected':''}>${s}</option>`).join('')}</select><button class="delete-button" onclick="removeItem('tasks',${t.id})">削除</button></div>`:''}</article>`}
function renderTasks(){const filter=document.getElementById('taskFilter').value;const list=data.tasks.filter(t=>filter==='all'||t.status===filter);document.getElementById('taskList').innerHTML=list.map(taskCard).join('')||empty('該当するタスクはありません');document.getElementById('priorityTaskList').innerHTML=data.tasks.filter(t=>t.status!=='完了').sort((a,b)=>({高:0,中:1,低:2}[a.priority]-({高:0,中:1,低:2}[b.priority]))).slice(0,3).map(taskCard).join('')||empty('未完了タスクはありません')}
function renderRules(){const filter=document.getElementById('ruleFilter').value;const list=data.rules.filter(r=>filter==='all'||r.category===filter);document.getElementById('ruleList').innerHTML=list.map(r=>`<article class="rule-card"><span class="category">${esc(r.category)}</span><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p><div class="rule-meta"><span class="pill info">適用 ${fmtDate(r.start)}</span></div>${adminUnlocked?`<button class="delete-button" onclick="removeItem('rules',${r.id})">削除</button>`:''}</article>`).join('')||empty('該当するルールはありません')}
function renderMinutes(){document.getElementById('minuteList').innerHTML=data.minutes.map(m=>`<article class="minute-card"><span class="pill info">${fmtDate(m.date)}</span><h3>${esc(m.title)}</h3><p>参加：${esc(m.members||'未記入')}</p><strong>決定事項</strong><ul>${m.decisions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${m.next.length?`<strong>次回までのタスク</strong><ul>${m.next.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${adminUnlocked?`<button class="delete-button" onclick="removeItem('minutes',${m.id})">削除</button>`:''}</article>`).join('')||empty('議事録はありません')}
function renderHistory(){document.getElementById('historyList').innerHTML=data.history.map(h=>`<article><small>${esc(h.date)}</small><h3>${esc(h.title)}</h3><p class="muted">${esc(h.body)}</p></article>`).join('')||empty('履歴はありません')}
function renderStats(){document.getElementById('pendingCount').textContent=data.tasks.filter(t=>t.status!=='完了').length;document.getElementById('workingCount').textContent=data.tasks.filter(t=>t.status==='対応中').length;document.getElementById('ruleCount').textContent=data.rules.length;document.getElementById('minuteCount').textContent=data.minutes.length}
function renderAll(){renderNotices();renderTasks();renderRules();renderMinutes();renderHistory();renderStats()}
function empty(text){return `<div class="empty-state">${esc(text)}</div>`}
window.removeItem=(key,id)=>{if(confirm('削除しますか？')){data[key]=data[key].filter(x=>x.id!==id);saveData()}};
window.changeTaskStatus=(id,status)=>{const t=data.tasks.find(x=>x.id===id);if(t){t.status=status;saveData()}};
document.getElementById('taskFilter').addEventListener('change',renderTasks);document.getElementById('ruleFilter').addEventListener('change',renderRules);
const dialog=document.getElementById('noticeDialog');document.getElementById('openNoticeButton').addEventListener('click',()=>dialog.showModal());document.getElementById('closeNoticeButton').addEventListener('click',()=>dialog.close());
document.getElementById('adminLogin').addEventListener('click',()=>{if(document.getElementById('adminPassword').value==='2580'){adminUnlocked=true;document.getElementById('adminLocked').classList.add('hidden');document.getElementById('adminPanel').classList.remove('hidden');renderAll()}else document.getElementById('loginError').textContent='パスコードが違います。'});
document.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-admin-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('[data-admin-form]').forEach(f=>f.classList.toggle('active',f.dataset.adminForm===b.dataset.adminTab))}));
document.getElementById('taskForm').addEventListener('submit',e=>{e.preventDefault();data.tasks.unshift({id:uid(),title:taskTitleInput.value,owner:taskOwnerInput.value,deadline:taskDeadlineInput.value,priority:taskPriorityInput.value,status:taskStatusInput.value,note:taskNoteInput.value});e.target.reset();saveData();alert('タスクを追加しました')});
document.getElementById('noticeForm').addEventListener('submit',e=>{e.preventDefault();data.notices.unshift({id:uid(),title:noticeTitleInput.value,body:noticeBodyInput.value,level:noticeLevelInput.value,date:new Date().toLocaleDateString('ja-JP')});e.target.reset();saveData();alert('お知らせを追加しました')});
document.getElementById('ruleForm').addEventListener('submit',e=>{e.preventDefault();data.rules.unshift({id:uid(),title:ruleTitleInput.value,category:ruleCategoryInput.value,body:ruleBodyInput.value,start:ruleStartInput.value});data.history.unshift({id:uid(),date:new Date().toLocaleDateString('ja-JP'),title:`${ruleTitleInput.value}を追加`,body:`${ruleCategoryInput.value}ルールとして追加。`});e.target.reset();saveData();alert('ルールを追加しました')});
document.getElementById('minuteForm').addEventListener('submit',e=>{e.preventDefault();data.minutes.unshift({id:uid(),title:minuteTitleInput.value,date:minuteDateInput.value,members:minuteMembersInput.value,decisions:minuteDecisionInput.value.split('\n').filter(Boolean),next:minuteNextInput.value.split('\n').filter(Boolean)});e.target.reset();saveData();alert('議事録を追加しました')});
document.getElementById('resetDataButton').addEventListener('click',()=>{if(confirm('追加・編集した内容をすべて初期状態に戻しますか？')){data=structuredClone(initialData);saveData()}});
renderAll();
