function studioPage(){
  return heading('Kendi figürünü tasarla','Bir görsel yükle ya da figürünü tarif et. Meshy ile 3D model oluştur.')+
    '<div class="wrap page-body form-grid"><form id="studio-form" class="panel">'+
    '<h2>Figürünü anlat</h2><label>Başlangıç biçimi<select name="kind"><option value="text">Metinden 3D model</option><option value="image">Görselden 3D model</option></select></label>'+
    '<label data-text>Figür tarifi<textarea name="prompt" maxlength="800" rows="5" required placeholder="Ör. Oturan, kalın antenli, boyanabilir bir hamam böceği figürü"></textarea></label>'+
    '<label data-image hidden>Referans görsel<input type="file" name="image" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG veya WebP · En fazla 4 MB</small></label>'+
    '<label>Atölye erişim kodu<input name="code" type="password" required autocomplete="off"></label>'+
    '<button class="btn lime" type="submit" disabled>3D model oluştur</button></form>'+
    '<section class="panel"><h2>3D model önizlemesi</h2><p data-studio-status role="status">Meshy bağlantısı kontrol ediliyor…</p><div data-studio-result></div></section></div>';
}

function bindStudio(root){
  const form=root.querySelector('#studio-form');
  if(!form)return ()=>{};
  const fields=form.elements;
  const button=form.querySelector('button');
  const text=form.querySelector('[data-text]');
  const image=form.querySelector('[data-image]');
  const status=root.querySelector('[data-studio-status]');
  const result=root.querySelector('[data-studio-result]');
  const controller=new AbortController();
  const signal=controller.signal;
  let pollTimer;
  let enabled=false;
  fields.kind.addEventListener('change',()=>{
    const isImage=fields.kind.value==='image';
    text.hidden=isImage;
    image.hidden=!isImage;
    fields.prompt.required=!isImage;
    fields.image.required=isImage;
  });
  async function request(path,options){
    const response=await fetch(path,{...options,signal});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Atölye isteği tamamlanamadı.');
    return data;
  }
  async function availability(){
    if(location.protocol==='file:'){
      status.textContent='Bu önizlemede model oluşturmak için Figürika sunucusunu başlat.';
      return;
    }
    try{
      const config=await request('/api/studio/config');
      enabled=config.enabled;
      button.disabled=!enabled;
      status.textContent=enabled?'Oluşturduğun 3D model burada görünecek.':'Meshy bağlantısı henüz etkinleştirilmedi.';
    }catch{if(!signal.aborted)status.textContent='Figürika sunucusuna ulaşılamadı.';}
  }
  function addModelLink(label,url){
    const link=document.createElement('a');
    link.className='btn outline';link.textContent=label;link.href=url;
    link.target='_blank';link.rel='noopener noreferrer';
    result.append(link);
  }
  function display(task){
    if(task.glb){
      const preview=document.createElement('model-viewer');
      preview.setAttribute('src',task.glb);
      preview.setAttribute('alt','Yapay zekâyla oluşturulan 3D model');
      preview.setAttribute('camera-controls','');
      result.append(preview);
      if(!document.getElementById('figurika-model-viewer')){
        const viewer=document.createElement('script');
        viewer.id='figurika-model-viewer';viewer.type='module';
        viewer.src='https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js';
        document.head.append(viewer);
      }
      addModelLink('GLB dosyası',task.glb);
    }
    if(task.stl)addModelLink('STL dosyası',task.stl);
    const quote=document.createElement('a');
    quote.className='btn lime';quote.textContent='Baskı talebi hazırla';
    quote.href='#/atolye?model='+encodeURIComponent('Yapay zekâ ile oluşturulan figür. STL dosyasını indirdikten sonra talep formunda seç.');
    result.append(quote);
  }
  async function poll(id,deadline,errors=0){
    try{
      if(Date.now()>deadline)throw new Error('Model henüz tamamlanmadı. Otomatik durum kontrolü sona erdi.');
      const task=await request('/api/studio/'+id);
      if(task.status==='SUCCEEDED'){
        status.textContent='Model hazır. Baskı öncesi ölçü ve baskıya uygunluk kontrolü gerekir.';
        display(task);
        button.disabled=false;
        return;
      }
      if(['FAILED','CANCELED','EXPIRED'].includes(task.status)){
        status.textContent='Meshy model oluşturmayı tamamlayamadı.';
        button.disabled=false;
        return;
      }
      status.textContent='Model oluşturuluyor · %'+Math.max(0,Math.min(100,Math.round(task.progress)));
      pollTimer=setTimeout(()=>poll(id,deadline),5000);
    }catch(error){
      if(signal.aborted)return;
      if(errors<2&&Date.now()<deadline){
        pollTimer=setTimeout(()=>poll(id,deadline,errors+1),5000);
        return;
      }
      status.textContent=error.message;
      button.disabled=false;
    }
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!enabled||button.disabled)return;
    button.disabled=true;
    result.replaceChildren();
    status.textContent='Model isteği gönderiliyor…';
    try{
      const body={kind:fields.kind.value};
      if(body.kind==='image'){
        const file=fields.image.files[0];
        if(!file||file.size>4*1024*1024)throw new Error('En fazla 4 MB boyutunda bir görsel seç.');
        body.image=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);
          reader.onerror=()=>reject(new Error('Görsel okunamadı.'));
          reader.readAsDataURL(file);
        });
      }else body.prompt=fields.prompt.value;
      const task=await request('/api/studio',{method:'POST',headers:{'Content-Type':'application/json','X-Figurika-Code':fields.code.value},body:JSON.stringify(body)});
      status.textContent='Model üretim sırasına alındı.';
      pollTimer=setTimeout(()=>poll(task.id,Date.now()+15*60*1000),5000);
    }catch(error){
      if(!signal.aborted){status.textContent=error.message;button.disabled=false;}
    }
  });
  availability();
  return ()=>{controller.abort();clearTimeout(pollTimer);};
}
