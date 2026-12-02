const MENU=[
  {name:"Nasi Goreng",price:12000,emoji:"🍛"},
  {name:"Mie Goreng",price:10000,emoji:"🍜"},
  {name:"Ayam Geprek",price:15000,emoji:"🍗"},
  {name:"Nasi Ayam",price:13000,emoji:"🍱"},
  {name:"Es Teh",price:4000,emoji:"🧋"},
  {name:"Es Jeruk",price:5000,emoji:"🍊"},
  {name:"Air Mineral",price:3000,emoji:"💧"},
  {name:"Kopi",price:5000,emoji:"☕"}
];
const rupiah=n=>"Rp "+Number(n).toLocaleString("id-ID");
let selected=0, cart=Array(MENU.length).fill(0);
let transactions=JSON.parse(localStorage.getItem("kantinku_transactions")||"[]");
const $=id=>document.getElementById(id);
function save(){localStorage.setItem("kantinku_transactions",JSON.stringify(transactions))}
function total(){return cart.reduce((s,q,i)=>s+q*MENU[i].price,0)}
function renderMenu(){
  $("menu-grid").innerHTML=MENU.map((m,i)=>`<button class="menu-card ${i===selected?'selected':''}" data-index="${i}"><div class="emoji">${m.emoji}</div><strong>${m.name}</strong><small>${rupiah(m.price)}</small><span class="choose">Pilih</span></button>`).join("");
  $("menu-table").innerHTML=MENU.map((m,i)=>`<tr><td>${i+1}</td><td>${m.name}</td><td>${rupiah(m.price)}</td></tr>`).join("");
  document.querySelectorAll(".menu-card").forEach(b=>b.addEventListener("click",()=>{selected=Number(b.dataset.index);renderMenu()}));
}
function renderCart(){
  const rows=cart.map((q,i)=>q?`<tr><td>${MENU[i].name}</td><td>${q}</td><td>${rupiah(q*MENU[i].price)}</td><td><button class="remove" data-remove="${i}" aria-label="Hapus">×</button></td></tr>`:"").filter(Boolean);
  $("cart-body").innerHTML=rows.length?rows.join(""):'<tr><td colspan="4" class="empty">Keranjang masih kosong</td></tr>';
  document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart[Number(b.dataset.remove)]=0;renderCart()}));
  $("cart-count").textContent=cart.reduce((a,b)=>a+b,0)+" item";
  $("total").textContent=rupiah(total());
  const pay=Number($("payment").value||0);
  $("change").textContent=rupiah(Math.max(0,pay-total()));
}
function reset(){cart=Array(MENU.length).fill(0);$("payment").value="";$("quantity").value=1;renderCart()}
function renderReport(){
  const income=transactions.reduce((s,t)=>s+t.total,0);
  const sold=Array(MENU.length).fill(0);
  transactions.forEach(t=>t.items.forEach((q,i)=>sold[i]+=q));
  $("stat-transactions").textContent=transactions.length;
  $("stat-income").textContent=rupiah(income);
  $("stat-items").textContent=sold.reduce((a,b)=>a+b,0);
  $("report-body").innerHTML=transactions.length?transactions.slice().reverse().map(t=>`<tr><td>${new Date(t.date).toLocaleString("id-ID")}</td><td>${t.items.map((q,i)=>q?`${MENU[i].name} × ${q}`:"").filter(Boolean).join(", ")}</td><td>${rupiah(t.total)}</td></tr>`).join(""):'<tr><td colspan="3" class="empty">Belum ada transaksi penjualan.</td></tr>';
  const max=Math.max(0,...sold);
  $("best-seller").textContent=max?MENU.filter((m,i)=>sold[i]===max).map(m=>`${m.name} (${max})`).join(", "):"Belum ada data";
}
function showReceipt(t){
  $("receipt-content").innerHTML=`<div class="receipt-line"><span>${new Date(t.date).toLocaleString("id-ID")}</span><span></span></div>`+
  t.items.map((q,i)=>q?`<div class="receipt-line"><span>${MENU[i].name} × ${q}</span><strong>${rupiah(q*MENU[i].price)}</strong></div>`:"").join("")+
  `<div class="receipt-line"><span>Total</span><strong>${rupiah(t.total)}</strong></div><div class="receipt-line"><span>Uang bayar</span><strong>${rupiah(t.payment)}</strong></div><div class="receipt-line total"><span>Kembalian</span><strong>${rupiah(t.change)}</strong></div>`;
  $("receipt-dialog").showModal();
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x===b));
  document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id==="page-"+b.dataset.page));
  const titles={transaksi:"Transaksi Pembelian",menu:"Daftar Menu Kantin",laporan:"Laporan Penjualan"};
  $("page-title").textContent=titles[b.dataset.page];if(b.dataset.page==="laporan")renderReport();
}));
$("add-button").addEventListener("click",()=>{const q=Number($("quantity").value);if(!Number.isInteger(q)||q<1||q>99){alert("Jumlah beli harus antara 1 sampai 99.");return}cart[selected]+=q;renderCart()});
$("payment").addEventListener("input",renderCart);
$("reset-button").addEventListener("click",()=>{if(cart.some(Boolean)&&!confirm("Batalkan transaksi saat ini?"))return;reset()});
$("pay-button").addEventListener("click",()=>{
  const sum=total(),payment=Number($("payment").value);
  if(!sum){alert("Tidak ada pesanan.");return}
  if(!Number.isFinite(payment)||payment<sum){alert("Uang pembayaran tidak mencukupi atau belum diisi.");return}
  const t={date:new Date().toISOString(),items:[...cart],total:sum,payment,change:payment-sum};
  transactions.push(t);save();showReceipt(t);reset();
});
$("refresh-report").addEventListener("click",renderReport);
$("close-receipt").addEventListener("click",()=>$("receipt-dialog").close());
$("print-receipt").addEventListener("click",()=>window.print());
$("today").textContent=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
renderMenu();renderCart();renderReport();