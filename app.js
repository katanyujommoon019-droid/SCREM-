const KEY="scream_guild_v1";
const seed={members:[
{name:"Zumo",job:"Knight",lv:250,status:"มา"},{name:"ScreamX",job:"Wizard",lv:250,status:"มา"},
{name:"Momo",job:"Priest",lv:248,status:"มา"},{name:"Killer",job:"Assassin",lv:249,status:"ไม่มา"},
{name:"Ragnar",job:"Lord",lv:250,status:"มา"},{name:"Luna",job:"High Priest",lv:247,status:"มา"},
{name:"Zero",job:"Sniper",lv:250,status:"มา"},{name:"Ghost",job:"Champion",lv:246,status:"มา"},
{name:"Aqua",job:"Professor",lv:245,status:"มา"},{name:"BlackCat",job:"Creator",lv:249,status:"มา"}
],leaves:[],auctions:[],parties:[[],[],[],[]]};
let data=JSON.parse(localStorage.getItem(KEY)||JSON.stringify(seed));
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const $=id=>document.getElementById(id);

const titles={dashboard:["Dashboard","ภาพรวมกิลวันนี้"],members:["สมาชิกกิล","จัดการรายชื่อและข้อมูลสมาชิก"],party:["จัดตี้","Party Builder"],war:["Guild War","เช็กชื่อก่อนเริ่มวอ"],leave:["ระบบลา","จัดการรายการลา"],random:["สุ่มสมาชิก","สุ่มสมาชิกจากรายชื่อกิล"],tools:["เครื่องมือ","เครื่องมือช่วยจัดการกิล"],auction:["Auction","บันทึกรายการประมูล"]};
function showPage(p){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===p));document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===p));$("pageTitle").textContent=titles[p][0];$("pageSub").textContent=titles[p][1];if(innerWidth<900)$(".sidebar").classList.remove("open");renderAll()}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$("menuBtn").onclick=()=>$(".sidebar").classList.toggle("open");

function renderAll(){renderStats();renderMembers();renderParty();renderWar();renderLeaves();renderJobs();renderAuctions();renderDash()}
function renderStats(){$("stats").innerHTML=[["👥","สมาชิก",data.members.length],["⚔️","มา",data.members.filter(m=>m.status==="มา").length],["🌴","ลา",data.leaves.length],["🏆","Party",data.parties.filter(p=>p.length).length]].map(x=>`<div class="stat"><small>${x[0]} ${x[1]}</small><strong>${x[2]}</strong></div>`).join("")}
function renderDash(){$("dashMembers").innerHTML=data.members.slice(0,5).map(m=>`<div class="job-line"><span>${m.name}</span><span class="job">${m.job}</span></div>`).join("");$("warCount").textContent=data.members.filter(m=>m.status==="มา").length}
function renderMembers(){let q=($("memberSearch")?.value||"").toLowerCase();$("memberTable").innerHTML=data.members.filter(m=>(m.name+" "+m.job).toLowerCase().includes(q)).map((m,i)=>`<tr><td><b>${m.name}</b></td><td class="job">${m.job}</td><td>${m.lv}</td><td><span class="status ${m.status!=="มา"?"off":""}">${m.status}</span></td><td><button class="small-btn" onclick="editMember(${i})">แก้ไข</button> <button class="small-btn" onclick="delMember(${i})">ลบ</button></td></tr>`).join("")}
$("memberSearch").oninput=renderMembers;
function modal(title,body){$("modalTitle").textContent=title;$("modalBody").innerHTML=body;$("modal").classList.add("show")}
$("closeModal").onclick=()=>$("modal").classList.remove("show");
function editMember(i=-1){let m=i>=0?data.members[i]:{name:"",job:"",lv:250,status:"มา"};modal(i>=0?"แก้ไขสมาชิก":"เพิ่มสมาชิก",`<label>ชื่อ<input id="fName" value="${m.name}"></label><label>Job<input id="fJob" value="${m.job}"></label><label>Level<input id="fLv" type="number" value="${m.lv}"></label><label>สถานะ<select id="fStatus"><option ${m.status==="มา"?"selected":""}>มา</option><option ${m.status!=="มา"?"selected":""}>ไม่มา</option></select></label><button class="primary" id="saveMember">บันทึก</button>`);$("saveMember").onclick=()=>{let n={name:$("fName").value.trim(),job:$("fJob").value.trim()||"Unknown",lv:+$("fLv").value||1,status:$("fStatus").value};if(!n.name)return;if(i<0)data.members.push(n);else data.members[i]=n;save();$("modal").classList.remove("show");renderAll()}}
function delMember(i){if(confirm("ลบสมาชิกคนนี้?")){data.members.splice(i,1);data.parties=data.parties.map(p=>p.filter(n=>n!==i));save();renderAll()}}
$("addMemberBtn").onclick=()=>editMember();

function renderParty(){let used=data.parties.flat();let pool=data.members.map((m,i)=>({m,i})).filter(x=>!used.includes(x.i));$("poolCount").textContent=pool.length+" คน";$("partyPool").innerHTML=pool.map(x=>`<div class="member-chip" draggable="true" data-i="${x.i}"><span>${x.m.name}</span><small class="job">${x.m.job}</small></div>`).join("");document.querySelectorAll(".member-chip").forEach(el=>el.ondragstart=e=>e.dataTransfer.setData("text/plain",el.dataset.i));$("partyBoard").innerHTML=data.parties.map((p,pi)=>`<div class="party"><h3>PARTY ${String(pi+1).padStart(2,"0")} <span class="badge">${p.length} คน</span></h3><div class="dropzone" data-p="${pi}">${p.length?p.map((mi,j)=>`<div class="party-slot"><span>${j===0?"🛡️":"⚔️"}</span>${data.members[mi]?.name||"สมาชิกถูกลบ"} <button class="small-btn" style="float:right" onclick="removeFromParty(${pi},${mi})">×</button></div>`).join(""):`<p class="muted">ลากสมาชิกมาวางที่นี่</p>`}</div></div>`).join("");document.querySelectorAll(".dropzone").forEach(z=>{z.ondragover=e=>e.preventDefault();z.ondrop=e=>{let i=+e.dataTransfer.getData("text/plain"),p=+z.dataset.p;if(!data.parties[p].includes(i)){data.parties.forEach(a=>{let k=a.indexOf(i);if(k>=0)a.splice(k,1)});data.parties[p].push(i);save();renderParty()}}})}
function removeFromParty(p,i){data.parties[p]=data.parties[p].filter(x=>x!==i);save();renderParty()}
$("clearParty").onclick=()=>{data.parties=[[],[],[],[]];save();renderParty()}
$("autoParty").onclick=()=>{let ids=data.members.map((_,i)=>i).filter(i=>data.members[i].status==="มา");data.parties=[[],[],[],[]];ids.forEach((id,i)=>data.parties[i%4].push(id));save();renderParty()}

function renderWar(){$("warList").innerHTML=data.members.map((m,i)=>`<div class="war-row"><div><b>${m.name}</b><span class="muted"> · ${m.job}</span></div><div class="war-actions"><button class="${m.status==="มา"?"yes":""}" onclick="setStatus(${i},'มา')">✓ มา</button><button class="${m.status!=="มา"?"no":""}" onclick="setStatus(${i},'ไม่มา')">✕ ไม่มา</button></div></div>`).join("")}
function setStatus(i,s){data.members[i].status=s;save();renderAll()}
$("checkAll").onclick=()=>{data.members.forEach(m=>m.status="มา");save();renderAll()}

function renderLeaves(){$("leaveTable").innerHTML=data.leaves.length?data.leaves.map((x,i)=>`<tr><td>${x.name}</td><td>${x.date}</td><td>${x.reason}</td><td><button class="small-btn" onclick="delLeave(${i})">ลบ</button></td></tr>`).join(""):`<tr><td colspan="4" class="muted">ยังไม่มีรายการลา</td></tr>`}
$("addLeaveBtn").onclick=()=>{let opts=data.members.map(m=>`<option>${m.name}</option>`).join("");modal("เพิ่มรายการลา",`<label>สมาชิก<select id="lName">${opts}</select></label><label>วันที่<input id="lDate" type="date"></label><label>เหตุผล<input id="lReason" placeholder="เช่น ติดงาน"></label><button class="primary" id="saveLeave">บันทึก</button>`);$("saveLeave").onclick=()=>{data.leaves.push({name:$("lName").value,date:$("lDate").value||new Date().toISOString().slice(0,10),reason:$("lReason").value||"-"});save();$("modal").classList.remove("show");renderAll()}}
function delLeave(i){data.leaves.splice(i,1);save();renderAll()}

$("randomBtn").onclick=()=>{if(!data.members.length)return;$("randomResult").textContent=data.members[Math.floor(Math.random()*data.members.length)].name}
function renderJobs(){let c={};data.members.forEach(m=>c[m.job]=(c[m.job]||0)+1);$("jobSummary").innerHTML=Object.entries(c).map(([j,n])=>`<div class="job-line"><span>${j}</span><b>${n}</b></div>`).join("")||`<p class="muted">ยังไม่มีสมาชิก</p>`}
function calcFeather(){$("featherResult").textContent=(+$("featherTimes").value||0)*(+$("featherPer").value||0)+" ขน"}
$("featherTimes").oninput=calcFeather;$("featherPer").oninput=calcFeather;

function renderAuctions(){$("auctionTable").innerHTML=data.auctions.length?data.auctions.map((x,i)=>`<tr><td>${x.item}</td><td>${x.winner}</td><td>${Number(x.price).toLocaleString()}</td><td><button class="small-btn" onclick="delAuction(${i})">ลบ</button></td></tr>`).join(""):`<tr><td colspan="4" class="muted">ยังไม่มีรายการ</td></tr>`}
$("addAuctionBtn").onclick=()=>{let opts=data.members.map(m=>`<option>${m.name}</option>`).join("");modal("เพิ่ม Auction",`<label>ไอเทม<input id="aItem" placeholder="ชื่อไอเทม"></label><label>ผู้ชนะ<select id="aWinner">${opts}</select></label><label>ราคา<input id="aPrice" type="number" min="0" value="0"></label><button class="primary" id="saveAuction">บันทึก</button>`);$("saveAuction").onclick=()=>{if(!$("aItem").value.trim())return;data.auctions.push({item:$("aItem").value,winner:$("aWinner").value,price:+$("aPrice").value||0});save();$("modal").classList.remove("show");renderAll()}}
function delAuction(i){data.auctions.splice(i,1);save();renderAll()}
$("resetBtn").onclick=()=>{if(confirm("รีเซ็ตข้อมูลทั้งหมดกลับเป็นข้อมูลตัวอย่าง?")){data=JSON.parse(JSON.stringify(seed));save();renderAll()}}
renderAll();calcFeather();