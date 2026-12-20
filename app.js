'use strict';
/* منصة تحليل مؤشرات القياس المعمق — جميع الحقوق محفوظة ١٤٤٨هـ عبدالله خالد العتيبي */
(function(){
const KEY='deepAssess.v1';
const GRADES={g3:'الصف الثالث الابتدائي',g6:'الصف السادس الابتدائي',m3:'الصف الثالث المتوسط'};
const SUBJ_ALL=['الرياضيات','القراءة','العلوم'];
const C={navy:'#0a1f44',navy2:'#1d4690',gold:'#c9a227',ok:'#1f8a5b',mid:'#d18f00',bad:'#c0392b',gray:'#8a94a6'};
const LV=['غائب','متقن','قريب من الإتقان','غير متقن'];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const nf=(n,d)=>n==null||isNaN(n)?'—':Number(n).toLocaleString('ar-SA',{maximumFractionDigits:d==null?1:d,minimumFractionDigits:0});
const pc=n=>n==null||isNaN(n)?'—':nf(n,1)+'٪';
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2800);}

function blankSubj(){return{indicators:[],students:[],demo:false,plan:{}};}
function defState(){return{info:{school:'',schoolId:'',edu:'',test:'القياس المعمق الأول',year:'١٤٤٨هـ',term:'الفصل الدراسي الأول',principal:'',preparer:'',otherGrade:''},grade:'g3',settings:{high:80,mid:50,focus:20,absent:'exclude'},subjects:{},current:'الرياضيات',cls:'',ui:{planScope:'below'}};}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||!S.info){S=defState();initGrade(S.grade);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('تعذر الحفظ على الجهاز، المساحة ممتلئة')}}
function subjList(){const base=S.grade==='g3'?['الرياضيات','القراءة']:SUBJ_ALL.slice();Object.keys(S.subjects||{}).forEach(s=>{const d=S.subjects[s];if(!base.includes(s)&&d&&d.students&&d.students.length)base.push(s)});return base;}
function gradeName(){return S.grade==='other'?(S.info.otherGrade||'صف آخر'):GRADES[S.grade];}
function bank(sub){const b=(window.BANKS||{})[S.grade];return b&&b[sub]?b[sub]:[];}
function fromBank(sub){return bank(sub).map((x,i)=>({q:'س'+(i+1),name:x.name,domain:x.domain,max:Number(x.max)||1,text:x.text||x.outcome||''}));}
function initGrade(g){S.grade=g;S.subjects={};subjList().forEach(s=>{S.subjects[s]=blankSubj();S.subjects[s].indicators=fromBank(s)});if(!S.subjects[S.current])S.current=subjList()[0];S.cls='';}
function cur(){if(!S.subjects[S.current]){S.subjects[S.current]=blankSubj();}return S.subjects[S.current];}

/* ===== المستويات ===== */
function lvl(p){const st=S.settings;if(p==null||isNaN(p))return 0;return p>=st.high?1:p>=st.mid?2:3;}
function lvColor(l){return[C.gray,C.ok,C.mid,C.bad][l];}
function pill(l){return '<span class="pill L'+l+'">'+LV[l]+'</span>';}
function bar(p){const l=lvl(p);return '<div class="bar"><i style="width:'+Math.max(0,Math.min(100,p||0))+'%;background:'+lvColor(l)+'"></i></div>';}

/* ===== التحليل ===== */
function analyze(sub,clsF){
 const d=S.subjects[sub];if(!d)return null;
 const inds=d.indicators.filter(x=>String(x.name||'').trim());
 const idx=d.indicators.map((x,i)=>String(x.name||'').trim()?i:-1).filter(i=>i>=0);
 const maxTotal=idx.reduce((a,i)=>a+(Number(d.indicators[i].max)||0),0);
 const zero=S.settings.absent==='zero';
 // المؤشرات الفريدة
 const uMap=new Map();idx.forEach(i=>{const x=d.indicators[i];const k=String(x.name).trim();if(!uMap.has(k))uMap.set(k,{name:k,domain:x.domain||'غير محدد',text:x.text||'',qs:[],max:0});const u=uMap.get(k);u.qs.push(i);u.max+=Number(x.max)||0;});
 const uniq=[...uMap.values()];
 let emptyCells=0,over=0;
 const all=d.students.map(s=>{
  const sc=idx.map(i=>s.scores[i]);
  const filled=sc.filter(v=>v!=null&&v!=='').length;
  let status=s.status==='غائب'?'غائب':(filled===0?'غير مرصود':'حاضر');
  let total=null,p=null;
  if(status==='حاضر'){total=0;idx.forEach(i=>{let v=s.scores[i];if(v==null||v===''){emptyCells++;v=0}const m=Number(d.indicators[i].max)||0;if(v>m){over++;v=m}total+=v});p=maxTotal?total/maxTotal*100:null;}
  else if(zero&&status==='غائب'){total=0;p=0;}
  const per=uniq.map(u=>{if(status!=='حاضر')return zero&&status==='غائب'?0:null;let t=0;u.qs.forEach(i=>{let v=Number(s.scores[i])||0;const m=Number(d.indicators[i].max)||0;t+=Math.min(v,m)});return u.max?t/u.max*100:null;});
  return{...s,cls:s.cls||'بدون فصل',status,total,p,level:status==='حاضر'||(zero&&status==='غائب')?lvl(p):0,per};
 });
 const classes=[...new Set(all.map(s=>s.cls))].sort((a,b)=>a.localeCompare(b,'ar',{numeric:true}));
 const st=clsF?all.filter(s=>s.cls===clsF):all;
 const counted=st.filter(s=>s.p!=null);
 const avg=counted.length?counted.reduce((a,s)=>a+s.p,0)/counted.length:null;
 const indStats=uniq.map((u,k)=>{const v=counted.map(s=>s.per[k]).filter(x=>x!=null);const m=v.length?v.reduce((a,b)=>a+b,0)/v.length:null;return{...u,k,p:m,n:v.length,mastered:v.filter(x=>x>=S.settings.high).length,notM:v.filter(x=>x<S.settings.mid).length,level:lvl(m)}});
 const ranked=indStats.filter(x=>x.p!=null).slice().sort((a,b)=>b.p-a.p);
 const doms=new Map();indStats.forEach(x=>{if(x.p==null)return;if(!doms.has(x.domain))doms.set(x.domain,{name:x.domain,sum:0,w:0,n:0});const o=doms.get(x.domain);o.sum+=x.p*x.max;o.w+=x.max;o.n++;});
 const domStats=[...doms.values()].map(o=>({name:o.name,p:o.w?o.sum/o.w:null,n:o.n}));
 const levels=[0,0,0,0];st.forEach(s=>levels[s.level]++);
 const focus=counted.filter(s=>s.p<=S.settings.focus).length;
 const clsStats=classes.map(c=>{const a=all.filter(s=>s.cls===c),cc=a.filter(s=>s.p!=null);const L=[0,0,0,0];a.forEach(s=>L[s.level]++);const per=uniq.map((u,k)=>{const v=cc.map(s=>s.per[k]).filter(x=>x!=null);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null});let lo=null;per.forEach((p,k)=>{if(p!=null&&(lo==null||p<per[lo]))lo=k});return{name:c,n:a.length,present:a.filter(s=>s.status==='حاضر').length,avg:cc.length?cc.reduce((x,s)=>x+s.p,0)/cc.length:null,L,per,low:lo==null?'—':uniq[lo].name,focus:cc.filter(s=>s.p<=S.settings.focus).length}});
 return{sub,inds,uniq,maxTotal,all,st,counted,avg,indStats,ranked,domStats,levels,focus,classes,clsStats,emptyCells,over,
  n:st.length,present:st.filter(s=>s.status==='حاضر').length,absent:st.filter(s=>s.status==='غائب').length,unrec:st.filter(s=>s.status==='غير مرصود').length};
}
function studentFeedback(A,s){if(s.status!=='حاضر')return{best:'—',need:'—',weak:[]};let b=-1,w=-1;s.per.forEach((p,k)=>{if(p==null)return;if(b<0||p>s.per[b])b=k;if(w<0||p<s.per[w])w=k;});const weak=s.per.map((p,k)=>p!=null&&p<S.settings.mid?A.uniq[k].name:null).filter(Boolean);return{best:b>=0?A.uniq[b].name:'—',need:s.p>=100?'أتقن جميع المؤشرات':(w>=0?A.uniq[w].name:'—'),weak};}

/* ===== اقتراحات علاجية عامة ===== */
const REM=[
 [/الأعداد|العمليات/,'استخدام المحسوسات ونماذج القيمة المنزلية وخط الأعداد، ثم الانتقال التدريجي إلى التمثيل الرمزي مع تدريبات قصيرة يومية.'],
 [/الجبر|التحليل/,'تمثيل الأنماط والعلاقات بالجداول والرسوم، والتدرج من الأمثلة المحسوسة إلى التعميم، مع مسائل حياتية قصيرة.'],
 [/الهندسة|القياس/,'أنشطة عملية بالأشكال وأدوات القياس الحقيقية، ورسم وتصنيف ومقارنة الأشكال، وربطها بأمثلة من البيئة.'],
 [/الإحصاء|الاحتمال/,'جمع بيانات من بيئة الصف وتنظيمها وتمثيلها، ثم قراءة التمثيلات وتفسيرها والإجابة عن أسئلة حولها.'],
 [/المفردات|الدلالات/,'بطاقات المفردات وخرائط المعنى للمرادف والضد، وتوظيف الكلمات في جمل وسياقات قرائية متنوعة.'],
 [/الفهم|القرائي|القراءة/,'تطبيق استراتيجيات ما قبل القراءة وأثناءها وبعدها، وأسئلة متدرجة بمستويات الفهم الحرفي والاستنتاجي والناقد.'],
 [/الفيزيائية|الطاقة|المادة/,'تجارب عملية مبسطة وعروض توضيحية، وربط المفاهيم بمواقف من الحياة اليومية.'],
 [/الأرض|الفضاء/,'نماذج وصور ومقاطع توضيحية، ومنظمات تخطيطية لتتبع الظواهر وأسبابها ونتائجها.'],
 [/الحياة|الأحياء/,'منظمات تخطيطية للمقارنة والتصنيف، ونماذج ومخططات لتوضيح التراكيب والوظائف.']
];
function suggest(dom){for(const[r,t]of REM)if(r.test(dom||''))return t+' مع تدريب الطلاب على نمط أسئلة القياس المعمق، وإعادة قياس المؤشر بعد التنفيذ.';return 'حصة علاجية مركزة للمؤشر مع أوراق عمل متدرجة، وتدريب على نمط أسئلة القياس المعمق، وإعادة قياس المؤشر بعد التنفيذ.';}
function planItems(A,scope){scope=scope||S.ui.planScope||'below';const r=A.ranked.slice().reverse();let list=scope==='below'?r.filter(x=>x.p<S.settings.high):r.slice(0,Number(scope));if(scope==='below'&&!list.length)list=r.slice(0,3);return list;}
function planRec(sub,name,dom){const d=S.subjects[sub];d.plan=d.plan||{};if(!d.plan[name])d.plan[name]={action:suggest(dom),owner:'معلم '+(sub==='القراءة'?'لغتي':sub==='الرياضيات'?'الرياضيات':'العلوم'),time:'أسبوعان',status:'لم يبدأ'};return d.plan[name];}

/* ===== العرض ===== */
let view='home';const charts={};
function kill(id){if(charts[id]){charts[id].destroy();delete charts[id];}}
Chart.defaults.font.family="'Tajawal',sans-serif";Chart.defaults.font.size=13;Chart.defaults.color='#14223b';
function wrap(t,n){t=String(t);if(t.length<=n)return t;const w=t.split(' ');const out=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>n){if(l)out.push(l);l=x}else l=(l+' '+x).trim()});if(l)out.push(l);return out;}
function barChart(id,labels,data,opt){kill(id);const el=document.getElementById(id);if(!el)return;opt=opt||{};const horiz=opt.horiz;
 const cols=data.map(p=>opt.colors?opt.colors:lvColor(lvl(p)));
 if(horiz){el.parentElement.style.height=Math.max(300,labels.length*44+60)+'px';}
 charts[id]=new Chart(el,{type:'bar',data:{labels:labels.map(l=>wrap(l,horiz?(innerWidth<640?26:60):18)),datasets:[{data:data.map(v=>v==null?0:Math.round(v*10)/10),backgroundColor:cols,borderRadius:8,maxBarThickness:46}]},
 options:{indexAxis:horiz?'y':'x',maintainAspectRatio:false,animation:opt.anim===false?false:{duration:600},locale:'ar-SA',plugins:{legend:{display:false},tooltip:{rtl:true,callbacks:{label:c=>' '+pc(c.raw)}}},
 scales:{[horiz?'x':'y']:{min:0,max:100,reverse:!!horiz,ticks:{callback:v=>nf(v)+'٪'},grid:{color:'#e3eaf4'}},[horiz?'y':'x']:{position:horiz?'right':'bottom',ticks:{font:{size:horiz?12.5:13,weight:'600'},autoSkip:false},grid:{display:false},reverse:!horiz}}}});}
function doughnut(id,levels,anim){kill(id);const el=document.getElementById(id);if(!el)return;const lab=['متقن','قريب من الإتقان','غير متقن','غائب أو غير مرصود'];const dt=[levels[1],levels[2],levels[3],levels[0]];
 charts[id]=new Chart(el,{type:'doughnut',data:{labels:lab,datasets:[{data:dt,backgroundColor:[C.ok,C.mid,C.bad,C.gray],borderColor:'#fff',borderWidth:3}]},options:{maintainAspectRatio:false,animation:anim===false?false:{duration:600},cutout:'58%',plugins:{legend:{position:'bottom',rtl:true,labels:{boxWidth:14,padding:14,font:{size:13,weight:'700'}}},tooltip:{rtl:true,callbacks:{label:c=>' '+c.label+': '+nf(c.raw,0)}}}}});}

function renderCtx(){const on=['inds','data','ana','stu','cls','plan'].includes(view);$('#ctx').classList.toggle('on',on);
 $('#subjChips').innerHTML=subjList().map(s=>{const n=(S.subjects[s]||{students:[]}).students.length;return '<button class="chip'+(s===S.current?' on':'')+'" data-s="'+s+'">'+s+'<span class="n">'+(n?nf(n,0)+' طالب':'')+'</span></button>'}).join('');
 const A=analyze(S.current);const cl=A?A.classes:[];if(S.cls&&!cl.includes(S.cls))S.cls='';
 $('#clsFilter').innerHTML='<option value="">جميع الفصول</option>'+cl.map(c=>'<option'+(c===S.cls?' selected':'')+'>'+esc(c)+'</option>').join('');
 $('#clsFilter').parentElement.classList.toggle('hidden',['inds','data','cls','plan'].includes(view));
 const ib=$('#impBar'),ii=S.importInfo;ib.classList.toggle('on',!!ii&&view!=='home');if(ii)ib.innerHTML='✅ تم استيراد ملف تحليل المؤشرات تلقائيًا: '+ii.summary.map(x=>x.sub+' ('+nf(x.n,0)+' طالب، '+nf(x.q,0)+' سؤال، '+nf(x.u,0)+' مؤشر)').join('، ')+(ii.grades.length?' — '+esc(ii.grades.join('، ')):'')+'<br><span style="font-weight:500">اعتُمدت مؤشرات الملف نفسه ومجالاته.</span>';
 $('#demoBar').classList.toggle('on',view==='sum'||view==='rep'?subjList().some(s=>S.subjects[s]&&S.subjects[s].demo):!!cur().demo);
 $('#hdrSchool').textContent=(S.info.school?S.info.school+' — ':'')+gradeName();}

function renderHome(){$('#grade').value=S.grade;$('#otherGradeBox').classList.toggle('hidden',S.grade!=='other');$('#otherGrade').value=S.info.otherGrade||'';
 $$('[data-i]').forEach(e=>e.value=S.info[e.dataset.i]||'');const st=S.settings;$('#sHigh').value=st.high;$('#sMid').value=st.mid;$('#sFocus').value=st.focus;$('#sAbsent').value=st.absent;
 $('#levelsNote').innerHTML='<span class="sw" style="background:'+C.ok+'"></span>متقن: '+nf(st.high)+'٪ فأكثر &nbsp; <span class="sw" style="background:'+C.mid+'"></span>قريب من الإتقان: من '+nf(st.mid)+'٪ إلى أقل من '+nf(st.high)+'٪ &nbsp; <span class="sw" style="background:'+C.bad+'"></span>غير متقن: أقل من '+nf(st.mid)+'٪ &nbsp;—&nbsp; ويُعد الطالب بحاجة لدعم مكثف إذا كانت نسبته '+nf(st.focus)+'٪ فأقل.';}

function renderInds(){const d=cur();$('#indBody').innerHTML=d.indicators.map((x,i)=>'<tr><td>'+nf(i+1,0)+'</td><td><input type="text" data-k="q" data-r="'+i+'" value="'+esc(x.q)+'" style="width:80px"></td><td><textarea data-k="name" data-r="'+i+'" rows="2">'+esc(x.name)+'</textarea></td><td><input type="text" data-k="domain" data-r="'+i+'" value="'+esc(x.domain)+'" list="domList"></td><td><input type="number" min="0" step="0.5" data-k="max" data-r="'+i+'" value="'+esc(x.max)+'" style="width:80px"></td><td><textarea data-k="text" data-r="'+i+'" rows="2">'+esc(x.text)+'</textarea></td><td><button class="btn red sm" data-del="'+i+'">حذف</button></td></tr>').join('')||'<tr><td colspan="7" class="muted">لا توجد مؤشرات بعد. أضف الأسئلة أو استعد مؤشرات الصف الافتراضية أو ابنها من عناوين ملف الدرجات.</td></tr>';
 const doms=[...new Set(d.indicators.map(x=>x.domain).filter(Boolean))];let dl=document.getElementById('domList');if(!dl){dl=document.createElement('datalist');dl.id='domList';document.body.appendChild(dl)}dl.innerHTML=doms.map(x=>'<option value="'+esc(x)+'">').join('');
 const u=new Set(d.indicators.map(x=>String(x.name||'').trim()).filter(Boolean));const mx=d.indicators.reduce((a,x)=>a+(Number(x.max)||0),0);
 $('#indSum').textContent='عدد الأسئلة: '+nf(d.indicators.length,0)+' — عدد المؤشرات الفريدة: '+nf(u.size,0)+' — مجموع الدرجات: '+nf(mx)+(bank(S.current).length?'':' — لا توجد مؤشرات افتراضية لهذه المادة في هذا الصف، أدخلها يدويًا أو من ملف الدرجات.');}

function renderData(){const d=cur();const A=analyze(S.current);
 if(!d.students.length){$('#dataInfo').innerHTML='<p class="muted">لم تُرصد درجات لمادة '+S.current+' بعد.</p>';$('#dataTable').innerHTML='';return;}
 let w='';if(A.emptyCells)w+='<div class="warn">يوجد '+nf(A.emptyCells,0)+' خلية فارغة لطلاب حاضرين، واحتُسبت صفرًا. راجعها في ملفك إن لزم.</div>';if(A.over)w+='<div class="warn">يوجد '+nf(A.over,0)+' درجة أعلى من الدرجة القصوى للسؤال، واعتُمدت الدرجة القصوى بدلًا منها.</div>';if(A.unrec)w+='<div class="warn">'+nf(A.unrec,0)+' طالب بلا أي درجة، وعوملوا كغير مرصودين ولم يدخلوا في المتوسطات.</div>';(d.notes||[]).forEach(n=>w+='<div class="warn">'+esc(n)+'</div>');
 $('#dataInfo').innerHTML='<div class="okmsg">تم رصد '+nf(d.students.length,0)+' طالب في '+nf(A.classes.length,0)+(A.classes.length>2&&A.classes.length<11?' فصول':' فصل')+'، منهم '+nf(A.present,0)+' حاضر و'+nf(A.absent,0)+' غائب.</div>'+w;
 const show=d.students.slice(0,400);
 $('#dataTable').innerHTML='<table><thead><tr><th>م</th><th>رقم الطالب</th><th>اسم الطالب</th><th>الفصل</th><th>الحالة</th>'+d.indicators.map(x=>'<th title="'+esc(x.name)+'">'+esc(x.q||'')+'</th>').join('')+'</tr></thead><tbody>'+show.map((s,i)=>'<tr><td>'+nf(i+1,0)+'</td><td>'+esc(s.id||'')+'</td><td>'+esc(s.name)+'</td><td>'+esc(s.cls||'')+'</td><td>'+esc(s.status||'حاضر')+'</td>'+d.indicators.map((x,j)=>{const v=s.scores[j];return '<td>'+(v==null||v===''?'<span class="muted">·</span>':nf(v,2))+'</td>'}).join('')+'</tr>').join('')+'</tbody></table>';}

function emptyMsg(){return '<div class="card"><h2>لا توجد بيانات للتحليل</h2><p class="muted">ارفع ملف درجات مادة '+S.current+' أو جرّب البيانات التجريبية.</p><div class="row"><button class="btn" data-go="data">📥 رصد الدرجات</button></div></div>';}
function renderAna(){const A=analyze(S.current,S.cls);const has=A&&A.counted.length;$('#anaEmpty').innerHTML=has?'':emptyMsg();$('#anaBody').classList.toggle('hidden',!has);if(!has)return;
 const k=(c,v,t)=>'<div class="kpi '+c+'"><b>'+v+'</b><span>'+t+'</span></div>';
 $('#kpis').innerHTML=k('',nf(A.n,0),'الطلاب')+k('',nf(A.present,0),'الحاضرون')+k('',nf(A.absent,0),'الغائبون')+k('',pc(A.avg),'متوسط الإتقان')+k('ok',nf(A.levels[1],0),'متقن')+k('mid',nf(A.levels[2],0),'قريب من الإتقان')+k('bad',nf(A.levels[3],0),'غير متقن')+k('bad',nf(A.focus,0),'بحاجة لدعم مكثف')+(A.unrec?k('',nf(A.unrec,0),'غير مرصودين'):'');
 const lc=x=>'<div class="lc"><div><div class="t">'+esc(x.name)+'</div><div class="muted">'+esc(x.domain)+'</div></div><div style="text-align:left;min-width:110px">'+pill(x.level)+'<div style="font-weight:800;margin-top:3px">'+pc(x.p)+'</div></div></div>';
 $('#topInds').innerHTML=A.ranked.slice(0,3).map(lc).join('');$('#lowInds').innerHTML=A.ranked.slice().reverse().slice(0,3).map(lc).join('');
 barChart('chInd',A.indStats.map(x=>x.name),A.indStats.map(x=>x.p),{horiz:true});
 $('#legendNote').innerHTML='<span class="sw" style="background:'+C.ok+'"></span>متقن &nbsp; <span class="sw" style="background:'+C.mid+'"></span>قريب من الإتقان &nbsp; <span class="sw" style="background:'+C.bad+'"></span>غير متقن';
 doughnut('chLvl',A.levels);barChart('chDom',A.domStats.map(x=>x.name),A.domStats.map(x=>x.p));
 const rk=new Map(A.ranked.map((x,i)=>[x.k,i+1]));
 $('#indTable').innerHTML='<table><thead><tr><th>م</th><th>المؤشر</th><th>المجال</th><th>الأسئلة</th><th>نسبة الإتقان</th><th></th><th>المستوى</th><th>المتقنون</th><th>غير المتقنين</th><th>الترتيب</th></tr></thead><tbody>'+A.indStats.map((x,i)=>'<tr><td>'+nf(i+1,0)+'</td><td><b>'+esc(x.name)+'</b>'+(x.text?'<div class="muted">'+esc(x.text)+'</div>':'')+'</td><td>'+esc(x.domain)+'</td><td>'+nf(x.qs.length,0)+'</td><td><b>'+pc(x.p)+'</b></td><td>'+bar(x.p)+'</td><td>'+pill(x.level)+'</td><td>'+nf(x.mastered,0)+'</td><td>'+nf(x.notM,0)+'</td><td>'+(rk.get(x.k)?nf(rk.get(x.k),0):'—')+'</td></tr>').join('')+'</tbody></table>';}

function renderStu(){const A=analyze(S.current,S.cls);if(!A||!A.all.length){$('#stuTable').innerHTML=emptyMsg();return;}
 const q=$('#stuSearch').value.trim(),lv=$('#stuLvl').value,so=$('#stuSort').value;
 let L=A.st.filter(s=>(!q||String(s.name).includes(q)||String(s.id||'').includes(q))&&(lv===''||(lv==='f'?(s.p!=null&&s.p<=S.settings.focus):String(s.level)===lv)));
 L.sort(so==='name'?(a,b)=>String(a.name).localeCompare(b.name,'ar'):(a,b)=>((so==='asc'?1:-1)*((a.p==null?-1:a.p)-(b.p==null?-1:b.p))));
 $('#stuTable').innerHTML='<table><thead><tr><th>م</th><th>اسم الطالب</th><th>الفصل</th><th>الدرجة</th><th>النسبة</th><th>المستوى</th><th>أبرز مؤشر قوة</th><th>أولوية الدعم</th><th>مؤشرات غير متقنة</th></tr></thead><tbody>'+L.map((s,i)=>{const f=studentFeedback(A,s);return '<tr><td>'+nf(i+1,0)+'</td><td><a href="#" data-stu="'+A.all.indexOf(s)+'" style="color:#13306b;font-weight:800;text-decoration:none">'+esc(s.name)+'</a>'+(s.p!=null&&s.p<=S.settings.focus?' <span class="pill L3">دعم مكثف</span>':'')+'</td><td>'+esc(s.cls)+'</td><td>'+(s.total==null?'—':nf(s.total,2)+' من '+nf(A.maxTotal,2))+'</td><td><b>'+pc(s.p)+'</b></td><td>'+(s.status==='حاضر'||s.p!=null?pill(s.level):'<span class="pill L0">'+s.status+'</span>')+'</td><td>'+esc(f.best)+'</td><td>'+esc(f.need)+'</td><td>'+nf(f.weak.length,0)+'</td></tr><tr class="details hidden" id="sd'+A.all.indexOf(s)+'"><td colspan="9"><div class="mini">'+A.uniq.map((u,k)=>'<span style="border-right:4px solid '+lvColor(lvl(s.per[k]))+'">'+esc(u.name)+': <b>'+pc(s.per[k])+'</b></span>').join('')+'</div></td></tr>'}).join('')+'</tbody></table>'+(L.length?'':'<p class="muted" style="padding:10px">لا يوجد طلاب مطابقون.</p>');}

function heatColor(p){if(p==null)return '#b9c2cf';const l=lvl(p);return lvColor(l);}
function renderCls(){const A=analyze(S.current);if(!A||!A.counted.length){$('#clsTable').innerHTML=emptyMsg();$('#heat').innerHTML='';kill('chCls');return;}
 barChart('chCls',A.clsStats.map(c=>c.name),A.clsStats.map(c=>c.avg));
 $('#clsTable').innerHTML='<table><thead><tr><th>الفصل</th><th>الطلاب</th><th>الحاضرون</th><th>متوسط الإتقان</th><th></th><th>متقن</th><th>قريب</th><th>غير متقن</th><th>دعم مكثف</th><th>المؤشر الأضعف</th></tr></thead><tbody>'+A.clsStats.map(c=>'<tr><td><b>'+esc(c.name)+'</b></td><td>'+nf(c.n,0)+'</td><td>'+nf(c.present,0)+'</td><td><b>'+pc(c.avg)+'</b></td><td>'+bar(c.avg)+'</td><td>'+nf(c.L[1],0)+'</td><td>'+nf(c.L[2],0)+'</td><td>'+nf(c.L[3],0)+'</td><td>'+nf(c.focus,0)+'</td><td>'+esc(c.low)+'</td></tr>').join('')+'</tbody></table>';
 $('#hmLegend').innerHTML='<span class="sw" style="background:'+C.ok+'"></span>متقن &nbsp; <span class="sw" style="background:'+C.mid+'"></span>قريب من الإتقان &nbsp; <span class="sw" style="background:'+C.bad+'"></span>غير متقن';
 $('#heat').innerHTML='<table class="hm"><thead><tr><th>المؤشر</th>'+A.clsStats.map(c=>'<th>'+esc(c.name)+'</th>').join('')+'<th>المدرسة</th></tr></thead><tbody>'+A.indStats.map(x=>'<tr><td class="nm">'+esc(x.name)+'</td>'+A.clsStats.map(c=>'<td style="background:'+heatColor(c.per[x.k])+'">'+pc(c.per[x.k])+'</td>').join('')+'<td style="background:'+heatColor(x.p)+'">'+pc(x.p)+'</td></tr>').join('')+'</tbody></table>';}

function renderPlan(){const A=analyze(S.current);if(!A||!A.counted.length){$('#planTable').innerHTML=emptyMsg();return;}$('#planScope').value=S.ui.planScope||'below';
 const items=planItems(A);
 $('#planTable').innerHTML='<table><thead><tr><th>م</th><th>المؤشر المستهدف</th><th>نسبة الإتقان</th><th>غير المتقنين</th><th style="min-width:300px">الإجراء العلاجي المقترح</th><th>المنفذ</th><th>المدة</th><th>حالة التنفيذ</th></tr></thead><tbody>'+items.map((x,i)=>{const r=planRec(S.current,x.name,x.domain);return '<tr><td>'+nf(i+1,0)+'</td><td><b>'+esc(x.name)+'</b><div class="muted">'+esc(x.domain)+'</div></td><td>'+pill(x.level)+'<div><b>'+pc(x.p)+'</b></div></td><td>'+nf(x.notM,0)+'</td><td><textarea data-p="action" data-n="'+esc(x.name)+'" rows="3">'+esc(r.action)+'</textarea></td><td><input type="text" data-p="owner" data-n="'+esc(x.name)+'" value="'+esc(r.owner)+'"></td><td><input type="text" data-p="time" data-n="'+esc(x.name)+'" value="'+esc(r.time)+'" style="width:100px"></td><td><select data-p="status" data-n="'+esc(x.name)+'">'+['لم يبدأ','قيد التنفيذ','مكتمل'].map(o=>'<option'+(o===r.status?' selected':'')+'>'+o+'</option>').join('')+'</select></td></tr>'}).join('')+'</tbody></table>';save();}

function renderSum(){const rows=subjList().map(s=>({s,A:analyze(s)})).filter(o=>o.A&&o.A.counted.length);
 if(!rows.length){$('#sumTable').innerHTML=emptyMsg();kill('chSum');kill('chSumLvl');return;}
 $('#sumTable').innerHTML='<table><thead><tr><th>المادة</th><th>الطلاب</th><th>الحاضرون</th><th>متوسط الإتقان</th><th></th><th>متقن</th><th>قريب</th><th>غير متقن</th><th>دعم مكثف</th><th>المؤشر الأعلى</th><th>المؤشر الأضعف</th></tr></thead><tbody>'+rows.map(({s,A})=>'<tr><td><b>'+s+'</b>'+(S.subjects[s].demo?' <span class="pill L2">تجريبية</span>':'')+'</td><td>'+nf(A.n,0)+'</td><td>'+nf(A.present,0)+'</td><td><b>'+pc(A.avg)+'</b></td><td>'+bar(A.avg)+'</td><td>'+nf(A.levels[1],0)+'</td><td>'+nf(A.levels[2],0)+'</td><td>'+nf(A.levels[3],0)+'</td><td>'+nf(A.focus,0)+'</td><td>'+esc(A.ranked[0]?A.ranked[0].name:'—')+'</td><td>'+esc(A.ranked.length?A.ranked[A.ranked.length-1].name:'—')+'</td></tr>').join('')+'</tbody></table>';
 barChart('chSum',rows.map(o=>o.s),rows.map(o=>o.A.avg));
 kill('chSumLvl');charts.chSumLvl=new Chart($('#chSumLvl'),{type:'bar',data:{labels:rows.map(o=>o.s),datasets:[['متقن',1,C.ok],['قريب من الإتقان',2,C.mid],['غير متقن',3,C.bad]].map(([l,i,c])=>({label:l,data:rows.map(o=>o.A.levels[i]),backgroundColor:c,borderRadius:6}))},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom',rtl:true},tooltip:{rtl:true}},scales:{x:{stacked:true,reverse:true,grid:{display:false}},y:{stacked:true,ticks:{callback:v=>nf(v,0)}}}}});}

function render(){renderCtx();const f=({home:renderHome,inds:renderInds,data:renderData,ana:renderAna,stu:renderStu,cls:renderCls,plan:renderPlan,sum:renderSum,rep:renderRepUI,fb:function(){if(window.__FB)window.__FB.build();}})[view];if(f)f();}
function go(v){view=v;$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));render();scrollTo({top:0,behavior:'smooth'});}

/* ===== قراءة الملفات ===== */
const AR='٠١٢٣٤٥٦٧٨٩';
function normNum(v){if(v==null)return null;if(typeof v==='number')return isFinite(v)?v:null;let s=String(v).trim();if(!s)return null;s=s.replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace('٫','.').replace(',','.').replace('%','');if(/^(صح|✓|✔|نعم)$/.test(s))return 'FULL';if(/^(خطأ|خطا|✗|✘|×|لا)$/.test(s))return 0;const n=Number(s);return isNaN(n)?undefined:n;}
function hdrStr(v){return String(v==null?'':v).replace(/\s+/g,' ').trim();}
let MAP=null;

/* ===== التعرّف التلقائي على ملف تحليل المؤشرات (أوراق مؤشرات_ ودرجات_) ===== */
const SUBJ_ORDER=['الرياضيات','القراءة','العلوم'];
const SUMMARY_ROW=/^(مجموع|متوسط|نسبة|عدد|ترتيب|تجميع)/;
function wbAoa(wb,name){const ws=wb.Sheets[name];return ws?XLSX.utils.sheet_to_json(ws,{header:1,defval:null,raw:true,blankrows:true}):[];}
function isWorkbookFormat(wb){const n=wb.SheetNames||[];return n.some(x=>/^درجات[_\s]/.test(x.trim()))&&n.some(x=>/^مؤشرات[_\s]/.test(x.trim()));}
function findHdr(aoa,pred,lim){for(let r=0;r<Math.min(lim||40,aoa.length);r++){const row=(aoa[r]||[]).map(hdrStr);if(pred(row))return r;}return -1;}
function readIndSheet(wb,name){const aoa=wbAoa(wb,name);const hr=findHdr(aoa,row=>row.includes('المؤشر')&&row.some(c=>/رقم السؤال/.test(c)));
 if(hr<0)return [];const H=aoa[hr].map(hdrStr);const col=(re,d)=>{const i=H.findIndex(h=>re.test(h));return i<0?d:i;};
 const cq=col(/رقم السؤال/,1),cn=col(/^المؤشر$/,2),co=col(/ناتج التعلم/,3),cd=col(/المجال/,4),cm=col(/الدرجة القصوى/,5);
 const out=[];for(let r=hr+1;r<aoa.length;r++){const row=aoa[r]||[];const q=hdrStr(row[cq]);if(SUMMARY_ROW.test(hdrStr(row[0]))||SUMMARY_ROW.test(q))break;
  const nm=hdrStr(row[cn]);const mx=normNum(row[cm]);
  out.push({q:q||('س'+(out.length+1)),name:nm,outcome:hdrStr(row[co]),domain:hdrStr(row[cd]),max:typeof mx==='number'&&mx>0?mx:1});
  if(out.length>=60)break;}
 while(out.length&&!out[out.length-1].name)out.pop();
 return out;}
function readGradeSheet(wb,name,indRows){const aoa=wbAoa(wb,name);
 const hr=findHdr(aoa,row=>row.some(c=>/^اسم الطالب$/.test(c))&&row.some(c=>/^الحالة$/.test(c)),40);if(hr<0)return null;
 const H=aoa[hr].map(hdrStr);const cN=H.findIndex(h=>/^اسم الطالب$/.test(h)),cI=H.findIndex(h=>/رقم الطالب/.test(h)),cG=H.findIndex(h=>/^الصف$/.test(h)),cC=H.findIndex(h=>/^الفصل$/.test(h)),cS=H.findIndex(h=>/^الحالة$/.test(h));
 let cEnd=H.findIndex((h,i)=>i>cS&&/مجموع الطالب|^المجموع/.test(h));if(cEnd<0)cEnd=cS+1+40;
 const qStart=cS+1;const nCols=cEnd-qStart;
 let last=-1;for(let k=0;k<nCols;k++){const hasInd=indRows[k]&&indRows[k].name;let hasScore=false;for(let r=hr+1;r<aoa.length;r++){const row=aoa[r]||[];if(SUMMARY_ROW.test(hdrStr(row[0])))break;if(!hdrStr(row[cN]))continue;const v=normNum(row[qStart+k]);if(v!=null&&v!==undefined){hasScore=true;break;}}
  if(hasInd||hasScore)last=k;}
 let lastInd=-1;indRows.forEach((x,k)=>{if(x.name&&k<nCols)lastInd=k;});
 const ignored=[];if(lastInd>=0&&last>lastInd){for(let k=lastInd+1;k<=last;k++)ignored.push(k+1);last=lastInd;}
 const students=[];const grades=new Set();
 for(let r=hr+1;r<aoa.length;r++){const row=aoa[r]||[];if(SUMMARY_ROW.test(hdrStr(row[0])))break;const nm=hdrStr(row[cN]);if(!nm)continue;
  const g=cG>=0?hdrStr(row[cG]):'',c=cC>=0?hdrStr(row[cC]):'';if(g)grades.add(g);
  const sv=cS>=0?hdrStr(row[cS]):'';const status=/غائب/.test(sv)?'غائب':'حاضر';
  students.push({id:cI>=0?hdrStr(row[cI]):'',name:nm,grade:g,sec:c,status,raw:Array.from({length:last+1},(_,k)=>row[qStart+k])});}
 return{students,grades:[...grades],last,nCols,ignored};}
function detectGrade(grades,target){const set=new Set();grades.forEach(g=>{if(/متوسط/.test(g)&&/ثالث/.test(g))set.add('m3');else if(/سادس/.test(g))set.add('g6');else if(/ثالث/.test(g))set.add('g3');else set.add('x:'+g)});
 if(!grades.length&&target){if(/المتوسط/.test(target))return 'm3';if(/السادس/.test(target)&&!/الثالث/.test(target))return 'g6';if(/الثالث/.test(target))return 'g3';}
 if(set.size===1){const k=[...set][0];return k.startsWith('x:')?null:k;}
 return set.size>1?'mixed':null;}
function importWorkbook(wb,fname){const names=wb.SheetNames;const subs=[];
 names.forEach(n=>{const m=n.trim().match(/^درجات[_\s]+(.+)$/);if(m)subs.push({sub:m[1].trim(),g:n});});
 subs.sort((a,b)=>SUBJ_ORDER.indexOf(a.sub)-SUBJ_ORDER.indexOf(b.sub));
 const gen={};if(names.includes('البيانات العامة')){wbAoa(wb,'البيانات العامة').forEach(row=>{if(!row)return;for(let c=0;c<row.length-1;c++){const l=hdrStr(row[c]);if(!l)continue;const v=hdrStr(row[c+1]);if(v)gen[l]=v;}});}
 const parsed=[];subs.forEach(({sub,g})=>{const indName=names.find(n=>n.trim()===('مؤشرات_'+sub))||names.find(n=>n.trim()===('مؤشرات '+sub));
  const indRows=indName?readIndSheet(wb,indName):[];const gs=readGradeSheet(wb,g,indRows);if(!gs)return;parsed.push({sub,indRows,gs});});
 const withData=parsed.filter(p=>p.gs.students.length);
 if(!withData.length){return {ok:false,msg:'تعرّفت المنصة على ملف تحليل المؤشرات، لكنه لا يحتوي على درجات طلاب مرصودة.'};}
 const allGrades=[...new Set(withData.flatMap(p=>p.gs.grades))];
 const gk=detectGrade(allGrades,gen['الصفوف المستهدفة']);
 const multi=allGrades.length>1;
 const hasReal=Object.keys(S.subjects).some(s=>S.subjects[s].students.length&&!S.subjects[s].demo);
 if(hasReal&&!confirm('سيتم استبدال البيانات الحالية في المنصة ببيانات هذا الملف. هل تريد المتابعة؟'))return {ok:false,cancel:true};
 if(gk==='g3'||gk==='g6'||gk==='m3')initGrade(gk);else{initGrade('other');S.info.otherGrade=allGrades.length?allGrades.join(' و '):(gen['الصفوف المستهدفة']||'صف آخر');}
 const summary=[];
 withData.forEach(({sub,indRows,gs})=>{
  const inds=[];const unnamed=[];
  for(let k=0;k<=gs.last;k++){const x=indRows[k];
   if(x&&x.name)inds.push({q:x.q,name:x.name,domain:x.domain||'غير محدد',max:x.max,text:x.outcome||''});
   else{inds.push({q:(x&&x.q)||('س'+(k+1)),name:'سؤال '+(k+1)+' (بدون مؤشر في الملف)',domain:'غير محدد',max:(x&&x.max)||1,text:''});unnamed.push(k+1);}}
  const students=gs.students.map(s=>{const scores=inds.map((x,k)=>{const v=normNum(s.raw[k]);if(v==='FULL')return Number(x.max)||1;return typeof v!=='number'?null:v;});
   const cls=multi&&s.grade?(s.grade+(s.sec?' - ':'')+s.sec):(s.sec||s.grade||'');return{id:s.id,name:s.name,cls,status:s.status,scores};});
  S.subjects[sub]={indicators:inds,students,demo:false,plan:{},src:'file',notes:[]};
  if(unnamed.length)S.subjects[sub].notes.push('توجد درجات في أعمدة أسئلة بلا مؤشر مكتوب في ورقة المؤشرات ('+unnamed.map(n=>'س'+n).join('، ')+')، فأُدرجت كأسئلة مستقلة حتى تُكتب مؤشراتها.');
  if(gs.ignored&&gs.ignored.length)S.subjects[sub].notes.push('توجد درجات مسجلة في عمود '+(gs.ignored.map(n=>'س'+n).join('، '))+' دون مؤشر مكتوب له في ورقة المؤشرات، فلم تُحتسب كما يفعل ملف تحليل المؤشرات. إذا كان لهذا السؤال مؤشر فاكتبه في ورقة المؤشرات ثم أعد رفع الملف.');
  if(!indRows.length)S.subjects[sub].notes.push('لم يُعثر على ورقة مؤشرات لهذه المادة.');
  summary.push({sub,n:students.length,q:inds.length,u:new Set(inds.map(x=>x.name)).size});});
 const foc=normNum(gen['حد غير المتقن / التركيز (<= )']);if(typeof foc==='number'&&foc>0){S.settings.focus=foc<=1?Math.round(foc*1000)/10:foc;if(S.settings.mid<S.settings.focus)S.settings.mid=S.settings.focus;}
 const pol=gen['سياسة احتساب الغائب']||'';if(/صفر/.test(pol))S.settings.absent='zero';else if(/استثناء/.test(pol))S.settings.absent='exclude';
 const ok=v=>v&&!/\.{3,}|…/.test(v)&&!/^(مدرسة|النطاق|التوصية العامة)\s*$/.test(v);
 if(ok(gen['اسم المدرسة']))S.info.school=gen['اسم المدرسة'];
 if(ok(gen['رقم المدرسة (الوزاري)']))S.info.schoolId=String(gen['رقم المدرسة (الوزاري)']).replace(/[0-9]/g,d=>AR[d]);
 if(ok(gen['إدارة التعليم']))S.info.edu=gen['إدارة التعليم'];
 if(ok(gen['عنوان الاختبار']))S.info.test=gen['عنوان الاختبار'];
 if(ok(gen['العام الدراسي']))S.info.year=String(gen['العام الدراسي']).replace(/[0-9]/g,d=>AR[d]);
 if(ok(gen['الفترة الدراسية']))S.info.term=gen['الفترة الدراسية'];
 if(ok(gen['اسم مدير/ة المدرسة']))S.info.principal=gen['اسم مدير/ة المدرسة'];
 if(ok(gen['اسم معدّ الملف / المنسق']))S.info.preparer=gen['اسم معدّ الملف / المنسق'];
 S.current=summary[0].sub;S.cls='';S.importInfo={fname,summary,grades:allGrades,target:gen['الصفوف المستهدفة']||'',multi};
 save();return {ok:true,summary};}
function readFile(f){if(!f)return;if(!f.size){toast('الملف فارغ أو لم يكتمل تنزيله على الجهاز');return;}const r=new FileReader();r.onerror=()=>toast('تعذرت قراءة الملف من الجهاز، احفظه في تطبيق الملفات ثم أعد المحاولة');r.onload=e=>{try{const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'});
 if(isWorkbookFormat(wb)){const res=importWorkbook(wb,f.name);MAP=null;$('#mapCard').classList.add('hidden');if(res.ok){toast('تم استيراد ملف تحليل المؤشرات تلقائيًا');go('ana');}else if(!res.cancel)toast(res.msg);return;}
 prepMap(wb,f.name)}catch(err){console.warn(err);toast('تعذرت قراءة الملف، تأكد أنه ملف إكسل أو ملف نصي صالح')}};r.readAsArrayBuffer(f);}
function sheetInfo(wb,name){const aoa=XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,defval:null,raw:true,blankrows:false});
 let hr=-1,best=-1;for(let r=0;r<Math.min(40,aoa.length);r++){const row=aoa[r]||[];const txt=row.filter(c=>typeof c==='string'&&c.trim()).length;const hasName=row.some(c=>typeof c==='string'&&/اسم|الاسم/.test(c));const sc=(hasName?100:0)+txt;if(txt>=2&&sc>best){best=sc;hr=r}}
 if(hr<0)hr=0;const hdr=(aoa[hr]||[]).map(hdrStr);const width=Math.max(hdr.length,...aoa.slice(hr+1,hr+60).map(r=>(r||[]).length));const headers=[];for(let i=0;i<width;i++)headers.push(hdr[i]||('عمود '+(i+1)));
 const rows=aoa.slice(hr+1).filter(r=>r&&r.some(c=>c!=null&&String(c).trim()!==''));
 const numeric=headers.map((h,i)=>{const v=rows.map(r=>r[i]).filter(c=>c!=null&&String(c).trim()!=='');if(!v.length)return false;return v.filter(c=>{const n=normNum(c);return n!==undefined&&n!==null}).length/v.length>=.6});
 return{name,aoa,hr,headers,rows,numeric,score:best+(rows.length?10:0)+numeric.filter(Boolean).length};}
function guessRoles(info){const H=info.headers;const find=(re,ex)=>H.findIndex((h,i)=>re.test(h)&&!(ex&&ex.test(h)));
 const roles={name:find(/اسم/,/سؤال|مؤشر|المدرسة|المعلم/),id:find(/رقم الطالب|السجل|الهوية|رقم الهوية|الإقامة/),cls:find(/الفصل|الشعبة|^فصل/,/الدراسي|المدمج/),status:find(/الحالة|الحضور|حاضر|غياب/),grade:find(/^الصف/)};
 if(roles.id<0)roles.id=find(/^رقم$|^الرقم$/);if(roles.name<0){roles.name=H.findIndex((h,i)=>!info.numeric[i])}
 return roles;}
const SKIP=/مجموع|المجموع|النسبة|نسبة|المستوى|التقدير|الدرجة الكلية|الإجمالي|ملاحظ|تغذية|^م$|^رقم$|ترتيب/;
function guessQ(info,roles,inds){const used=new Set(Object.values(roles).filter(i=>i>=0));const H=info.headers;
 const cand=H.map((h,i)=>i).filter(i=>!used.has(i)&&info.numeric[i]&&!SKIP.test(H[i]));
 const res=inds.map(()=>-1);const taken=new Set();
 inds.forEach((x,k)=>{const nm=String(x.name||'').trim();let j=-1;
  if(nm)j=cand.find(i=>!taken.has(i)&&H[i].includes(nm));
  if((j==null||j<0)&&x.q){const qn=String(x.q).replace(/[٠-٩]/g,d=>AR.indexOf(d)).match(/\d+/);if(qn)j=cand.find(i=>{if(taken.has(i))return false;const m=H[i].replace(/[٠-٩]/g,d=>AR.indexOf(d)).match(/^(?:س|سؤال|السؤال|ف|فقرة|الفقرة)?\s*[\.\-:]?\s*(\d+)(?:\D|$)/);return m&&m[1]===qn[0]});}
  if(j!=null&&j>=0){res[k]=j;taken.add(j)}});
 const rest=cand.filter(i=>!taken.has(i));res.forEach((v,k)=>{if(v<0&&rest.length)res[k]=rest.shift()});
 return{res,cand};}
function prepMap(wb,fname){const infos=wb.SheetNames.map(n=>sheetInfo(wb,n)).filter(x=>x.rows.length);if(!infos.length){toast('الملف لا يحتوي على بيانات');return;}
 infos.sort((a,b)=>b.score-a.score);
 // تفضيل ورقة تحمل اسم المادة
 const subjHit=infos.find(x=>x.name.includes(S.current.replace('ال',''))&&x.rows.length);const info=subjHit||infos[0];
 MAP={wb,fname,infos,info,roles:guessRoles(info)};MAP.q=guessQ(info,MAP.roles,cur().indicators).res;showMap();}
function opts(sel,allowNone){return (allowNone?'<option value="-1">— لا يوجد —</option>':'')+MAP.info.headers.map((h,i)=>'<option value="'+i+'"'+(i===sel?' selected':'')+'>'+esc(h)+'</option>').join('');}
function showMap(){const m=MAP,d=cur();$('#mapCard').classList.remove('hidden');
 $('#mapTop').innerHTML='<div><label class="f">ورقة العمل</label><select id="mSheet">'+m.infos.map(x=>'<option'+(x===m.info?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>'+[['name','اسم الطالب'],['id','رقم الطالب'],['cls','الفصل أو الشعبة'],['status','حالة الحضور'],['grade','الصف']].map(([k,l])=>'<div><label class="f">'+l+'</label><select data-role="'+k+'">'+opts(m.roles[k],true)+'</select></div>').join('');
 let w='';if(m.roles.name<0)w+='<div class="warn">لم يُعثر على عمود اسم الطالب، اختره يدويًا.</div>';if(!d.indicators.length)w+='<div class="warn">لا توجد مؤشرات لهذه المادة. اضغط «بناء المؤشرات من عناوين الأعمدة».</div>';
 const nq=m.info.headers.filter((h,i)=>m.info.numeric[i]&&!SKIP.test(h)).length;if(d.indicators.length&&nq&&nq!==d.indicators.length)w+='<div class="warn">عدد أعمدة الدرجات المحتملة في الملف ('+nf(nq,0)+') يختلف عن عدد الأسئلة المسجلة ('+nf(d.indicators.length,0)+'). راجع المطابقة.</div>';
 $('#mapWarn').innerHTML=w+'<p class="muted">الملف: '+esc(m.fname)+' — صف العناوين رقم '+nf(m.info.hr+1,0)+' — عدد الصفوف: '+nf(m.info.rows.length,0)+'</p>';
 $('#mapBody').innerHTML=d.indicators.map((x,k)=>'<tr><td>'+esc(x.q||nf(k+1,0))+'</td><td>'+esc(x.name)+'</td><td><select data-q="'+k+'">'+opts(m.q[k],true)+'</select></td></tr>').join('');
 const H=m.info.headers;$('#mapPrev').innerHTML='<table><thead><tr>'+H.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+m.info.rows.slice(0,6).map(r=>'<tr>'+H.map((h,i)=>'<td>'+esc(r[i]==null?'':r[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 $('#mapCard').scrollIntoView({behavior:'smooth'});}
function applyMap(){const m=MAP,d=cur();if(!m)return;if(m.roles.name<0){toast('اختر عمود اسم الطالب أولًا');return;}if(!d.indicators.length){toast('أضف المؤشرات أولًا');return;}
 const used=m.q.filter(v=>v>=0);if(new Set(used).size!==used.length){toast('يوجد عمود مختار لأكثر من سؤال، راجع المطابقة');return;}
 const st=[];m.info.rows.forEach(r=>{const nm=hdrStr(r[m.roles.name]);if(!nm||/^(المجموع|الإجمالي|المتوسط)/.test(nm))return;
  let status='حاضر';if(m.roles.status>=0){const v=hdrStr(r[m.roles.status]);if(/غ|غائب|absent/i.test(v)&&!/غير غائب/.test(v))status='غائب'}
  let cls=m.roles.cls>=0?hdrStr(r[m.roles.cls]):'';if(m.roles.grade>=0&&cls&&/^\d+$/.test(cls.replace(/[٠-٩]/g,x=>AR.indexOf(x))))cls=hdrStr(r[m.roles.grade])+' / '+cls;
  const scores=d.indicators.map((x,k)=>{const j=m.q[k];if(j==null||j<0)return null;const v=normNum(r[j]);if(v==='FULL')return Number(x.max)||1;return v==null||v===undefined?null:v;});
  st.push({id:m.roles.id>=0?hdrStr(r[m.roles.id]):'',name:nm,cls,status,scores});});
 if(!st.length){toast('لم يُعثر على طلاب في الملف');return;}
 d.students=st;d.demo=false;S.cls='';save();MAP=null;$('#mapCard').classList.add('hidden');toast('تم اعتماد '+nf(st.length,0)+' طالب لمادة '+S.current);render();}
function indsFromFile(){const m=MAP,d=cur();const H=m.info.headers;const used=new Set([m.roles.name,m.roles.id,m.roles.cls,m.roles.status,m.roles.grade].filter(i=>i>=0));
 const cols=H.map((h,i)=>i).filter(i=>!used.has(i)&&m.info.numeric[i]&&!SKIP.test(H[i]));if(!cols.length){toast('لم أجد أعمدة درجات في الملف');return;}
 if(d.indicators.length&&!confirm('سيتم استبدال المؤشرات الحالية لمادة '+S.current+' بعناوين أعمدة الملف. هل تريد المتابعة؟'))return;
 d.indicators=cols.map((i,k)=>{const h=H[i];const mm=h.match(/^(س\s*\d+|سؤال\s*\d+)\s*[-–:]\s*(.+)$/);let mx=0;m.info.rows.forEach(r=>{const v=normNum(r[i]);if(typeof v==='number'&&v>mx)mx=v});return{q:mm?mm[1].replace(/\s/g,''):'س'+(k+1),name:mm?mm[2].trim():h,domain:'غير محدد',max:mx>0?mx:1,text:''}});
 d.plan={};m.q=cols.slice();save();toast('تم بناء '+nf(cols.length,0)+' مؤشر، راجع الدرجة القصوى والمجال في صفحة المؤشرات');showMap();}

/* ===== بيانات تجريبية ===== */
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const FN=['محمد','عبدالله','فهد','سعد','خالد','عبدالرحمن','ناصر','تركي','فيصل','سلطان','بندر','يوسف','عمر','حمد','راكان','مشعل','نواف','زياد','ماجد','بدر','سلمان','ريان','إبراهيم','صالح','مازن','عبدالعزيز','أنس','حسام'];
const LN=['المطيري','العتيبي','الحربي','الدوسري','القحطاني','الشمري','السبيعي','الروقي','الغامدي','الزهراني','العنزي','الرشيدي','البقمي','السهلي','الشهري','الجهني'];
function demoFor(sub){const d=S.subjects[sub];if(!d.indicators.length)d.indicators=fromBank(sub);if(!d.indicators.length)return false;const R=rng(sub.length*7919+S.grade.charCodeAt(0)*31);
 const diff=d.indicators.map(()=>.42+R()*.45);const cl=['١','٢','٣'];const st=[];let n=0;
 cl.forEach((c,ci)=>{const cnt=22+Math.floor(R()*6);const cb=[.08,0,-.1][ci];for(let i=0;i<cnt;i++){n++;const ab=R()<.05;const abil=(R()+R()+R())/3-.45+cb;
  st.push({id:'٤'+String(1000000+Math.floor(R()*8999999)).replace(/\d/g,x=>AR[x]),name:FN[Math.floor(R()*FN.length)]+' '+FN[Math.floor(R()*FN.length)]+' '+LN[Math.floor(R()*LN.length)],cls:c,status:ab?'غائب':'حاضر',scores:d.indicators.map((x,k)=>ab?null:(R()<diff[k]+abil*.9?Number(x.max)||1:0))});}});
 d.students=st;d.demo=true;d.plan={};d.notes=[];S.importInfo=null;return true;}

/* ===== نموذج الرصد ===== */
function rtl(wb){wb.Workbook=wb.Workbook||{};wb.Workbook.Views=[{RTL:true}];return wb;}
function sheetFromAoa(aoa,widths){const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=widths.map(w=>({wch:w}));ws['!views']=[{rightToLeft:true}];return ws;}
function download(wb,name){XLSX.writeFile(rtl(wb),name,{compression:true});}
function template(){const d=cur();if(!d.indicators.length){toast('أضف المؤشرات أولًا');return;}const wb=XLSX.utils.book_new();
 const head=['م','رقم الطالب','اسم الطالب','الفصل','الحالة'].concat(d.indicators.map((x,i)=>(x.q||'س'+(i+1))+' - '+x.name));
 const rows=[head];for(let i=1;i<=5;i++)rows.push([i,'','', '', 'حاضر'].concat(d.indicators.map(()=>null)));
 XLSX.utils.book_append_sheet(wb,sheetFromAoa(rows,[5,14,30,10,9].concat(d.indicators.map(()=>16))),'الدرجات');
 const ins=[['تعليمات نموذج الرصد'],['١- اكتب كل طالب في صف، والحالة: حاضر أو غائب.'],['٢- اكتب درجة الطالب في كل سؤال، والدرجة القصوى موضحة في ورقة المؤشرات.'],['٣- لا تغيّر عناوين الأعمدة، ثم ارفع الملف في المنصة.'],[],['رقم السؤال','المؤشر','المجال','الدرجة القصوى']].concat(d.indicators.map(x=>[x.q,x.name,x.domain,x.max]));
 XLSX.utils.book_append_sheet(wb,sheetFromAoa(ins,[12,60,28,14]),'المؤشرات والتعليمات');
 download(wb,'deep_assessment_template_'+S.grade+'_'+({'الرياضيات':'math','القراءة':'reading','العلوم':'science'}[S.current]||'subject')+'.xlsx');}

/* ===== التقرير ===== */
function repSubjects(){return $('#repScope').value==='all'?subjList().filter(s=>{const A=analyze(s);return A&&A.counted.length}):[S.current];}
function renderRepUI(){const A=analyze(S.current);const cl=A?A.classes:[];const v=$('#repCls').value;$('#repCls').innerHTML='<option value="">جميع الفصول</option>'+cl.map(c=>'<option'+(c===v?' selected':'')+'>'+esc(c)+'</option>').join('');buildReport($('#repPrev'));}
function chartImg(type,labels,data,extra){const cv=document.createElement('canvas');cv.width=1400;cv.height=extra&&extra.h||620;const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:1400px;height:'+cv.height+'px';host.appendChild(cv);document.body.appendChild(host);
 const bg={id:'bg',beforeDraw:c=>{const x=c.ctx;x.save();x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.restore()}};let ch;
 if(type==='bar'){const horiz=extra&&extra.horiz;ch=new Chart(cv,{type:'bar',plugins:[bg],data:{labels:labels.map(l=>wrap(l,horiz?70:22)),datasets:[{data:data.map(v=>v==null?0:Math.round(v*10)/10),backgroundColor:data.map(p=>lvColor(lvl(p))),borderRadius:6,maxBarThickness:60}]},options:{indexAxis:horiz?'y':'x',responsive:false,animation:false,devicePixelRatio:1,plugins:{legend:{display:false}},scales:{[horiz?'x':'y']:{min:0,max:100,reverse:!!horiz,ticks:{font:{size:22},callback:v=>nf(v)+'٪'}},[horiz?'y':'x']:{position:horiz?'right':'bottom',reverse:!horiz,ticks:{font:{size:23,weight:'700'},color:'#0a1f44',autoSkip:false},grid:{display:false}}}}});}
 else{const lv=data;ch=new Chart(cv,{type:'doughnut',plugins:[bg],data:{labels:['متقن','قريب من الإتقان','غير متقن','غائب أو غير مرصود'],datasets:[{data:[lv[1],lv[2],lv[3],lv[0]],backgroundColor:[C.ok,C.mid,C.bad,C.gray],borderColor:'#fff',borderWidth:4}]},options:{responsive:false,animation:false,devicePixelRatio:1,cutout:'55%',layout:{padding:20},plugins:{legend:{position:'right',rtl:true,labels:{font:{size:24,weight:'700'},boxWidth:24,padding:22}}}}});}
 const url=cv.toDataURL('image/png');ch.destroy();host.remove();return '<img class="ch" src="'+url+'" alt="رسم بياني">';}
function buildReport(target){const subs=repSubjects();const clsF=$('#repCls').value;const I=S.info;const wantCh=$('#rCh').checked;
 const hd='<div class="rh"><div>المملكة العربية السعودية<br>وزارة التعليم<br>'+esc(I.edu||'إدارة التعليم .......')+'</div><div style="text-align:left">'+esc(I.school||'المدرسة .......')+'<br>'+(I.schoolId?'الرقم الوزاري '+esc(I.schoolId)+'<br>':'')+esc(I.year)+' — '+esc(I.term)+'</div></div>';
 let h='';
 if(!subs.length||!subs.some(s=>{const A=analyze(s,clsF);return A&&A.counted.length})){target.innerHTML='<p class="muted">لا توجد بيانات لإعداد التقرير.</p>';return false;}
 subs.forEach((sub,si)=>{const A=analyze(sub,clsF);if(!A||!A.counted.length)return;
  h+='<div class="'+(si?'pb':'')+'">'+hd+'<h1>تقرير تحليل مؤشرات '+esc(I.test||'القياس المعمق')+'</h1><p style="text-align:center;font-size:14pt;font-weight:700;margin:0 0 6px">مادة '+sub+' — '+esc(gradeName())+(clsF?' — فصل '+esc(clsF):'')+'</p>'+(S.subjects[sub].demo?'<p style="text-align:center;color:#c0392b;font-weight:800">بيانات تجريبية للتجربة فقط</p>':'');
  h+='<h2>أولًا: المؤشرات العامة</h2><div class="kp"><div><b>'+nf(A.n,0)+'</b>الطلاب</div><div><b>'+nf(A.present,0)+'</b>الحاضرون</div><div><b>'+nf(A.absent,0)+'</b>الغائبون</div><div><b>'+pc(A.avg)+'</b>متوسط الإتقان</div><div><b style="color:#1f8a5b">'+nf(A.levels[1],0)+'</b>متقن</div><div><b style="color:#b07800">'+nf(A.levels[2],0)+'</b>قريب من الإتقان</div><div><b style="color:#c0392b">'+nf(A.levels[3],0)+'</b>غير متقن</div><div><b style="color:#c0392b">'+nf(A.focus,0)+'</b>بحاجة لدعم مكثف</div></div>';
  h+='<p style="font-size:12pt">معايير المستويات: متقن '+nf(S.settings.high)+'٪ فأكثر، قريب من الإتقان من '+nf(S.settings.mid)+'٪ إلى أقل من '+nf(S.settings.high)+'٪، غير متقن أقل من '+nf(S.settings.mid)+'٪، والدعم المكثف '+nf(S.settings.focus)+'٪ فأقل.</p>';
  h+='<h2>ثانيًا: نسب إتقان المؤشرات</h2>';if(wantCh)h+=chartImg('bar',A.indStats.map(x=>x.name),A.indStats.map(x=>x.p),{horiz:true,h:Math.max(420,A.indStats.length*70+80)});
  h+='<table><thead><tr><th>م</th><th>المؤشر</th><th>المجال</th><th>نسبة الإتقان</th><th>المستوى</th><th>غير المتقنين</th></tr></thead><tbody>'+A.indStats.map((x,i)=>'<tr><td>'+nf(i+1,0)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.domain)+'</td><td><b>'+pc(x.p)+'</b></td><td>'+pill(x.level)+'</td><td>'+nf(x.notM,0)+'</td></tr>').join('')+'</tbody></table>';
  h+='<h3>الإتقان حسب المجال</h3><table><thead><tr><th>المجال</th><th>عدد المؤشرات</th><th>نسبة الإتقان</th><th>المستوى</th></tr></thead><tbody>'+A.domStats.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+nf(x.n,0)+'</td><td><b>'+pc(x.p)+'</b></td><td>'+pill(lvl(x.p))+'</td></tr>').join('')+'</tbody></table>';
  if(wantCh)h+='<h3>توزيع الطلاب على المستويات</h3>'+chartImg('d',null,A.levels,{h:520});
  if($('#rCls').checked&&!clsF&&A.clsStats.length>1){h+='<h2>ثالثًا: مقارنة الفصول</h2><table><thead><tr><th>الفصل</th><th>الطلاب</th><th>الحاضرون</th><th>متوسط الإتقان</th><th>متقن</th><th>قريب</th><th>غير متقن</th><th>المؤشر الأضعف</th></tr></thead><tbody>'+A.clsStats.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+nf(c.n,0)+'</td><td>'+nf(c.present,0)+'</td><td><b>'+pc(c.avg)+'</b></td><td>'+nf(c.L[1],0)+'</td><td>'+nf(c.L[2],0)+'</td><td>'+nf(c.L[3],0)+'</td><td>'+esc(c.low)+'</td></tr>').join('')+'</tbody></table>';}
  if($('#rPlan').checked){h+='<h2>الخطة العلاجية للمؤشرات الأضعف</h2><table><thead><tr><th>م</th><th>المؤشر</th><th>الإتقان</th><th>الإجراء العلاجي</th><th>المنفذ</th><th>المدة</th><th>الحالة</th></tr></thead><tbody>'+planItems(A).map((x,i)=>{const r=planRec(sub,x.name,x.domain);return '<tr><td>'+nf(i+1,0)+'</td><td>'+esc(x.name)+'</td><td>'+pc(x.p)+'</td><td>'+esc(r.action)+'</td><td>'+esc(r.owner)+'</td><td style="white-space:nowrap">'+esc(r.time)+'</td><td style="white-space:nowrap">'+esc(r.status)+'</td></tr>'}).join('')+'</tbody></table>';}
  if($('#rStu').checked){const L=A.st.slice().sort((a,b)=>(b.p==null?-1:b.p)-(a.p==null?-1:a.p));h+='<h2>نتائج الطلاب</h2><table><thead><tr><th>م</th><th>اسم الطالب</th><th>الفصل</th><th>النسبة</th><th>المستوى</th><th>أولوية الدعم</th></tr></thead><tbody>'+L.map((s,i)=>{const f=studentFeedback(A,s);return '<tr><td>'+nf(i+1,0)+'</td><td>'+esc(s.name)+'</td><td>'+esc(s.cls)+'</td><td>'+pc(s.p)+'</td><td>'+(s.p!=null?pill(s.level):s.status)+'</td><td>'+esc(f.need)+'</td></tr>'}).join('')+'</tbody></table>';}
  h+='<div class="sig"><div>معدّ التقرير: '+esc(I.preparer||'.................')+'<br>التوقيع: .................</div><div>قائد المدرسة: '+esc(I.principal||'.................')+'<br>التوقيع: .................</div></div></div>';});
 h+='<div class="rcredit">فكرة وتصميم<br>عضو الفريق التنفيذي بمحافظة الدوادمي – قطاع السر<br><span class="nm">عبدالله خالد العتيبي</span><br>للتواصل: <span dir="ltr">0504153442</span></div><div class="rcredit team">فريق العمل<br><span class="nm">الأستاذة شيخة عيد العصيمي</span></div><div class="copy">© ١٤٤٨هـ عبدالله خالد العتيبي – جميع الحقوق محفوظة، يُمنع النسخ أو إعادة النشر دون إذن</div>';
 target.innerHTML='<div class="rep">'+h+'</div>';save();return true;}
function doPrint(){const ok=buildReport($('#printArea'));if(!ok){toast('لا توجد بيانات للطباعة');return;}const imgs=$$('#printArea img');Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(()=>window.print(),150));}
function doXlsx(){const subs=repSubjects();const clsF=$('#repCls').value;if(!subs.length){toast('لا توجد بيانات للتصدير');return;}const wb=XLSX.utils.book_new();const I=S.info;
 const sum=[['تقرير تحليل مؤشرات '+(I.test||'القياس المعمق')],['المدرسة',I.school||''],['الصف',gradeName()],['العام الدراسي',I.year],['الفصل الدراسي',I.term],['الفصل',clsF||'جميع الفصول'],[],['المادة','الطلاب','الحاضرون','الغائبون','متوسط الإتقان ٪','متقن','قريب من الإتقان','غير متقن','دعم مكثف','المؤشر الأعلى','المؤشر الأضعف']];
 subs.forEach(s=>{const A=analyze(s,clsF);if(!A||!A.counted.length)return;sum.push([s+(S.subjects[s].demo?' (بيانات تجريبية)':''),A.n,A.present,A.absent,r1(A.avg),A.levels[1],A.levels[2],A.levels[3],A.focus,A.ranked[0]?A.ranked[0].name:'',A.ranked.length?A.ranked[A.ranked.length-1].name:'']);});
 sum.push([],['© ١٤٤٨هـ عبدالله خالد العتيبي – جميع الحقوق محفوظة، يُمنع النسخ أو إعادة النشر دون إذن']);
 XLSX.utils.book_append_sheet(wb,sheetFromAoa(sum,[22,10,10,10,16,10,16,10,12,40,40]),'الملخص');
 subs.forEach(s=>{const A=analyze(s,clsF);if(!A||!A.counted.length)return;const sh=s.replace('ال','');
  const ind=[['م','المؤشر','المجال','عدد الأسئلة','نسبة الإتقان ٪','المستوى','المتقنون','غير المتقنين']].concat(A.indStats.map((x,i)=>[i+1,x.name,x.domain,x.qs.length,r1(x.p),LV[x.level],x.mastered,x.notM]));
  XLSX.utils.book_append_sheet(wb,sheetFromAoa(ind,[5,55,28,10,14,16,10,12]),('مؤشرات '+sh).slice(0,31));
  const stu=[['م','رقم الطالب','اسم الطالب','الفصل','الحالة','الدرجة','من','النسبة ٪','المستوى','أبرز مؤشر قوة','أولوية الدعم'].concat(A.uniq.map(u=>u.name+' ٪'))].concat(A.st.map((x,i)=>{const f=studentFeedback(A,x);return[i+1,x.id||'',x.name,x.cls,x.status,x.total==null?'':r1(x.total),A.maxTotal,x.p==null?'':r1(x.p),x.p!=null?LV[x.level]:x.status,f.best,f.need].concat(x.per.map(p=>p==null?'':r1(p)))}));
  XLSX.utils.book_append_sheet(wb,sheetFromAoa(stu,[5,14,30,10,10,8,6,10,16,40,40].concat(A.uniq.map(()=>18))),('طلاب '+sh).slice(0,31));
  const cl=[['الفصل','الطلاب','الحاضرون','متوسط الإتقان ٪','متقن','قريب','غير متقن','دعم مكثف','المؤشر الأضعف'].concat(A.uniq.map(u=>u.name+' ٪'))].concat(A.clsStats.map(c=>[c.name,c.n,c.present,r1(c.avg),c.L[1],c.L[2],c.L[3],c.focus,c.low].concat(c.per.map(p=>p==null?'':r1(p)))));
  XLSX.utils.book_append_sheet(wb,sheetFromAoa(cl,[12,8,10,14,8,8,10,10,40].concat(A.uniq.map(()=>18))),('فصول '+sh).slice(0,31));
  const pl=[['م','المؤشر','المجال','نسبة الإتقان ٪','غير المتقنين','الإجراء العلاجي','المنفذ','المدة','حالة التنفيذ']].concat(planItems(A).map((x,i)=>{const r=planRec(s,x.name,x.domain);return[i+1,x.name,x.domain,r1(x.p),x.notM,r.action,r.owner,r.time,r.status]}));
  XLSX.utils.book_append_sheet(wb,sheetFromAoa(pl,[5,45,24,14,12,70,18,12,14]),('خطة '+sh).slice(0,31));});
 download(wb,'deep_assessment_analysis.xlsx');toast('تم تصدير ملف الإكسل');}
function r1(v){return v==null||isNaN(v)?'':Math.round(v*10)/10;}

/* ===== الأحداث ===== */
document.addEventListener('click',e=>{const t=e.target.closest('button,a,[data-go]');if(!t)return;
 if(t.dataset.v){go(t.dataset.v);return;}if(t.dataset.go){go(t.dataset.go);return;}
 if(t.dataset.s){S.current=t.dataset.s;S.cls='';save();render();return;}
 if(t.dataset.del!=null){const d=cur();d.indicators.splice(+t.dataset.del,1);d.students.forEach(s=>s.scores.splice(+t.dataset.del,1));save();renderInds();return;}
 if(t.dataset.stu!=null){e.preventDefault();const r=document.getElementById('sd'+t.dataset.stu);if(r)r.classList.toggle('hidden');return;}
 switch(t.id){
  case 'addInd':{const d=cur();d.indicators.push({q:'س'+(d.indicators.length+1),name:'',domain:'',max:1,text:''});d.students.forEach(s=>s.scores.push(null));save();renderInds();break;}
  case 'loadBank':if(!bank(S.current).length){toast('لا توجد مؤشرات افتراضية لهذه المادة في هذا الصف');break;}if(confirm('ستُستبدل مؤشرات '+S.current+' بالمؤشرات الافتراضية للصف وتُمسح درجاتها. هل تريد المتابعة؟')){const d=cur();d.indicators=fromBank(S.current);d.students=[];d.demo=false;d.plan={};save();render();}break;
  case 'clearInds':if(confirm('مسح جميع مؤشرات '+S.current+' ودرجاتها؟')){const d=cur();d.indicators=[];d.students=[];d.plan={};d.demo=false;save();render();}break;
  case 'tpl':template();break;
  case 'demoOne':if(cur().students.length&&!cur().demo&&!confirm('ستُستبدل درجات '+S.current+' الحالية ببيانات تجريبية. هل تريد المتابعة؟'))break;if(demoFor(S.current)){save();toast('تم تحميل بيانات تجريبية لمادة '+S.current);go('ana');}else toast('أضف المؤشرات أولًا');break;
  case 'demoAll':if(subjList().some(s=>S.subjects[s]&&S.subjects[s].students.length&&!S.subjects[s].demo)&&!confirm('ستُستبدل الدرجات الحالية ببيانات تجريبية. هل تريد المتابعة؟'))break;subjList().forEach(s=>{if(!S.subjects[s])S.subjects[s]=blankSubj();demoFor(s)});S.cls='';save();toast('تم تحميل بيانات تجريبية للتجربة');go('ana');break;
  case 'clearData':if(confirm('مسح درجات مادة '+S.current+'؟')){const d=cur();d.students=[];d.demo=false;d.plan={};save();render();}break;
  case 'resetAll':if(confirm('سيتم مسح جميع البيانات المحفوظة على هذا الجهاز. هل أنت متأكد؟')){localStorage.removeItem(KEY);S=defState();initGrade('g3');save();render();toast('تم المسح');}break;
  case 'applyMap':applyMap();break;case 'cancelMap':MAP=null;$('#mapCard').classList.add('hidden');break;case 'indsFromFile':indsFromFile();break;
  case 'doPrint':doPrint();break;case 'doXlsx':doXlsx();break;case 'doPrev':buildReport($('#repPrev'));break;}
});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='file'){const f=t.files&&t.files[0];if(f)readFile(f);setTimeout(()=>{t.value='';},0);return;}
 if(t.id==='grade'){const g=t.value;const has=subjList().some(s=>S.subjects[s]&&S.subjects[s].students.length);if(has&&!confirm('تغيير الصف يمسح المؤشرات والدرجات الحالية. هل تريد المتابعة؟')){t.value=S.grade;return;}initGrade(g);save();render();toast('تم تحميل مؤشرات '+gradeName());return;}
 if(t.id==='clsFilter'){S.cls=t.value;save();render();return;}
 if(t.id==='sAbsent'){S.settings.absent=t.value;save();renderHome();return;}
 if(['sHigh','sMid','sFocus'].includes(t.id)){const st=S.settings;let h=+$('#sHigh').value||80,m=+$('#sMid').value||0,f=+$('#sFocus').value||0;h=Math.min(100,Math.max(1,h));m=Math.min(h-1,Math.max(0,m));f=Math.min(m,Math.max(0,f));st.high=h;st.mid=m;st.focus=f;save();renderHome();return;}
 if(t.dataset.role){MAP.roles[t.dataset.role]=+t.value;return;}
 if(t.dataset.q!=null){MAP.q[+t.dataset.q]=+t.value;return;}
 if(t.id==='mSheet'){MAP.info=MAP.infos.find(x=>x.name===t.value);MAP.roles=guessRoles(MAP.info);MAP.q=guessQ(MAP.info,MAP.roles,cur().indicators).res;showMap();return;}
 if(t.dataset.p){const d=cur();d.plan[t.dataset.n][t.dataset.p]=t.value;save();return;}
 if(t.id==='planScope'){S.ui.planScope=t.value;save();renderPlan();return;}
 if(['stuLvl','stuSort'].includes(t.id)){renderStu();return;}
 if(['repScope','repCls','rStu','rCls','rPlan','rCh'].includes(t.id)){buildReport($('#repPrev'));return;}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.i){S.info[t.dataset.i]=t.value;save();$('#hdrSchool').textContent=(S.info.school?S.info.school+' — ':'')+gradeName();return;}
 if(t.id==='otherGrade'){S.info.otherGrade=t.value;save();return;}
 if(t.dataset.k){const d=cur();const i=+t.dataset.r;d.indicators[i][t.dataset.k]=t.dataset.k==='max'?(Number(t.value)||0):t.value;save();clearTimeout(t._h);t._h=setTimeout(()=>{const u=new Set(d.indicators.map(x=>String(x.name||'').trim()).filter(Boolean));const mx=d.indicators.reduce((a,x)=>a+(Number(x.max)||0),0);$('#indSum').textContent='عدد الأسئلة: '+nf(d.indicators.length,0)+' — عدد المؤشرات الفريدة: '+nf(u.size,0)+' — مجموع الدرجات: '+nf(mx)},300);return;}
 if(t.dataset.p){const d=cur();d.plan[t.dataset.n][t.dataset.p]=t.value;clearTimeout(t._h);t._h=setTimeout(save,400);return;}
 if(t.id==='stuSearch'){renderStu();}
});
const dz=$('#drop');['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('hover')}));['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('hover')}));dz.addEventListener('drop',e=>readFile(e.dataTransfer.files[0]));
let rt,lastW=innerWidth;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const w=innerWidth;if((w<640)!==(lastW<640)&&['ana','cls','sum'].includes(view)){lastW=w;render()}lastW=w},300)});
addEventListener('beforeprint',()=>{if(!$('#printArea').innerHTML)buildReport($('#printArea'));});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__DA={importWorkbook,isWorkbookFormat,analyze,S:()=>S,go,demoFor,applyMap,prepMapWB:(wb,n)=>prepMap(wb,n),buildReport};
render();
})();