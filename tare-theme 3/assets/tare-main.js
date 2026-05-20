// CURSOR
const cursor=document.getElementById('cursor'),ring=document.getElementById('cursorRing');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;cursor.style.left=mx-4+'px';cursor.style.top=my-4+'px';});
(function ar(){rx+=(mx-rx)*.12;ry+=(my-ry)*.12;ring.style.left=rx-16+'px';ring.style.top=ry-16+'px';requestAnimationFrame(ar);})();

// PARTICLES
const pc=document.getElementById('particles');
if(pc){for(let i=0;i<25;i++){const p=document.createElement('div');p.className='particle';p.style.left=Math.random()*100+'%';p.style.bottom='0';p.style.animationDuration=(8+Math.random()*12)+'s';p.style.animationDelay=(Math.random()*10)+'s';p.style.width=p.style.height=(Math.random()>.7?3:2)+'px';if(Math.random()>.7)p.classList.add('red');pc.appendChild(p);}}

// PARALLAX
window.addEventListener('scroll',()=>{const y=window.scrollY;const hr=document.querySelector('.hero-right');if(hr)hr.style.transform=`translateY(${y*.15}px)`;});

// ---- GALLERY ----
const galleries = {
  padel:  { current: 0, imgs: [] },
  mexico: { current: 0, imgs: [] }
};

window.addEventListener('DOMContentLoaded', ()=>{
  // Read gallery images from data-imgs attribute (set by Liquid template)
  ['padel', 'mexico'].forEach(key => {
    const galleryEl = document.getElementById(key + '-gallery');
    if (!galleryEl) return;
    const dataImgs = galleryEl.getAttribute('data-imgs');
    if (dataImgs) {
      galleries[key].imgs = dataImgs.split(',').filter(Boolean);
    } else {
      // fallback: just use the main img src
      const mainImg = document.getElementById('prod-img-' + key);
      galleries[key].imgs = mainImg ? [mainImg.src] : [];
    }
  });

  // Init inventory
  loadInventory();

  // Set cart product images
  PRODUCT_IMGS.padel  = galleries.padel.imgs[0]  || '';
  PRODUCT_IMGS.mexico = galleries.mexico.imgs[0] || '';
});;

function switchPhoto(key, idx){
  const g=galleries[key];
  if(!g||!g.imgs[idx])return;
  g.current=idx;
  const main=document.querySelector('#'+key+'-gallery .gallery-main');
  const dots=document.querySelectorAll('#'+key+'-gallery .gallery-dot');
  main.classList.add('switching');
  setTimeout(()=>{main.src=g.imgs[idx];main.classList.remove('switching');},200);
  dots.forEach((d,i)=>d.classList.toggle('active',i===idx));
}
function nextPhoto(key){const g=galleries[key];switchPhoto(key,(g.current+1)%g.imgs.length);}
function prevPhoto(key){const g=galleries[key];switchPhoto(key,(g.current-1+g.imgs.length)%g.imgs.length);}

// ---- INVENTORY ----
const MAX_PER_PRODUCT=100;
const inventory={padel:0,mexico:0};

function loadInventory(){
  try{const s=localStorage.getItem('tare_inventory_v2');if(s){const d=JSON.parse(s);inventory.padel=d.padel||0;inventory.mexico=d.mexico||0;}}catch(e){}
  updateInventoryUI('padel');
  updateInventoryUI('mexico');
}
function saveInventory(){localStorage.setItem('tare_inventory_v2',JSON.stringify(inventory));}

function updateInventoryUI(key){
  const sold=Math.min(inventory[key],MAX_PER_PRODUCT);
  const remaining=MAX_PER_PRODUCT-sold;
  const pct=(sold/MAX_PER_PRODUCT)*100;
  const bar=document.getElementById(key+'-bar');
  const num=document.getElementById(key+'-sold-num');
  const rem=document.getElementById(key+'-remaining');
  if(!bar)return;
  setTimeout(()=>{bar.style.width=pct+'%';},300);
  bar.classList.toggle('urgent',pct>=70);
  if(num)num.textContent=sold+' vendidos';
  if(rem)rem.textContent=remaining;
  if(remaining<=0){
    document.querySelectorAll('.btn-add').forEach(btn=>{
      const oc=btn.getAttribute('onclick')||'';
      const isKey=(key==='padel'&&oc.includes('El Padel'))||(key==='mexico'&&oc.includes('Hecho en M'));
      if(isKey){btn.textContent='Agotado';btn.disabled=true;btn.style.opacity='0.35';btn.style.cursor='not-allowed';}
    });
  }
}

// ---- CART ----
const cart=[];
const PRODUCT_IMGS={};

window.addEventListener('DOMContentLoaded',()=>{
  const p=document.getElementById('prod-img-padel');
  const m=document.getElementById('prod-img-mexico');
  if(p)PRODUCT_IMGS.padel=p.src;
  if(m)PRODUCT_IMGS.mexico=m.src;
});

function getProductKey(name){
  if(name.includes('Padel'))return 'padel';
  if(name.includes('México')||name.includes('Mexico'))return 'mexico';
  return null;
}
function getTotalInCart(key){return cart.filter(c=>getProductKey(c.name)===key).reduce((a,c)=>a+c.qty,0);}

function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800);}

function updateCartCount(){
  const total=cart.reduce((a,c)=>a+c.qty,0);
  const el=document.getElementById('cartCount');
  if(el){el.textContent=total;el.classList.toggle('visible',total>0);}
}
function updateCartTotal(){
  const total=cart.reduce((a,c)=>a+c.price*c.qty,0);
  const el=document.getElementById('cartTotal');
  if(el)el.textContent='$'+total.toLocaleString()+' MXN';
}

function renderCart(){
  const container=document.getElementById('cartItems');
  const empty=document.getElementById('cartEmpty');
  if(!container)return;
  container.querySelectorAll('.cart-item').forEach(i=>i.remove());
  if(!cart.length){if(empty)empty.style.display='block';updateCartTotal();return;}
  if(empty)empty.style.display='none';
  cart.forEach((item,idx)=>{
    const div=document.createElement('div');div.className='cart-item';
    const imgSrc=PRODUCT_IMGS[item.imgKey]||'';
    const key=getProductKey(item.name);
    const remaining=key?(MAX_PER_PRODUCT-inventory[key]):Infinity;
    const atLimit=item.qty>=remaining;
    div.innerHTML=`
      <img class="cart-item-img" src="${imgSrc}" alt="${item.name}"/>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-material">${item.material}</div>
        <div class="cart-item-price">${item.priceStr}</div>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${idx},-1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${idx},1)" ${atLimit?'disabled style="opacity:.3;cursor:not-allowed"':''}>+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeItem(${idx})">×</button>`;
    container.insertBefore(div,empty);
  });
  updateCartTotal();
}

function changeQty(idx,delta){
  if(!cart[idx])return;
  const item=cart[idx];const key=getProductKey(item.name);
  const remaining=key?(MAX_PER_PRODUCT-inventory[key]):100;
  if(delta>0&&item.qty>=remaining){showToast('Solo quedan '+remaining+' piezas disponibles');return;}
  item.qty+=delta;if(item.qty<=0)cart.splice(idx,1);
  updateCartCount();renderCart();
}
function removeItem(idx){cart.splice(idx,1);updateCartCount();renderCart();}

function openCart(){document.getElementById('cartOverlay').classList.add('open');document.body.style.overflow='hidden';}
function closeCart(){document.getElementById('cartOverlay').classList.remove('open');document.body.style.overflow='';}

document.addEventListener('DOMContentLoaded',()=>{
  const cartBtn=document.getElementById('cartBtn');
  const cartClose=document.getElementById('cartClose');
  const keepShopping=document.getElementById('keepShopping');
  const cartOverlay=document.getElementById('cartOverlay');
  const btnCheckout=document.getElementById('btnCheckout');

  if(cartBtn)cartBtn.addEventListener('click',openCart);
  if(cartClose)cartClose.addEventListener('click',closeCart);
  if(keepShopping)keepShopping.addEventListener('click',closeCart);
  if(cartOverlay)cartOverlay.addEventListener('click',function(e){if(e.target===this)closeCart();});

  if(btnCheckout){
    btnCheckout.addEventListener('click',()=>{
      if(!cart.length){showToast('Tu carrito está vacío');return;}
      cart.forEach(item=>{
        const key=getProductKey(item.name);
        if(key){inventory[key]=Math.min(MAX_PER_PRODUCT,inventory[key]+item.qty);}
        else if(item.name==='Pack Completo Taré'){
          inventory.padel=Math.min(MAX_PER_PRODUCT,inventory.padel+item.qty);
          inventory.mexico=Math.min(MAX_PER_PRODUCT,inventory.mexico+item.qty);
        }
      });
      saveInventory();
      localStorage.setItem('tare_cart',JSON.stringify(cart));
      window.location.href='/pages/checkout';
    });
  }
});

function addToCart(name,material,priceStr,price,imgKey,btn){
  const key=getProductKey(name);
  const remaining=MAX_PER_PRODUCT-inventory[key];
  const inCart=getTotalInCart(key);
  if(remaining<=0){showToast('¡Agotado! Solo había 100 piezas');return;}
  if(inCart>=remaining){showToast('Solo quedan '+remaining+' piezas disponibles');return;}
  const ex=cart.find(c=>c.name===name);
  if(ex){ex.qty++;}else{cart.push({name,material,priceStr,price,imgKey,qty:1});}
  if(btn){btn.textContent='Agregado ✓';btn.classList.add('added');setTimeout(()=>{btn.textContent='Agregar';btn.classList.remove('added');},1800);}
  updateCartCount();renderCart();
  showToast(name+' agregado al carrito');
}

function addBundle(){
  const remP=MAX_PER_PRODUCT-inventory.padel;
  const remM=MAX_PER_PRODUCT-inventory.mexico;
  if(remP<=0||remM<=0){showToast('Uno de los dijes está agotado');return;}
  const pi=cart.findIndex(c=>c.name==='El Padel');if(pi>=0)cart.splice(pi,1);
  const mi=cart.findIndex(c=>c.name==='Hecho en México');if(mi>=0)cart.splice(mi,1);
  const bi=cart.findIndex(c=>c.name==='Pack Completo Taré');
  if(bi>=0){cart[bi].qty++;}
  else{cart.push({name:'Pack Completo Taré',material:'El Padel + Hecho en México + Cadena',priceStr:'MXN 5,000',price:5000,imgKey:'padel',qty:1});}
  updateCartCount();renderCart();
  showToast('Pack completo agregado — ¡buena vibra!');
  openCart();
}
