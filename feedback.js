'use strict';
/* تقرير التغذية الراجعة من عضو الفريق التنفيذي — يُبنى من نتائج التحليل بعد رفع ملف المدرسة */
(function(){
const D=window.__DA;if(!D)return;
const S=D.S();
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const AR='٠١٢٣٤٥٦٧٨٩';
const N=n=>String(n).replace(/[0-9]/g,d=>AR[+d]);
const nf=(n,d)=>n==null||isNaN(n)?'—':N(Number(n).toLocaleString('en-US',{maximumFractionDigits:d==null?1:d,minimumFractionDigits:0}).replace(/,/g,''));
const pc=n=>n==null||isNaN(n)?'—':nf(n,1)+'٪';
/* تغليف علامات الترقيم بخط تجوال حتى تظهر بوضوح مع خط المهند */
function P(s){return esc(s).replace(/([:.،؛٪%()\-–—]+)/g,'<span class="pn">$1</span>');}
const SUBJ_ALL=['الرياضيات','القراءة','العلوم'];
function subjList(){const base=S.grade==='g3'?['الرياضيات','القراءة']:SUBJ_ALL.slice();Object.keys(S.subjects||{}).forEach(s=>{const d=S.subjects[s];if(!base.includes(s)&&d&&d.students&&d.students.length)base.push(s)});return base;}
const GRADES={g3:'الصف الثالث الابتدائي',g6:'الصف السادس الابتدائي',m3:'الصف الثالث المتوسط'};
function gradeName(){return S.grade==='other'?(S.info.otherGrade||'صف آخر'):GRADES[S.grade];}
function clean(v){v=String(v||'').trim();return (!v||/\.{3,}|…/.test(v))?'':v;}
function teacher(sub){return 'معلم '+(sub==='القراءة'?'لغتي (القراءة)':sub);}

/* ===== صياغة الأعداد ===== */
function students(n){n=Number(n);if(n===0)return 'لا يوجد طلاب';if(n===1)return 'طالب واحد';if(n===2)return 'طالبان';if(n<=10)return nf(n,0)+' طلاب';return nf(n,0)+' طالبًا';}
function indicatorsW(n,gen){n=Number(n);if(n===1)return 'مؤشر واحد';if(n===2)return gen?'مؤشرين':'مؤشران';if(n<=10)return nf(n,0)+' مؤشرات';return nf(n,0)+' مؤشرًا';}
function subjectsW(n){n=Number(n);if(n===1)return 'مادة واحدة';if(n===2)return 'مادتان';if(n<=10)return nf(n,0)+' مواد';return nf(n,0)+' مادة';}
function joinAr(a){a=a.filter(Boolean);if(a.length<=1)return a.join('');if(a.length===2)return a[0]+' و'+a[1];return a.slice(0,-1).join('، و')+'، و'+a[a.length-1];}
function todayStr(){const d=new Date();
 const h=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d).replace(/،/g,'').replace(/\s*هـ\s*$/,'')+'هـ';
 const g=new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab',{day:'numeric',month:'long',year:'numeric'}).format(d).replace(/\s*م\s*$/,'')+'م';
 return h+' الموافق '+g;}

/* ===== جمع نتائج التحليل ===== */
function isTotalOnly(A){return A.uniq.length===1&&/مجموع|إجمال|درج/.test(A.uniq[0].name);}
function collect(){
 const rows=subjList().map(s=>({s,d:S.subjects[s],A:D.analyze(s)})).filter(o=>o.A&&o.A.counted.length&&o.d&&!o.d.demo);
 if(!rows.length)return null;
 const st=S.settings;
 rows.forEach(o=>{const A=o.A;o.totalOnly=isTotalOnly(A);o.single=A.uniq.length===1;
  o.mastered=A.counted.filter(x=>x.level===1);o.near=A.counted.filter(x=>x.level===2);o.notM=A.counted.filter(x=>x.level===3);
  o.focusSt=A.counted.filter(x=>x.p<=st.focus);
  o.nearHi=o.near.filter(x=>x.p>=(st.high+st.mid)/2);
  o.inds=A.ranked.filter(x=>!/مجموع درجات/.test(x.name));
 });
 const sorted=rows.slice().sort((a,b)=>b.A.avg-a.A.avg);
 const overall=rows.reduce((a,o)=>a+o.A.avg,0)/rows.length;
 const ids=new Map();rows.forEach(o=>o.A.all.forEach(x=>{const k=(x.id&&String(x.id).trim())||String(x.name).trim();if(!ids.has(k))ids.set(k,{name:x.name,subs:{}});ids.get(k).subs[o.s]=x;}));
 return {rows,sorted,overall,studentsAll:[...ids.values()],st,I:S.info};
}

/* ===== اسم عضو الفريق التنفيذي والتوقيع (إدخال يدوي، يُحفظ على الجهاز) ===== */
const SIGKEY='deepfb_signer_v1';
let SG={name:'',sig:''};
try{const o=JSON.parse(localStorage.getItem(SIGKEY)||'{}');SG.name=String(o.name||'');SG.sig=String(o.sig||'');}catch(e){}
function saveSG(){try{localStorage.setItem(SIGKEY,JSON.stringify(SG));return true;}catch(e){alert('تعذر حفظ التوقيع على الجهاز، قد تكون المساحة ممتلئة. جرّب صورة أصغر.');return false;}}
const BLANK='<span class="blank">&nbsp;</span>';
function signerName(){return String(SG.name||'').trim();}
function applySigner(){
 const nm=signerName();
 const kvEl=$('#fbDoc [data-fb="kvname"]');
 if(kvEl)kvEl.innerHTML=(nm?P(nm)+' <span class="pn">–</span> ':'')+'عضو الفريق التنفيذي بمحافظة الدوادمي <span class="pn">–</span> قطاع السر';
 const nmEl=$('#fbDoc [data-fb="sgname"]');
 if(nmEl)nmEl.innerHTML=nm?P(nm):BLANK;
 const box=$('#fbDoc [data-fb="sigimg"]');
 if(box)box.innerHTML=SG.sig?'<img src="'+SG.sig+'" alt="التوقيع">':'<div class="sigspace"></div>';
}
function syncSignerUI(){
 const n=$('#fbName');if(n&&document.activeElement!==n)n.value=SG.name||'';
 const has=!!SG.sig;
 $('#fbSigPrev').classList.toggle('hidden',!has);
 if(has)$('#fbSigImg').src=SG.sig;else $('#fbSigImg').removeAttribute('src');
 $('#fbSigDel').classList.toggle('hidden',!has);
 $('#fbSigLbl').textContent=has?'🔁 استبدال صورة التوقيع':'🖊️ إرفاق صورة التوقيع';
 $('#fbSigNote').textContent=has?'التوقيع المرفق يظهر فوق كلمة «التوقيع» في آخر التقرير وفي الطباعة.':'لم يُرفق توقيع بعد، وسيبقى مكان التوقيع في التقرير فارغًا.';
}
/* تصغير صورة التوقيع لتوفير مساحة الحفظ */
function shrinkImage(file,cb){
 const rd=new FileReader();
 rd.onerror=()=>cb(null);
 rd.onload=()=>{const img=new Image();
  img.onerror=()=>cb(null);
  img.onload=()=>{const mx=700,k=Math.min(1,mx/Math.max(img.width,img.height));
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   try{cb(c.toDataURL('image/png'));}catch(e){cb(String(rd.result));}};
  img.src=String(rd.result);};
 rd.readAsDataURL(file);
}

/* ===== بناء نص التقرير ===== */
function buildFeedback(){
 const C=collect();const host=$('#fbDoc');
 if(!C){host.innerHTML='';syncSignerUI();$('#fbEmpty').classList.remove('hidden');$('#fbTools').classList.add('hidden');return false;}
 $('#fbEmpty').classList.add('hidden');$('#fbTools').classList.remove('hidden');
 const {rows,sorted,overall,st,I}=C;
 const school=clean(I.school), grade=gradeName(), test=clean(I.test)||'القياس المعمق', term=clean(I.term), year=clean(I.year);
 const principal=clean(I.principal);
 const nStu=Math.max(...rows.map(o=>o.A.n)), nPres=Math.max(...rows.map(o=>o.A.present));
 const sameN=rows.every(o=>o.A.n===rows[0].A.n), sameP=rows.every(o=>o.A.present===rows[0].A.present);
 const absent=Math.max(...rows.map(o=>o.A.absent));
 const allTotal=rows.every(o=>o.single);
 const multiInd=rows.filter(o=>!o.single);
 const best=sorted[0], worst=sorted[sorted.length-1];
 const tieBest=sorted.filter(o=>Math.abs(o.A.avg-best.A.avg)<0.05), tieWorst=sorted.filter(o=>Math.abs(o.A.avg-worst.A.avg)<0.05);
 const date=todayStr();
 const schoolTxt=school||'المدرسة';
 let h='';
 // الترويسة
 h+='<div class="fb-head"><div class="fb-hl"><div>وزارة التعليم</div><div>الإدارة العامة للتعليم بمنطقة الرياض</div><div>الشؤون التعليمية <span class="pn">–</span> إدارة أداء التعليم</div><div>الفريق التنفيذي بمحافظة الدوادمي <span class="pn">–</span> قطاع السر</div></div><img class="fb-logo" src="assets/moe_logo.png" alt="شعار وزارة التعليم"></div>';
 h+='<div class="fb-title">تقرير تغذية راجعة</div>';
 h+='<div class="fb-sub">نتائج '+(P(test))+(school?' <span class="pn">–</span> '+P(school):'')+' <span class="pn">–</span> '+P(grade)+'</div>';
 const sec=(n,t)=>{h+='<div class="fb-sec"><span class="fb-no">'+N(n)+'</span><span>'+t+'</span></div>';};
 const li=t=>'<li>'+t+'</li>';

 // ١ البيانات الأساسية
 sec(1,'البيانات الأساسية');
 const kv=(k,v)=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>';
 h+='<table class="fb-kv"><tbody>';
 h+=kv('المدرسة',school?P(school)+(clean(I.schoolId)?' <span class="pn">–</span> الرقم الوزاري '+P(clean(I.schoolId)):''):'<span class="muted">غير مذكورة في الملف</span>');
 h+=kv('الصف',P(grade));
 h+=kv('الاختبار',P(test));
 h+=kv('الفترة',P([term,year?'العام الدراسي '+year.replace(/\s*هـ$/,'').trim()+'هـ':''].filter(Boolean).join(' – ')||'—'));
 h+=kv('عدد الطلاب',sameN?students(nStu):rows.map(o=>P(o.s)+'<span class="pn">:</span> '+students(o.A.n)).join(' <span class="pn">–</span> '));
 h+=kv('الحاضرون',(sameP?students(nPres):rows.map(o=>P(o.s)+'<span class="pn">:</span> '+students(o.A.present)).join(' <span class="pn">–</span> '))+(absent?' <span class="pn">–</span> الغائبون<span class="pn">:</span> '+students(absent):' <span class="pn">–</span> لا يوجد غائبون'));
 h+=kv('المواد',P(joinAr(rows.map(o=>o.s))));
 if(principal)h+=kv('مدير المدرسة',P(principal));
 h+=kv('مصدر النتائج','تحليل ملف المدرسة المرفوع في منصة تحليل مؤشرات القياس المعمق');
 h+=kv('معدّ التغذية الراجعة','<span data-fb="kvname"></span>');
 h+=kv('تاريخ التقرير',P(date));
 h+='</tbody></table>';

 // المخاطبة
 h+='<div class="fb-letter"><p class="to">سعادة مدير '+(school?P(school):'المدرسة')+' حفظه الله'+(principal?' <span class="pn">–</span> '+P(principal):'')+'</p>';
 h+='<p>السلام عليكم ورحمة الله وبركاته، وبعد<span class="pn">:</span></p>';
 h+='<p>أشكر لكم ولمنسوبي المدرسة جهودكم في متابعة نواتج التعلم والعناية بمستوى الطلاب. وبعد الاطلاع على نتائج '+(P(test))+' لطلاب '+P(grade)+' وتحليلها، أضع بين يديكم هذه التغذية الراجعة بروح الشراكة والتطوير، آملًا أن تسهم توصياتها في رفع مستوى الإتقان لدى الطلاب، وتحقيق مستهدفات المدرسة.</p></div>';

 // ٢ الملخص
 sec(2,'ملخص النتائج');
 h+='<p>بلغ المتوسط العام لإتقان المدرسة في المواد المرصودة <b>'+pc(overall)+'</b>، وذلك لعدد '+students(nStu)+' في '+P(grade)+'. وفيما يلي ملخص النتائج لكل مادة<span class="pn">:</span></p>';
 h+='<div class="fb-tw"><table class="fb-tb"><thead><tr><th>المادة</th><th>الطلاب</th><th>الحاضرون</th><th>متوسط الإتقان</th><th>متقن</th><th>قريب من الإتقان</th><th>غير متقن</th><th>دعم مكثف</th></tr></thead><tbody>';
 rows.forEach(o=>{const A=o.A;h+='<tr><td><b>'+P(o.s)+'</b></td><td>'+nf(A.n,0)+'</td><td>'+nf(A.present,0)+'</td><td><b>'+pc(A.avg)+'</b></td><td>'+nf(A.levels[1],0)+'</td><td>'+nf(A.levels[2],0)+'</td><td>'+nf(A.levels[3],0)+'</td><td>'+nf(A.focus,0)+'</td></tr>';});
 h+='</tbody></table></div>';
 h+='<p class="fb-note">حدود المستويات المعتمدة في المنصة<span class="pn">:</span> متقن '+nf(st.high)+'٪ فأكثر، وقريب من الإتقان من '+nf(st.mid)+'٪ إلى أقل من '+nf(st.high)+'٪، وغير متقن أقل من '+nf(st.mid)+'٪، ويُعد الطالب بحاجة إلى دعم مكثف إذا كانت نسبته '+nf(st.focus)+'٪ فأقل <span class="pn">(</span>وهو محسوب ضمن غير المتقنين<span class="pn">)</span>.</p>';
 if(allTotal)h+='<p class="fb-note">اعتمد الملف الدرجة الإجمالية لكل مادة دون توزيع الدرجات على الأسئلة أو المؤشرات، لذلك عُرضت النتائج على مستوى المادة فقط.</p>';
 rows.forEach(o=>{const A=o.A;let t='في <b>'+P(o.s)+'</b> بلغ متوسط الإتقان <b>'+pc(A.avg)+'</b>، وبلغ عدد المتقنين '+students(A.levels[1])+'، والقريبين من الإتقان '+students(A.levels[2])+(A.levels[3]?'، وغير المتقنين '+students(A.levels[3]):'، ولا يوجد طلاب غير متقنين');
  t+=A.focus?'، منهم '+students(A.focus)+' بحاجة إلى دعم مكثف.':(A.levels[3]?'، ولا يوجد طلاب بحاجة إلى دعم مكثف.':'، ولا يوجد طلاب بحاجة إلى دعم مكثف.');h+='<p>'+t+'</p>';});

 // ٣ نقاط القوة
 sec(3,'نقاط القوة');
 let str=[];
 if(rows.length>1)str.push('أعلى المواد متوسطًا في الإتقان '+joinAr(tieBest.map(o=>'<b>'+P(o.s)+'</b>'))+' بمتوسط '+pc(best.A.avg)+'.');
 const mSubs=rows.filter(o=>o.A.levels[1]>0);
 if(mSubs.length)str.push('وجود طلاب متقنين في '+joinAr(mSubs.map(o=>'<b>'+P(o.s)+'</b> <span class="pn">(</span>'+students(o.A.levels[1])+'<span class="pn">)</span>'))+'، وهم نواة يمكن الإفادة منهم في التعلم بالأقران.');
 const noFocus=rows.filter(o=>o.A.focus===0);
 if(noFocus.length===rows.length)str.push('لا يوجد أي طالب بحاجة إلى دعم مكثف <span class="pn">(</span>'+nf(st.focus)+'٪ فأقل<span class="pn">)</span> في جميع المواد المرصودة.');
 else if(noFocus.length)str.push('لا يوجد طلاب بحاجة إلى دعم مكثف في '+joinAr(noFocus.map(o=>'<b>'+P(o.s)+'</b>'))+'.');
 const noNot=rows.filter(o=>o.A.levels[3]===0);
 if(noNot.length)str.push('لا يوجد طلاب في مستوى غير متقن في '+joinAr(noNot.map(o=>'<b>'+P(o.s)+'</b>'))+'، فجميع الحاضرين فيها بين متقن وقريب من الإتقان.');
 if(absent===0&&rows.every(o=>o.A.absent===0))str.push('اكتمال حضور الطلاب للاختبار في المواد المرصودة، مما يعطي صورة كاملة عن مستوى الصف.');
 multiInd.forEach(o=>{const top=o.inds.filter(x=>x.p>=st.high);if(top.length)str.push('في <b>'+P(o.s)+'</b> تحققت درجة الإتقان في '+indicatorsW(top.length,true)+'<span class="pn">:</span> '+joinAr(top.slice(0,4).map(x=>P(x.name)+' <span class="pn">(</span>'+pc(x.p)+'<span class="pn">)</span>'))+'.');
  else if(o.inds.length){const t=o.inds[0];str.push('في <b>'+P(o.s)+'</b> أعلى المؤشرات أداءً '+P(t.name)+' بنسبة '+pc(t.p)+'.');}});
 if(!str.length)str.push('توفر نتائج محللة لكل مادة ولكل طالب، وهي أساس يمكن البناء عليه في التخطيط للعلاج والإثراء.');
 h+='<ul class="fb-ul ok">'+str.map(li).join('')+'</ul>';

 // ٤ فرص التحسين
 sec(4,'فرص التحسين');
 let opp=[];
 if(rows.length>1&&Math.abs(best.A.avg-worst.A.avg)>=0.05)opp.push('أدنى المواد متوسطًا في الإتقان '+joinAr(tieWorst.map(o=>'<b>'+P(o.s)+'</b>'))+' بمتوسط '+pc(worst.A.avg)+'، وهي الأولى بالأولوية في المعالجة.');
 rows.forEach(o=>{const A=o.A;if(A.levels[3]>0){let t='في <b>'+P(o.s)+'</b> يوجد '+students(A.levels[3])+' في مستوى غير متقن <span class="pn">(</span>أقل من '+nf(st.mid)+'٪<span class="pn">)</span>';t+=A.focus?'، منهم '+students(A.focus)+' بحاجة إلى دعم مكثف.':'.';opp.push(t);}});
 rows.forEach(o=>{const A=o.A;if(A.levels[2]>0)opp.push('في <b>'+P(o.s)+'</b> يوجد '+students(A.levels[2])+' في مستوى قريب من الإتقان، وهم الفئة الأقرب للانتقال إلى الإتقان'+(o.nearHi.length?(o.nearHi.length<o.near.length?'، منهم '+students(o.nearHi.length)+' بنسبة '+nf((st.high+st.mid)/2)+'٪ فأكثر':'، وجميعهم بنسبة '+nf((st.high+st.mid)/2)+'٪ فأكثر'):'')+'.');});
 // طلاب غير متقنين في أكثر من مادة
 if(rows.length>1){const multi=C.studentsAll.filter(x=>rows.filter(o=>{const s=x.subs[o.s];return s&&s.p!=null&&s.level===3}).length>=2);
  if(multi.length)opp.push('يوجد '+students(multi.length)+' في مستوى غير متقن في مادتين فأكثر، ويحتاجون إلى خطة دعم مشتركة بين معلمي المواد.');}
 multiInd.forEach(o=>{const low=o.inds.filter(x=>x.p<st.mid).slice().sort((a,b)=>a.p-b.p);if(low.length)opp.push('في <b>'+P(o.s)+'</b> المؤشرات غير المتقنة <span class="pn">(</span>'+indicatorsW(low.length)+'<span class="pn">)</span><span class="pn">:</span> '+joinAr(low.slice(0,5).map(x=>P(x.name)+' <span class="pn">(</span>'+pc(x.p)+'<span class="pn">)</span>'))+'.');
  else{const bl=o.inds.filter(x=>x.p<st.high).slice().sort((a,b)=>a.p-b.p);if(bl.length)opp.push('في <b>'+P(o.s)+'</b> أدنى المؤشرات أداءً '+joinAr(bl.slice(0,3).map(x=>P(x.name)+' <span class="pn">(</span>'+pc(x.p)+'<span class="pn">)</span>'))+'، وهي دون حد الإتقان.');}});
 if(allTotal)opp.push('عدم توفر درجات الأسئلة أو المؤشرات في الملف يحول دون تحديد المهارات الأضعف داخل كل مادة، ويحسن رصد درجات الأسئلة في الفترات القادمة لتحليل أدق.');
 if(absent>0)opp.push('غياب '+students(absent)+' عن الاختبار يقلل من اكتمال صورة النتائج، ويلزم التأكد من قياس مستواهم.');
 if(!opp.length)opp.push('المحافظة على مستوى الإتقان الحالي ورفعه لدى جميع الطلاب.');
 h+='<ul class="fb-ul op">'+opp.map(li).join('')+'</ul>';

 // ٥ التوصيات
 sec(5,'التوصيات');
 h+='<p>انطلاقًا من النتائج أعلاه، أوصي قيادة المدرسة بتنفيذ ما يلي، مع تحديد المسؤول والمتابعة ومؤشر النجاح لكل توصية<span class="pn">:</span></p>';
 const R=[];
 const lowSubs=rows.filter(o=>o.A.avg<st.high).slice().sort((a,b)=>a.A.avg-b.A.avg);
 // ١ أولوية المادة الأدنى
 if(rows.length>1&&Math.abs(best.A.avg-worst.A.avg)>=0.05)R.push({t:'إعطاء الأولوية في المعالجة لمادة '+joinAr(tieWorst.map(o=>o.s)),
  a:'اعتماد مادة '+joinAr(tieWorst.map(o=>o.s))+' <span class="pn">(</span>متوسط الإتقان '+pc(worst.A.avg)+'<span class="pn">)</span> أولوية أولى في خطة التحسين، وتخصيص وقت إضافي لها في الجدول والبرامج العلاجية حتى ترتفع إلى مستوى بقية المواد.',
  o:'قائد المدرسة بالتنسيق مع '+joinAr(tieWorst.map(o=>teacher(o.s))),f:'متابعة أسبوعية لتقدم المادة في اجتماع فريق التحسين.',k:'ارتفاع متوسط الإتقان في المادة في القياس القادم مقارنة بـ '+pc(worst.A.avg)+'.'});
 // ٢ غير المتقنين
 const nmSubs=rows.filter(o=>o.A.levels[3]>0);
 if(nmSubs.length){const tot=nmSubs.map(o=>P(o.s)+' <span class="pn">(</span>'+students(o.A.levels[3])+'<span class="pn">)</span>');
  R.push({t:'برنامج علاجي مكثف للطلاب غير المتقنين',
  a:'حصر الطلاب غير المتقنين في '+joinAr(tot)+' بأسمائهم، وتنفيذ برنامج علاجي لهم يتضمن حصصًا علاجية مركزة، وأوراق عمل متدرجة، وتدريبًا مستمرًا على نمط أسئلة القياس المعمق، مع قياس قبلي وبعدي لكل طالب.',
  o:joinAr(nmSubs.map(o=>teacher(o.s)))+'، بإشراف قائد المدرسة',f:'متابعة أسبوعية لتقدم كل طالب وتوثيقها في سجل العلاج.',k:'انتقال الطلاب غير المتقنين إلى مستوى قريب من الإتقان فأعلى، وانخفاض عددهم عن العدد الحالي في القياس القادم.'});}
 // ٣ الدعم المكثف
 const fcSubs=rows.filter(o=>o.A.focus>0);
 if(fcSubs.length)R.push({t:'دعم فردي عاجل للطلاب المحتاجين إلى دعم مكثف',
  a:'إعداد خطة فردية لكل طالب نسبته '+nf(st.focus)+'٪ فأقل في '+joinAr(fcSubs.map(o=>P(o.s)+' <span class="pn">(</span>'+students(o.A.focus)+'<span class="pn">)</span>'))+'، تبدأ بتحديد الفاقد في المهارات الأساسية ومعالجته، مع متابعة يومية قصيرة.',
  o:joinAr(fcSubs.map(o=>teacher(o.s)))+'، ومنسق المادة',f:'تقرير فردي أسبوعي عن تقدم كل طالب يُعرض على قائد المدرسة.',k:'تجاوز جميع هؤلاء الطلاب حد الدعم المكثف '+nf(st.focus)+'٪ في القياس القادم.'});
 // ٤ القريبون من الإتقان
 const nrSubs=rows.filter(o=>o.A.levels[2]>0);
 if(nrSubs.length)R.push({t:'رفع مستوى الطلاب القريبين من الإتقان إلى الإتقان',
  a:'تنفيذ برنامج إثرائي مركز للطلاب القريبين من الإتقان في '+joinAr(nrSubs.map(o=>P(o.s)+' <span class="pn">(</span>'+students(o.A.levels[2])+'<span class="pn">)</span>'))+'، يركز على المهارات التي فقدوا فيها درجات، ويبدأ بالأقرب إلى حد الإتقان، فهذه الفئة هي الأسرع أثرًا في رفع نسبة الإتقان.',
  o:joinAr(nrSubs.map(o=>teacher(o.s))),f:'قياس قصير كل أسبوعين لمتابعة انتقال الطلاب إلى الإتقان.',k:'بلوغ هؤلاء الطلاب حد الإتقان '+nf(st.high)+'٪ فأكثر، وارتفاع عدد المتقنين في كل مادة عن العدد الحالي.'});
 // ٥ المؤشرات الضعيفة
 if(multiInd.length){const parts=[];multiInd.forEach(o=>{const low=o.inds.filter(x=>x.p<st.high).slice().sort((a,b)=>a.p-b.p).slice(0,3);if(low.length)parts.push('<b>'+P(o.s)+'</b><span class="pn">:</span> '+joinAr(low.map(x=>P(x.name)+' <span class="pn">(</span>'+pc(x.p)+(x.notM?'، والطلاب غير المتقنين فيه '+students(x.notM):'')+'<span class="pn">)</span>')));});
  if(parts.length)R.push({t:'معالجة المؤشرات الأضعف وفق الخطة العلاجية في المنصة',a:'تنفيذ الإجراءات العلاجية الواردة في تبويب الخطة العلاجية للمؤشرات الأضعف، وهي '+parts.join('، و')+'، مع تدريب الطلاب على نمط الأسئلة المرتبطة بكل مؤشر.',
   o:'معلمو المواد ومنسقو المواد',f:'إعادة قياس كل مؤشر مستهدف بعد تنفيذ الإجراء العلاجي.',k:'ارتفاع نسبة الإتقان في كل مؤشر مستهدف عن نسبته الحالية.'});}
 // ٦ المتقنون
 if(mSubs.length)R.push({t:'الإثراء والمحافظة على مستوى المتقنين',a:'تقديم أنشطة إثرائية وتحديات عليا للطلاب المتقنين في '+joinAr(mSubs.map(o=>P(o.s)+' <span class="pn">(</span>'+students(o.A.levels[1])+'<span class="pn">)</span>'))+'، وإشراكهم في التعلم بالأقران لدعم زملائهم، بما يعزز تمكنهم ويرفع مستوى الصف.',
  o:joinAr(mSubs.map(o=>teacher(o.s))),f:'متابعة مستوى المتقنين في كل قياس.',k:'ثبات الطلاب المتقنين في مستوى الإتقان أو زيادتهم.'});
 // ٧ رصد الأسئلة
 if(allTotal)R.push({t:'رصد درجات الأسئلة والمؤشرات في الفترات القادمة',a:'رصد درجة كل سؤال وربطها بالمؤشر وناتج التعلم في ملف تحليل المؤشرات، بدل الاكتفاء بالدرجة الإجمالية، حتى يمكن تحديد المهارات الأضعف بدقة وتوجيه العلاج إليها.',
  o:'منسقو المواد ومعلموها',f:'مراجعة اكتمال رصد الأسئلة بعد كل اختبار.',k:'توفر تحليل على مستوى المؤشرات لكل مادة في التقرير القادم.'});
 // ٨ المتابعة وقياس الأثر
 R.push({t:'متابعة دورية لقياس أثر البرامج',a:'عقد اجتماع دوري لفريق التحسين في المدرسة لمراجعة تقدم كل فئة من الطلاب، ومقارنة نتائجها بنتائج هذا التقرير، وتعديل الإجراءات التي لم تحقق أثرًا.',
  o:'قائد المدرسة ومنسقو المواد',f:'اجتماع متابعة كل أسبوعين، وتقرير أثر مختصر بعد كل قياس.',k:'تحسن متوسط الإتقان العام للمدرسة مقارنة بـ '+pc(overall)+'، وانخفاض عدد غير المتقنين في كل مادة.'});
 // ٩ الشراكة مع الأسرة
 if(nmSubs.length||fcSubs.length)R.push({t:'إشراك أولياء الأمور في دعم الطلاب',a:'إطلاع ولي أمر كل طالب غير متقن على مستواه وعلى الخطة العلاجية المخصصة له، وتحديد دور الأسرة في المتابعة المنزلية.',
  o:'قائد المدرسة ومعلمو المواد',f:'توثيق التواصل مع أولياء الأمور ومتابعة استجابتهم.',k:'انتظام الطلاب المستهدفين في البرامج العلاجية وتحسن أدائهم.'});
 h+='<div class="fb-recs">'+R.map((r,i)=>'<div class="fb-rec"><div class="fb-rt"><span class="fb-rn">'+N(i+1)+'</span>'+P(r.t)+'</div><div class="fb-rg"><div><b>الإجراء<span class="pn">:</span></b> '+r.a+'</div><div><b>المسؤول<span class="pn">:</span></b> '+r.o+'</div><div><b>المتابعة<span class="pn">:</span></b> '+r.f+'</div><div><b>مؤشر النجاح<span class="pn">:</span></b> '+r.k+'</div></div></div>').join('')+'</div>';

 // ٦ التقييم العام
 h+='<div class="fb-keep">';
 sec(6,'التقييم العام');
 let ev='';
 const lvlAll=overall>=st.high?'متقن':overall>=st.mid?'قريب من الإتقان':'غير متقن';
 ev+='تظهر نتائج '+P(grade)+(school?' في '+P(school):'')+' متوسط إتقان عامًا قدره <b>'+pc(overall)+'</b>، ويقع في مستوى <b>'+lvlAll+'</b> وفق حدود المنصة. ';
 if(rows.length>1&&Math.abs(best.A.avg-worst.A.avg)>=0.05)ev+='وتتفاوت المواد بين '+pc(best.A.avg)+' في '+joinAr(tieBest.map(o=>P(o.s)))+' و'+pc(worst.A.avg)+' في '+joinAr(tieWorst.map(o=>P(o.s)))+'. ';
 const totNear=rows.reduce((a,o)=>a+o.A.levels[2],0), totNot=rows.reduce((a,o)=>a+o.A.levels[3],0);
 if(totNear>0)ev+='ويشكل الطلاب القريبون من الإتقان فرصة حقيقية لرفع النتائج إذا وُجه لهم دعم مركز، ';
 if(totNot>0)ev+='فيما يحتاج الطلاب غير المتقنين إلى برنامج علاجي جاد ومنتظم. ';
 ev=ev.replace(/، $/,'. ');
 ev+='وأثق بقدرة قيادة المدرسة ومعلميها على تحقيق تقدم ملموس من خلال تنفيذ التوصيات أعلاه ومتابعة أثرها، وأنا على استعداد لأي تعاون أو دعم تحتاجه المدرسة.';
 h+='<p>'+ev+'</p>';

 // التوقيع
 h+='<div class="fb-sign"><div class="fb-sg"><div>معدّ التغذية الراجعة</div><div class="nm" data-fb="sgname"></div><div>عضو الفريق التنفيذي بمحافظة الدوادمي <span class="pn">–</span> قطاع السر</div><div>التاريخ<span class="pn">:</span> '+P(date)+'</div><div data-fb="sigimg"></div><div>التوقيع<span class="pn">:</span></div></div></div>';
 h+='<div class="fb-foot">© ١٤٤٨هـ عبدالله خالد العتيبي <span class="pn">–</span> جميع الحقوق محفوظة، يُمنع النسخ أو إعادة النشر دون إذن</div></div>';
 host.innerHTML=h;host.setAttribute('contenteditable','true');host.setAttribute('spellcheck','false');
 applySigner();syncSignerUI();
 return true;
}

function printFeedback(){if(!buildFeedback()){return;}const pa=$('#printArea');pa.innerHTML='<div class="fb-doc">'+$('#fbDoc').innerHTML+'</div>';pa.classList.add('fbprint');document.body.classList.add('fb-printing');
 const imgs=Array.from(pa.querySelectorAll('img'));Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(()=>window.print(),150));}
addEventListener('afterprint',()=>{if(document.body.classList.contains('fb-printing')){document.body.classList.remove('fb-printing');const pa=$('#printArea');pa.innerHTML='';pa.classList.remove('fbprint');}});
addEventListener('beforeprint',()=>{if(!document.body.classList.contains('fb-printing')&&$('#v-fb').classList.contains('on')&&$('#fbDoc').innerHTML){const pa=$('#printArea');pa.innerHTML='<div class="fb-doc">'+$('#fbDoc').innerHTML+'</div>';document.body.classList.add('fb-printing');}});


/* أحداث خانة الاسم وإرفاق التوقيع */
document.addEventListener('input',e=>{if(e.target&&e.target.id==='fbName'){SG.name=e.target.value;saveSG();applySigner();}});
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='fbSigFile')return;const f=t.files&&t.files[0];if(!f)return;
 if(!/^image\//.test(f.type||'')&&!/\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name||'')){alert('يرجى اختيار ملف صورة للتوقيع.');t.value='';return;}
 shrinkImage(f,d=>{t.value='';if(!d){alert('تعذرت قراءة صورة التوقيع، جرّب صورة أخرى.');return;}const old=SG.sig;SG.sig=d;if(!saveSG()){SG.sig=old;return;}applySigner();syncSignerUI();});});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#fbSigDel');if(!t)return;SG.sig='';saveSG();applySigner();syncSignerUI();});

window.__FB={build:buildFeedback,print:printFeedback,collect};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.v==='fb'||t.dataset.go==='fb'){setTimeout(buildFeedback,0);}if(t.id==='fbPrint')printFeedback();if(t.id==='fbRefresh'){buildFeedback();}});
// إعادة البناء عند أي تغيير في البيانات أو عند فتح التبويب
const obs=new MutationObserver(()=>{if($('#v-fb').classList.contains('on'))buildFeedback();});
obs.observe($('#v-fb'),{attributes:true,attributeFilter:['class']});
setTimeout(()=>{if($('#v-fb').classList.contains('on'))buildFeedback();},0);
})();
