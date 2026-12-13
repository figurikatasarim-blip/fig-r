const showcaseModels = [
  {
    id:'fig-2', material:'PLA · Krem ve lila',
    parts:[
      [0,-.18,0,.54,.72,.39,'#eee3ce'],[0,.66,0,.59,.53,.48,'#fff3dc'],
      [0,.66,.36,.45,.32,.23,'#54418e'],[0,.73,.50,.34,.13,.10,'#8471c9'],
      [-.59,-.12,.03,.19,.4,.21,'#efdfc4'],[.57,-.15,.17,.19,.37,.23,'#efdfc4'],
      [-.24,-.81,.06,.22,.38,.24,'#f7e9cf'],[.24,-.81,.06,.22,.38,.24,'#f7e9cf'],
      [-.24,-1.08,.17,.24,.17,.34,'#efe1c9'],[.24,-1.08,.17,.24,.17,.34,'#efe1c9'],
      [0,-.05,-.40,.38,.50,.24,'#ac98d2'],[0,-.24,.51,.31,.30,.30,'#b595fa'],
      [-.29,-.22,.53,.18,.15,.16,'#fff0d6'],[.31,-.22,.53,.18,.15,.16,'#fff0d6']
    ]
  },
  {
    id:'fig-1', material:'PLA · Limon yeşili',
    parts:[
      [0,-.22,0,.51,.53,.32,'#a6d93b',1],[0,.56,0,.58,.40,.40,'#c9f763',1],
      [0,.56,.38,.44,.22,.07,'#33364a',1],[-.19,.57,.45,.09,.10,.045,'#fff5a3'],
      [.19,.57,.45,.09,.10,.045,'#fff5a3'],[0,1.03,0,.065,.20,.065,'#b4db40'],
      [0,1.22,0,.12,.11,.12,'#f5d962'],[-.65,-.17,0,.17,.37,.18,'#c4eb66'],
      [.65,-.17,0,.17,.37,.18,'#c4eb66'],[-.26,-.78,0,.19,.33,.19,'#a6d93b',1],
      [.26,-.78,0,.19,.33,.19,'#a6d93b',1],[-.28,-1.05,.12,.25,.15,.31,'#c9f763',1],
      [.28,-1.05,.12,.25,.15,.31,'#c9f763',1],[0,-.20,.32,.20,.21,.06,'#f0f288',1]
    ]
  },
  {
    id:'art-1', material:'PLA · Lavanta',
    parts:[
      [-.27,-.63,0,.64,.34,.49,'#9872dc'],[.29,-.32,.09,.40,.56,.36,'#b996ff'],
      [.55,.31,.18,.45,.37,.36,'#cbb0ff'],[.74,.16,.43,.31,.20,.25,'#cbb0ff'],
      [.38,.64,.03,.16,.29,.17,'#a17ce3',2],[.70,.65,.08,.15,.26,.14,'#ac87e9',2],
      [.78,.39,.44,.061,.075,.045,'#332447'],[.40,.39,.46,.061,.075,.045,'#332447'],
      [-.62,-.15,-.19,.33,.56,.15,'#b794ef',2],[-.54,-.09,.27,.31,.51,.135,'#c3a3ff',2],
      [-.83,-.64,-.10,.38,.18,.20,'#9d77e1'],[-1.02,-.70,.17,.22,.15,.21,'#a982ea'],
      [-.84,-.74,.39,.24,.13,.18,'#c5a2fa'],[-.31,-.84,.33,.28,.17,.22,'#d2b6ff'],
      [.39,-.84,.35,.27,.18,.25,'#c3a5ff'],[-.18,-.18,0,.13,.31,.15,'#d4bbff',2]
    ]
  }
  ,{
    id:'art-3', material:'PLA · Adaçayı',
    parts:[
      [-.05,-.26,0,.73,.32,.38,'#79a66d'],[.57,-.17,.01,.52,.28,.31,'#9cc382'],
      [.86,-.30,.03,.37,.115,.28,'#c4d798',1],[.70,-.07,.20,.12,.14,.11,'#d8dc90'],
      [.71,-.07,-.20,.12,.14,.11,'#d8dc90'],[.77,-.04,.27,.04,.057,.03,'#232c24'],
      [.77,-.04,-.27,.04,.057,.03,'#232c24'],[-.65,-.27,0,.42,.23,.27,'#81aa73'],
      [-1.0,-.34,-.03,.32,.17,.19,'#8fb77e'],[-1.24,-.36,-.10,.21,.12,.14,'#9fbd87'],
      [-.42,-.50,.34,.24,.11,.22,'#82ac78'],[-.42,-.50,-.34,.24,.11,.22,'#82ac78'],
      [.36,-.49,.33,.23,.12,.20,'#82ac78'],[.36,-.49,-.33,.23,.12,.20,'#82ac78'],
      [-.42,.04,0,.13,.18,.15,'#567d53',2],[-.10,.08,0,.13,.18,.15,'#567d53',2],[.21,.07,0,.13,.16,.15,'#567d53',2]
    ]
  },{
    id:'bug-1', material:'PLA · Bordo',
    parts:[
      [0,-.20,-.34,.54,.23,.65,'#9a5343'],[0,-.13,.18,.49,.22,.43,'#784333'],
      [0,-.14,.57,.27,.17,.22,'#62342c'],[0,.02,-.45,.38,.10,.49,'#ae684f'],
      [-.49,-.32,.34,.33,.066,.105,'#a46a54'],[.49,-.32,.34,.33,.066,.105,'#a46a54'],
      [-.53,-.34,-.04,.34,.066,.105,'#a46a54'],[.53,-.34,-.04,.34,.066,.105,'#a46a54'],
      [-.52,-.38,-.41,.34,.065,.11,'#a46a54'],[.52,-.38,-.41,.34,.065,.11,'#a46a54'],
      [-.14,-.08,.81,.062,.056,.28,'#c48970'],[.14,-.08,.81,.062,.056,.28,'#c48970']
    ]
  },{
    id:'paint-2', material:'Beyaz PLA · Boyamaya hazır',
    parts:[
      [-.18,-.40,0,.67,.45,.38,'#f4e5d1'],[.37,.07,0,.29,.61,.24,'#fff2dd'],
      [.44,.60,.09,.32,.27,.29,'#f9e9d3'],[.60,.49,.25,.23,.13,.20,'#ead9bd'],
      [.26,.94,.11,.08,.26,.092,'#fff2dd'],[.60,.94,.09,.08,.26,.092,'#fff2dd'],
      [.25,.65,.28,.041,.056,.038,'#5f4854'],[.63,.66,.26,.041,.056,.038,'#5f4854'],
      [-.50,-.74,.20,.13,.28,.13,'#f5e6cf'],[-.50,-.74,-.20,.13,.28,.13,'#f5e6cf'],
      [.21,-.74,.20,.13,.28,.13,'#f5e6cf'],[.21,-.74,-.20,.13,.28,.13,'#f5e6cf'],
      [-.81,-.25,0,.22,.14,.14,'#fff2dd']
    ]
  }
];

function buildShowcaseMesh(parts) {
  const faces=[];
  for (const [x,y,z,w,h,d,color,shape] of parts) {
    const base=[1,3,5].map(offset=>parseInt(color.slice(offset,offset+2),16));
    if(shape===1||shape===2){
      const corners=shape===1?
        [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]:
        [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,1,0]];
      const planes=shape===1?
        [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]:
        [[0,1,2,3],[1,0,4],[2,1,4],[3,2,4],[0,3,4]];
      for(const plane of planes)faces.push({base,points:plane.map(i=>{
        const [a,b,c]=corners[i];return [x+a*w,y+b*h,z+c*d];
      })});
      continue;
    }
    const rings=9, sides=16;
    const point=(ring,side)=>{
      const lat=Math.PI*ring/rings;
      const lng=2*Math.PI*side/sides;
      return [x+w*Math.sin(lat)*Math.cos(lng),y+h*Math.cos(lat),z+d*Math.sin(lat)*Math.sin(lng)];
    };
    for(let row=0;row<rings;row++){
      for(let col=0;col<sides;col++){
        let points=[point(row,col),point(row+1,col),point(row+1,col+1),point(row,col+1)];
        if(row===0)points=points.slice(0,3);
        if(row===rings-1)points=[points[0],points[1],points[3]];
        faces.push({base,points:points.reverse()});
      }
    }
  }
  return faces;
}

function startShowcase(container){
  if(!container)return ()=>{};
  const canvas=container.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const reel=container.querySelector('.reel-model');
  const toggle=container.querySelector('[data-pause]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const models=showcaseModels.map(model=>({...model,faces:buildShowcaseMesh(model.parts),product:byId.get(model.id)}));
  const nextButton=container.querySelector('[data-step="1"]');
  container.querySelectorAll('[data-model-index]').forEach(button=>button.remove());
  models.forEach(({product},index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.modelIndex=index;
    button.setAttribute('aria-label',product.name);
    nextButton.before(button);
  });
  let selected=0, angle=.46, paused=motion.matches||!ctx, frame=0, previous=0, elapsed=0;
  const fallback=container.querySelector('.showcase-photo');
  if(ctx){fallback.hidden=true;canvas.hidden=false;}
  function draw(){
    if(!ctx)return;
    const width=canvas.width,height=canvas.height,scale=height*.31;
    ctx.clearRect(0,0,width,height);
    const shadow=ctx.createRadialGradient(width*.5,height*.87,5,width*.5,height*.87,height*.29);
    shadow.addColorStop(0,'#080311ba');shadow.addColorStop(1,'#08031100');
    ctx.save();ctx.translate(0,height*.87);ctx.scale(1,.28);ctx.translate(0,-height*.87);
    ctx.fillStyle=shadow;ctx.fillRect(0,0,width,height);ctx.restore();
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const faces=[];
    for(const {base,points} of models[selected].faces){
      const turned=points.map(([x,y,z])=>{
        const depth=z*cos-x*sin;
        return [x*cos+z*sin,y*.98-depth*.19,depth*.98+y*.19];
      });
      const [a,b,c]=turned;
      const ab=b.map((value,i)=>value-a[i]),ac=c.map((value,i)=>value-a[i]);
      const nx=ab[1]*ac[2]-ab[2]*ac[1],ny=ab[2]*ac[0]-ab[0]*ac[2],nz=ab[0]*ac[1]-ab[1]*ac[0];
      if(nz<=0)continue;
      const light=.64+.37*Math.max(0,(-.36*nx+.57*ny+.73*nz)/Math.hypot(nx,ny,nz));
      faces.push({turned,depth:turned.reduce((sum,p)=>sum+p[2],0)/turned.length,fill:'rgb('+base.map(value=>Math.min(255,Math.round(value*light))).join(',')+')'});
    }
    faces.sort((a,b)=>a.depth-b.depth);
    for(const face of faces){
      ctx.beginPath();
      face.turned.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](width*.5+x*scale,height*.48-y*scale));
      ctx.closePath();ctx.fillStyle=face.fill;ctx.strokeStyle=face.fill;ctx.lineWidth=1;ctx.fill();ctx.stroke();
    }
  }
  function show(index){
    selected=(index+models.length)%models.length;
    elapsed=0;angle=.48;
    const {product,material}=models[selected];
    container.querySelector('[data-material]').textContent=material;
    container.querySelector('[data-model-name]').textContent=product.name;
    container.querySelector('[data-model-price]').textContent=money.format(product.price);
    container.querySelector('[data-model-link]').href='#/urun/'+product.id;
    container.querySelectorAll('[data-model-index]').forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===selected));
    });
    reel.classList.remove('reel-in');
    if(!motion.matches){
      void reel.offsetWidth;
      reel.classList.add('reel-in');
    }
    draw();
  }
  function syncPause(){
    toggle.textContent=paused?'Oynat':'Duraklat';
    toggle.disabled=!ctx;
  }
  function tick(time){
    if(!container.isConnected)return;
    const delta=previous?Math.min(time-previous,50):0;
    previous=time;
    if(!paused&&document.visibilityState!=='hidden'){
      elapsed+=delta;
      if(elapsed>=6200)show(selected+1);
      angle+=delta*.00105;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function resetMotion(){paused=motion.matches||!ctx;syncPause();}
  motion.addEventListener('change',resetMotion);
  container.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-pause')){paused=!paused;syncPause();}
    if(button.hasAttribute('data-model-index'))show(Number(button.dataset.modelIndex));
    if(button.hasAttribute('data-step'))show(selected+Number(button.dataset.step));
  });
  show(0);syncPause();
  if(ctx)frame=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(frame);motion.removeEventListener('change',resetMotion);};
}

