(function(){'use strict';
const URL='https://vqruuclzeztweqdryuyl.supabase.co';
const KEY='sb_publishable_L_ixaWKoGY_gUDbLGweR1w_oQ62Inug';
const TABLE='family_tree_preview_layout';
let db=null,session=null,isAdmin=false,isApproved=false,isGuest=false,canApproveMembers=false,canPrint=false,canImportExport=false,canMoveBranches=false,canManageDesign=false,canManageAnnouncements=false,saveTimer=null,busy=false,gateMode='login';
const $=s=>document.querySelector(s);
function addStyle(){
 const st=document.createElement('style');
 st.textContent=
 'body:not(.preview-authorized)>header,body:not(.preview-authorized)>#vp,body:not(.preview-authorized)>#previewNotice{visibility:hidden}'+
 '#previewGate{position:fixed;inset:0;z-index:200000;background:linear-gradient(145deg,#f5efe3,#e5f0e8);display:none;align-items:center;justify-content:center;padding:18px;font-family:Tahoma,Arial,sans-serif;color:#35291f}'+
 '#previewGate .gate-card{width:min(440px,100%);background:#fffdf7;border:1px solid #d7c6a7;border-radius:18px;padding:24px;box-shadow:0 12px 40px #392b1d22;text-align:right}'+
 '#previewGate h2{margin:0 0 8px;color:#8b2534;font-size:22px}#previewGate p{line-height:1.8;font-size:14px}'+
 '#previewGate input{width:100%;box-sizing:border-box;margin:7px 0;padding:12px;border:1px solid #d6c8b5;border-radius:9px;font:15px Tahoma,Arial}'+
 '#previewGate button{padding:10px 15px;margin:5px 3px;border:1px solid #d6c8b5;border-radius:9px;background:#fff;color:#35291f;cursor:pointer;font:14px Tahoma,Arial}'+
 '#previewGate button.primary{background:#8b2534;color:white;border-color:#8b2534}'+
 '#previewGate .tabs{display:flex;gap:8px;margin:14px 0}#previewGate .tabs button{flex:1}'+
 '#previewGate .msg{white-space:pre-wrap;color:#594b3c;min-height:42px}'+
 '#previewGate .gate-help{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#previewGate .gate-help button{font-size:13px}'+
 '#previewGate .hidden{display:none!important}'+
 ''+
 '#previewGuestLogin{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:100000;background:#fffdf7;color:#392d22;border:1px solid #b99b6c;border-radius:22px;padding:10px 16px;font:14px Tahoma,Arial;box-shadow:0 3px 12px #0003;display:none;cursor:pointer}'+
 '#previewSettings{position:fixed;top:8px;right:10px;z-index:100001;background:#fff;color:#392d22;border:1px solid #b99b6c;border-radius:10px;padding:8px 14px;font:14px Arial;box-shadow:0 2px 8px #0002;display:none}'+
 '#previewSettingsMenu{position:fixed;top:52px;right:10px;z-index:100002;display:none;min-width:205px;max-width:calc(100vw - 20px);padding:7px;background:#fffdf7;border:1px solid #b99b6c;border-radius:12px;box-shadow:0 8px 24px #0003;direction:rtl}'+
 '#previewSettingsMenu button{display:block;width:100%;text-align:right;padding:10px 12px;margin:2px 0;border:0;border-radius:7px;background:transparent;color:#392d22;font:14px Arial;cursor:pointer}'+
 '#previewSettingsMenu button:hover{background:#f1e8d8}#previewSettingsMenu .menu-sep{height:1px;background:#e4d8c5;margin:5px 2px}'+
 '@media(max-width:700px){#previewSettings{top:8px;right:8px}#previewSettingsMenu{top:52px;right:8px}}';
 document.head.append(st);
}
function gate(){
 let g=$('#previewGate');if(g)return g;
 g=document.createElement('div');g.id='previewGate';
 g.innerHTML='<div class="gate-card" dir="rtl"><h2>🌳 شجرة عائلة الأحمد</h2><p id="gateIntro">مرحباً بك. سجّل الدخول أو أنشئ حساباً جديداً لطلب الانضمام إلى العائلة.</p><div class="tabs" id="gateTabs"><button id="gateLoginTab" class="primary">تسجيل الدخول</button><button id="gateSignupTab">إنشاء حساب جديد</button></div><div id="gateSignupFields" class="hidden"><input id="gateName" autocomplete="name" placeholder="الاسم الكامل"><input id="gateSignupEmail" type="email" autocomplete="email" placeholder="البريد الإلكتروني"><input id="gateSignupPassword" type="password" autocomplete="new-password" placeholder="كلمة المرور (6 أحرف على الأقل)"></div><div id="gateLoginFields"><input id="gateEmail" type="email" autocomplete="username" placeholder="البريد الإلكتروني"><input id="gatePassword" type="password" autocomplete="current-password" placeholder="كلمة المرور"></div><div id="gateRecoveryFields" class="hidden"><input id="gateRecoveryEmail" type="email" autocomplete="email" placeholder="البريد الإلكتروني المسجل"><input id="gateNewPassword" type="password" autocomplete="new-password" placeholder="كلمة المرور الجديدة (6 أحرف على الأقل)"></div><div><button id="gateSubmit" class="primary">دخول</button></div><div class="gate-help"><button id="gateForgotEmail" type="button">نسيت البريد الإلكتروني؟</button><button id="gateForgotPassword" type="button">نسيت كلمة المرور؟</button><button id="gateBackToLogin" type="button" class="hidden">العودة لتسجيل الدخول</button></div><p id="gateMsg" class="msg">الدخول متاح للأعضاء المعتمدين فقط.</p></div>';
 document.body.append(g);
 $('#gateLoginTab').onclick=()=>mode('login');
 $('#gateSignupTab').onclick=()=>mode('signup');
 $('#gateSubmit').onclick=submit;
 $('#gateForgotEmail').onclick=()=>{mode('forgotEmail');say('لا يمكن عرض البريد الإلكتروني تلقائياً حفاظاً على خصوصية الحساب. تواصل مع المشرف العام واذكر اسمك الكامل ليتحقق من هويتك ويساعدك في معرفة البريد المسجل.')};
 $('#gateForgotPassword').onclick=()=>mode('forgotPassword');
 $('#gateBackToLogin').onclick=()=>mode('login');
 return g;
}
function mode(v){
 gateMode=v;
 const signup=v==='signup',login=v==='login',recovery=v==='forgotPassword'||v==='recovery';
 $('#gateTabs').classList.toggle('hidden',!login&&!signup);
 $('#gateSignupFields').classList.toggle('hidden',!signup);
 $('#gateLoginFields').classList.toggle('hidden',!login);
 $('#gateRecoveryFields').classList.toggle('hidden',!recovery);
 $('#gateForgotEmail').classList.toggle('hidden',!login);
 $('#gateForgotPassword').classList.toggle('hidden',!login);
 $('#gateBackToLogin').classList.toggle('hidden',login||signup);
 $('#gateSubmit').classList.toggle('hidden',v==='forgotEmail');
 $('#gateLoginTab').classList.toggle('primary',login);
 $('#gateSignupTab').classList.toggle('primary',signup);
 $('#gateSubmit').textContent=signup?'إنشاء الحساب':v==='forgotPassword'?'إرسال رابط الاستعادة':v==='recovery'?'حفظ كلمة المرور الجديدة':'دخول';
 $('#gateIntro').textContent=signup?'أنشئ حساباً بالبريد الإلكتروني وكلمة المرور. سيبقى طلبك قيد المراجعة حتى موافقة المشرف.':v==='forgotPassword'?'أدخل بريدك الإلكتروني المسجل، وسنرسل إليه رابطاً آمناً لإعادة تعيين كلمة المرور.':v==='recovery'?'أنشئ كلمة مرور جديدة لحسابك.':v==='forgotEmail'?'استعادة البريد الإلكتروني تتم بمساعدة المشرف العام بعد التحقق من هويتك.':'أدخل بيانات حسابك للدخول إلى شجرة العائلة.';
 say('');
}

function say(t){const e=$('#gateMsg');if(e)e.textContent=t}
function saveNotice(t,isError){let e=$('#previewSaveNotice');if(!e){e=document.createElement('div');e.id='previewSaveNotice';e.setAttribute('role',isError?'alert':'status');e.style.cssText='position:fixed;z-index:200010;left:50%;bottom:22px;transform:translateX(-50%);max-width:calc(100vw - 32px);padding:12px 18px;border-radius:10px;box-shadow:0 5px 22px #0003;font:14px Tahoma,Arial;text-align:center;direction:rtl';document.body.append(e)}e.textContent=t;e.style.background=isError?'#8b2534':'#276749';e.style.color='#fff';e.style.display='block';clearTimeout(e._timer);e._timer=setTimeout(()=>{e.style.display='none'},6000)}
function account(show){
 let gear=$('#previewSettings');
 if(!gear){gear=document.createElement('button');gear.id='previewSettings';gear.textContent='⚙ الإعدادات';document.body.append(gear)}
 let menu=$('#previewSettingsMenu');
 if(!menu){menu=document.createElement('div');menu.id='previewSettingsMenu';document.body.append(menu)}
 gear.style.display=show&&!isGuest?'block':'none';
 menu.style.display='none';
 gear.onclick=()=>{menu.style.display=menu.style.display==='block'?'none':'block'};
 const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{menu.style.display='none';fn()};menu.append(b)};
 const sep=()=>{const d=document.createElement('div');d.className='menu-sep';menu.append(d)};
 menu.replaceChildren();
 if(isAdmin){
  add('لوحة المشرف',()=>{if(window.__openFamilyAdmin)window.__openFamilyAdmin();else alert('لوحة الإدارة لم تجهز بعد. حدّث الصفحة.')});
 }else{
  if(canManageDesign)add('تغيير تصميم الموقع',()=>{if(window.__openAssistantDesign)window.__openAssistantDesign();else alert('أداة التصميم لم تجهز بعد. حدّث الصفحة.')});
  if(canManageAnnouncements)add('المناسبات والإعلانات',()=>{if(window.__openAssistantAnnouncements)window.__openAssistantAnnouncements();else alert('إدارة المناسبات لم تجهز بعد. حدّث الصفحة.')});
  if(canApproveMembers)add('طلبات العضوية',()=>{if(window.__openAssistantRequests)window.__openAssistantRequests();else alert('لوحة طلبات العضوية لم تجهز بعد. أعد المحاولة.')});
  if(canPrint)add('طباعة الشجرة',()=>{if(window.__familyTreeAdminActions)window.__familyTreeAdminActions.print();else alert('أداة الطباعة لم تجهز بعد. حدّث الصفحة.')});
  if(canImportExport)add('استيراد وتصدير الشجرة',()=>{if(window.__familyTreeAdminActions)window.__familyTreeAdminActions.io();else alert('أداة الاستيراد والتصدير لم تجهز بعد.')});
  if(canMoveBranches)add('تحريك الأغصان',()=>{if(window.__familyTreeToggleMove)window.__familyTreeToggleMove();else alert('أداة تحريك الأغصان لم تجهز بعد.')});
 }
 if(menu.childElementCount)sep();
 add('تسجيل الخروج',logout);
 document.addEventListener('click',function closeMenu(e){if(!gear.contains(e.target)&&!menu.contains(e.target)){menu.style.display='none'}},{once:false});
}
function guestLoginButton(show){
 let b=$('#previewGuestLogin');
 if(!b){b=document.createElement('button');b.id='previewGuestLogin';b.type='button';b.textContent='🔐 دخول المشرف';b.onclick=()=>{isGuest=false;showGate('أدخل بريد المشرف وكلمة المرور.');mode('login')};document.body.append(b)}
 b.style.display=show?'block':'none';
}
function showGate(t){
 guestLoginButton(false);
 document.body.classList.remove('preview-authorized');
 gate().style.display='flex';
 account(false);
 if(t)say(t);
}
function showSite(){
 guestLoginButton(isGuest);
 if(!isAdmin){const adminPanel=$('#faPanel');if(adminPanel)adminPanel.style.display='none'}
 document.body.classList.add('preview-authorized');
 gate().style.display='none';
 account(true);
 }
async function loadInitialDesign(){
 const r=await db.from('site_settings').select('settings').eq('id',true).maybeSingle();
 if(r.error)throw r.error;
 const s=r.data&&r.data.settings;
 if(!s)return;
 const colors={bg:'--bg',fg:'--fg',card:'--card',accent:'--ac',border:'--bd',branchTop:'--sky1',branchBottom:'--sky2'};
 Object.entries(colors).forEach(([k,v])=>{if(s[k])document.documentElement.style.setProperty(v,s[k])});
 if(s.pageTitle&&document.querySelector('header h1'))document.querySelector('header h1').textContent=s.pageTitle;const fs=Math.max(8,Math.min(28,Number(s.nameFontSize)||13));document.documentElement.style.setProperty('--name-font-size',fs+'px');document.documentElement.style.setProperty('--name-font-weight',s.nameFontWeight==='bold'?'700':'400');if(window.__familyTreeSetNameTypography)window.__familyTreeSetNameTypography(fs,s.nameFontWeight);
}
async function loadLayout(){
 const r=await db.from(TABLE).select('layout_data').eq('id','main').maybeSingle();
 if(r.error)throw r.error;
 if(r.data&&window.__previewApplyLayout)window.__previewApplyLayout(r.data.layout_data);
}
async function connectTree(){
 if(typeof window.__familyTreeSetAdmin==='function')await window.__familyTreeSetAdmin(db,isAdmin?'admin':'viewer');
 if(typeof window.__familyTreeConnectSupabase!=='function')throw new Error('ملف الشجرة لم يجهز بعد. حدّث الصفحة.');
 const ok=await window.__familyTreeConnectSupabase(db,session?session.user.id:null);
 if(!ok)throw new Error('تعذر تحميل بيانات الشجرة المعتمدة.');
 await loadLayout();
}
async function showGuest(){
 isGuest=true;isAdmin=false;isApproved=false;
 const guestGate=gate();guestGate.style.display='none';
 let loader=$('#previewGuestLoading');if(!loader){loader=document.createElement('div');loader.id='previewGuestLoading';loader.textContent='جارٍ تحميل شجرة العائلة...';loader.style.cssText='position:fixed;inset:0;z-index:199999;display:flex;align-items:center;justify-content:center;background:#f5efe3;color:#594b3c;font:16px Tahoma,Arial;direction:rtl';document.body.append(loader)}else loader.style.display='flex';canApproveMembers=false;canPrint=false;canImportExport=false;canMoveBranches=false;canManageDesign=false;canManageAnnouncements=false;
 if(typeof window.__familyTreeSetCapabilities==='function')window.__familyTreeSetCapabilities({addChildren:false,editMembers:false,print:false,importExport:false,moveBranches:false});
 try{await connectTree();isApproved=true;showSite();const loader=$('#previewGuestLoading');if(loader)loader.remove()}catch(e){console.error(e);const loader=$('#previewGuestLoading');if(loader)loader.remove();showGate('تعذر تحميل الشجرة للزوار: '+(e.message||String(e)))}
}
async function verify(){
 isGuest=false;isAdmin=false;isApproved=false;canApproveMembers=false;canPrint=false;canImportExport=false;canMoveBranches=false;canManageDesign=false;canManageAnnouncements=false;
 if(!session){showGate('سجّل الدخول للمتابعة.');return}
 say('جارٍ التحقق من صلاحية الحساب...');
 try{
  const a=await db.from('family_members').select('role,display_name').eq('user_id',session.user.id).maybeSingle();
  if(a.error)throw a.error;
  isAdmin=!!(a.data&&a.data.role==='admin');
  let canAddChildren=false,canEditMembers=false;canImportExport=false;canApproveMembers=false;canPrint=false;
  if(!isAdmin){
   let m=null,err=null;
   for(let i=0;i<4;i++){
    const r=await db.from('preview_members').select('status,display_name,role').eq('user_id',session.user.id).maybeSingle();
    if(r.error){err=r.error;break}
    m=r.data;if(m)break;
    await new Promise(resolve=>setTimeout(resolve,500));
   }
   if(err)throw err;
   if(!m){showGate('لم يُعثر على طلب عضوية لهذا الحساب. تواصل مع المشرف.');return}
   if(m.status==='pending'){showGate('تم إنشاء حسابك بنجاح. طلبك قيد انتظار موافقة المشرف، وستتمكن من رؤية الشجرة بعد اعتماده.');return}
   if(m.status==='rejected'){showGate('نعتذر، لم تتم الموافقة على طلب العضوية. يمكنك التواصل مع المشرف.');return}
   if(m.status!=='approved'){showGate('حالة الحساب غير معروفة. تواصل مع المشرف.');return}
   if(m.role==='assistant'){
    const p=await db.from('preview_assistant_permissions').select('permission_key,is_enabled').eq('user_id',session.user.id).in('permission_key',['add_children','edit_members','approve_members','approve_member','print','print_tree','import_export','manage_design','manage_announcement','move_branches']);
    if(p.error)throw p.error;
    canAddChildren=!!(p.data||[]).some(x=>x.permission_key==='add_children'&&x.is_enabled);
    canEditMembers=!!(p.data||[]).some(x=>x.permission_key==='edit_members'&&x.is_enabled);
    canApproveMembers=!!(p.data||[]).some(x=>(x.permission_key==='approve_members'||x.permission_key==='approve_member')&&x.is_enabled);
    canPrint=!!(p.data||[]).some(x=>(x.permission_key==='print'||x.permission_key==='print_tree')&&x.is_enabled);
    canImportExport=!!(p.data||[]).some(x=>x.permission_key==='import_export'&&x.is_enabled);
    canManageDesign=!!(p.data||[]).some(x=>x.permission_key==='manage_design'&&x.is_enabled);
    canManageAnnouncements=!!(p.data||[]).some(x=>x.permission_key==='manage_announcement'&&x.is_enabled);
    canMoveBranches=!!(p.data||[]).some(x=>x.permission_key==='move_branches'&&x.is_enabled);
   }
  }
  if(typeof window.__familyTreeSetCapabilities==='function')window.__familyTreeSetCapabilities({addChildren:canAddChildren,editMembers:canEditMembers,print:canPrint,importExport:isAdmin||canImportExport,moveBranches:canMoveBranches});
  await loadInitialDesign();
  await connectTree();
  isApproved=true;
  showSite();
  if(isAdmin){
   const b=$('#previewSettings');if(b)b.style.display='block';
  }
 }catch(e){console.error(e);showGate('تعذر التحقق أو تحميل الشجرة: '+(e.message||String(e)))}
}
async function submit(){
 if(!db)return say('جارٍ الاتصال بالخدمة. أعد المحاولة بعد لحظات.');
 const button=$('#gateSubmit');button.disabled=true;
 try{
  if(gateMode==='forgotPassword'){
   const email=$('#gateRecoveryEmail').value.trim();
   if(!email)return say('أدخل البريد الإلكتروني المسجل.');
   say('جارٍ إرسال رابط استعادة كلمة المرور...');
   const r=await db.auth.resetPasswordForEmail(email,{redirectTo:'https://najm2076-a11y.github.io/alahmed-tree-preview/'});
   if(r.error)throw r.error;
   say('إذا كان البريد مسجلاً، فستصلك رسالة تحتوي على رابط آمن لإعادة تعيين كلمة المرور. افحص الوارد والبريد غير الهام.');
  }else if(gateMode==='recovery'){
   const password=$('#gateNewPassword').value;
   if(password.length<6)return say('كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف.');
   say('جارٍ حفظ كلمة المرور الجديدة...');
   const r=await db.auth.updateUser({password});
   if(r.error)throw r.error;
   $('#gateNewPassword').value='';
   mode('login');
   say('تم تحديث كلمة المرور. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.');
  }else if(gateMode==='signup'){
   const name=$('#gateName').value.trim(),email=$('#gateSignupEmail').value.trim(),password=$('#gateSignupPassword').value;
   if(!name||!email||!password)return say('أدخل الاسم والبريد الإلكتروني وكلمة المرور.');
   if(password.length<6)return say('كلمة المرور يجب ألا تقل عن 6 أحرف.');
   say('جارٍ إنشاء الحساب...');
   const r=await db.auth.signUp({email,password,options:{data:{display_name:name,full_name:name},emailRedirectTo:'https://najm2076-a11y.github.io/alahmed-tree-preview/'}});
   if(r.error)throw r.error;
   if(r.data.session){session=r.data.session;await verify()}
   else say('تم إرسال طلب إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد الحساب، ثم سجّل الدخول. سيظل الطلب بانتظار موافقة المشرف.');
  }else if(gateMode==='login'){
   const email=$('#gateEmail').value.trim(),password=$('#gatePassword').value;
   if(!email||!password)return say('أدخل البريد الإلكتروني وكلمة المرور.');
   say('جارٍ تسجيل الدخول...');
   const r=await db.auth.signInWithPassword({email,password});
   if(r.error)throw r.error;
   session=r.data.session;await verify();
  }
 }catch(e){say('تعذر إكمال العملية: '+(e.message||String(e)))}
 finally{button.disabled=false}
}

async function logout(){
 await db.auth.signOut();session=null;isAdmin=false;isApproved=false;canApproveMembers=false;canPrint=false;canImportExport=false;canMoveBranches=false;canManageDesign=false;canManageAnnouncements=false;
 if(typeof window.__familyTreeSetAdmin==='function')await window.__familyTreeSetAdmin(null,null);
 if(typeof window.__familyTreeSetCapabilities==='function')window.__familyTreeSetCapabilities({addChildren:false,editMembers:false,print:false,importExport:false,moveBranches:false});
 showGate('تم تسجيل الخروج.');
}
async function saveLayout(){
 if((!isAdmin&&!canMoveBranches)||!session||busy)return;
 busy=true;
 try{
  const data=window.__previewGetLayout();
  const r=isAdmin?await db.from(TABLE).upsert({id:'main',layout_data:data,updated_by:session.user.id,updated_at:new Date().toISOString()},{onConflict:'id'}):await db.rpc('preview_save_layout',{p_layout_data:data});
  if(r.error)throw r.error;
  saveNotice('تم حفظ تنسيق الأغصان ومشاركته مع الأعضاء المعتمدين.',false);
 }catch(e){console.error(e);saveNotice('تعذر حفظ تنسيق الأغصان: '+(e.message||String(e)),true)}
 finally{busy=false}
}
function setupAdminSettings(){
 const b=document.createElement('button');b.id='previewSettings';b.textContent='⚙️ الإعدادات';b.style.display='none';
 const m=document.createElement('div');m.id='previewSettingsMenu';
 m.style.cssText='display:none;position:fixed;top:48px;left:8px;z-index:100001;background:#fff;border:1px solid #b99b6c;border-radius:10px;padding:8px';
 m.innerHTML='<button type="button" id="previewOpenSite">إدارة الموقع</button>';
 document.body.append(b,m);
 b.onclick=()=>{m.style.display=m.style.display==='block'?'none':'block'};
 m.querySelector('#previewOpenSite').onclick=()=>{m.style.display='none';if(window.__openFamilyAdmin)window.__openFamilyAdmin();else alert('جارٍ تحميل لوحة الإدارة. أعد المحاولة بعد لحظات.')};
}
async function boot(){
 addStyle();gate();mode('login');setupAdminSettings();
 try{
  if(!window.supabase)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=resolve;s.onerror=()=>reject(new Error('تعذر تحميل خدمة الاتصال'));document.head.append(s)});
  db=window.supabase.createClient(URL,KEY);
  let recoveryPending=false;
  db.auth.onAuthStateChange((event,s)=>{session=s;if(event==='PASSWORD_RECOVERY'){recoveryPending=true;showGate();mode('recovery');say('أدخل كلمة مرور جديدة لحسابك.');return}if(!s){isAdmin=false;isApproved=false;canApproveMembers=false;canPrint=false;if(event==='SIGNED_OUT')setTimeout(()=>showGuest(),0)}else if(event!=='INITIAL_SESSION'){setTimeout(()=>verify(),0)}});
  const r=await db.auth.getSession();session=r.data.session;
  const recoveryInUrl=/type=recovery/i.test(window.location.hash+' '+window.location.search);
  if(recoveryPending||recoveryInUrl){showGate();mode('recovery');say('أدخل كلمة مرور جديدة لحسابك.')}
  else if(session)await verify();else await showGuest();
  window.__previewOnLocalSave=()=>{if(!isAdmin&&!canMoveBranches)return;clearTimeout(saveTimer);saveTimer=setTimeout(saveLayout,650)};
  window.__openPreviewLayout=()=>{if(!isAdmin&&!canMoveBranches)return say('لا تملك صلاحية تحريك الأغصان.');if(window.__familyTreeToggleMove)window.__familyTreeToggleMove();say('يمكنك تحريك الأغصان، وسيتم حفظ التنسيق تلقائياً.')};
 }catch(e){console.error(e);showGate('تعذر الاتصال بقاعدة البيانات: '+e.message)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();