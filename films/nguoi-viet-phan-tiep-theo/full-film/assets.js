// Film-owned additions. Shared paper tools/rig and the accepted Minh/An factory.
import {buildAssets} from '../runtime-pilot/assets.js';
import {ellipse,rect} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
export function buildFilmAssets(H,plan){
 const a=buildAssets(H),T=H.THREE,{card,panel,box,label}=a;
 const colors={ink:'#303E48',cream:'#EDE1C8',skin:'#CD9779',hair:'#423C3C'};
 function person(id,coat,hair,skin=colors.skin){
  const g=new T.Group();g.name=id;a.root.add(g);const torso=new T.Group();g.add(torso);
  const outline=[[-.46,1.4],[.46,1.4],[.49,2.42],[.27,2.65],[-.27,2.65],[-.49,2.42]];
  const back=P=>{P.fill(coat);P.layer([[-.39,2.38],[.4,2.38],[.26,2.58],[-.26,2.58]],'#A38E83',{depth:.12});P.layer([[-.025,1.49],[.025,1.49],[.025,2.3],[-.025,2.3]],colors.cream,{depth:.08});};
  card(torso,outline,coat,0,0,0,P=>{P.layer([[-.4,1.43],[-.24,1.43],[-.27,2.5],[-.43,2.35]],'#685968',{depth:.14});P.layer([[-.25,2.61],[0,2.37],[.25,2.61]],colors.cream,{depth:.2});P.layer([[.05,1.5],[.11,1.5],[.11,2.42],[.05,2.42]],'#C7B9A3',{depth:.08});},null,back);
  card(torso,outline,coat,0,0,-.21,back,null,back);
  const legs=[];for(const s of [-1,1]){const leg=new T.Group();leg.position.set(s*.22,1.45,-.04);g.add(leg);card(leg,[[-.17,0],[.17,0],[.16,-1.3],[-.16,-1.3]],'#4D4E5C');card(leg,[[-.19,-1.28],[.18,-1.28],[.24,-1.42],[-.23,-1.42]],colors.ink,0,0,.05);legs.push(leg);}
  panel(torso,.27,.4,skin,0,2.48,.02);const head=new T.Group();head.position.set(0,2.87,.08);torso.add(head);
  const rear=P=>{P.fill(colors.hair);P.layer([[-.33,.23],[-.24,.51],[.16,.53],[.37,.26],[.15,.35],[-.14,.36]],'#756052',{depth:.12});};
  card(head,ellipse(.51,.61,.02),colors.hair,0,0,-.23,rear,null,rear);
  if(hair==='bob')card(head,[[-.54,-.5],[.54,-.5],[.55,.3],[.32,.59],[-.3,.61],[-.55,.28]],colors.hair,0,0,-.16,rear,null,rear);
  else if(hair==='tied')card(head,ellipse(.24,.27),colors.hair,.44,.24,-.34,rear,null,rear);
  card(head,ellipse(.47,.55),skin,0,0,0,P=>P.layer([[-.42,-.18],[-.25,-.43],[.12,-.48],[-.23,-.5]],'#B47A65',{depth:.13}),null,rear);
  card(head,[[-.5,.04],[-.48,.41],[-.21,.61],[.21,.58],[.49,.33],[.45,.08],[.24,.34],[-.02,.22],[-.31,.29]],colors.hair,0,0,.075,P=>P.layer([[-.36,.4],[-.18,.5],[.19,.48],[.3,.39],[-.08,.4]],'#756052',{depth:.1}));
  const eyes=[],brows=[];for(const s of [-1,1]){const eye=new T.Group();eye.position.set(s*.18,.04,.10);head.add(eye);card(eye,ellipse(.09,.06),colors.cream);eyes.push(card(eye,ellipse(.034,.043),colors.ink,0,0,.035));brows.push(card(head,[[-.09,0],[.09,.015],[.08,.045],[-.08,.035]],colors.ink,s*.18,.18,.13));if(id!=='drummer')card(head,ellipse(.038,.055),'#B9A16A',s*.46,-.11,.04);}
  card(head,[[0,.02],[.08,-.11],[-.01,-.1]],'#AE715B',0,0,.14);
  const mouth=card(head,[[-.12,0],[0,-.05],[.12,0],[0,-.08]],'#7E4D48',0,-.24,.13);
  const questioningMouth=card(head,[[-.12,-.03],[.09,.01],[.13,-.02],[-.1,-.06]],'#7E4D48',0,-.24,.135);
  const arms={};for(const s of [-1,1]){const upper=new T.Group(),fore=new T.Group();g.add(upper,fore);card(upper,[[-.14,0],[.14,0],[.12,.72],[-.12,.72]],coat);card(fore,[[-.10,0],[.10,0],[.09,.69],[-.09,.69]],skin);const hand=card(g,ellipse(.13,.17),skin);arms[s]={shoulder:new T.Vector3(s*.47,2.42,.035),upper,fore,hand};}
  const rig=createLayeredRig(T,{arms,head,eyes,brows,mouth,questioningMouth,legs},{upperLength:.72,foreLength:.69,minReach:.05,maxReach:1.405,handOffset:.06,eyeTravel:0,browAngle:.24,mouthAngle:.08,smileThreshold:.5,defaultPose:{left:[-.6,1.22,.15],right:[.62,1.23,.15],headYaw:0,headTilt:0,gaze:0,concern:.15,smile:.6,stride:0}});
  rig.pose();return {id,g,head,arms,pose:rig.pose,legs};
 }
 a.characters.huong=person('huong','#6F8071','bob','#D1A386');
 a.characters.thao=person('thao','#A46E61','tied','#D8AB86');
 a.characters.drummer=person('drummer','#8D7F9B','short','#BE886A');
 // Existing office furniture is retained; clear the active laptop footprint.
 for(const [x,to] of [[-1.55,1.15],[-1.86,1.55]])a.table.children.find(o=>Math.abs(o.position.x-x)<1e-8).position.x=to;
 const rooms={office:a.environment};
 function room(id,floor,wall){const g=new T.Group();g.name=id;a.root.add(g);const f=panel(g,100,100,floor,0,.01,50);f.rotation.x=-Math.PI/2;panel(g,24,8,wall,0,0,-5);for(const x of [-7,7])box(g,.16,7,.2,'#B09C7E',x,0,-4.8);rooms[id]=g;return g;}
 function table(g,x=0,z=1.08,w=4.7){const d=new T.Group();d.position.set(x,0,z);g.add(d);box(d,w,.12,1.65,'#C4A77D',0,1.52,0);for(const i of [-1,1])for(const j of [-1,1])box(d,.12,1.52,.12,'#597A75',i*(w/2-.2),0,j*.6);return d;}
 const meeting=room('meeting','#B8AF99','#D5D9C8');table(meeting);box(meeting,6,2.9,.12,'#AD926C',.4,2.1,-3.8);label(meeting,'ĐANG LÀM          CHỜ ĐỌC          ĐÃ XONG',5.6,.4,.4,4.4,-3.69);
 for(let i=0;i<10;i++)panel(meeting,.72,.43,['#CFAF71','#88A89B','#C48F77'][i%3],-1.8+(i%4)*1.15,2.5+Math.floor(i/4)*.56,-3.68);
 const center=room('center','#C5B9A2','#DCD1B7');table(center);box(center,6,.16,1.1,'#B68E64',0,1.62,2);box(center,5.8,1.5,.12,'#68958B',0,.08,2.5);label(center,'LỊCH HỌC • QUẦY HƯỚNG DẪN',4.2,.42,0,1.02,2.58);
 box(center,3.8,2.4,.13,'#E9DFC6',4.3,2.3,-3.9);label(center,'LỊCH TRONG TUẦN',3.3,.4,4.3,4.1,-3.8);for(let r=0;r<4;r++)for(let c=0;c<5;c++)panel(center,.5,.28,(r===2&&c===2)?'#B67C64':'#A7B9A1',2.9+c*.64,2.55+r*.36,-3.79);
 const piano=new T.Group();piano.position.set(-5,0,-2.5);center.add(piano);box(piano,3.4,2.6,.8,'#4C5754',0,.1,0);box(piano,3.6,.12,.8,'#AD936E',0,1.4,.6);for(let k=0;k<20;k++)box(piano,.15,.06,.5,'#E8E2D0',-1.5+k*.16,1.55,.75);label(center,'SỬA CHỮA TẦNG TRÊN',3,.38,-4,4,-4.7);
 const lunch=room('lunch','#BEAE8F','#D5C49B');table(lunch);for(const x of [-5,5]){table(lunch,x,-2,2.8);box(lunch,.85,.1,.8,'#588A80',x,.85,-1);}
 label(lunch,'CƠM TRƯA',3.3,.65,0,4.4,-4.8,'#75968B');label(lunch,'Cá kho   •   Rau   •   Canh',4.8,.42,0,3.5,-4.8);
 for(const x of [-3.6,3.6])box(lunch,.18,3.7,.18,'#9B6F50',x,0,-3.9);
 const awning=panel(lunch,12,2,'#89AFA4',0,5,-4);awning.rotation.x=.35;
 const meal=new T.Group();meal.position.set(-.8,1.7,1.15);lunch.add(meal);const plate=card(meal,ellipse(.48,.32),'#E8DEC5');plate.rotation.x=-Math.PI/2;
 for(const [x,z,c] of [[-.18,0,'#EFE7D5'],[.18,.05,'#9C704C'],[.08,-.18,'#72845E']]){const food=card(meal,ellipse(.20,.12),c,x,.05,z);food.rotation.x=-Math.PI/2;}
 const rehearsal=room('rehearsal','#A69782','#817C84');panel(rehearsal,9,3.5,'#5F6873',0,1.4,-4.7);for(const x of [-5,5])box(rehearsal,1.7,2.4,.65,'#4A5558',x,0,-3);label(rehearsal,'TẬP CÙNG NHAU',4.6,.48,0,4.3,-4.5,'#D3AD75');
 const drums=new T.Group();drums.position.set(3.3,0,-1);rehearsal.add(drums);card(drums,ellipse(.8,.8,.82),'#D3B08B',0,0,0,P=>{P.layer(ellipse(.65,.65,.82),'#5E686B',{depth:.2});P.layer(ellipse(.16,.16,.7),'#D3B08B',{depth:.1});});for(const x of [-1,1]){box(drums,.08,2,.08,'#A3A899',x,0,-.15);const cym=card(drums,ellipse(.65,.22),'#CAB47C',x,2,-.15);cym.rotation.x=-.7;}
 const guitar=new T.Group();a.root.add(guitar);guitar.name='minh-guitar';const body=[[-.38,0],[.38,0],[.54,.32],[.45,.72],[.23,.88],[.20,1.05],[-.20,1.05],[-.23,.88],[-.45,.72],[-.54,.32]];
 card(guitar,body,'#C29058',0,0,0,P=>{P.layer(ellipse(.34,.32,.34),'#D9AD71',{depth:.12});P.layer(ellipse(.14,.14,.72),'#4B4A46',{depth:.16});});box(guitar,.18,1.3,.06,'#6F5846',0,.84,0);panel(guitar,.25,.28,'#B48E60',0,2.05,.04);for(let i=0;i<4;i++)panel(guitar,.012,1.65,'#D8C9A7',-.045+i*.03,.25,.065);
 // Woven paper strap crosses the chest at the adjustment hand anchor.
 card(guitar,[[-.03,.29],[.06,.29],[1.02,.98],[.94,1.05]],'#504E47',0,0,-.10);
 const phone=new T.Group();a.root.add(phone);box(phone,.30,.53,.07,'#3B4C54',0,0,0);panel(phone,.24,.40,'#B4C7BA',0,.065,.045);for(let i=0;i<3;i++)panel(phone,.16,.025,'#668A8A',0,.15+i*.08,.07);
 const sheet=new T.Group();a.root.add(sheet);sheet.name='insert-sheet';box(sheet,5.6,3.35,.08,'#E6DDC5',0,0,0);const pages={};
 for(const s of plan.sequences){if(!s.screen_text.length)continue;const g=new T.Group();sheet.add(g);pages[s.id]=g;label(g,s.screen_text[0],5.1,.52,0,2.65,.09,'#71938B');s.screen_text.slice(1).forEach((t,i)=>label(g,t,4.9,.4,0,1.8-i*.65,.1));for(let i=0;i<4;i++)panel(g,.45,.22,i===2?'#BB876A':'#A8BBA8',-1.8+i*1.2,.35,.11);}
 for(const [key,obj] of Object.entries(a.screens))obj.name='screen-'+key;
 a.lid.name='laptop-lid';
 a.setScreen('docs');const laptopMinh=a.laptop.clone(true);laptopMinh.name='minh-laptop';a.root.add(laptopMinh);
 // Neutral calendar screen for Minh; An keeps the authored mentor screens.
 for(const key of Object.keys(a.screens))laptopMinh.getObjectByName('screen-'+key).visible=false;
 // Quaternion cloning can represent the same rotation with different Euler angles.
 const mlid=laptopMinh.getObjectByName('laptop-lid');
 card(mlid,rect(1.13,.70),'#E2E4D4',0,.09,.045,P=>{P.layer(rect(1.13,.16),'#71938B',{depth:.10});for(let r=0;r<3;r++)for(let c=0;c<5;c++)P.layer([[-.48+c*.19,.24+r*.13],[-.32+c*.19,.24+r*.13],[-.32+c*.19,.33+r*.13],[-.48+c*.19,.33+r*.13]],r===1&&c===3?'#BD8F63':'#A9B9A1',{depth:.06});});
 const terminal=laptopMinh.clone(true);terminal.position.set(.9,1.67,1.05);center.add(terminal);
 // Chapter identifiers belong to the canvas, so deterministic capture includes them.
 const headings=['NGƯỜI VIẾT PHẦN TIẾP THEO','1 · VIỆC XONG TRƯỚC BỮA TRƯA','2 · NHỮNG Ô ĐÃ CHUYỂN MÀU','3 · LỊCH HẸN KHÔNG NẰM TRONG ĐỀ BÀI','4 · PHẦN VIỆC KHÔNG ĐƯỢC TÍNH','5 · ĐẾN LƯỢT NGƯỜI KHÁC CẦM BÀN PHÍM','6 · BUỔI TỐI VẪN CÒN VIỆC'];
 const titles=headings.map(txt=>{const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#EDE1C8';ctx.fillRect(0,0,1536,128);ctx.fillStyle='#47756F';ctx.fillRect(0,0,12,128);ctx.fillStyle='#303E48';ctx.font='600 43px sans-serif';ctx.textBaseline='middle';ctx.fillText(txt,38,64,1460);const m=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthTest:false,depthWrite:false,toneMapped:false});const sp=new T.Sprite(m);sp.renderOrder=10000;H.camera.add(sp);return sp;});
 if(!H.camera.parent)H.scene.add(H.camera);
 return {...a,rooms,phone,guitar,sheet,pages,laptopMinh,meal,drums,titles};
}
