const $=id=>document.getElementById(id);
const names={capacity_aware:'Capacity-aware exact',clip_after_planning:'Clip after planning',quota_greedy:'Quota + greedy'};
let data,current,caseIndex=0,calendar=0,day=0,state=0,budget=4,timer=null,saved='';
function stop(){clearInterval(timer);timer=null;$('play').textContent='Walk through four days';}
function actionOf(method){return current.methods[method].policy.find(x=>x[0]===day&&x[1]===state&&x[2]===budget)[3];}
function render(){
 current=data.rows.find(r=>r.case_id===data.cases[caseIndex].id&&r.calendar===calendar);
 $('days').innerHTML=current.capacity.map((capacity,t)=>`<button type="button" class="day" data-day="${t}" aria-pressed="${day===t}"><span>Day ${t+1}</span><span class="slots" aria-hidden="true">${capacity?'<i class="slot"></i>'.repeat(capacity):'×'}</span><strong>${capacity?capacity+' slots':'Closed'}</strong><small>Quota reference: ${current.quota[t]}</small></button>`).join('');
 $('days').querySelectorAll('button').forEach(b=>b.onclick=()=>{stop();day=+b.dataset.day;render();});
 document.querySelectorAll('#calendars button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.calendar===calendar)));
 $('machines').innerHTML=['A','B','C'].map((name,i)=>`<div class="machine"><span>Machine ${name}</span><button type="button" data-machine="${i}" aria-pressed="${Boolean(state>>i&1)}" aria-label="Machine ${name}, ${state>>i&1?'good':'degraded'}, toggle state">${state>>i&1?'Good':'Degraded'}</button></div>`).join('');
 $('machines').querySelectorAll('button').forEach(b=>b.onclick=()=>{stop();state^=1<<+b.dataset.machine;render();});
 $('budget').value=budget;$('budget-value').textContent=budget;$('state-label').textContent=current.case_id+' · Before day '+(day+1)+' · '+budget+' activations left';
 $('actions').innerHTML=Object.entries(names).map(([method,name])=>{const action=actionOf(method),machines=['A','B','C'].filter((_,i)=>action>>i&1);return `<div class="policy"><span>${name}<small>${action.toString(2).padStart(3,'0')} action mask (CBA)</small></span><strong>${machines.length?'Activate '+machines.join(', '):'No activation'}</strong></div>`;}).join('');
 const cap=current.capacity[day];$('capacity-note').textContent='Daily limit: '+cap+'. All three actions also respect the remaining total budget.';
 const occupancy=current.methods.capacity_aware.occupancy[day].states.find(x=>x.state===state&&x.budget===budget);
 $('reachability').textContent=occupancy?'This state has '+(100*occupancy.probability).toFixed(3)+'% probability before this day under the exact policy from the recorded start.':'This test state is unreachable under the exact policy from the recorded start. Its table entry is still defined.';
 $('reward-chart').innerHTML=Object.entries(names).map(([method,name])=>{const value=current.methods[method].expected_reward;return `<div class="bar-row"><div class="bar-label"><span>${name}</span><strong>${value.toFixed(6)}</strong></div><div class="bar"><span style="width:${value/12*100}%"></span></div></div>`;}).join('');
 $('reward-chart').setAttribute('aria-label','Expected total rewards from recorded start: '+Object.entries(names).map(([k,n])=>n+' '+current.methods[k].expected_reward.toFixed(6)).join('; ')+'. Axis zero to12 good-state steps.');
 $('transitions').innerHTML=data.cases[caseIndex].passive.map((q,i)=>`<tr><td>${['A','B','C'][i]}</td><td>${q[0]/20}</td><td>${q[1]/20}</td><td>1</td></tr>`).join('');$('export-status').textContent='';
}
function reset(){stop();day=0;state=data.cases[caseIndex].initial;budget=4;render();}
async function load(){
 $('loading').hidden=false;$('error').hidden=true;$('app').hidden=true;
 try{const response=await fetch('data.json');if(!response.ok)throw Error(response.status);data=await response.json();if(data.cases.length!==24||data.rows.length!==72)throw Error('Invalid evidence');
 $('case').innerHTML=data.cases.map((c,i)=>`<option value="${i}">${c.id} · seed ${c.seed}</option>`).join('');
 $('all-results').innerHTML=data.rows.map(r=>`<tr><td>${r.case_id}</td><td>${r.calendar+1}</td>${Object.keys(names).map(k=>'<td>'+r.methods[k].expected_reward.toFixed(6)+'</td>').join('')}</tr>`).join('');$('app').hidden=false;reset();
 }catch{$('error').hidden=false;}finally{$('loading').hidden=true;}
}
['Every day open','Day 1 closed','Day 2 closed'].forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.calendar=i;b.onclick=()=>{calendar=i;reset();};$('calendars').append(b);});
$('case').onchange=()=>{caseIndex=+$('case').value;reset();};$('budget').oninput=()=>{stop();budget=+$('budget').value;render();};$('initial').onclick=reset;
$('next').onclick=()=>{stop();day=(day+1)%4;render();};$('play').onclick=()=>{if(timer){stop();return;}day=0;render();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;$('play').textContent='Stop walkthrough';timer=setInterval(()=>{day++;render();if(day===3)stop();},800);};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});new IntersectionObserver(e=>{if(!e[0].isIntersecting)stop();}).observe($('desk'));
try{saved=localStorage.getItem('shift-budget-note')||'';}catch{}$('note').value=saved;
$('note-form').onsubmit=e=>{e.preventDefault();try{localStorage.setItem('shift-budget-note',$('note').value);saved=$('note').value;$('note-status').textContent='Saved in this browser.';}catch{$('note-status').textContent='Storage unavailable. Copy your note before leaving.';}};
$('cancel').onclick=()=>{$('note').value=saved;$('note-status').textContent='Unsaved changes discarded.';};
$('export').onclick=()=>{const receipt={schema:'shift-budget-v1',source:'https://storage.googleapis.com/gweb-research2023-media/pubtools/6926.pdf',scope:'Authored tiny maintenance model, not clinical or workplace advice',case:data.cases[caseIndex],calendar:current.capacity,inspection:{day:day+1,state,budget,actions:Object.fromEntries(Object.keys(names).map(k=>[k,actionOf(k)]))},recorded_start_rewards:Object.fromEntries(Object.keys(names).map(k=>[k,current.methods[k].expected_reward])),saved_note:saved};const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='shift-budget-'+current.case_id+'-'+(calendar+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('export-status').textContent='Receipt download requested with the selected policy state and saved note.';};
$('theme').onclick=()=>{document.body.classList.toggle('dark');$('theme').textContent=document.body.classList.contains('dark')?'Light view':'Dark view';};$('font').onclick=()=>{const large=document.body.style.getPropertyValue('--body');document.body.style.setProperty('--body',large?'':'1.2rem');$('font').textContent=large?'Larger text':'Standard text';};$('retry').onclick=load;load();
