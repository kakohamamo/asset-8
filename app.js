"use strict";

const $ = id => document.getElementById(id);

let data = JSON.parse(localStorage.getItem("assetOS")) || {
assets:{cash:0,bank:0,stock:0,nisa:0,land:0,building:0,carAsset:0},
liabilities:{loan:0,credit:0,other:0,mloan:0,mbond:0,ybond:0},
records:[]
};

/* ===== tab ===== */
function tab(i){
document.querySelectorAll(".page").forEach((p,n)=>{
p.classList.toggle("active",n===i);
});
}

/* ===== add record ===== */
function addRecord(){

if(!$("date").value || !$("amount").value) return;

data.records.push({
id:crypto.randomUUID(),
date:$("date").value,
type:$("type").value,
category:$("category").value || "other",
amount:+$("amount").value
});

save();
}

/* ===== save ===== */
function save(){
localStorage.setItem("assetOS",JSON.stringify(data));
snapshot();
update();
}

/* ===== totals ===== */
function assetsTotal(){
return Object.values(data.assets).reduce((a,b)=>a+b,0);
}

function debtTotal(){
return Object.values(data.liabilities).reduce((a,b)=>a+b,0);
}

function net(){
return assetsTotal()-debtTotal();
}

/* ===== snapshot ===== */
function snapshot(){
let m=new Date().toISOString().slice(0,7);
data.history=data.history||{};
data.history[m]=net();
}

/* ===== update ===== */
function update(){

$("net").textContent="¥"+net().toLocaleString();

renderBS();
renderHistory();
renderAnalysis();
renderChart();
}

/* ===== BS ===== */
function renderBS(){

$("assets").innerHTML=
Object.entries(data.assets).map(([k,v])=>
`<div class="row"><span>${k}</span><span>¥${v}</span></div>`
).join("");

$("liab").innerHTML=
Object.entries(data.liabilities).map(([k,v])=>
`<div class="row"><span>${k}</span><span>¥${v}</span></div>`
).join("");

$("netBS").textContent="¥"+net().toLocaleString();

let ratio=assetsTotal()?debtTotal()/assetsTotal()*100:0;
$("risk").textContent=ratio<30?"🟢健全":ratio<60?"🟡注意":"🔴危険";
}

/* ===== history ===== */
function renderHistory(){

data.records.sort((a,b)=>b.date.localeCompare(a.date));

$("history").innerHTML=data.records.map(r=>
`<div class="card">
<div>${r.date} ${r.category}</div>
<div>${r.type==="income"?"+":"-"}${r.amount}</div>
<button onclick="del('${r.id}')">削除</button>
</div>`
).join("");
}

function del(id){
data.records=data.records.filter(r=>r.id!==id);
save();
}

/* ===== analysis ===== */
function renderAnalysis(){

let m=new Date().toISOString().slice(0,7);

let inSum=sum(m,"income");
let exSum=sum(m,"expense");

$("analysis").innerHTML=`
<h3>今月</h3>
収入:${inSum}<br>
支出:${exSum}<br>
差額:${inSum-exSum}
`;
}

function sum(month,type){
return data.records
.filter(r=>r.date.startsWith(month)&&r.type===type)
.reduce((a,b)=>a+b.amount,0);
}

/* ===== chart ===== */
let chart;

function renderChart(){
if(!window.Chart)return;
if(chart)chart.destroy();

chart=new Chart($("chart"),{
type:"line",
data:{
labels:Object.keys(data.history),
datasets:[{
data:Object.values(data.history),
borderColor:"#0a84ff"
}]
}
});
}

/* ===== init ===== */
update();