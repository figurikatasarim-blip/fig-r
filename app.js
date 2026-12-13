const root = document.querySelector('#main');
const count = document.querySelector('#cart-count');
const money = new Intl.NumberFormat('tr-TR', {style:'currency',currency:'TRY',maximumFractionDigits:0});
const themes = [
  ['#e2efc8','🤖 🧑‍🚀 🪨 🛡️ 🍄 🗿 🐸 🦉 🧭 🦊 🐧 🤿',219],
  ['#e9dcff','🐉 🪳 🐊 🦐 🦂 🐍 🦋 🦔 🐛 🦎 🦗 🦖',249],
  ['#f8ebbf','🧑‍🚀 🦙 🐸 🐢 🦕 🧺 🪨 ☁️ 🐋 🪆 🚐 🎭',189],
  ['#f3dce8','🪳 🪲 💎 🦎 🐍 🌸 🍃 🪲 🦎 🪵 🦎 🛡️',169],
  ['#dbeafa','🐙 🐌 🐡 🌊 ⭐ 🪽 🐉 🐠 🦑 🐋 🦈 🪸',199],
  ['#fae0d5','📱 🪨 🎧 🗃️ 🐈 🍃 🍄 🏎️ 📼 🦎 🗻 🧰',149],
  ['#eee0fb','🌙 🏺 🏔️ 🌊 🏮 🍯 🐚 🔑 🍃 🪐 ☕ 🏜️',229],
  ['#e0e3fc','🔠 🐾 🔑 📍 💜 🏆 📅 ◼️ 📖 🧲 ✏️ 🏷️',139]
];
const categories = collections.map(([id,name,names],group)=>{
  const [tint,icons,base] = themes[group];
  return {id,name,tint,icon:icons.split(' ')[0],items:names.split('|').map((name,index)=>({
    id:id+'-'+(index+1),name,group:id,category:name,groupIndex:group,index,tint,icon:icons.split(' ')[index],price:base+20*(index%6)
  }))};
});
const products = categories.flatMap(category => category.items.map(product=>({...product,category:category.name})));
const byId = new Map(products.map(product=>[product.id,product]));
let basket = {};
try {
  const saved = JSON.parse(localStorage.getItem('figurika-basket') || '{}');
  basket = Object.fromEntries(Object.entries(saved).filter(([id,q])=>byId.has(id)&&Number.isInteger(q)&&q>0&&q<=99));
} catch {}
let noticeTimer;
let currentRoute = '';
let stopShowcase = ()=>{};
let stopUpload = ()=>{};
const html = (strings,...values)=>strings.reduce((out,str,i)=>out+str+(i<values.length?values[i]:''),'');
const escapeText = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function toast(message){
  const notice = document.querySelector('#notice');
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>{notice.textContent='';},2600);
}
function updateCart(){
  count.textContent=Object.values(basket).reduce((sum,n)=>sum+n,0);
  try {localStorage.setItem('figurika-basket',JSON.stringify(basket));} catch {}
}

function art(product){
  const additional=new Map([['fig-2',0],['fig-4',1],['fig-6',2],['art-3',3],['art-5',4],['bug-6',5],['sea-2',6],['sea-3',7],['paint-2',8],['paint-11',9],['home-2',10],['desk-4',11]]);
  if(additional.has(product.id)){
    const photo=additional.get(product.id);
    return html`<div class="tile tile-more" role="img" aria-label="${product.name} konsept görseli" style="--x:${photo%4*100/3}%;--y:${Math.floor(photo/4)*50}%"></div>`;
  }
  if(product.index===0)return html`<div class="tile" role="img" aria-label="${product.name} konsept görseli" style="--x:${product.groupIndex%4*100/3}%;--y:${product.groupIndex<4?0:100}%"></div>`;
  return html`<div class="concept-visual" aria-hidden="true"><span class="shape shape-${product.group}"></span><small>Figürika · ${product.category}</small></div>`;
}
const cardSpecs={
  fig:['Koleksiyon figürü','Mat PLA konsepti'],art:['Hareketli eklemler','FDM baskı konsepti'],
  paint:['1 figür · 1 fırça','6 renk boya'],bug:['Canlı anatomisinden esinli','FDM koleksiyon modeli'],
  sea:['Deniz canlısı figürü','PLA baskı konsepti'],desk:['Masa üstü kullanım','PLA baskı konsepti'],
  home:['Dekoratif ürün','Katmanlı PLA yüzey'],gift:['Kişiye özel üretim','Talebe göre yazı veya desen']
};
function card(product){
  const [spec,material]=cardSpecs[product.group];
  return html`<article class="card" style="--tint:${product.tint}"><div class="card-visual"><a class="product-media" aria-label="${product.name} ürün sayfası" href="#/urun/${product.id}">${art(product)}</a><div class="card-reveal"><span>${spec}</span><span>${material}</span></div></div><div class="card-body"><span class="mini">${product.category}</span><h3><a href="#/urun/${product.id}">${product.name}</a></h3><div class="card-bottom"><strong>${money.format(product.price)}</strong><button class="add" type="button" data-add="${product.id}" aria-label="${product.name} sepete ekle">+ Sepete</button></div><button class="card-quick" data-quick="${product.id}" type="button">Hızlı incele</button></div></article>`;
}
function quickProduct(product){
  const dialog=document.querySelector('#quick-product');
  const [spec,material]=cardSpecs[product.group];
  dialog.innerHTML=html`<form method="dialog"><button class="quick-close" aria-label="Kapat">×</button></form><div class="quick-grid"><div class="product-media" style="--tint:${product.tint}">${art(product)}</div><div><span class="eyebrow">${product.category}</span><h2>${product.name}</h2><p>${details[product.group]}</p><ul><li>${spec}</li><li>${material}</li></ul><span class="price">${money.format(product.price)}</span><div class="buttons"><button class="btn lime" data-dialog-add="${product.id}" type="button">Sepete ekle</button><a class="btn outline" href="#/urun/${product.id}">Ürün sayfası</a></div></div></div>`;
  dialog.showModal();
}
function heading(title,copy){
  return html`<div class="page-head"><div class="wrap"><h1>${title}</h1><p>${copy}</p></div></div>`;
}
function home(){
  return html`<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><div class="eyebrow">Figürika · 3D Baskı ve Tasarım</div><h1>Profesyonel<br>3D baskı.<span>Figürika atölyesi.</span></h1><p>Özel model, prototip ve seri üretim. 3D dosyanı yükle, baskı tercihlerini belirle ve atölyeden teklif al.</p><div class="buttons"><a class="btn lime" href="#/urunler">Ürünleri keşfet</a><a class="btn ghost" href="#/atolye">Özel baskı iste</a></div></div>${printUploadMarkup("",true)}</div></section>
  <div class="features"><div class="wrap feature-grid"><div><a href="#/hizmetler">Özel baskı ve modelleme</a></div><div><a href="#/malzemeler">Malzeme rehberi</a></div><div><a href="#/surec">Sipariş nasıl ilerler?</a></div></div></div>
  
  <section class="section wrap"><div class="section-heading"><div><div class="eyebrow">Koleksiyonlar</div><h2>Ürün koleksiyonları</h2></div><a href="#/urunler">Tüm ürünler</a></div><div class="category-grid">${categories.map(cat=>html`<a class="category" style="--tint:${cat.tint}" href="#/urunler?kategori=${cat.id}"><span>${cat.name}</span><small>${cat.items.length} ürün</small></a>`).join('')}</div></section>
  <section class="section wrap"><div class="section-heading"><div><h2>Atölyeden seçtiklerimiz</h2><p>Katalog önizlemesi · Örnek fiyatlar</p></div></div><div class="product-grid">${[products[0],products[12],products[24],products[36]].map(card).join('')}</div></section>
  <div class="wrap gallery-reel"><section class="hero-art showcase" aria-label="Dönen ürün vitrini">
    <div class="reel-model">
      <canvas width="620" height="415" aria-hidden="true" hidden></canvas>
      <img class="showcase-photo" src="hero.png" alt="Figürika 3D baskı koleksiyonu">
    </div>
    <div class="reel-info">
      <a data-model-link href="#/urun/fig-2"><span data-material>PLA · Krem ve lila</span><strong data-model-name>Ay Gezgini</strong></a>
      <div class="reel-price"><span>Örnek katalog fiyatı</span><strong data-model-price>₺239</strong></div>
    </div>
    <div class="reel-controls" aria-label="Ürün vitrini kontrolleri">
      <button type="button" data-step="-1" aria-label="Önceki ürün">‹</button>
      <button type="button" data-model-index="0" aria-label="Ay Gezgini" aria-pressed="true"></button>
      <button type="button" data-model-index="1" aria-label="Retro Robot R-01" aria-pressed="false"></button>
      <button type="button" data-model-index="2" aria-label="Lavanta Kristal Ejderha" aria-pressed="false"></button>
      <button type="button" data-step="1" aria-label="Sonraki ürün">›</button>
      <button type="button" data-pause>Duraklat</button>
    </div>
  </section></div>
  ${guideSection()}`;
}
function catalog(params){
  const selected=categories.some(c=>c.id===params.get('kategori'))?params.get('kategori'):'';
  return heading('Ürünler','96 ürün konsepti · Katalog önizlemesi ve örnek fiyatlar')+html`<div class="wrap page-body"><div class="controls"><input id="search" type="search" aria-label="Ürün ara" placeholder="Ejderha, hamam böceği, boyama kiti…" value="${escapeText(params.get('ara')||'')}"><select id="sort" aria-label="Ürünleri sırala"><option value="">Öne çıkanlar</option><option value="low">Artan fiyat</option><option value="high">Azalan fiyat</option><option value="name">Ürün adı</option></select></div><div class="chips" aria-label="Kategoriler">${[{id:'',name:'Tümü'},...categories].map(c=>html`<button type="button" class="chip${selected===c.id?' active':''}" aria-pressed="${selected===c.id}" data-category="${c.id}">${c.name}</button>`).join('')}</div><p class="count" id="results-count" aria-live="polite"></p><div class="product-grid" id="results"></div></div>`;
}
function normalize(value){return value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('ı','i');}
function filter(){
  const search=document.querySelector('#search');
  if(!search)return;
  const query=normalize(search.value.trim());
  const category=document.querySelector('.chip.active').dataset.category;
  const sort=document.querySelector('#sort').value;
  const result=products.filter(p=>(!category||category===p.group)&&normalize(p.name+' '+p.category).includes(query));
  if(sort==='low')result.sort((a,b)=>a.price-b.price);
  if(sort==='high')result.sort((a,b)=>b.price-a.price);
  if(sort==='name')result.sort((a,b)=>a.name.localeCompare(b.name,'tr'));
  document.querySelector('#results-count').textContent=result.length+' ürün';
  document.querySelector('#results').innerHTML=result.length?result.map(card).join(''):'<p class="empty">Bu aramaya uygun ürün bulunamadı.</p>';
}
const details = {
  fig:'Raf ve masa üstü için tasarlanan 3D baskı koleksiyon figürü.',
  art:'Gövdesi hareket edebilen eklemlerle tasarlanan 3D baskı figürü.',
  paint:'Renkle seti bir adet beyaz PLA figür, bir fırça ve altı renk boya içerir. Boyalar krem, siyah, mavi, kırmızı, yeşil ve sarı.',
  bug:'Böcek ve sürüngen anatomisinden esinlenen 3D baskı koleksiyon modeli.',
  sea:'Deniz canlılarından esinlenen 3D baskı koleksiyon figürü.',
  desk:'Masa üstü kullanımına yönelik PLA baskı konsepti.',
  home:'Ev dekorasyonu için katmanlı yüzeye sahip 3D baskı konsepti.',
  gift:'Kişiselleştirilebilir PLA baskı konsepti. İsim, yazı veya desen isteğini özel baskı formuna ekleyebilirsin.'
};
function detail(product){
  if(!product)return heading('Ürün bulunamadı','Kataloğa dönüp diğer ürünlere göz atabilirsin.')+'<div class="wrap page-body"><a class="btn" href="#/urunler">Ürünlere dön</a></div>';
  return html`<div class="wrap page-body"><a href="#/urunler?kategori=${product.group}">${product.category} koleksiyonuna dön</a><div class="detail-grid section"><div class="product-media" style="--tint:${product.tint}">${art(product)}</div><div><span class="eyebrow">${product.category}</span><h1>${product.name}</h1><p>${details[product.group]}</p><span class="price">${money.format(product.price)}</span><p>Örnek fiyat · Katalog önizlemesi</p><div class="buttons"><button class="btn lime" type="button" data-add="${product.id}">Sepete ekle</button><a class="btn outline" href="#/atolye?model=${encodeURIComponent(product.name)}">Bu ürün için talep hazırla</a></div></div></div></div>`;
}
function cart(){
  const selected=Object.entries(basket).map(([id,q])=>({product:byId.get(id),q}));
  return heading('Sepet','Seçtiğin ürünleri ve adetleri burada düzenleyebilirsin.')+html`<div class="wrap page-body"><div class="panel">${selected.length?selected.map(({product:p,q})=>html`<div class="cart-row"><a href="#/urun/${p.id}">${p.name}</a><div class="quantity"><button data-change="${p.id}" data-delta="-1" aria-label="${p.name} adedini azalt">−</button><span>${q}</span><button data-change="${p.id}" data-delta="1" aria-label="${p.name} adedini artır">+</button></div><strong>${money.format(q*p.price)}</strong></div>`).join(''):'<p>Sepetin şu anda boş.</p>'}
  <div class="cart-total">${selected.length?html`<strong>Örnek toplam ${money.format(selected.reduce((sum,{product,q})=>sum+q*product.price,0))}</strong><a class="btn lime" href="#/atolye?sepet=1">Sipariş talebi hazırla</a>`: '<a class="btn" href="#/urunler">Ürünleri keşfet</a>'}</div></div></div>`;
}
function atelier(params){
  const basketText=Object.entries(basket).map(([id,q])=>q+' × '+byId.get(id).name).join(', ');
  const note=params.has('sepet')?basketText:params.get('model')||'';
  return heading('3D baskı çalışma alanı','Modelini her açıdan incele, baskı tercihlerini seç ve atölyeden teklif iste.')+
    '<div class="wrap page-body upload-page">'+printUploadMarkup(note)+'</div>';
}

function route(){
  const [path,search='']=(location.hash.slice(1)||'/').split('?');
  const params=new URLSearchParams(search);
  const [,area='',id]=path.split('/');
  const redraw=()=>{
    document.querySelector('#quick-product').close();
    stopShowcase();
    stopUpload();
    currentRoute=area;
    const views={urunler:()=>catalog(params),urun:()=>detail(byId.get(id)),sepet:cart,atolye:()=>atelier(params),blog:()=>blogPage(id),hizmetler:()=>infoPage(area),malzemeler:()=>infoPage(area),surec:()=>infoPage(area),hakkimizda:()=>infoPage(area),iletisim:()=>infoPage(area),sss:()=>infoPage(area)};
    root.innerHTML=Object.hasOwn(views,area)?views[area]():home();
    document.querySelectorAll('[data-nav]').forEach(el=>{
      if(el.dataset.nav===(area==='urun'?'urunler':area))el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    });
    filter();
    stopShowcase=startShowcase(root.querySelector('.showcase'));
    stopUpload=bindPrintUpload(root);
    window.scrollTo(0,0);
    if(params.has('ara'))document.querySelector('#search')?.focus({preventScroll:true});
    else root.focus({preventScroll:true});
  };
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&root.firstElementChild){
    document.startViewTransition(redraw);
  }else{
    redraw();
    root.classList.remove('page-enter');
    requestAnimationFrame(()=>root.classList.add('page-enter'));
  }
}

root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {add,change,delta,category,quick}=button.dataset;
  if(quick)quickProduct(byId.get(quick));
  if(add){
    basket[add]=Math.min(99,(basket[add]||0)+1);
    updateCart();
    toast(byId.get(add).name+' sepetinde.');
  }
  if(change){
    const next=Math.min(99,(basket[change]||0)+Number(delta));
    if(next>0)basket[change]=next;
    else delete basket[change];
    updateCart();
    if(currentRoute==='sepet'){
      root.innerHTML=cart();
      const replacement=root.querySelector('[data-change="'+change+'"][data-delta="'+delta+'"]');
      (replacement||root).focus();
    }
  }
  if(category!==undefined){
    root.querySelectorAll('.chip').forEach(chip=>{
      const active=chip===button;
      chip.classList.toggle('active',active);
      chip.setAttribute('aria-pressed',active);
    });
    const params=new URLSearchParams(location.hash.split('?')[1]);
    if(category)params.set('kategori',category);
    else params.delete('kategori');
    history.replaceState(null,'','#/urunler'+(params.size?'?'+params:''));
    filter();
  }
});
root.addEventListener('input',event=>{if(event.target.id==='search')filter();});
root.addEventListener('change',event=>{if(event.target.id==='sort')filter();});
document.querySelector('#quick-product').addEventListener('click',event=>{
  const id=event.target.closest('[data-dialog-add]')?.dataset.dialogAdd;
  if(!id)return;
  basket[id]=Math.min(99,(basket[id]||0)+1);
  updateCart();
  document.querySelector('#quick-product').close();
  toast(byId.get(id).name+' sepetinde.');
});
window.addEventListener('hashchange',route);
updateCart();
route();
