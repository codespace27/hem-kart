(() => {
  'use strict';
  const mounted = new WeakSet();
  const store = window.HemKartStore;
  function mount(host) {
    if(mounted.has(host)) return;
    const p=store.byId.get(Number(host.dataset.realProduct));if(!p)return;
    mounted.add(host);
    const spin=p.spinVerified===true&&Array.isArray(p.spinFrames)&&p.spinFrames.length>=12;
    const frames=spin?p.spinFrames:(p.photos?.length?p.photos:[p.image]);
    let frame=0,dragging=false,startX=0,startFrame=0;
    const img=document.createElement('img');img.className='real-product-image';img.src=frames[0];img.alt=p.name;img.draggable=false;img.tabIndex=0;
    img.setAttribute('aria-label',spin?`${p.name}. Drag or use arrow keys to rotate the actual product through 360 degrees.`:`${p.name}. Product photograph. ${frames.length>1?'Use arrow keys or swipe to see the available photos.':'One photograph is available.'}`);
    host.replaceChildren(img);
    const info=document.createElement('span');info.className='real-view-info';info.textContent=spin?'360° · Actual product photographs':frames.length>1?`${frames.length} original product photographs`:'Original product photograph';host.append(info);
    const controls=document.createElement('div');controls.className='real-view-controls';
    const previous=document.createElement('button');previous.type='button';previous.textContent='←';previous.setAttribute('aria-label',spin?'Rotate product left':'Previous product photo');
    const counter=document.createElement('span');counter.className='real-view-counter';counter.setAttribute('aria-live','polite');
    const next=document.createElement('button');next.type='button';next.textContent='→';next.setAttribute('aria-label',spin?'Rotate product right':'Next product photo');
    controls.append(previous,counter,next);
    const thumbnails=document.createElement('div');thumbnails.className='real-view-thumbnails';thumbnails.setAttribute('aria-label','Product photographs');
    if(frames.length>1){host.append(controls);if(!spin){frames.forEach((src,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`View product photo ${i+1}`);const t=document.createElement('img');t.src=src;t.alt='';t.loading='lazy';b.append(t);b.addEventListener('click',()=>show(i));thumbnails.append(b);});host.append(thumbnails);}}
    const note=document.createElement('p');note.className='real-view-note';note.textContent=spin?'Drag left or right to turn the product.':frames.length>1?'Swipe to browse the available photos. A complete 360° photo set isn’t available for this item.':'A complete 360° photo set isn’t available for this item.';host.append(note);
    function show(index){frame=spin?(index+frames.length)%frames.length:Math.max(0,Math.min(frames.length-1,index));img.src=frames[frame];counter.textContent=spin?`${Math.round(frame/frames.length*360)}°`:`${frame+1} / ${frames.length}`;previous.disabled=!spin&&frame===0;next.disabled=!spin&&frame===frames.length-1;[...thumbnails.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===frame)));img.alt=`${p.name} — ${spin?'rotation frame':'photo'} ${frame+1}`;}
    previous.addEventListener('click',()=>show(frame-1));next.addEventListener('click',()=>show(frame+1));
    img.addEventListener('pointerdown',e=>{if(frames.length<2||e.button!==0)return;dragging=true;startX=e.clientX;startFrame=frame;img.setPointerCapture(e.pointerId);});
    img.addEventListener('pointermove',e=>{if(!dragging)return;const step=spin?Math.max(5,host.clientWidth/frames.length):65;show(startFrame+Math.trunc((startX-e.clientX)/step));});
    const release=()=>{dragging=false;};img.addEventListener('pointerup',release);img.addEventListener('pointercancel',release);img.addEventListener('lostpointercapture',release);
    img.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();show(e.key==='Home'?0:e.key==='End'?frames.length-1:frame+(e.key==='ArrowLeft'?-1:1));});
    show(0);
  }
  function refresh(){document.querySelectorAll('[data-real-product]').forEach(mount);}
  ['hemkart:detail','hemkart:products','hemkart:bag'].forEach(e=>document.addEventListener(e,refresh));
  document.addEventListener('click',e=>{const open=e.target.closest('[data-open-product]');if(open)openProduct(Number(open.dataset.openProduct));});
  function openProduct(id){
    const p=store.byId.get(id);if(!p)return;
    let dialog=document.querySelector('#universal-product-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='universal-product-dialog';dialog.className='product-dialog';document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target.closest('[data-universal-close]'))dialog.close();if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});}
    dialog.replaceChildren();const close=document.createElement('button');close.className='close-button';close.dataset.universalClose='';close.setAttribute('aria-label','Close product photos');close.textContent='×';dialog.append(close);
    const layout=document.createElement('div');layout.className='detail-layout';const image=document.createElement('div');image.className='real-product-viewer';image.dataset.realProduct=id;layout.append(image);
    const copy=document.createElement('div');copy.className='detail-copy';const category=document.createElement('span');category.className='eyebrow';category.textContent=p.category;const title=document.createElement('h2');title.textContent=p.name;const price=document.createElement('span');price.className='product-price';price.textContent=store.money(p.price);const description=document.createElement('p');description.textContent=p.description;copy.append(category,title,price,description);layout.append(copy);dialog.append(layout);dialog.showModal();refresh();
  }
  refresh();
})();
