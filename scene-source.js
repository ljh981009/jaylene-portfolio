import * as THREE from './vendor/three.module.js';
const host=document.getElementById('scene'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), buttons=[...document.querySelectorAll('[data-shape]')], pauseButton=document.getElementById('motion-toggle');
let renderer;
// Keep the same Three.js geometry and camera on devices without WebGL.
function canvasRenderer(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 let width=1,height=1,ratio=1;
 const local=new THREE.Matrix4(),world=new THREE.Matrix4(),point=new THREE.Vector3(),paint=new THREE.Color();
 const corners=[[-.13,-.5,-.13],[.13,-.5,-.13],[.13,.5,-.13],[-.13,.5,-.13],[-.13,-.5,.13],[.13,-.5,.13],[.13,.5,.13],[-.13,.5,.13]];
 const faces=[{ids:[0,1,2,3],shade:.7},{ids:[4,7,6,5],shade:.93},{ids:[0,3,7,4],shade:.75},{ids:[1,5,6,2],shade:.84},{ids:[3,2,6,7],shade:1.12},{ids:[0,4,5,1],shade:.62}];
 return {domElement:canvas,isCanvasFallback:true,setPixelRatio(v){ratio=v;},setClearColor(){},dispose(){},setSize(w,h){width=w;height=h;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);},render(scene,camera){
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const project=v=>{point.set(...v).applyMatrix4(world).project(camera);return{x:(point.x*.5+.5)*width,y:(-.5*point.y+.5)*height,z:point.z};};
  const grid=scene.getObjectByName('base-grid');if(grid){world.copy(grid.matrixWorld);ctx.strokeStyle='#ccd7e0';ctx.lineWidth=.6;const values=grid.geometry.attributes.position.array;ctx.beginPath();for(let i=0;i<values.length;i+=6){const a=project([values[i],values[i+1],values[i+2]]),b=project([values[i+3],values[i+4],values[i+5]]);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}ctx.stroke();}
  const mesh=scene.getObjectByName('data-grid');if(!mesh)return;const polygons=[];
  for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,local);world.multiplyMatrices(mesh.matrixWorld,local);const vertices=corners.map(project);mesh.getColorAt(i,paint);for(const f of faces){const pts=f.ids.map(id=>vertices[id]),[a,b,c]=pts;if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)>0)continue;polygons.push({pts,z:pts.reduce((sum,p)=>sum+p.z,0)/4,color:paint.clone().multiplyScalar(f.shade).getStyle()});}}
  polygons.sort((a,b)=>b.z-a.z);for(const p of polygons){ctx.beginPath();p.pts.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fillStyle=p.color;ctx.fill();}
 }};
}
try{
 const gpuCanvas=document.createElement('canvas'),gpuContext=gpuCanvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 renderer=gpuContext?new THREE.WebGLRenderer({canvas:gpuCanvas,context:gpuContext,alpha:true,antialias:true,powerPreference:'low-power'}):canvasRenderer();
 function attachRenderer(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor(0xeef2f4,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);host.classList.add('ready');host.dataset.renderer=renderer.isCanvasFallback?'three-canvas':'three-webgl';}
 attachRenderer();
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.1,100);camera.position.set(7,6.2,8.5);camera.lookAt(0,.5,0);scene.add(new THREE.HemisphereLight(0xffffff,0xa7b6cb,2.5));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(4,8,5);scene.add(light);
 const group=new THREE.Group();group.rotation.y=-.25;scene.add(group);
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.26,1,.26),new THREE.MeshStandardMaterial({roughness:.58,metalness:.12}),144);mesh.name='data-grid';mesh.frustumCulled=false;group.add(mesh);
 const matrix=new THREE.Object3D(),color=new THREE.Color(),cells=[],current=[];
 for(let i=0;i<144;i++){const col=i%12,row=Math.floor(i/12),x=(col-5.5)*.34,z=(row-5.5)*.34,height=Math.max(.12,.22+1.45*Math.exp(-((x+.4)**2+(z-.1)**2)*.5)+.32*Math.sin(x*2+z*1.7));cells.push({x,z,height,phase:(row+col)*.32});current.push({x,y:height/2-.65,z,h:height});color.setHSL(.595+.025*row/12,.42+.28*col/12,.36+.21*row/12);mesh.setColorAt(i,color);}mesh.instanceColor.needsUpdate=true;
 const grid=new THREE.GridHelper(5.8,18,0xbac7d3,0xd4dee6);grid.name='base-grid';grid.position.y=-.73;grid.material.transparent=true;grid.material.opacity=.6;group.add(grid);
 let paused=reduced.matches,visible=true,shape='field',targetRotation=-.25,tilt=0,targetTilt=0,dragging=false,pointer=null,last=performance.now(),elapsed=0,raf=0,remaining=0;
 function requestRender(frames=60){remaining=Math.max(remaining,frames);if(!raf&&visible&&!document.hidden){last=performance.now()-34;raf=requestAnimationFrame(draw);}}
 function draw(time){raf=0;if(renderer.isCanvasFallback&&time-last<30){raf=requestAnimationFrame(draw);return;}const delta=Math.min((time-last)/1000,.05);last=time;if(!paused)elapsed+=delta;if(!paused&&!dragging)targetRotation+=delta*.055;const ease=reduced.matches?1:.14;group.rotation.y+=(targetRotation-group.rotation.y)*ease;tilt+=(targetTilt-tilt)*ease;group.rotation.x=tilt;
  cells.forEach((cell,i)=>{const h=shape==='field'?Math.max(.12,cell.height+(paused?0:Math.sin(elapsed*.8+cell.phase)*.07)):.25;const target=shape==='field'?{x:cell.x,y:h/2-.65,z:cell.z,h}:{x:(i%6-2.5)*.57,y:Math.floor(i/36)*.58-.5,z:(Math.floor(i/6)%6-2.5)*.57,h};const c=current[i];for(const key of ['x','y','z','h'])c[key]+=(target[key]-c[key])*ease;matrix.position.set(c.x,c.y,c.z);matrix.scale.set(1,c.h,1);matrix.updateMatrix();mesh.setMatrixAt(i,matrix.matrix);});mesh.instanceMatrix.needsUpdate=true;renderer.render(scene,camera);remaining=Math.max(0,remaining-1);if(visible&&!document.hidden&&(!paused||remaining>0))raf=requestAnimationFrame(draw);
 }
 function resize(){const {width,height}=host.getBoundingClientRect();camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);requestRender(1);}
 function pauseLabel(){pauseButton.textContent=paused?'Play':'Pause';pauseButton.setAttribute('aria-label',paused?'Play animation':'Pause animation');pauseButton.setAttribute('aria-pressed',String(paused));host.dataset.paused=String(paused);}
 buttons.forEach(button=>{button.disabled=false;button.onclick=()=>{shape=button.dataset.shape;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelector('.sketch-number').textContent=shape==='field'?'01 / 02':'02 / 02';host.dataset.shape=shape;requestRender(reduced.matches?1:55);};});
 pauseButton.disabled=false;pauseButton.onclick=()=>{paused=!paused;pauseLabel();requestRender(1);};reduced.addEventListener('change',()=>{paused=reduced.matches;pauseLabel();requestRender(1);});
 host.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;pointer={x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointermove',e=>{if(!dragging||!pointer)return;targetRotation+=(e.clientX-pointer.x)*.009;targetTilt=THREE.MathUtils.clamp(targetTilt+(e.clientY-pointer.y)*.004,-.3,.45);pointer={x:e.clientX,y:e.clientY};requestRender(reduced.matches?1:25);});
 const endDrag=()=>{dragging=false;pointer=null;};host.addEventListener('pointerup',endDrag);host.addEventListener('pointercancel',endDrag);
 host.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')targetRotation-=.2;if(e.key==='ArrowRight')targetRotation+=.2;if(e.key==='ArrowUp')targetTilt=Math.max(-.3,targetTilt-.08);if(e.key==='ArrowDown')targetTilt=Math.min(.45,targetTilt+.08);if(e.key==='Home'){targetRotation=-.25;targetTilt=0;}requestRender(reduced.matches?1:30);});
 new ResizeObserver(resize).observe(host);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)requestRender(1);else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(host);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else requestRender(1);});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();const old=renderer.domElement;renderer=canvasRenderer();old.remove();attachRenderer();resize();});
 addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);raf=0;});addEventListener('pageshow',()=>requestRender(1));host.dataset.shape='field';pauseLabel();resize();
}catch(error){renderer?.dispose();host.querySelector('canvas')?.remove();host.classList.remove('ready');host.dataset.renderer='static';host.removeAttribute('tabindex');host.setAttribute('aria-label','Isometric data sketch');document.getElementById('scene-hint').textContent='Illustrative data sketch';document.querySelector('.drag-hint').textContent='Static view';buttons.forEach(b=>b.disabled=true);pauseButton.disabled=true;console.warn('Showing the static illustration:',error.message);}
