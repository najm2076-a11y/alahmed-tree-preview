(()=>{'use strict';
const U='https://vqruuclzeztweqdryuyl.supabase.co',K='sb_publishable_L_ixaWKoGY_gUDbLGweR1w_oQ62Inug';let db,session,admin=false,assistantCanApprove=false,assistantDisplayName='',settings={};
const waitTreeAdmin=async()=>{for(let i=0;i<40;i++){if(typeof window.__familyTreeSetAdmin==='function')return true;await new Promise(r=>setTimeout(r,150))}return false};const treeAdmin=async v=>{if(!v){if(typeof window.__familyTreeSetAdmin==='function')return await window.__familyTreeSetAdmin(null,null);return true}if(!db)return false;if(!await waitTreeAdmin())return false;return await window.__familyTreeSetAdmin(db,'admin')===true};
const $=s=>document.querySelector(s),E=(t,p={},par)=>{let n=document.createElement(t);Object.entries(p).forEach(([k,v])=>k==='text'?n.textContent=v:n.setAttribute(k,v));if(par)par.append(n);return n};
function css(){let s=E('style');s.textContent='#familyTicker{display:none;flex-direction:column;gap:4px;padding:5px;background:var(--card)}.ft{overflow:hidden;white-space:nowrap;padding:6px;border-radius:8px;font-size:13px;font-weight:bold}.ft span{display:inline-block;width:max-content;white-space:nowrap;animation:ftmove 22s linear infinite;will-change:transform}.ft.happy{background:#e8f3df;color:#285a2b}.ft.sad{background:#eee9e9;color:#5b3434}@keyframes ftmove{from{transform:translateX(-100%)}to{transform:translateX(100%)}}#faPanel{display:none;position:fixed;inset:0;z-index:99999;background:#0009;align-items:center;justify-content:center;padding:12px}#faPanel .card{background:var(--card);color:var(--fg);padding:16px;border-radius:14px;width:min(700px,100%);max-height:94vh;overflow:auto}#faPanel label{display:flex;flex-direction:column;gap:4px;margin:7px 0;font-size:13px}#faPanel input,#faPanel textarea,#faPanel select{padding:9px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--fg);font:inherit}#faPanel textarea{min-height:65px}#faPanel .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}#faPanel .actions{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}#faPanel .item{padding:9px 0;border-top:1px solid var(--bd);display:flex;justify-content:space-between;gap:8px}#faPanel .msg{font-size:13px;white-space:pre-wrap}';document.head.append(s)}
function apply(v){settings=v||{};let map={bg:'--bg',fg:'--fg',card:'--card',accent:'--ac',border:'--bd',branchTop:'--sky1',branchBottom:'--sky2'};Object.entries(map).forEach(([k,c])=>settings[k]&&document.documentElement.style.setProperty(c,settings[k]));const fs=Math.max(8,Math.min(28,Number(settings.nameFontSize)||13));document.documentElement.style.setProperty('--name-font-size',fs+'px');document.documentElement.style.setProperty('--name-font-weight',settings.nameFontWeight==='bold'?'700':'400');if(window.__familyTreeSetNameTypography)window.__familyTreeSetNameTypography(fs,settings.nameFontWeight);if(window.__familyTreeSetLeafStyle)window.__familyTreeSetLeafStyle(settings.leafStyle||'oval');if(settings.pageTitle&&$('header h1'))$('header h1').textContent=settings.pageTitle}
function tick(rows){let t=$('#familyTicker');if(!t){t=E('div',{id:'familyTicker'});$('header')?.after(t)}t.replaceChildren();let now=Date.now();(rows||[]).filter(a=>a.is_enabled&&Date.parse(a.starts_at)<=now&&(!a.ends_at||Date.parse(a.ends_at)>=now)).forEach(a=>{let x=E('div',{class:'ft '+a.category},t);E('span',{text:(a.category==='happy'?'🌷 ':'🕊️ ')+a.title+(a.event_name?' — '+a.event_name:'')+' : '+a.message},x)});t.style.display=t.children.length?'flex':'none'}
async function publicLoad(){let [s,a]=await Promise.all([db.from('site_settings').select('settings').eq('id',true).maybeSingle(),db.from('preview_family_announcements').select('*')]);if(s.data)apply(s.data.settings);if(!a.error)tick(a.data)}
function panel(){let p=$('#faPanel');if(p)return p;p=E('div',{id:'faPanel'});let c=E('div',{class:'card'},p),top=E('div',{class:'actions'},c);E('h2',{text:'إدارة الموقع'},c);let msg=E('p',{class:'msg'},c),body=E('div',{},c);let close=E('button',{text:'إغلاق'},top);close.onclick=()=>p.style.display='none';p.msg=msg;p.body=body;document.body.append(p);return p}
const say=t=>panel().msg.textContent=t,clear=n=>n.replaceChildren();
function field(p,l,type,val=''){let w=E('label',{},p);E('span',{text:l},w);let i=E(type==='textarea'?'textarea':'input',{},w);if(type!=='textarea')i.type=type;i.value=val;return i}
function btn(p,t,fn){let b=E('button',{text:t},p);b.onclick=fn;return b}
function login(){let p=panel(),b=p.body;clear(b);say(db?'دخول المشرف بالبريد وكلمة المرور.':'جارٍ الاتصال بخدمة تسجيل الدخول...');let em=field(b,'البريد الإلكتروني','email'),pw=field(b,'كلمة المرور','password'),a=E('div',{class:'actions'},b);let submit=btn(a,'دخول',async()=>{submit.disabled=true;try{if(!db)throw new Error('لم تجهز خدمة تسجيل الدخول بعد. حدّث الصفحة وانتظر قليلاً ثم أعد المحاولة.');say('جارٍ التحقق من بيانات الدخول...');let r=await db.auth.signInWithPassword({email:em.value.trim(),password:pw.value});if(r.error)throw r.error;if(!r.data.session)throw new Error('لم يتم إنشاء جلسة دخول. تحقق من إعدادات المصادقة في Supabase.');session=r.data.session;await verify()}catch(e){say('تعذر تسجيل الدخول: '+(e?.message||String(e)));}finally{submit.disabled=false}})}
async function verify(){treeAdmin(false);admin=false;assistantCanApprove=false;assistantDisplayName='';try{if(!session)return login();say('تم تسجيل الدخول، جارٍ التحقق من صلاحية المشرف...');let r=await db.from('family_members').select('role,display_name').eq('user_id',session.user.id).maybeSingle();if(r.error)throw new Error('تعذر قراءة صلاحية المشرف: '+r.error.message);if(!r.data){
  const pm=await db.from('preview_members').select('status,display_name,role').eq('user_id',session.user.id).maybeSingle();
  if(pm.error)throw pm.error;
  if(pm.data&&pm.data.status==='approved'&&pm.data.role==='assistant'){
   const pp=await db.from('preview_assistant_permissions').select('permission_key,is_enabled').eq('user_id',session.user.id);
   if(pp.error)throw pp.error;
   const caps=new Map((pp.data||[]).map(x=>[x.permission_key,x.is_enabled]));
   assistantCanApprove=caps.get('approve_members')===true;
   assistantDisplayName=pm.data.display_name||session.user.email;
   if(assistantCanApprove||caps.get('manage_announcement')===true||caps.get('manage_design')===true){const p=$('#faPanel');if(p)p.style.display='none';return}
  }
  say('هذا الحساب لا يملك صلاحية إدارة طلبات العضوية.');return
 }if(r.data.role!=='admin'){say('هذا الحساب لا يملك صلاحية إدارة الموقع.');return}admin=true;assistantCanApprove=false;if(!await treeAdmin(true)){admin=false;throw new Error('تعذر تفعيل صلاحية إدارة الشجرة. حدّث الصفحة ثم أعد تسجيل الدخول.')}if(typeof window.__familyTreeConnectSupabase==='function'){await window.__familyTreeConnectSupabase(db,session.user.id)}else{window.__familyTreePendingSupabase={client:db,userId:session.user.id}}home(r.data.display_name||session.user.email)}catch(e){treeAdmin(false);admin=false;say('خطأ أثناء التحقق من صلاحية المشرف: '+(e?.message||String(e)))}}
function assistantRequests(){
 const p=panel(),b=p.body;clear(b);say('');
 E('h3',{text:'طلبات إنشاء الحساب'},b);
 E('p',{text:'مرحباً '+assistantDisplayName+' — يمكنك مراجعة طلبات العضوية فقط.'},b);
 const requests=E('section',{},b);
 async function decide(userId,status,button){
  if((!admin&&!assistantCanApprove)||!session)return say('لا تملك صلاحية مراجعة طلبات العضوية.');
  button.disabled=true;
  try{
   const result=await db.rpc('admin_review_preview_member',{p_target_user_id:userId,p_status:status});
   if(result.error)throw result.error;
   say(status==='approved'?'تم قبول العضو بنجاح.':'تم رفض طلب العضوية.');
   await load();
  }catch(e){say('تعذر تحديث الطلب: '+(e?.message||String(e)))}
  finally{button.disabled=false}
 }
 async function load(){
  clear(requests);
  E('h4',{text:'طلبات بانتظار الموافقة'},requests);
  const r=await db.rpc('preview_get_pending_members');
  if(r.error){E('p',{text:'تعذر تحميل الطلبات: '+r.error.message},requests);return}
  if(!r.data||!r.data.length){E('p',{text:'لا توجد طلبات معلّقة حالياً.'},requests);return}
  r.data.forEach(person=>{
   const item=E('div',{class:'item'},requests),info=E('div',{},item);
   E('b',{text:person.display_name||'عضو جديد'},info);
   E('small',{text:'طلب عضوية جديد'},info);
   const actions=E('div',{class:'actions'},item);
   const approve=btn(actions,'قبول العضو',()=>decide(person.user_id,'approved',approve));
   const reject=btn(actions,'رفض الطلب',()=>decide(person.user_id,'rejected',reject));
  });
 }
 load();
}
function assistantHome(caps){let p=panel();p.style.display='flex';let b=p.body;clear(b);say('مرحباً '+assistantDisplayName+' — لوحة المشرف المساعد');let a=E('div',{class:'actions'},b),content=E('div',{},b);if(caps.get('approve_members')===true)btn(a,'طلبات العضوية',()=>assistantRequests());if(caps.get('manage_announcement')===true)btn(a,'المناسبات والإعلانات',()=>{if(window.__openAssistantAnnouncements)window.__openAssistantAnnouncements();else say('تعذر التحقق من صلاحية إدارة المناسبات. أعد تحميل الصفحة.');});if(caps.get('manage_design')===true)btn(a,'تصميم الموقع',()=>assistantDesign());btn(a,'تسجيل الخروج',async()=>{await db.auth.signOut();session=null;admin=false;assistantCanApprove=false;await treeAdmin(false);login()})}
function home(name){let p=panel(),b=p.body;clear(b);say('مرحباً '+name+' — لوحة المشرف');let a=E('div',{class:'actions'},b),content=E('div',{},b);btn(a,'تصميم الموقع',()=>design(content));btn(a,'المناسبات والإعلانات',()=>events(content));btn(a,'الطباعة والاستيراد والتصدير',()=>treeTools(content));btn(a,'إدارة أعضاء العائلة',()=>members(content));btn(a,'إدارة المشرفين والصلاحيات',()=>assistants(content));btn(a,'سجل التدقيق',()=>audit(content));btn(a,'تسجيل الخروج',async()=>{await db.auth.signOut();session=null;admin=false;await treeAdmin(false);login()});btn(a,'إدارة تنسيق الأغصان',()=>{if(window.__openPreviewLayout)window.__openPreviewLayout();else say('حدّث الصفحة ثم أعد المحاولة.')});}
function members(b){
 const requests=E('section',{},b);
 async function loadPreviewRequests(){
  clear(requests);
  E('h4',{text:'طلبات إنشاء الحساب — بانتظار الموافقة'},requests);
  const r=await db.rpc('preview_get_pending_members');
  if(r.error){E('p',{text:'تعذر تحميل طلبات التسجيل: '+r.error.message},requests);return}
  if(!r.data.length){E('p',{text:'لا توجد طلبات معلّقة حالياً.'},requests);return}
  r.data.forEach(person=>{
   const item=E('div',{class:'item'},requests),info=E('div',{},item);
   E('b',{text:person.display_name||'عضو جديد'},info);
   E('small',{text:'تاريخ الطلب: '+new Date(person.created_at).toLocaleString('ar-SA')+' | UID: '+person.user_id},info);
   const actions=E('div',{class:'actions'},item);
   const approve=btn(actions,'قبول العضو',()=>review(person.user_id,'approved',approve));
   const reject=btn(actions,'رفض الطلب',()=>review(person.user_id,'rejected',reject));
  });
 }
 async function review(userId,status,button){
  if((!admin&&!assistantCanApprove)||!session)return say('لا تملك صلاحية مراجعة طلبات العضوية.');
  button.disabled=true;
  try{
   const r=await db.rpc('admin_review_preview_member',{p_target_user_id:userId,p_status:status});
   if(r.error)throw r.error;
   say(status==='approved'?'تم قبول العضو، ويمكنه الآن تسجيل الدخول ورؤية الشجرة.':'تم رفض طلب العضوية.');
   await loadPreviewRequests();
  }catch(e){say('تعذر تحديث طلب العضوية: '+(e?.message||String(e)))}
  finally{button.disabled=false}
 }
 loadPreviewRequests();
 memberTreeLinks(b);
 let name=field(b,'اسم العضو','text'),email=field(b,'البريد الإلكتروني','email'),a=E('div',{class:'actions'},b);let send=btn(a,'إرسال الدعوة',async()=>{if(!admin||!session)return say('هذه العملية للمشرف فقط.');if(!name.value.trim()||!email.value.trim())return say('أدخل اسم العضو والبريد الإلكتروني.');send.disabled=true;say('جارٍ إرسال الدعوة...');try{let r=await db.functions.invoke('invite-member',{body:{name:name.value.trim(),email:email.value.trim()}});if(r.error)throw r.error;if(r.data?.error)throw new Error(r.data.error);if(!r.data?.success)throw new Error('لم يصل تأكيد نجاح الدعوة.');say(r.data.message||'تم إرسال الدعوة بنجاح.');name.value='';email.value=''}catch(e){say('تعذر إرسال الدعوة: '+(e?.message||String(e)))}finally{send.disabled=false}});E('p',{text:'تأكد من صحة البريد الإلكتروني؛ ستصل رسالة الدعوة إلى هذا العنوان.'},b)}


async function memberTreeLinks(b){
 const box=E('section',{},b);
 E('h4',{text:'ربط العضو بشخص من الشجرة'},box);
 E('p',{text:'اختر حساباً معتمداً، ثم ابحث عن اسم الشخص الموجود في الشجرة واربط الحساب به. هذه العملية للمشرف العام فقط.'},box);
 const [mr,p1,p2,lr,tr]=await Promise.all([
  db.from('preview_members').select('user_id,display_name,role').eq('status','approved').order('display_name'),
  db.rpc('admin_list_preview_tree_people').order('person_name').range(0,999),
  db.rpc('admin_list_preview_tree_people').order('person_name').range(1000,1999),
  db.from('preview_member_tree_links').select('user_id,person_id'),
  db.from('family_tree_preview_secure').select('tree_data').eq('id',true).maybeSingle()
 ]);
 if(mr.error){E('p',{text:'تعذر تحميل الأعضاء: '+mr.error.message},box);return}
 if(p1.error){E('p',{text:'تعذر تحميل أسماء الشجرة: '+p1.error.message},box);return}
 if(p2.error){E('p',{text:'تعذر تحميل بقية أسماء الشجرة: '+p2.error.message},box);return}
 if(lr.error){E('p',{text:'تعذر تحميل روابط الأعضاء: '+lr.error.message},box);return}
 if(tr.error){E('p',{text:'تعذر تحميل تسلسل أسماء الآباء: '+tr.error.message},box);return}
 const people=[...(p1.data||[]),...(p2.data||[])].filter(x=>x.person_id&&x.person_name);
 const lineage=new Map();
 const treeRoot=tr.data?.tree_data?.root;
 if(treeRoot){
  const ancestors=(treeRoot.anc||[]).slice().reverse().map(x=>typeof x==='string'?{name:x}:x);
  const visit=(node,parents=[])=>{
   if(!node||typeof node!=='object')return;
   const chain=[node,...parents].filter(x=>x&&x.name);
   if(node.id&&node.name)lineage.set(String(node.id),chain.slice(0,4).map(x=>x.name).join(' — '));
   (Array.isArray(node.kids)?node.kids:[]).forEach(child=>visit(child,chain));
  };
  visit(treeRoot,ancestors);
 }
 people.forEach(x=>x.full_name=lineage.get(String(x.person_id))||x.person_name);
 const links=new Map((lr.data||[]).map(x=>[x.user_id,x.person_id]));
 if(!mr.data.length){E('p',{text:'لا توجد حسابات معتمدة لربطها حالياً.'},box);return}
 if(!people.length){E('p',{text:'لم يتم العثور على أشخاص صالحين في الشجرة.'},box);return}
 const member=E('select',{},box);
 E('option',{value:'',text:'اختر العضو المعتمد'},member);
 mr.data.forEach(x=>E('option',{value:x.user_id,text:(x.display_name||'عضو بدون اسم')+(x.role==='assistant'?' — مشرف مساعد':'')},member));
 const search=field(box,'ابحث بالاسم أو اسم الأب أو الجد','text');
 const person=E('select',{},box);
 const current=E('p',{text:'الرابط الحالي: لم يتم اختيار عضو.'},box);
 const info=E('small',{text:'عدد الأشخاص المتاحين: '+people.length},box);
 const actions=E('div',{class:'actions'},box);
 const save=btn(actions,'حفظ الربط',async()=>{
  if(!admin||!session)return say('هذه العملية للمشرف العام فقط.');
  if(!member.value)return say('اختر العضو أولاً.');
  if(!person.value)return say('اختر الشخص من الشجرة أولاً.');
  const old=links.get(member.value);
  if(old&&old!==person.value&&!confirm('هذا العضو مرتبط حالياً بشخص آخر. هل تريد تغيير الربط؟'))return;
  save.disabled=true;
  try{
   const r=await db.rpc('admin_link_preview_member_to_person',{
    p_target_user_id:member.value,
    p_person_id:person.value
   });
   if(r.error)throw r.error;
   if(r.data!==true)throw new Error('لم تؤكد قاعدة البيانات نجاح الربط.');
   links.set(member.value,person.value);
   updateCurrent();
   say('تم ربط العضو بالشخص المحدد بنجاح.');
  }catch(e){say('تعذر ربط العضو: '+(e?.message||String(e)))}
  finally{save.disabled=false}
 });
 function fillPeople(){
  const q=search.value.trim().toLocaleLowerCase('ar');
  const selected=person.value;
  person.replaceChildren();
  E('option',{value:'',text:'اختر الشخص من الشجرة'},person);
  const matches=people.filter(x=>(x.full_name+' '+x.person_name+' '+x.person_id).toLocaleLowerCase('ar').includes(q));
  matches.forEach(x=>E('option',{value:x.person_id,text:x.full_name+' — '+x.person_id},person));
  if(matches.some(x=>x.person_id===selected))person.value=selected;
  info.textContent='عدد النتائج: '+matches.length+' من '+people.length+' — الاسم ثم الأب ثم الجد ثم جد الأب';
 }
 function updateCurrent(){
  const id=links.get(member.value);
  const found=people.find(x=>x.person_id===id);
  current.textContent=id
   ? 'الرابط الحالي: '+(found?found.full_name:'شخص غير موجود في القائمة')+' — '+id
   : 'الرابط الحالي: لا يوجد ربط لهذا العضو.';
  if(id&&people.some(x=>x.person_id===id))person.value=id;
  else person.value='';
 }
 search.addEventListener('input',fillPeople);
 member.addEventListener('change',updateCurrent);
 fillPeople();
 updateCurrent();
}

async function assistants(b){
 clear(b);
 E('h3',{text:'إدارة الأعضاء والمشرفين والصلاحيات'},b);
 E('p',{text:'تظهر هنا جميع الحسابات المعتمدة في نسخة المعاينة. يمكنك إعداد دور العضو وصلاحيات المشرف المساعد.'},b);
 E('p',{text:'تنبيه: حسابات المشرف المساعد تبقى للعرض فقط حالياً؛ لن تُمنح صلاحيات تعديل فعلية قبل ربط كل صلاحية بأدواتها والتحقق من حمايتها.'},b);
 const list=E('div',{},b);
 async function load(){
  clear(list);
  if(!admin||!session)return say('هذه الصفحة للمشرف العام فقط.');
  say('جارٍ تحميل الأعضاء المعتمدين...');
  const [mr,pr]=await Promise.all([
   db.from('preview_members').select('user_id,display_name,role,created_at').eq('status','approved').order('display_name'),
   db.from('family_permissions').select('permission_key,permission_name').order('permission_key')
  ]);
  if(mr.error)return say('تعذر تحميل الأعضاء المعتمدين: '+mr.error.message);
  if(pr.error)return say('تعذر تحميل قائمة الصلاحيات: '+pr.error.message);
  if(!mr.data.length){E('p',{text:'لا يوجد أعضاء معتمدون في نسخة المعاينة حتى الآن.'},list);say('تم الفحص.');return}
  for(const person of mr.data){
   const section=E('section',{class:'item'},list),inner=E('div',{},section);
   const role=person.role==='assistant'?'مشرف مساعد':'عضو عادي';
   E('b',{text:(person.display_name||'عضو بدون اسم')+' — '+role},inner);

   const actions=E('div',{class:'actions'},section);
   const change=btn(actions,person.role==='assistant'?'إلغاء صفة المشرف المساعد':'ترقية إلى مشرف مساعد',async()=>{
    if(!admin||!session)return say('هذه العملية للمشرف العام فقط.');
    if(person.role!=='assistant'&&!confirm('هل تريد ترقية هذا العضو إلى مشرف مساعد؟'))return;
    if(person.role==='assistant'&&!confirm('هل تريد إعادة هذا الحساب إلى عضو عادي؟'))return;
    change.disabled=true;
    try{
     const r=await db.rpc('admin_set_preview_assistant_role',{p_target_user_id:person.user_id,p_make_assistant:person.role!=='assistant'});
     if(r.error)throw r.error;
     say(person.role==='assistant'?'تمت إعادة الحساب إلى عضو عادي.':'تم تسجيل الحساب كمشرف مساعد. صلاحياته الفعلية ما زالت معطلة لحين استكمال ربط الحماية.');
     await load();
    }catch(e){say('تعذر تغيير دور العضو: '+(e?.message||String(e)))}
    finally{change.disabled=false}
   });
   change.style.cssText='width:fit-content;max-width:100%;min-width:0;min-height:0;height:auto;flex:0 0 auto;align-self:flex-start;display:inline-flex;align-items:center;justify-content:center;padding:7px 12px;line-height:1.35;white-space:normal;';
   if(person.role==='assistant'){
    const [gr]=await Promise.all([
     db.from('preview_assistant_permissions').select('permission_key,is_enabled').eq('user_id',person.user_id)
    ]);
    if(gr.error){E('p',{text:'تعذر تحميل صلاحيات هذا المساعد: '+gr.error.message},inner);continue}
    const enabled=new Map((gr.data||[]).map(x=>[x.permission_key,x.is_enabled]));
    const grid=E('div',{class:'grid'},inner);
    for(const perm of pr.data){
     const label=E('label',{},grid);
     const cb=E('input',{type:'checkbox'},label);
     cb.checked=enabled.get(perm.permission_key)===true;
     E('span',{text:perm.permission_name},label);
     const status=E('small',{text:'الحالة: محفوظة'},label);
     status.style.cssText='display:block;font-size:12px;color:#666;white-space:normal;';
     cb.onchange=async()=>{
      const requested=cb.checked;
      cb.disabled=true;
      status.textContent='جارٍ حفظ التغيير...';
      status.style.color='#8a5a00';
      try{
       const r=await db.rpc('admin_set_preview_member_permission',{
        p_target_user_id:person.user_id,
        p_permission_key:perm.permission_key,
        p_enabled:requested
       });
       if(r.error)throw r.error;
       if(r.data!==true)throw new Error('لم تؤكد قاعدة البيانات نجاح عملية الحفظ.');
       const check=await db.from('preview_assistant_permissions')
        .select('is_enabled')
        .eq('user_id',person.user_id)
        .eq('permission_key',perm.permission_key)
        .maybeSingle();
       if(check.error)throw check.error;
       if(!check.data||check.data.is_enabled!==requested){
        cb.checked=check.data?.is_enabled===true;
        throw new Error('لم تتطابق القيمة المحفوظة مع الاختيار. القيمة الحالية في قاعدة البيانات: '+(check.data?.is_enabled===true?'مفعّلة':'غير مفعّلة')+'.');
       }
       cb.checked=check.data.is_enabled===true;
       enabled.set(perm.permission_key,cb.checked);
       status.textContent='تم الحفظ والتحقق من قاعدة البيانات.';
       status.style.color='#198754';
       say('تم حفظ صلاحية '+perm.permission_name+' والتحقق منها في قاعدة البيانات.');
      }catch(e){
       const check=await db.from('preview_assistant_permissions')
        .select('is_enabled')
        .eq('user_id',person.user_id)
        .eq('permission_key',perm.permission_key)
        .maybeSingle();
       if(!check.error&&check.data)cb.checked=check.data.is_enabled===true;
       else cb.checked=!requested;
       status.textContent='تعذر الحفظ: '+(e?.message||String(e));
       status.style.color='#b42318';
       say('تعذر تأكيد حفظ الصلاحية: '+(e?.message||String(e)));
      }finally{cb.disabled=false}
     };;
    }
   }
  }
  say('تم تحميل '+mr.data.length+' عضواً معتمداً. الأدوار وإعدادات الصلاحيات محفوظة في جداول المعاينة.');
 }
 await load();
}

async function audit(b){clear(b);E('h3',{text:'سجل تدقيق عمليات العائلة'},b);E('p',{text:'يعرض هذا السجل التغييرات المسجلة على الأعضاء وصلاحياتهم. القراءة متاحة للمشرف الرئيسي فقط.'},b);let a=E('div',{class:'actions'},b);btn(a,'تحديث السجل',()=>load());let list=E('div',{},b);async function load(){clear(list);if(!admin||!session)return say('هذه الصفحة للمشرف الرئيسي فقط.');say('جارٍ تحميل سجل التدقيق...');let r=await db.from('family_audit_log').select('id,actor_user_id,target_user_id,entity_table,action,details,created_at').order('created_at',{ascending:false}).limit(200);if(r.error){say('تعذر تحميل سجل التدقيق: '+r.error.message);return}if(!r.data.length){E('p',{text:'لا توجد عمليات مسجلة حتى الآن.'},list);say('تم فحص السجل.');return}r.data.forEach(x=>{let it=E('div',{class:'item'},list),left=E('div',{},it);E('b',{text:x.action+' — '+x.entity_table},left);E('small',{text:'المنفذ: '+(x.actor_user_id||'غير محدد')+' | المستهدف: '+(x.target_user_id||'غير محدد')+' | '+new Date(x.created_at).toLocaleString('ar-SA')},left);E('pre',{text:JSON.stringify(x.details||{},null,2)},left)});say('تم تحميل '+r.data.length+' عملية.');}await load()}
function treeTools(b){clear(b);E('h3',{text:'الطباعة والاستيراد والتصدير'},b);E('p',{text:'هذه الأدوات متاحة للمشرف فقط. استخدم التصدير للاحتفاظ بنسخة احتياطية قبل استيراد ملف جديد.'},b);let a=E('div',{class:'actions'},b);btn(a,'طباعة الشجرة A4',()=>{if(!admin)return say('هذه الأداة للمشرف فقط.');if(!window.__familyTreeAdminActions)return say('حدّث الصفحة ثم أعد المحاولة.');window.__familyTreeAdminActions.print()});btn(a,'استيراد وتصدير الشجرة',()=>{if(!admin)return say('هذه الأداة للمشرف فقط.');if(!window.__familyTreeAdminActions)return say('حدّث الصفحة ثم أعد المحاولة.');window.__familyTreeAdminActions.io()})}
function assistantDesign(){let p=panel(),b=p.body;clear(b);E('h3',{text:'تغيير تصميم الموقع'},b);E('p',{text:'يمكنك معاينة الألوان قبل اعتمادها. الحفظ يطبق التصميم على نسخة المعاينة.'},b);let g=E('div',{class:'grid'},b),spec=[['bg','خلفية الصفحة','#f6f1e7'],['fg','لون النص','#2b2118'],['card','لون البطاقات','#fffaf0'],['accent','لون العناوين والأزرار','#9b1c2e'],['border','لون الحدود','#d9ccb4'],['branchTop','خلفية الشجرة العلوية','#cfe8f7'],['branchBottom','خلفية الشجرة السفلية','#f3f0e2']],inputs={};spec.forEach(x=>inputs[x[0]]=field(g,x[1],'color',settings[x[0]]||x[2]));let title=field(b,'عنوان الموقع','text',settings.pageTitle||'🌳 شجرة عائلة الأحمد'),typ=nameStyleControls(b),leaf=leafStyleControls(b),a=E('div',{class:'actions'},b);btn(a,'معاينة',()=>{let v={pageTitle:title.value,nameFontSize:Number(typ.size.value),nameFontWeight:typ.weight.value,leafStyle:leaf.value()};Object.keys(inputs).forEach(k=>v[k]=inputs[k].value);apply(v);say('هذه معاينة محلية فقط. اضغط حفظ واعتماد لنشر التصميم.')});btn(a,'حفظ واعتماد',async()=>{let v={pageTitle:title.value,nameFontSize:Number(typ.size.value),nameFontWeight:typ.weight.value,leafStyle:leaf.value()};Object.keys(inputs).forEach(k=>v[k]=inputs[k].value);try{const r=await db.rpc('preview_update_site_design',{p_settings:v});if(r.error)throw r.error;apply(v);settings=v;say('تم حفظ التصميم واعتماده في نسخة المعاينة.')}catch(e){say('تعذر حفظ التصميم: '+(e?.message||String(e)))}})}
function leafStyleControls(parent){const box=E('section',{},parent);E('h4',{text:'نماذج ورق الشجر'},box);const toggle=E('button',{text:'🍃 نماذج ورق الشجر'},box);const choices=E('div',{class:'grid'},box);choices.style.display='none';let selected=settings.leafStyle||'oval';const opts=[['oval','🍃 بيضاوي'],['pointed','🌿 مدبب'],['heart','💚 قلبي'],['oak','🍂 بلوط'],['lance','🌱 رمحي'],['round','🟢 مستدير'],['serrated','🌿 مسنن'],['maple','🍁 قيقب'],['ginkgo','🌼 جنكة'],['needle','🌲 إبرّي'],['diamond','💠 ماسي'],['fig','🌿 تين']];const buttons={};opts.forEach(([v,label])=>{const b=E('button',{text:label},choices);buttons[v]=b;b.onclick=()=>{selected=v;Object.entries(buttons).forEach(([k,x])=>x.style.border=k===v?'2px solid var(--ac)':'');if(window.__familyTreeSetLeafStyle)window.__familyTreeSetLeafStyle(v);say('تمت معاينة شكل الورقة. اضغط «حفظ واعتماد» لتثبيته.')}});Object.entries(buttons).forEach(([k,x])=>x.style.border=k===selected?'2px solid var(--ac)':'');toggle.onclick=()=>{choices.style.display=choices.style.display==='none'?'grid':'none'};return {value:()=>selected}}
function nameStyleControls(parent){const box=E('section',{},parent);E('h4',{text:'حجم خط الأسماء وسمكه'},box);const size=E('label',{},box);E('span',{text:'تكبير وتصغير الخط'},size);const range=E('input',{type:'range',min:'8',max:'28',step:'1'},size);range.value=String(Math.max(8,Math.min(28,Number(settings.nameFontSize)||13)));const value=E('small',{text:range.value+' بكسل'},size);range.oninput=()=>value.textContent=range.value+' بكسل';const weight=E('label',{},box);E('span',{text:'شكل الخط'},weight);const select=E('select',{},weight);E('option',{value:'normal',text:'عادي'},select);E('option',{value:'bold',text:'عريض'},select);select.value=settings.nameFontWeight==='bold'?'bold':'normal';return {size:range,weight:select}}
function design(b){clear(b);E('h3',{text:'تصميم الموقع'},b);let g=E('div',{class:'grid'},b),spec=[['bg','خلفية الصفحة','#f6f1e7'],['fg','لون النص','#2b2118'],['card','لون البطاقات','#fffaf0'],['accent','لون العناوين والأزرار','#9b1c2e'],['border','لون الحدود','#d9ccb4'],['branchTop','خلفية الشجرة العلوية','#cfe8f7'],['branchBottom','خلفية الشجرة السفلية','#f3f0e2']],inputs={};spec.forEach(x=>inputs[x[0]]=field(g,x[1],'color',settings[x[0]]||x[2]));let title=field(b,'عنوان الموقع','text',settings.pageTitle||'🌳 شجرة عائلة الأحمد'),typ=nameStyleControls(b),leaf=leafStyleControls(b),a=E('div',{class:'actions'},b);btn(a,'معاينة',()=>{let v={pageTitle:title.value,nameFontSize:Number(typ.size.value),nameFontWeight:typ.weight.value,leafStyle:leaf.value()};Object.keys(inputs).forEach(k=>v[k]=inputs[k].value);apply(v);say('معاينة محلية. احفظ لاعتماد التغيير.')});btn(a,'حفظ واعتماد',async()=>{let v={pageTitle:title.value,nameFontSize:Number(typ.size.value),nameFontWeight:typ.weight.value,leafStyle:leaf.value()};Object.keys(inputs).forEach(k=>v[k]=inputs[k].value);let r=await db.from('site_settings').upsert({id:true,settings:v,updated_by:session.user.id,updated_at:new Date().toISOString()},{onConflict:'id'});if(r.error)return say(r.error.message);apply(v);say('تم حفظ التصميم للزوار.')})}
const dt=v=>{if(!v)return '';let d=new Date(v),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())};
function events(b){clear(b);E('h3',{text:'المناسبات والإعلانات'},b);let cat=E('select',{},b);[['happy','مناسبة سعيدة'],['sad','مناسبة حزينة / تعزية']].forEach(x=>E('option',{value:x[0],text:x[1]},cat));let title=field(b,'عنوان الإعلان','text'),person=field(b,'اسم صاحب المناسبة (اختياري)','text'),msg=field(b,'نص الإعلان','textarea'),g=E('div',{class:'grid'},b),start=field(g,'بداية العرض','datetime-local',dt(new Date())),end=field(g,'نهاية العرض','datetime-local'),on=E('input',{type:'checkbox'},b);on.checked=true;let editing=null,a=E('div',{class:'actions'},b),list=E('div',{},b);let save=btn(a,'نشر الإعلان',async()=>{if(!title.value.trim()||!msg.value.trim())return say('أدخل العنوان ونص الإعلان');if(!start.value)return say('حدد بداية العرض');let row={category:cat.value,title:title.value.trim(),event_name:person.value.trim()||null,message:msg.value.trim(),starts_at:new Date(start.value).toISOString(),ends_at:end.value?new Date(end.value).toISOString():null,is_enabled:on.checked,updated_at:new Date().toISOString()};save.disabled=true;try{if(editing){let r=await db.from('preview_family_announcements').update(row).eq('id',editing).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw new Error('لم يتم تحديث الإعلان. تحقق من صلاحيات التعديل في Supabase.')}else{row.created_by=session.user.id;let r=await db.from('preview_family_announcements').insert(row);if(r.error)throw r.error}say(editing?'تم حفظ تعديلات الإعلان بنجاح.':'تم نشر الإعلان بنجاح.');editing=null;save.textContent='نشر الإعلان';title.value='';person.value='';msg.value='';start.value=dt(new Date());end.value='';on.checked=true;await listRows();await publicLoad()}catch(e){say('تعذر حفظ الإعلان: '+(e?.message||String(e)))}finally{save.disabled=false}});let cancel=btn(a,'إلغاء التعديل',()=>{editing=null;title.value='';person.value='';msg.value='';start.value=dt(new Date());end.value='';on.checked=true;save.textContent='نشر الإعلان';say('تم إلغاء التعديل؛ لم تتغير بيانات الإعلان المحفوظ.')});cancel.style.display='none';async function listRows(){clear(list);let r=await db.from('preview_family_announcements').select('*').order('created_at',{ascending:false});if(r.error)return E('p',{text:r.error.message},list);r.data.forEach(x=>{let it=E('div',{class:'item'},list),left=E('div',{},it);E('b',{text:x.title},left);E('small',{text:(x.is_enabled?'مفعّل':'متوقف')+' — '+new Date(x.starts_at).toLocaleString('ar-SA')},left);let ac=E('div',{class:'actions'},it);btn(ac,'تحميل للتعديل',()=>{editing=x.id;cat.value=x.category;title.value=x.title;person.value=x.event_name||'';msg.value=x.message;start.value=dt(x.starts_at);end.value=dt(x.ends_at);on.checked=x.is_enabled;save.textContent='حفظ التعديلات';cancel.style.display='';say('أنت الآن تعدّل الإعلان المحدد. غيّر البيانات ثم اضغط «حفظ التعديلات» لحفظها.')});btn(ac,x.is_enabled?'إيقاف':'تفعيل',async()=>{let q=await db.from('preview_family_announcements').update({is_enabled:!x.is_enabled}).eq('id',x.id);if(q.error)return say(q.error.message);await listRows();await publicLoad()});btn(ac,'حذف',async()=>{if(confirm('تأكيد حذف الإعلان؟')){let q=await db.from('preview_family_announcements').delete().eq('id',x.id);if(q.error)return say(q.error.message);await listRows();await publicLoad()}})})}listRows()}
async function boot(){css();window.__openAssistantRequests=async()=>{const p=panel();p.style.display='flex';try{if(!db)throw new Error('خدمة الدخول لم تجهز بعد. حدّث الصفحة وانتظر قليلاً.');const auth=await db.auth.getSession();if(auth.error)throw auth.error;session=auth.data.session;if(!session)throw new Error('انتهت جلسة الدخول. سجّل الدخول من جديد.');const m=await db.from('preview_members').select('status,display_name,role').eq('user_id',session.user.id).maybeSingle();if(m.error)throw m.error;if(!m.data||m.data.status!=='approved'||m.data.role!=='assistant')throw new Error('هذا الحساب ليس مشرفاً مساعداً معتمداً.');const q=await db.from('preview_assistant_permissions').select('is_enabled').eq('user_id',session.user.id).eq('permission_key','approve_members').maybeSingle();if(q.error)throw q.error;if(!q.data||!q.data.is_enabled)throw new Error('ليس لديك صلاحية قبول الأعضاء.');assistantCanApprove=true;assistantDisplayName=m.data.display_name||session.user.email;assistantRequests()}catch(e){clear(p.body);say('تعذر فتح طلبات العضوية: '+(e.message||String(e)))}};window.__openFamilyAdmin=()=>{panel().style.display='flex';if(session&&admin)home(session.user.email);else if(session&&assistantCanApprove)assistantRequests();else login()};window.__openAssistantAnnouncements=async()=>{const p=panel();p.style.display='flex';try{const x=await db.auth.getSession();if(x.error)throw x.error;session=x.data.session;if(!session)throw new Error('انتهت جلسة الدخول. سجّل الدخول من جديد.');const m=await db.from('preview_members').select('status,role').eq('user_id',session.user.id).maybeSingle();if(m.error)throw m.error;if(!m.data||m.data.status!=='approved'||m.data.role!=='assistant')throw new Error('هذه الأداة للمشرف المساعد المعتمد فقط.');const q=await db.from('preview_assistant_permissions').select('is_enabled').eq('user_id',session.user.id).eq('permission_key','manage_announcement').maybeSingle();if(q.error)throw q.error;if(!q.data||!q.data.is_enabled)throw new Error('ليس لديك صلاحية إدارة المناسبات والإعلانات.');clear(p.body);events(p.body)}catch(e){clear(p.body);say('تعذر فتح إدارة المناسبات: '+(e.message||String(e)))}};window.__openAssistantDesign=async()=>{const p=panel();p.style.display='flex';try{const x=await db.auth.getSession();if(x.error)throw x.error;session=x.data.session;if(!session)throw new Error('انتهت جلسة الدخول. سجّل الدخول من جديد.');const m=await db.from('preview_members').select('status,role').eq('user_id',session.user.id).maybeSingle();if(m.error)throw m.error;if(!m.data||m.data.status!=='approved'||m.data.role!=='assistant')throw new Error('هذه الأداة للمشرف المساعد المعتمد فقط.');const q=await db.from('preview_assistant_permissions').select('is_enabled').eq('user_id',session.user.id).eq('permission_key','manage_design').maybeSingle();if(q.error)throw q.error;if(!q.data||!q.data.is_enabled)throw new Error('ليس لديك صلاحية تغيير التصميم.');const r=await db.from('site_settings').select('settings').eq('id',true).maybeSingle();if(r.error)throw r.error;if(r.data&&r.data.settings){settings=r.data.settings;apply(settings)}assistantDesign()}catch(e){clear(p.body);say('تعذر فتح أداة التصميم: '+(e.message||String(e)))}};let s=E('script',{src:'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'});s.onload=async()=>{db=window.supabase.createClient(U,K);let r=await db.auth.getSession();session=r.data.session;if(session)await verify();await publicLoad();db.auth.onAuthStateChange((_e,x)=>{session=x;if(!x){admin=false;assistantCanApprove=false;assistantDisplayName='';treeAdmin(false)}else{setTimeout(()=>verify(),0)}})};document.head.append(s)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
