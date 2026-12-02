
(function(){
"use strict";

var P=[
{id:1,n:"«Белый шёлк»",p:2500,img:"images/belyj-shelk.jpg"},
{id:2,n:"«Коралловый рассвет»",p:3200,img:"images/korallovyj-rassvet.jpg"},
{id:3,n:"«Розовая вуаль»",p:3500,img:"images/rozovaya-vual.jpg"},
{id:4,n:"«Пудровое облако»",p:4000,img:"images/pudrovoe-oblako.jpg"},
{id:5,n:"«Персиковая нежность»",p:4500,img:"images/persikovaya-nezhnost.jpg"},
{id:6,n:"«Тёплый рассвет»",p:5000,img:"images/teplyj-rassvet.jpg"}
];

var cart={},lastOrder="";
var TG="https://wa.me/79133278619";

try{
cart=JSON.parse(localStorage.getItem("florence-cart")||"{}")||{};
}catch(e){cart={}}

function save(){
try{localStorage.setItem("florence-cart",JSON.stringify(cart))}catch(e){}
}

function $(id){return document.getElementById(id)}

function rub(n){
return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0")+"\u00a0₽";
}

function get(id){
return P.filter(function(x){return x.id===id})[0];
}

function pic(b){
return '<div class="ph"><img src="'+b.img+'" alt="'+b.n+'"></div>';
}

function thumb(b){
return '<img class="thumb" src="'+b.img+'" alt="">';
}

function count(){
var c=0;
for(var k in cart)c+=cart[k];
return c;
}

function sum(){
var t=0;
for(var k in cart){
var b=get(+k);
if(b)t+=b.p*cart[k];
}
return t;
}

function add(id,d){
cart[id]=(cart[id]||0)+d;
if(cart[id]<=0)delete cart[id];
save();
refresh();
}

function card(b){
return '<div class="item"><a class="pic" href="#bouquet-'+b.id+'">'+pic(b)+'<h3>'+b.n+'</h3></a><p class="price">'+rub(b.p)+'</p><div class="row"><button class="btn sm" data-add="'+b.id+'">В корзину</button><a href="#bouquet-'+b.id+'">Подробнее</a></div></div>';
}

function grids(){
var h=P.map(card).join("");
$("g-home").innerHTML=h;
$("g-cat").innerHTML=h;
}

function detail(id){
var b=get(id);
if(!b){
return '<h2>Букет не найден</h2><p><a href="#catalog">Вернуться в каталог</a></p>';
}
return '<a class="back" href="#catalog">← Каталог</a><div class="detail">'+pic(b)+'<div><h2>'+b.n+'</h2><p class="price">'+rub(b.p)+'</p><p class="sub">Состав и размер уточняйте у флориста в WhatsApp. Перед отправкой пришлём фото готового букета.</p><div class="actions"><button class="btn" data-add="'+b.id+'">Добавить в корзину</button><a class="btn alt" href="#cart">Перейти в корзину</a></div></div></div>';
}

function cartView(){
var ids=Object.keys(cart).filter(function(k){return get(+k)});

if(!ids.length){
return '<h2>Корзина</h2><p class="sub">В корзине пока ничего нет. Выберите букет в каталоге.</p><a class="btn" href="#catalog">Перейти в каталог</a>';
}

var rows=ids.map(function(k){
var b=get(+k),q=cart[k];
return '<div class="ci">'+thumb(b)+'<div><h3>'+b.n+'</h3><p class="price">'+rub(b.p)+'</p></div><div class="qty"><button data-add="'+b.id+'" data-d="-1" aria-label="Меньше">−</button><span>'+q+'</span><button data-add="'+b.id+'" data-d="1" aria-label="Больше">+</button></div><strong>'+rub(b.p*q)+'</strong><button class="rm" data-rm="'+b.id+'">Убрать</button></div>';
}).join("");

return '<h2>Корзина</h2><div class="cl">'+rows+'</div><div class="total"><span>Итого</span><span>'+rub(sum())+'</span></div><p class="free">Стоимость доставки по Белову назовём при подтверждении заказа.</p><div class="actions"><a class="btn" href="#checkout">Оформить заказ</a><a class="btn alt" href="#catalog">Добавить ещё</a></div>';
}

function checkoutView(){
if(!count()){
return '<h2>Оформление заказа</h2><p class="sub">Сначала добавьте букет в корзину.</p><a class="btn" href="#catalog">Перейти в каталог</a>';
}

var lines=Object.keys(cart).map(function(k){
var b=get(+k);
return '<p><span>'+b.n+' × '+cart[k]+'</span><span>'+rub(b.p*cart[k])+'</span></p>';
}).join("");

return '<h2>Оформление заказа</h2><div class="co"><form id="f" novalidate><label for="nm">Ваше имя</label><input type="text" id="nm" autocomplete="name"><label for="ph">Телефон</label><input type="tel" id="ph" autocomplete="tel" placeholder="+7"><label>Получение</label><div class="opts"><label><input type="radio" name="m" value="d" checked> Доставка по Белову</label><label><input type="radio" name="m" value="s"> Самовывоз (Почтовый пер., 62)</label></div><div id="ad"><label for="adr">Адрес доставки</label><input type="text" id="adr" autocomplete="street-address"></div><label for="tm">Дата и время</label><input type="text" id="tm" placeholder="Например, завтра к 15:00"><label for="cm">Комментарий или текст открытки</label><textarea id="cm" rows="3"></textarea><p class="err" id="er" role="alert"></p><button class="btn" type="submit">Подтвердить заказ</button></form><div class="sum"><h3>Ваш заказ</h3>'+lines+'<p><strong>Итого</strong><strong>'+rub(sum())+'</strong></p><p style="color:var(--muted);font-size:14px">Стоимость доставки назовём при подтверждении.</p></div></div>';
}

function build(d){
var L=["Заказ с сайта Florence Flowers",""];
Object.keys(cart).forEach(function(k){
var b=get(+k);
L.push(b.n+" × "+cart[k]+" = "+rub(b.p*cart[k]));
});
L.push("","Итого: "+rub(sum()),"Получение: "+(d.m==="d"?"доставка, "+d.adr:"самовывоз"),"Когда: "+(d.tm||"не указано"),"Имя: "+d.nm,"Телефон: "+d.ph);
if(d.cm)L.push("Комментарий: "+d.cm);
return L.join("\n");
}

function doneView(){
return '<h2>Заказ почти готов</h2><p class="sub">Сайт не принимает заказы сам. Отправьте это сообщение флористу в WhatsApp, и он подтвердит заказ и оплату.</p><pre class="ord" id="ot"></pre><div class="actions"><a class="btn" id="tgl" href="'+TG+'">Отправить в WhatsApp</a><a class="btn alt" href="https://t.me/florence_flowers_42">Написать в Telegram</a><button class="btn alt" id="cp">Скопировать текст</button></div><p class="free" id="cpd"></p>';
}

/* Анимация появления элементов */
var observer=null;

if("IntersectionObserver" in window){
observer=new IntersectionObserver(function(entries){
entries.forEach(function(entry){
if(entry.isIntersecting){
entry.target.classList.add("is-visible");
observer.unobserve(entry.target);
}
});
},{threshold:0.12,rootMargin:"0px 0px -30px 0px"});
}

function revealElements(){
var elements=document.querySelectorAll(
".view.on .hero > div, "+
".view.on .band, "+
".view.on .item, "+
".view.on .cols > div, "+
".view.on .note, "+
".view.on dl, "+
".view.on .detail > *, "+
".view.on .ci, "+
".view.on .sum"
);

elements.forEach(function(el){
if(el.classList.contains("reveal"))return;

el.classList.add("reveal");

if(observer){
observer.observe(el);
}else{
el.classList.add("is-visible");
}
});
}

var pageIds=["home","catalog","delivery","about","contacts","bouquet","cart","checkout","done"];

function refresh(){
$("cartlink").textContent=count()?"Корзина ("+count()+")":"Корзина";
route(true);
}

function route(keep){
var h=(location.hash||"").replace("#","");
var v=h;
var m=/^bouquet-(\d+)$/.exec(h);

if(m){
v="bouquet";
$("bouquet").innerHTML=detail(+m[1]);
}else if(pageIds.indexOf(h)<0||h==="bouquet"){
v="home";
}

if(v==="cart")$("cart").innerHTML=cartView();
if(v==="checkout"){
$("checkout").innerHTML=checkoutView();
wire();
}

if(v==="done"){
if(!lastOrder){
location.hash="#catalog";
return;
}
$("done").innerHTML=doneView();
$("ot").textContent=lastOrder;
$("tgl").href=TG+"?text="+encodeURIComponent(lastOrder);
}

pageIds.forEach(function(id){
$(id).classList.toggle("on",id===v);
});

Array.prototype.forEach.call(document.querySelectorAll("#nav a"),function(a){
if(a.getAttribute("href")==="#"+v||(v==="bouquet"&&a.getAttribute("href")==="#catalog")){
a.setAttribute("aria-current","page");
}else{
a.removeAttribute("aria-current");
}
});

revealElements();

if(!keep)window.scrollTo(0,0);
}

function wire(){
var f=$("f");
if(!f)return;

Array.prototype.forEach.call(f.querySelectorAll("input[name=m]"),function(r){
r.addEventListener("change",function(){
$("ad").style.display=f.m.value==="d"?"block":"none";
});
});

f.addEventListener("submit",function(e){
e.preventDefault();

var d={
nm:$("nm").value.trim(),
ph:$("ph").value.trim(),
m:f.m.value,
adr:$("adr").value.trim(),
tm:$("tm").value.trim(),
cm:$("cm").value.trim()
};

if(!d.nm||d.ph.replace(/\D/g,"").length<10){
$("er").textContent="Укажите имя и телефон.";
return;
}

if(d.m==="d"&&!d.adr){
$("er").textContent="Укажите адрес доставки.";
return;
}

lastOrder=build(d);
cart={};
save();
$("cartlink").textContent="Корзина";
location.hash="#done";
});
}

document.addEventListener("click",function(e){
var t=e.target;

if(t.dataset&&t.dataset.add){
add(+t.dataset.add,t.dataset.d?+t.dataset.d:1);

if(!t.dataset.d){
var old=t.textContent;
t.textContent="Добавлено ✓";
setTimeout(function(){
if(document.body.contains(t)){
t.textContent=old;
}
},1200);
}
}
else if(t.dataset&&t.dataset.rm){
delete cart[t.dataset.rm];
save();
refresh();
}
else if(t.id==="cp"){
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(lastOrder).then(function(){
$("cpd").textContent="Текст скопирован.";
}).catch(function(){
$("cpd").textContent="Не удалось скопировать. Выделите текст вручную.";
});
}else{
$("cpd").textContent="Выделите текст и скопируйте вручную.";
}
}
});

window.addEventListener("hashchange",function(){
route(false);
});

grids();
$("cartlink").textContent=count()?"Корзина ("+count()+")":"Корзина";
route(false);

})();
