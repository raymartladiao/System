window.addEventListener("error",function(e){var d=document.createElement("div");d.className="toast";d.textContent="Error: "+e.message;document.body.appendChild(d)});
(function(){
if(typeof firebase==="undefined"){document.getElementById("view").innerHTML='<div class="panel authbox"><h1>Cannot connect</h1><p class="sub">The online service did not load. Check your internet connection and refresh the page.</p></div>';return}
var KEY="brgy-v1";
var S={settings:{name:"Barangay System",place:"Iloilo City",captain:"Hon. Juan Dela Cruz"},residents:[],blotters:[],issued:0,users:[]};
try{var raw=localStorage.getItem(KEY);if(0){}}catch(e){}
if(S.settings&&S.settings.name==="Barangay San Isidro")S.settings.name="Barangay System";
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var tabs=[["dash","Dashboard"],["res","Residents"],["cert","Certificates"],["blot","Blotter"],["me","Account"]];var ic={dash:"🏠",res:"👥",cert:"📄",blot:"📋"};
var cur="dash",q="",certQ="",editId="",certId="",certType="Barangay Clearance",purpose="",issuedAt=null;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function age(b){if(!b)return"";var d=new Date(b),n=new Date(),a=n.getFullYear()-d.getFullYear();if(n<new Date(n.getFullYear(),d.getMonth(),d.getDate()))a--;return a}
function toast(m){var t=$("toast");t.textContent=m;t.classList.remove("hidden");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.add("hidden")},2200)}
function go(t){cur=t;render()}
function nav(){$("nav").innerHTML=(ME.role==="admin"?at:rt).map(function(k){return tabs.find(function(t){return t[0]===k})}).map(function(t){return '<button data-t="'+t[0]+'"'+(t[0]===cur?' aria-current="page"':'')+'><i>'+ic[t[0]]+'</i><span>'+t[1]+'</span></button>'}).join("")+'<button data-t="out"><i>'+ic.out+'</i><span>Log out</span></button>';
$("nav").querySelectorAll("button").forEach(function(b){b.onclick=function(){if(b.dataset.t==="out")logout();else go(b.dataset.t)}})}
function dash(){
var r=S.residents,sen=r.filter(function(x){return age(x.birth)>=60}).length,pwd=r.filter(function(x){return x.pwd}).length,hh=new Set(r.map(function(x){return(x.address||"").trim().toLowerCase()}).filter(Boolean)).size,open=S.blotters.filter(function(b){return b.status!=="Settled"}).length;
var st=[[r.length,"Residents"],[hh,"Households"],[sen,"Senior citizens"],[pwd,"PWD"],[open,"Open blotter cases"],[S.issued,"Certificates issued"]];
return '<h1>'+esc(S.settings.name)+'</h1><p class="sub">'+esc(S.settings.place)+'</p><div class="stats">'+st.map(function(s){return '<div class="stat"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join("")+'</div>'+
'<div class="panel"><h2>Quick actions</h2><p class="row"><button class="btn" id="qa1">New certificate request</button><button class="btn ghost" id="qa2">Add resident</button><button class="btn ghost" id="qa3">Log incident</button></p></div><div class="panel"><h2>Barangay details</h2><div class="grid"><label>Barangay name<input id="sn" value="'+esc(S.settings.name)+'"></label><label>City or municipality<input id="sp" value="'+esc(S.settings.place)+'"></label><label>Punong Barangay<input id="sc" value="'+esc(S.settings.captain)+'"></label></div><p><button class="btn" id="ss">Save details</button></p></div>'+
(r.length?'':'<div class="panel"><h2>Get started</h2><p class="sub">Add your first resident, then issue a certificate. Records stay in this browser only.</p><button class="btn" id="sample">Load sample data</button> <button class="btn ghost" id="goRes">Add a resident</button></div>')+
pwPanel()+'<div class="panel noprint"><h2>Backup</h2><p class="sub">Copy your data to keep a backup, or paste a backup to restore it.</p><textarea id="bk" placeholder="Backup text appears here"></textarea><p class="row"><button class="btn ghost" id="bexp">Show backup</button><button class="btn ghost" id="bimp">Restore from text</button></p></div>'}
function dashBind(){
$("ss").onclick=function(){S.settings={name:$("sn").value||"Barangay",place:$("sp").value,captain:$("sc").value};save();render();toast("Details saved")};
if($("sample"))$("sample").onclick=function(){S.residents=[{id:uid(),name:"Maria Santos",birth:"1958-03-12",sex:"Female",status:"Widowed",address:"Purok 1, Rizal St.",pwd:false,solo:false},{id:uid(),name:"Pedro Reyes",birth:"1991-07-25",sex:"Male",status:"Married",address:"Purok 2, Mabini St.",pwd:true,solo:false},{id:uid(),name:"Ana Lopez",birth:"1996-11-02",sex:"Female",status:"Single",address:"Purok 2, Mabini St.",pwd:false,solo:true}];S.blotters=[{id:uid(),date:"2026-12-01",parties:"Reyes vs. Lopez",details:"Noise complaint after 10 PM.",status:"Open"}];save();render();toast("Sample data loaded")};
if($("goRes"))$("goRes").onclick=function(){go("res")};
$("qa1").onclick=function(){go("cert")};$("qa2").onclick=function(){go("res")};$("qa3").onclick=function(){go("blot")};pwBind();
$("bexp").onclick=function(){$("bk").value=JSON.stringify(S);$("bk").select()};
$("bimp").onclick=function(){try{var d=JSON.parse($("bk").value);if(!d.residents)throw 0;S=Object.assign(S,d);save();render();toast("Backup restored")}catch(e){toast("That text is not a valid backup")}}}
function res(){
var list=S.residents.filter(function(x){return(x.name+" "+x.address).toLowerCase().indexOf(q.toLowerCase())>-1});
return '<h1>Residents</h1><p class="sub">Add and search resident records.</p>'+
'<div class="panel"><h2>Add resident</h2><div class="grid"><label>Full name<input id="rn" autocomplete="off"></label><label>Birthdate<input id="rb" type="date"></label><label>Sex<select id="rx"><option>Female</option><option>Male</option></select></label><label>Civil status<select id="rs"><option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option></select></label><label>Address<input id="ra" placeholder="Purok, street"></label></div>'+
'<p class="row"><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="rp" style="width:auto;min-height:0"> PWD</label><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="rso" style="width:auto;min-height:0"> Solo parent</label><button class="btn" id="radd">Save resident</button></p></div>'+
'<div class="panel"><div class="row" style="justify-content:space-between"><h2>Records ('+list.length+')</h2><label style="min-width:200px;flex:1;max-width:320px">Search<input id="rq" value="'+esc(q)+'" placeholder="Name or address"></label></div>'+
(list.length?'<div class="tablewrap"><table><thead><tr><th>Name</th><th>Age</th><th>Address</th><th>Tags</th><th></th></tr></thead><tbody>'+list.map(function(x){return '<tr><td>'+esc(x.name)+'<br><small style="color:var(--mute)">'+esc(x.sex)+', '+esc(x.status)+'</small></td><td>'+age(x.birth)+'</td><td>'+esc(x.address)+'</td><td>'+(age(x.birth)>=60?'<span class="tag">Senior</span>':'')+(x.pwd?'<span class="tag">PWD</span>':'')+(x.solo?'<span class="tag">Solo parent</span>':'')+'</td><td><button class="btn ghost small" data-c="'+x.id+'">Certificate</button> <button class="btn ghost small" data-e="'+x.id+'">Edit</button> <button class="btn ghost small del" data-d="'+x.id+'">Delete</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No residents found. Add one above.</div>')+'</div>'}
function resBind(){fillEdit();document.querySelectorAll("[data-e]").forEach(function(b){b.onclick=function(){editId=b.dataset.e;render();window.scrollTo(0,0)}});
$("radd").onclick=function(){var n=$("rn").value.trim();if(!n){toast("Enter the resident’s full name");$("rn").focus();return}
var rec={name:n,birth:$("rb").value,sex:$("rx").value,status:$("rs").value,address:$("ra").value.trim(),pwd:$("rp").checked,solo:$("rso").checked};if(editId){Object.assign(S.residents.find(function(x){return x.id===editId}),rec);editId="";toast("Changes saved")}else{rec.id=uid();S.residents.unshift(rec);toast("Resident saved")}save();render()};
$("rq").oninput=function(){q=this.value;var p=this.selectionStart;render();var e=$("rq");e.focus();e.setSelectionRange(p,p)};
document.querySelectorAll("[data-d]").forEach(function(b){b.onclick=function(){if(b.dataset.sure){var did=b.dataset.d;S.residents=S.residents.filter(function(x){return x.id!==did});S.users=S.users.filter(function(u){return u.residentId!==did});save();render();toast("Resident deleted")}else{b.dataset.sure=1;b.textContent="Tap again to delete"}}});
document.querySelectorAll("[data-c]").forEach(function(b){b.onclick=function(){certId=b.dataset.c;issuedAt=null;go("cert")}})}
function cert(){if(ME.role!=="admin")certId=ME.residentId;
var r=S.residents.find(function(x){return x.id===certId}),types=["Barangay Clearance","Certificate of Residency","Certificate of Indigency"];
var opts=S.residents.map(function(x){return '<option value="'+esc(x.name)+'">'}).join("");var cn=r?r.name:certQ;
var h='<h1>Certificates</h1><p class="sub noprint">Type a resident’s name and the certificate appears automatically.</p><div class="panel noprint"><div class="grid"><label class="'+(ME.role==="admin"?'':'hidden')+'">Resident name<input id="cr" list="rl" autocomplete="off" placeholder="Type or pick a name" value="'+esc(cn)+'"><datalist id="rl">'+opts+'</datalist></label><label>Certificate type<select id="ct">'+types.map(function(t){return '<option'+(t===certType?' selected':'')+'>'+t+'</option>'}).join("")+'</select></label><label>Purpose<input id="cp" value="'+esc(purpose)+'" placeholder="e.g. employment"></label></div><p><button class="btn" id="ci">Log as issued</button></p></div>';
if(r){var d=new Date(issuedAt||Date.now()),ds=d.toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"});
var body=certType==="Certificate of Indigency"?'is a bonafide resident of this barangay and belongs to an indigent family.':certType==="Certificate of Residency"?'is a bonafide resident of this barangay.':'is a resident of this barangay, of good moral character, and has no derogatory record on file.';
h+='<div class="panel"><div class="cert"><div class="hd">Republic of the Philippines<br>'+esc(S.settings.place)+'<br><b>'+esc(S.settings.name)+'</b><br>Office of the Punong Barangay</div><h3>'+certType.toUpperCase()+'</h3><p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <b>'+esc(r.name.toUpperCase())+'</b>, '+age(r.birth)+' years old, '+esc(r.status.toLowerCase())+', residing at '+esc(r.address||"this barangay")+', '+body+'</p><p>This certification is issued upon request for <b id="pv">'+esc(purpose||"whatever lawful purpose it may serve")+'</b>.</p><p>Issued on '+ds+' at '+esc(S.settings.name)+', '+esc(S.settings.place)+'.</p><div class="sig"><b>'+esc(S.settings.captain)+'</b><br>Punong Barangay</div></div><p class="sub noprint">To save as PDF, use the artifact’s Export menu and choose PDF.</p></div>'}
else if(!S.residents.length)h+='<div class="empty">Add a resident first.</div>';
return h}
function certBind(){
$("cr").oninput=function(){certQ=this.value;var v=this.value.trim().toLowerCase(),m=S.residents.find(function(x){return x.name.toLowerCase()===v}),id=m?m.id:"";if(id!==certId){certId=id;issuedAt=null;render();var e=$("cr");e.focus();e.setSelectionRange(e.value.length,e.value.length);if(m)toast("Certificate ready for "+m.name)}};
$("ct").onchange=function(){certType=this.value;issuedAt=null;render()};
$("cp").oninput=function(){purpose=this.value;var e=$("pv");if(e)e.textContent=purpose||"whatever lawful purpose it may serve"};
$("ci").onclick=function(){if(!certId){toast("Select a resident first");return}issuedAt=Date.now();S.issued++;save();render();toast("Logged as issued")}}
function blot(){
return '<h1>Blotter</h1><p class="sub">Log incidents and track each case.</p><div class="panel"><h2>New entry</h2><div class="grid"><label>Date<input id="bd" type="date" value="'+new Date().toISOString().slice(0,10)+'"></label><label>Parties involved<input id="bp" placeholder="Complainant vs. respondent"></label></div><label style="margin-top:12px">What happened<textarea id="bt"></textarea></label><p><button class="btn" id="badd">Save entry</button></p></div>'+
'<div class="panel"><h2>Cases ('+S.blotters.length+')</h2>'+(S.blotters.length?'<div class="tablewrap"><table><thead><tr><th>Date</th><th>Parties</th><th>Details</th><th>Status</th><th></th></tr></thead><tbody>'+S.blotters.map(function(b){return '<tr><td>'+esc(b.date)+'</td><td>'+esc(b.parties)+'</td><td>'+esc(b.details)+'</td><td><select data-s="'+b.id+'" aria-label="Case status">'+["Open","For mediation","Settled"].map(function(s){return '<option'+(s===b.status?' selected':'')+'>'+s+'</option>'}).join("")+'</select></td><td><button class="btn ghost small del" data-bd="'+b.id+'">Delete</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No cases logged yet.</div>')+'</div>'}
function blotBind(){
$("badd").onclick=function(){var p=$("bp").value.trim();if(!p){toast("Enter the parties involved");return}S.blotters.unshift({id:uid(),date:$("bd").value,parties:p,details:$("bt").value.trim(),status:"Open"});save();render();toast("Entry saved")};
document.querySelectorAll("[data-s]").forEach(function(s){s.onchange=function(){S.blotters.find(function(b){return b.id===s.dataset.s}).status=s.value;save();render()}});
document.querySelectorAll("[data-bd]").forEach(function(b){b.onclick=function(){if(b.dataset.sure){S.blotters=S.blotters.filter(function(x){return x.id!==b.dataset.bd});save();render()}else{b.dataset.sure=1;b.textContent="Tap again to delete"}}})}
var V={me:[meV,meBind],dash:[dash,dashBind],res:[res,resBind],cert:[cert,certBind],blot:[blot,blotBind]};
var at=["dash","res","cert","blot","me"],rt=["me","cert"],ME=null,mode="in",ready=false,setupDone=true,registering=false,unsubs=[];
ic.me="🙋";ic.out="🚪";
/* ===== Firebase settings (replace with your own if they ever change) ===== */
firebase.initializeApp({apiKey:"AIzaSyAZaTgL3r9NlxJCBBQbTjXTnhY97Ii6GBw",authDomain:"barangaysystem-d9c46.firebaseapp.com",projectId:"barangaysystem-d9c46",storageBucket:"barangaysystem-d9c46.firebasestorage.app",messagingSenderId:"1049496184297",appId:"1:1049496184297:web:b1007bf757a5d0abba9778"});
var AUTH=firebase.auth(),DB=firebase.firestore(),cache={residents:{},blotters:{},settings:"",issued:0};
function js(o){return JSON.stringify(Object.keys(o).sort().map(function(k){return[k,o[k]]}))}
function msg(e){var c=(e&&e.code)||"";if(/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c))return"Wrong email or password";if(c==="auth/email-already-in-use")return"That email is already registered";if(c==="auth/weak-password")return"Use at least 6 characters";if(c==="auth/network-request-failed")return"No internet connection";if(c==="auth/too-many-requests")return"Too many tries. Wait a moment and try again";if(/api-key/.test(c))return"The Firebase API key is not valid";return(e&&e.message)||"Something went wrong"}
function save(){if(!ME)return;var b=DB.batch(),n=0;
["residents","blotters"].forEach(function(c){var seen={};S[c].forEach(function(o){seen[o.id]=1;var j=js(o);if(cache[c][o.id]!==j){var d=Object.assign({},o);delete d.id;b.set(DB.collection(c).doc(o.id),d);cache[c][o.id]=j;n++}});Object.keys(cache[c]).forEach(function(id){if(!seen[id]){b.delete(DB.collection(c).doc(id));delete cache[c][id];n++}})});
if(ME.role==="admin"){var sj=js(S.settings);if(cache.settings!==sj){b.set(DB.doc("settings/main"),S.settings);cache.settings=sj;n++}}
var ci=cache.issued;for(var i=ci;i<S.issued&&i<ci+50;i++){b.set(DB.collection("certs").doc(),{by:ME.residentId||"admin",uid:AUTH.currentUser.uid,at:Date.now()});n++}
cache.issued=S.issued;
if(n)b.commit().catch(function(e){toast("Could not save: "+(e.code==="permission-denied"?"not allowed":e.message))})}
function rr(){if(!ME||!ready)return;var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.id!=="rq")return;render()}
function listen(){unsubs.forEach(function(u){u()});unsubs=[];cache={residents:{},blotters:{},settings:"",issued:0};S.residents=[];S.blotters=[];S.issued=0;
unsubs.push(DB.doc("settings/main").onSnapshot(function(d){if(d.exists){S.settings=d.data();cache.settings=js(S.settings);rr()}},function(){}));
if(ME.role==="admin"){
["residents","blotters"].forEach(function(c){unsubs.push(DB.collection(c).onSnapshot(function(s){var a=[];cache[c]={};s.forEach(function(d){var o=Object.assign({},d.data(),{id:d.id});a.push(o);cache[c][d.id]=js(o)});a.sort(c==="residents"?function(x,y){return(x.name||"").localeCompare(y.name||"")}:function(x,y){return(y.date||"").localeCompare(x.date||"")});S[c]=a;rr()},function(e){toast(msg(e))}))});
unsubs.push(DB.collection("certs").onSnapshot(function(s){S.issued=s.size;cache.issued=s.size;rr()},function(){}))
}else unsubs.push(DB.doc("residents/"+ME.residentId).onSnapshot(function(d){S.residents=d.exists?[Object.assign({},d.data(),{id:d.id})]:[];cache.residents={};S.residents.forEach(function(o){cache.residents[o.id]=js(o)});rr()},function(e){toast(msg(e))}))}
function loadUser(u){return DB.doc("users/"+u.uid).get().then(function(d){if(!d.exists){toast("This account has no profile. Contact the barangay office.");return AUTH.signOut()}var x=d.data();ME={id:u.uid,email:u.email,role:x.role,residentId:x.residentId||""};listen();cur=ME.role==="admin"?"dash":"me";ready=true;render()}).catch(function(e){ready=true;toast(msg(e));render()})}
function logout(){mode="in";AUTH.signOut()}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-eye]");if(!b)return;var i=$(b.dataset.eye);if(!i)return;var t=i.type==="password";i.type=t?"text":"password";b.textContent=t?"🙈":"👁";b.setAttribute("aria-label",t?"Hide password":"Show password")});
function fillEdit(){if(!editId)return;var e=S.residents.find(function(x){return x.id===editId});if(!e){editId="";return}$("rn").value=e.name;$("rb").value=e.birth||"";$("rx").value=e.sex;$("rs").value=e.status;$("ra").value=e.address||"";$("rp").checked=!!e.pwd;$("rso").checked=!!e.solo;$("radd").textContent="Save changes"}
function pwPanel(){return '<div class="panel"><h2>Change password</h2><div class="grid"><label>New password<span class="pw"><input id="np" type="password" autocomplete="new-password"><button type="button" class="eye" data-eye="np" aria-label="Show password">👁</button></span></label></div><p><button class="btn ghost" id="npb">Update password</button></p></div>'}
function pwBind(){$("npb").onclick=function(){var p=$("np").value;if(p.length<6){toast("Use at least 6 characters");return}AUTH.currentUser.updatePassword(p).then(function(){$("np").value="";toast("Password updated")}).catch(function(e){toast(e.code==="auth/requires-recent-login"?"Log out and log in again, then retry":msg(e))})}}
function meV(){var adm=ME.role==="admin",r=adm?null:S.residents.find(function(x){return x.id===ME.residentId});
var row=function(k,v){return '<div class="kv"><span>'+k+'</span><b>'+(v||"Not provided")+'</b></div>'};
var h='<h1>My account</h1><p class="sub">Your details</p><div class="panel"><div class="avatar">'+esc(((r&&r.name)||ME.email).charAt(0).toUpperCase())+'</div><h2>'+esc(r?r.name:"Administrator")+'</h2>'+row("Email",esc(ME.email))+row("Role",adm?"Administrator":"Resident");
if(r){var tg=[];if(age(r.birth)>=60)tg.push("Senior citizen");if(r.pwd)tg.push("PWD");if(r.solo)tg.push("Solo parent");
h+=row("Birthdate",r.birth?esc(new Date(r.birth+"T12:00:00").toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"})):"")+row("Age",r.birth?age(r.birth)+" years old":"")+row("Sex",esc(r.sex))+row("Civil status",esc(r.status))+row("Address",esc(r.address))+row("Tags",esc(tg.join(", ")))+'<p class="sub" style="margin:12px 0 0">To correct your details, ask the barangay office.</p>'}
else if(adm)h+=row("Barangay",esc(S.settings.name))+row("Residents on record",String(S.residents.length))+row("Blotter cases",String(S.blotters.length));
else h+='<p>No record found. Please contact the barangay office.</p>';
h+='</div>';if(r)h+='<div class="panel"><p><button class="btn" id="mc">Get my certificate</button></p></div>';
return h+pwPanel()}
function meBind(){if($("mc"))$("mc").onclick=function(){go("cert")};pwBind()}
function loginView(){var setup=!setupDone,reg=mode==="reg"&&!setup;document.querySelector(".app").className="app out";document.querySelector("aside").classList.add("hidden");
$("view").innerHTML='<div class="panel authbox"><h1>'+esc(S.settings.name)+'</h1><p class="sub">'+(setup?"Create the first account with the email you will log in with":reg?"Create your resident account":"Log in to continue")+'</p><div class="grid1">'+(reg?'<label>Full name<input id="an" autocomplete="name"></label><label>Birthdate<input id="ab" type="date"></label>':'')+'<label>Email<input id="au" type="email" autocomplete="email" autocapitalize="none"></label><label>Password<span class="pw"><input id="ap" type="password" autocomplete="'+(reg||setup?"new-password":"current-password")+'"><button type="button" class="eye" data-eye="ap" aria-label="Show password">👁</button></span></label></div><p><button class="btn" id="ago" style="width:100%">'+(setup?"Create account":reg?"Create account":"Log in")+'</button></p><p class="sub'+(setup?' hidden':'')+'"><button class="btn ghost small" id="asw">'+(reg?"I already have an account":"I’m a resident: create account")+'</button> <button class="btn ghost small'+(reg?' hidden':'')+'" id="afp">Forgot password?</button></p></div>';
$("asw").onclick=function(){mode=reg?"in":"reg";loginView()};
$("afp").onclick=function(){var m=$("au").value.trim();if(!m){toast("Type your email first");return}AUTH.sendPasswordResetEmail(m).then(function(){toast("Password reset email sent")}).catch(function(e){toast(msg(e))})};
$("ap").onkeydown=function(e){if(e.key==="Enter")$("ago").click()};
$("ago").onclick=function(){var em=$("au").value.trim().toLowerCase(),p=$("ap").value;if(!em||!p){toast("Enter your email and password");return}
if(!setup&&!reg){AUTH.signInWithEmailAndPassword(em,p).catch(function(e){toast(msg(e))});return}
if(p.length<6){toast("Use at least 6 characters");return}
var n=reg?$("an").value.trim():"",bd=reg?$("ab").value:"";if(reg&&!n){toast("Enter your full name");return}
registering=true;AUTH.createUserWithEmailAndPassword(em,p).then(function(c){var b=DB.batch(),id=c.user.uid;if(setup){b.set(DB.doc("meta/setup"),{done:true});b.set(DB.doc("users/"+id),{email:em,role:"admin"})}else{b.set(DB.doc("users/"+id),{email:em,role:"resident",residentId:id});b.set(DB.doc("residents/"+id),{name:n,birth:bd,sex:"",status:"Single",address:"",pwd:false,solo:false})}return b.commit().then(function(){setupDone=true;registering=false;return loadUser(c.user)})}).catch(function(e){registering=false;toast(msg(e))})}}
function render(){if(!ready){document.querySelector(".app").className="app out";document.querySelector("aside").classList.add("hidden");$("view").innerHTML='<div class="panel authbox"><p class="sub">Loading…</p></div>';return}
if(!ME){loginView();return}document.querySelector(".app").className="app";document.querySelector("aside").classList.remove("hidden");var al=ME.role==="admin"?at:rt;if(al.indexOf(cur)<0)cur=al[0];nav();var lg=document.querySelector(".logo");lg.innerHTML=esc(S.settings.name)+"<small>"+esc(ME.email)+"</small>";$("view").innerHTML=V[cur][0]();V[cur][1]()}
DB.doc("meta/setup").get().then(function(d){setupDone=d.exists}).catch(function(){}).then(function(){AUTH.onAuthStateChanged(function(u){if(registering)return;if(!u){unsubs.forEach(function(f){f()});unsubs=[];ME=null;S.residents=[];S.blotters=[];S.issued=0;certId="";certQ="";ready=true;render();return}loadUser(u)})});

function fromHash(){var h=location.hash.slice(1);if(V[h])cur=h}
window.addEventListener("hashchange",function(){fromHash();render()});
fromHash();render();
})();
