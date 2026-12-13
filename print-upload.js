const printExamples = [
  ['fig-2','Ay Gezgini','#c7b8ea'],['art-3','Eklemli timsah','#83c6b0'],
  ['paint-2','Renkle lama','#ffe1ad'],['bracket','Montaj braketi','#adcde8']
];

function printUploadMarkup(note='',compact=false){
  return html`<section class="print-workbench${compact?' print-compact':''}" aria-label="3D baskı çalışma alanı">
    <form id="print-upload" class="print-workbench-grid">
      <div class="workbench-model">
        <header class="workbench-bar"><div><span class="workbench-label">3D ÖNİZLEME</span><strong data-model-title>Ay Gezgini</strong></div><span class="workbench-format" data-model-format>Örnek model</span></header>
        <div class="workbench-viewport" data-preview>
          <canvas width="920" height="620" tabindex="0" aria-label="3D model. Yön tuşlarıyla döndür, artı ve eksiyle yakınlaştır."></canvas>
          <div class="view-tools" aria-label="Model görünümü">
            <button type="button" data-view="front" title="Ön görünüş">Ön</button>
            <button type="button" data-view="side" title="Yan görünüş">Yan</button>
            <button type="button" data-view="top" title="Üst görünüş">Üst</button>
            <button type="button" data-zoom="1.2" aria-label="Yakınlaştır">+</button>
            <button type="button" data-zoom=".8333333" aria-label="Uzaklaştır">−</button>
            <button type="button" data-view="reset" title="Kamerayı sıfırla">Sıfırla</button>
          </div>
          <span class="orbit-tip">Sürükleyerek döndür · Kaydırarak yakınlaş</span>
        </div>
        <div class="workbench-examples" aria-label="Örnek modeller">
          ${printExamples.map(([id,name,color],i)=>html`<button type="button" data-example="${id}" aria-pressed="${i===0}" style="--example-color:${color}"><span aria-hidden="true"></span>${name}</button>`).join('')}
        </div>
      </div>
      <div class="workbench-settings">
        <div class="workbench-settings-title"><h2>Baskı ayarları</h2><p>Modelini seç, tercihlerini atölyeye ilet.</p></div>
        <label class="file-drop" data-drop>
          <strong>3D dosyanı yükle</strong>
          <small>STL, OBJ, 3MF veya STEP · En fazla 50 MB</small>
          <span class="workbench-file" data-file-name>Dosya seç veya buraya bırak</span>
          <input type="file" name="model" aria-label="3D model dosyası seç" accept=".stl,.obj,.3mf,.step,.stp" required>
        </label>
        <div class="print-fields">
          <label>Malzeme<select name="material"><option>Atölye belirlesin</option><option>PLA</option><option>ABS</option></select></label>
          <label>Adet<input name="qty" type="number" value="1" min="1" max="10000" required></label>
          <label>Katman yüksekliği<select name="layer"><option>Atölye belirlesin</option><option>0,12 mm · İnce detay</option><option>0,16 mm · Dengeli</option><option>0,20 mm · Standart</option><option>0,28 mm · Hızlı</option></select></label>
          <label>Dolgu<select name="infill"><option>Atölye belirlesin</option><option>%10</option><option>%15</option><option>%20</option><option>%30</option><option>%40</option><option>%60</option><option>%100</option></select></label>
        </div>
        <details class="workbench-advanced"><summary>Ölçü, renk ve duvar kalınlığı</summary>
          <label>Baskı notu<input name="notes" maxlength="250" placeholder="Ör. 12 cm boy, beyaz PLA, 3 duvar" value="${escapeText(note.slice(0,250))}"></label>
        </details>
        <div class="workbench-send">
          <p data-upload-status role="status"></p>
          <button class="btn lime" type="submit">WhatsApp’ta teklif talebi aç</button>
          <button class="btn outline" data-share type="button" hidden>Model dosyasını paylaş</button>
        </div>
      </div>
    </form>
  </section>`;
}

function* modelTriangles(buffer,extension){
  const view=new DataView(buffer);
  const count=buffer.byteLength>=84?view.getUint32(80,true):0;
  if(extension==='stl'&&count>0&&84+50*count<=buffer.byteLength){
    for(let i=0;i<count;i++){
      const start=84+i*50+12;
      yield Array.from({length:3},(_,v)=>Array.from({length:3},(_,axis)=>view.getFloat32(start+v*12+axis*4,true)));
    }
    return;
  }
  const text=new TextDecoder().decode(buffer);
  if(extension==='stl'){
    let face=[];
    for(const match of text.matchAll(/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/gi)){
      face.push(match.slice(1).map(Number));
      if(face.length===3){yield face;face=[];}
    }
    return;
  }
  if(extension==='obj'){
    const vertices=[];
    for(const match of text.matchAll(/^[ \t]*(v|f)[ \t]+([^\r\n#]+)/gm)){
      const fields=match[2].trim().split(/[ \t]+/);
      if(match[1]==='v'){vertices.push(fields.slice(0,3).map(Number));continue;}
      const points=fields.map(field=>parseInt(field,10)).map(index=>vertices[index>0?index-1:vertices.length+index]);
      for(let i=1;i+1<points.length;i++)yield [points[0],points[i],points[i+1]];
    }
  }
}

function modelGeometry(buffer,extension){
  const faceLimit=12000;
  const exact=[];
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  const valid=face=>face.every(point=>point?.length===3&&point.every(Number.isFinite));
  let total=0;
  for(const face of modelTriangles(buffer,extension)){
    if(!valid(face))continue;
    total++;
    if(total<=faceLimit)exact.push(face);
    for(const point of face)point.forEach((value,i)=>{min[i]=Math.min(min[i],value);max[i]=Math.max(max[i],value);});
  }
  if(total<=faceLimit)return exact;
  const span=Math.max(...max.map((value,i)=>value-min[i]));
  if(span<=0)return [];
  let result=[];
  for(const cells of [52,30,16]){
    const side=cells+1;
    const dedupe=new Set();
    const unit=span/cells;
    result=[];
    for(const face of modelTriangles(buffer,extension)){
      if(!valid(face))continue;
      const points=face.map(point=>point.map((value,i)=>Math.round((value-min[i])/unit)));
      const ids=points.map(([x,y,z])=>(x*side+y)*side+z);
      if(new Set(ids).size<3)continue;
      const key=ids.sort((a,b)=>a-b).join(',');
      if(dedupe.has(key))continue;
      dedupe.add(key);
      result.push(points.map(point=>point.map((value,i)=>min[i]+value*unit)));
      if(result.length>faceLimit)break;
    }
    if(result.length<=faceLimit)return result;
  }
  return result.slice(0,faceLimit);
}

function exampleGeometry(id){
  const example=showcaseModels.find(model=>model.id===id);
  const parts=example?.parts||[
    [0,-.51,0,.73,.14,.49,'#9dbddd',1],[-.54,.02,0,.15,.52,.49,'#9dbddd',1],
    [-.23,-.20,-.30,.32,.33,.08,'#9dbddd',2],[-.23,-.20,.30,.32,.33,.08,'#9dbddd',2]
  ];
  return buildShowcaseMesh(parts).map(({points,base})=>({
    points:points.map(([x,y,z])=>[x,-z,y]),base
  }));
}

function previewModel(canvas){
  const context=canvas.getContext('2d');
  if(!context)return null;
  let mesh=[];
  let camera;
  const reset=()=>{camera={yaw:.8,pitch:.32,zoom:1};};
  reset();

  function load(faces){
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(const {points} of faces)for(const point of points)point.forEach((value,i)=>{
      min[i]=Math.min(min[i],value);
      max[i]=Math.max(max[i],value);
    });
    const extents=max.map((value,i)=>value-min[i]);
    const size=Math.max(...extents);
    if(!Number.isFinite(size)||size<=0)return false;
    const center=min.map((value,i)=>value+extents[i]/2);
    mesh=faces.filter((_,i)=>i%Math.max(1,Math.ceil(faces.length/12000))===0).map(({points,base})=>({
      base,points:points.map(point=>point.map((value,i)=>(value-center[i])/size))
    }));
    reset();
    return true;
  }

  function draw(){
    const width=canvas.width,height=canvas.height;
    const scale=Math.min(width,height)*.81*camera.zoom;
    context.clearRect(0,0,width,height);
    const C=Math.cos(camera.yaw),S=Math.sin(camera.yaw),cp=Math.cos(camera.pitch),sp=Math.sin(camera.pitch);
    const polygons=mesh.map(({points,base})=>{
      const rotated=points.map(([x,y,z])=>{
        const depth=y*C-x*S;
        return [x*C+y*S,z*cp-depth*sp,depth*cp+z*sp];
      });
      const [a,b,c]=rotated;
      const ab=b.map((n,i)=>n-a[i]),ac=c.map((n,i)=>n-a[i]);
      const normal=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
      const magnitude=Math.hypot(...normal)||1;
      const depth=rotated.reduce((sum,point)=>sum+point[2],0)/rotated.length;
      const light=.53+.42*Math.abs((-.36*normal[0]+.55*normal[1]+.70*normal[2])/magnitude)+depth*.055;
      return {rotated,depth,color:'rgb('+base.map(c=>Math.min(255,Math.round(c*light))).join(',')+')'};
    }).sort((a,b)=>a.depth-b.depth);
    for(const {rotated,color} of polygons){
      context.beginPath();
      rotated.forEach(([x,y,z],i)=>{
        const perspective=1/(1.20-z*.30);
        context[i?'lineTo':'moveTo'](width/2+x*scale*perspective,height/2-y*scale*perspective);
      });
      context.closePath();
      context.fillStyle=color;
      context.strokeStyle=color;
      context.lineWidth=.8;
      context.fill();
      context.stroke();
    }
  }
  return {
    load,draw,reset,
    rotate(yaw,pitch){camera.yaw+=yaw;camera.pitch+=pitch;},
    zoom(factor){camera.zoom=Math.max(.44,Math.min(4,camera.zoom*factor));},
    view(name){
      reset();
      if(name==='front'){camera.yaw=0;camera.pitch=0;}
      if(name==='side'){camera.yaw=Math.PI/2;camera.pitch=0;}
      if(name==='top'){camera.yaw=0;camera.pitch=Math.PI/2;}
    }
  };
}

function printRequest(file,fields){
  return ['Merhaba Figürika, özel 3D baskı teklifi almak istiyorum.',
    'Model dosyası: '+file.name,'Adet: '+fields.qty.value,'Malzeme: '+fields.material.value,
    'Katman yüksekliği: '+fields.layer.value,'Dolgu: '+fields.infill.value,
    'Ölçü / renk / duvar: '+(fields.notes.value.trim()||'Atölye belirlesin'),
    'Model dosyasını bu sohbete ekleyeceğim.'].join('\n');
}

function bindPrintUpload(root){
  const form=root.querySelector('#print-upload');
  if(!form)return ()=>{};
  const fields=form.elements;
  const status=form.querySelector('[data-upload-status]');
  const drop=form.querySelector('[data-drop]');
  const viewport=form.querySelector('[data-preview]');
  const canvas=viewport.querySelector('canvas');
  const share=form.querySelector('[data-share]');
  const title=form.querySelector('[data-model-title]');
  const format=form.querySelector('[data-model-format]');
  const filename=form.querySelector('[data-file-name]');
  const examples=[...form.querySelectorAll('[data-example]')];
  const number=document.querySelector('meta[name="figurika-whatsapp"]')?.content.replace(/\D/g,'')||'';
  const renderer=previewModel(canvas);
  let file=null,revision=0,selected='fig-2',frame=0,hasUploadedMesh=false;

  function draw(){
    if(frame||!renderer)return;
    frame=requestAnimationFrame(()=>{frame=0;renderer.draw();});
  }
  function useExample(id){
    const example=printExamples.find(item=>item[0]===id);
    if(!example)return;
    selected=id;
    renderer?.load(exampleGeometry(id));
    title.textContent=example[1];
    format.textContent='Örnek model';
    examples.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.example===id)));
    draw();
  }
  function showUpload(){
    if(!file||!hasUploadedMesh)return;
    selected='upload';
    title.textContent=file.name;
    format.textContent=file.name.split('.').pop().toUpperCase()+' · Dosyan';
    examples.forEach(button=>button.setAttribute('aria-pressed','false'));
    draw();
  }
  const uploadedButton=document.createElement('button');
  uploadedButton.type='button';
  uploadedButton.className='workbench-your-model';
  uploadedButton.textContent='Dosyamı göster';
  uploadedButton.hidden=true;
  form.querySelector('.workbench-examples').append(uploadedButton);
  let uploadGeometry=null;
  uploadedButton.addEventListener('click',()=>{
    if(!uploadGeometry)return;
    renderer?.load(uploadGeometry);
    showUpload();
  });
  examples.forEach(button=>button.addEventListener('click',()=>useExample(button.dataset.example)));
  const observer=new ResizeObserver(()=>{
    const ratio=Math.min(window.devicePixelRatio||1,2);
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(w>0&&h>0&&(canvas.width!==w||canvas.height!==h)){
      canvas.width=w;canvas.height=h;draw();
    }
  });
  observer.observe(canvas);
  useExample(selected);

  async function select(candidate){
    const version=++revision;
    share.hidden=true;uploadedButton.hidden=true;file=null;hasUploadedMesh=false;uploadGeometry=null;
    fields.model.setCustomValidity('');
    if(selected==='upload')useExample('fig-2');
    if(!candidate){status.textContent='';filename.textContent='Dosya seç veya buraya bırak';return;}
    const extension=candidate.name.split('.').pop().toLowerCase();
    if(!['stl','obj','3mf','step','stp'].includes(extension)||candidate.size<1||candidate.size>50*1024*1024){
      fields.model.setCustomValidity('En fazla 50 MB boyutunda geçerli bir 3D model dosyası seç.');
      status.textContent=fields.model.validationMessage;
      filename.textContent='Başka bir dosya seç';
      return;
    }
    file=candidate;
    filename.textContent=candidate.name;
    status.textContent='Dosya talebe hazır. WhatsApp sohbetinde modele ait dosyayı ekle.';
    share.hidden=!navigator.canShare?.({files:[candidate]});
    if(!['obj','stl'].includes(extension)){
      status.textContent='Dosya teklif için hazır. Tarayıcıda 3D önizleme STL ve OBJ dosyalarında kullanılabilir.';
      return;
    }
    try{
      const buffer=await candidate.arrayBuffer();
      if(version!==revision)return;
      uploadGeometry=modelGeometry(buffer,extension).map(points=>({points,base:[139,202,184]}));
      hasUploadedMesh=Boolean(renderer?.load(uploadGeometry));
      if(hasUploadedMesh){uploadedButton.hidden=false;showUpload();}
      else status.textContent='Model önizlemesi okunamadı. Dosya yine de teklif talebine eklenebilir.';
    }catch{if(version===revision)status.textContent='Model önizlemesi açılamadı.';}
  }

  fields.model.addEventListener('change',()=>select(fields.model.files[0]));
  drop.addEventListener('dragover',event=>{event.preventDefault();drop.dataset.drag='';});
  drop.addEventListener('dragleave',()=>delete drop.dataset.drag);
  drop.addEventListener('drop',event=>{
    event.preventDefault();delete drop.dataset.drag;
    const dropped=event.dataTransfer?.files;
    if(!dropped?.length)return;
    fields.model.files=dropped;
    select(dropped[0]);
  });
  viewport.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button?.dataset.view){renderer?.view(button.dataset.view);draw();}
    if(button?.dataset.zoom){renderer?.zoom(Number(button.dataset.zoom));draw();}
  });
  const pointers=new Map();
  const distance=()=>{
    const [a,b]=pointers.values();
    return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;
  };
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    const previous=pointers.get(event.pointerId);
    if(!previous)return;
    const before=distance();
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(before>0)renderer?.zoom(Math.max(.75,Math.min(1.25,distance()/before)));
    else renderer?.rotate((event.clientX-previous.x)*.012,(event.clientY-previous.y)*.012);
    draw();
  });
  canvas.addEventListener('lostpointercapture',event=>pointers.delete(event.pointerId));
  canvas.addEventListener('wheel',event=>{
    if(!event.ctrlKey&&document.activeElement!==canvas)return;
    event.preventDefault();renderer?.zoom(Math.exp(-Math.max(-140,Math.min(140,event.deltaY))*.002));draw();
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    const movement={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]};
    if(Object.hasOwn(movement,event.key))renderer?.rotate(...movement[event.key]);
    else if(event.key==='+')renderer?.zoom(1.2);
    else if(event.key==='-')renderer?.zoom(.8333333);
    else return;
    event.preventDefault();draw();
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!file)return;
    const message=printRequest(file,fields);
    if(!/^[1-9]\d{7,14}$/.test(number)){
      if(navigator.clipboard?.writeText){
        try{await navigator.clipboard.writeText(message);status.textContent='Teklif metni kopyalandı. WhatsApp işletme numarası henüz eklenmedi.';return;}catch{}
      }
      status.textContent='WhatsApp işletme numarası henüz eklenmedi.';
      return;
    }
    window.open('https://wa.me/'+number+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
    status.textContent='WhatsApp’ta talebin hazır. Model dosyasını sohbete ekleyip gönder.';
  });
  share.addEventListener('click',async ()=>{
    if(!file||!form.reportValidity())return;
    try{
      const text=printRequest(file,fields).replace('\nModel dosyasını bu sohbete ekleyeceğim.','');
      await navigator.share({files:[file],text,title:'Figürika baskı talebi'});
    }catch(error){if(error.name!=='AbortError')status.textContent='Dosyayı WhatsApp sohbetinden elle ekleyebilirsin.';}
  });
  return ()=>{revision++;observer.disconnect();if(frame)cancelAnimationFrame(frame);};
}
