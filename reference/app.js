const $=id=>document.getElementById(id),key='along.family.1',equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let saved=null,invalid=false;
try{
 let data=JSON.parse(localStorage.getItem(key));
 if(Array.isArray(data)&&data.length&&new Set(data.map(p=>p[0])).size===data.length&&data.every(([id,t])=>home(id)&&Number.isInteger(t))&&!schedule(data).errors)saved=data;
}catch{}
let plan=saved||DAY.plan,active=plan[0][0],stack=[],drag=null,timer;
function note(s){
 clearTimeout(timer);$('note').textContent=s;timer=setTimeout(()=>$('note').textContent='',3800);
}
function change(next,id=active){
 if(!equal(plan,next)){stack.push([plan,active]);plan=next}
 active=plan.some(p=>p[0]===id)?id:plan[0]?.[0];render();
}
function select(id,scroll=false){
 active=id;
 for(let el of document.querySelectorAll('.card'))el.classList.toggle('active',el.dataset.id===id);
 $('map').innerHTML=chart(schedule(plan).rows,active);
 if(scroll)document.querySelector('.active')?.scrollIntoView({block:'nearest'});
}
function render(){
 invalid=false;
 const {rows,drive,end,errors}=schedule(plan);
 $('undo').disabled=!stack.length;$('restore').disabled=!saved;
 $('status').textContent=!rows.length?'未安排':errors?errors+' 站冲突':equal(plan,saved)?'已确认':'全程可达';
 $('status').className=errors?'bad':'';
 $('stats').innerHTML=[['看房套数',rows.length+' 套'],['累计路程',drive+' 分钟'],['预计结束',rows.length?time(end):'—']].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 $('list').innerHTML=rows.map((r,i)=>{
 const label=r.issues.join(' · ')||(r.gap?'余 '+r.gap+' 分钟':'准时');
 return `<div class="leg">${i?'<span>↳ 行车 '+r.leg+' 分钟</span><span>'+time(r.arrive)+' 可达</span>':'<span>首站　'+time(r.arrive)+' 可达</span>'}<b class="${r.issues.length?'bad':''}">${label}</b></div>
 <article tabindex="0" draggable="true" class="card" data-id="${r.id}" data-i="${i}">
 <div class="num">${i+1}</div>${portrait(r.id)}
 <div class="prop"><h3>${r.name}</h3><span>${r.zone} · ${r.rooms}室 ${r.area}㎡ · ${r.price}万</span><div class="details">开放 ${time(r.open)}–${time(r.close)} · 通勤${r.commute}分</div>
 <small>${time(r.start)} – ${time(r.end)} 看房</small></div>
 <form class="slot" novalidate><label for="t${r.id}">约看时间</label><input type="text" maxlength="5" placeholder="HH:mm" id="t${r.id}" aria-label="${r.name}约看时间" value="${time(r.book)}"><span>${r.len} 分钟</span></form>
 <div class="controls">${[['上移','↑',!i],['下移','↓',i===rows.length-1],['移除','×',false]].map(([k,v,d])=>'<button data-act="'+k+'" title="'+k+'" aria-label="'+k+r.name+'" '+(d?'disabled':'')+'>'+v+'</button>').join('')}</div></article>`
 }).join('')||'<div class="empty">从备选房源加入第一套房</div>';
 select(active);
 for(const c of document.querySelectorAll('.card')){
  const i=+c.dataset.i,id=c.dataset.id,input=c.querySelector('input');
  c.onclick=e=>{
   const action=e.target.dataset.act;
   if(action){
    if(action==='移除')return change(plan.filter(p=>p[0]!==id));
    change(move(plan,i,i+(action==='上移'?-1:1)),id);document.querySelector('.active').focus();
   }else select(id);
  };
  c.onkeydown=e=>{if(e.target===c&&e.key==='Enter')select(id)};
  function edit(){
   invalid=false;
   if(/^([01]\d|2[0-3])[0-5]\d$/.test(input.value))input.value=input.value.slice(0,2)+':'+input.value.slice(2);
   if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.value)){invalid=true;note('请输入有效约看时间，已恢复原值');input.value=time(plan[i][1]);return}
   const [h,m]=input.value.split(':').map(Number);
   if(h*60+m===plan[i][1])return;
   change(plan.map(p=>p[0]===id?[id,h*60+m]:p),id);
  }
  input.onfocus=()=>input.select();input.onchange=edit;c.querySelector('form').onsubmit=e=>{e.preventDefault();edit()};
  c.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',id)};
  c.ondragover=e=>{e.preventDefault();c.classList.add('over')};
  c.ondragend=()=>{drag=null;document.querySelectorAll('.over').forEach(a=>a.classList.remove('over'))};
  c.ondragleave=()=>c.classList.remove('over');
  c.ondrop=e=>{e.preventDefault();if(drag!==null)change(move(plan,drag,i),plan[drag][0]);drag=null};
 }
}
$('map').onclick=e=>{let p=e.target.closest('[data-pin]');if(p)select(p.dataset.pin,true)};
$('map').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('map').onclick(e)}};
$('undo').onclick=()=>{if(stack.length){[plan,active]=stack.pop();render();note('已撤销上一步')}};
$('reset').onclick=()=>change(DAY.plan,'A');
$('restore').onclick=()=>change(saved,saved[0][0]);
$('opt').onclick=()=>{
 const next=best(plan);
 if(next){change(next);note('已按最短总车程重新安排约看时间')}
 else note(plan.length?'无法全部排入，请减少房源':'请先加入房源');
};
$('save').onclick=()=>{
 if(invalid){invalid=false;return note('时间输入有误，已还原。请核对后重新确认')}
 if(!plan.length||schedule(plan).errors)return note('请先安排房源并解决全部冲突');
 try{localStorage.setItem(key,JSON.stringify(plan));saved=plan;render();note('日程已确认，刷新后自动恢复')}
 catch{note('本机无法保存，请检查浏览器存储权限')}
};
function options(){
 const zone=$('zone').value,limit=+$('limit').value;
 $('options').innerHTML=homes.filter(h=>(zone==='全部'||zone===h[2])&&h[6]<=limit).map(([id,n,z,b,a,p,m,o,end])=>{
  let has=plan.some(q=>q[0]===id);
  return `<div class="option">${portrait(id)}<div><h3>${n}</h3>${z} · ${b}室 ${a}㎡ · ${p}万<br>通勤${m}分 · ${time(o)}–${time(end)}</div><button data-add="${id}" ${has?'disabled':''}>${has?'已加入':'加入'}</button></div>`;
 }).join('')||'<div class="empty">没有符合条件的房源</div>';
}
$('options').onclick=e=>{
 const id=e.target.dataset.add;
 if(id&&!plan.some(p=>p[0]===id)){
  change([...plan,[id,home(id)[7]]],id);$('pool').close();select(id,true);
 }
};
$('zone').onchange=$('limit').onchange=options;
$('add').onclick=()=>{options();$('pool').showModal()};
$('close').onclick=()=>$('pool').close();
render();
