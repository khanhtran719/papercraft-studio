// Authored editorial decisions, one entry per original paragraph. No text summarisation.
// Layout / action / partner. Identity and time always come from the measured narration.
export const BOARDS={
 1:'qc line training line line line training sample sample sample office wide meeting meeting meeting meeting meeting home home home phone',
 2:'meeting meeting meeting meeting meeting sample sample training sample meeting meeting meeting ledger meeting ledger ledger ledger receiving receiving old old old',
 3:'ledger ledger wide wide ledger wide wide receiving receiving receiving receiving qc qc ledger ledger phone sample home',
 4:'wide line line receiving wide training line ledger wide phone meeting sample ledger ledger ledger ledger wide ledger',
 5:'receiving sample line qc qc training line held held held held held held held held phone phone ledger ledger dinner held held ledger home receiving wide',
 6:'phone phone phone wide meeting phone wide ledger line meeting sample sample qc qc ledger ledger home dinner ledger ledger wide',
 7:'wide receiving line training training training training training ledger meeting line line held qc training held held phone qc wide ledger ledger phone wide',
 8:'meeting sample training meeting meeting meeting wide meeting meeting wide ledger meeting training training ledger receiving qc ledger ledger receiving',
 9:'home home ledger qc trip trip trip trip qc wide training qc',
10:'meeting ledger meeting ledger meeting meeting meeting ledger ledger home ledger ledger ledger wide training wide phone phone phone phone sample qc vacant vacant'
};
const overrides={
 '01-07':{partner:'worker1'},'01-08':{partner:'worker4'},
 '01-13':{partner:'visitor'},'01-14':{partner:'visitor'},'01-15':{partner:'visitor'},'01-16':{partner:'visitor'},'01-17':{partner:'visitor'},
 '02-07':{partner:'worker1'},'02-08':{partner:'worker1'},'02-09':{partner:'worker2'},
 '02-14':{partner:'visitor'},'02-15':{partner:'visitor'},
 '03-01':{partner:'none',note:['TIỀN ĐỂ DÀNH','390 triệu đồng','Giữa năm 2022']},
 '03-02':{partner:'none',note:['VỐN CÔNG TY / QUỸ RIÊNG','300 triệu / 90 triệu','Hai khoản được giữ riêng']},
 '03-05':{partner:'none',note:['THIẾT BỊ / QUỸ VẬN HÀNH','110 triệu / 160 triệu','Sau cọc thuê và chi phí khởi sự']},
 '03-14':{note:['PHÍ HÀNG ĐƯỢC NHẬN','75 triệu đồng','Một phần chưa thu tiền']},
 '03-15':{note:['TIỀN CÔNG CỦA LIÊN','6 triệu đồng','Tháng đầu']},
 '04-06':{partner:'worker5',note:['THÁNG MƯỜI · NGƯỜI THỨ BẢY','25 triệu đồng','Thiết bị · chi từ quỹ vận hành']},
 '04-08':{note:['TIỀN CÔNG CỦA LIÊN','8 triệu đồng','Những tháng cuối năm']},
 '04-13':{note:['HAI LÔ HÀNG LIỀN NHAU','Đơn A  /  Đơn B','Chưa dành ngày sửa hàng']},
 '04-14':{partner:'hoa'},'04-15':{partner:'hoa'},
 '05-09':{partner:'technician'},'05-10':{partner:'technician'},'05-11':{partner:'technician'},'05-13':{partner:'technician'},
 '05-15':{note:['GIỮ LẠI XỬ LÝ VÀ KIỂM','1.200 chiếc','Chưa được nhận · chưa có phí phần này']},
 '05-19':{note:['CHI PHÍ PHÁT SINH','12 triệu đồng','Hỗ trợ · vận chuyển · vật tư']},
 '05-20':{partner:'none',night:true},
 '05-23':{note:['HÀNG ĐƯỢC NHẬN, CHƯA THU','50 triệu đồng','Có khoản chưa đến hạn']},
 '05-24':{partner:'none',night:true},
 '06-16':{note:['TIỀN CÔNG CỦA LIÊN','8 triệu đồng','Sinh hoạt còn thiếu: quỹ riêng bù']},
 '06-19':{note:['LỊCH SẢN XUẤT','GIỮ BUỔI LÀM MẪU','Kết thúc phần việc đã cam kết']},
 '07-05':{partner:'thu'},'07-06':{partner:'thu'},'07-07':{partner:'thu'},'07-08':{partner:'thu'},'07-10':{partner:'thu'},
 '07-12':{leadSew:true},'07-15':{leadSew:true},
 '07-21':{note:['TỪ THÁNG MỘT 2024','10 triệu đồng / tháng','Tiền công của Liên trong kế hoạch chi']},
 '07-22':{note:['CUỐI THÁNG BA','Quỹ < 70 triệu','Người làm ≈ 65 triệu · thuê 6 triệu']},
 '08-01':{partner:'visitor'},'08-04':{partner:'visitor'},'08-05':{partner:'visitor'},'08-06':{partner:'visitor'},'08-08':{partner:'visitor'},'08-11':{partner:'visitor'},'08-12':{partner:'visitor'},
 '08-19':{note:['BA THÁNG CUỐI NĂM','Quỹ tăng hơn 40 triệu','Đã chi cả tiền công của Liên']},
 '09-03':{partner:'hoa',note:['HAI NGÀY VẮNG MẶT','PHẠM VI TỰ QUYẾT','Tiếp tục · giữ lại · liên hệ kỹ thuật']},
 '09-05':{action:'phone'},'09-06':{action:'phone'},'09-07':{action:'phone'},
 '09-11':{action:'phone',partner:'thu'},
 '10-08':{partner:'accountant',night:true},
 '10-09':{partner:'accountant',night:true,note:['30 THÁNG · TIỀN CÔNG CỦA LIÊN','260 triệu đồng','Không phải hoàn lại vốn góp']},
 '10-10':{partner:'none',night:true},
 '10-11':{partner:'accountant',night:true,note:['TÀI KHOẢN CÔNG TY','Khoảng 175 triệu đồng','Còn phải giữ cho các kỳ chi tới']},
 '10-12':{partner:'accountant',night:true,note:['CÒN PHẢI ĐỐI CHIẾU','Phí chưa thu · máy · cọc thuê','Thuế và chứng từ tiếp tục kiểm tra']},
 '10-13':{partner:'accountant',night:true,note:['VỐN GÓP BAN ĐẦU','Chưa hoàn lại vốn','Tiền công không đồng nghĩa lợi nhuận']},
 '10-17':{note:['LỊCH NĂM SAU','XÁC NHẬN / GIỮ CHỖ','Thời hạn và chi phí cần được thống nhất']},
 '10-21':{partner:'thu'},'10-22':{partner:'hoa'}
};
const positions={wide:[-1,2,1],line:[-5.9,2,3.5],training:[-1.8,2,3.5],sample:[11,2,-7],meeting:[0,2,-1],old:[0,2,-1],office:[-10.3,2,-6.7],ledger:[-10.3,2,-6.7],qc:[12.7,2,3.3],held:[13,1.9,-2.1],receiving:[-14.4,1.8,4.4],phone:[-9,2.4,-5.5],home:[0,2,-1],dinner:[0,2,-1],trip:[0,2,-1],vacant:[-10,1.8,-1.2]};
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function makeFeature(meta){
 const storyboard=meta.paragraphs.map((p,i)=>{
  const layout=BOARDS[p.chapter].split(' ')[p.paragraph-1];if(!layout)throw Error('Missing authored paragraph '+p.id);
  let partner=p.chapter<3?(layout==='home'?'nhi':layout==='old'?'worker4':layout==='meeting'?'dung':'worker1'):['home','dinner','trip'].includes(layout)?'nhi':['qc','held','receiving','ledger'].includes(layout)?'hoa':['line','training'].includes(layout)?'thu':'dung';
  if(p.chapter===10&&p.paragraph<=7||p.chapter===2&&p.paragraph>=10&&p.paragraph<=13)partner='dung';
  let set=['home','dinner','trip','meeting','old'].includes(layout)?layout: p.chapter===2&&['sample','training'].includes(layout)?'rented':'workshop';
  if(p.chapter===10&&p.paragraph<=7||p.chapter===2&&p.paragraph>=10&&p.paragraph<=13)set='meeting';
  const employees=p.chapter<3||p.chapter===3&&p.paragraph<7?0:p.chapter===3||p.chapter===4&&p.paragraph<6?6:7;
  return {...p,layout,set,partner,employees,night:false,action:['qc','sample','held','receiving'].includes(layout)?'inspect':layout==='phone'?'phone':layout==='line'?'sew':'stand',...overrides[p.id],
   mode:p.chapter<4?'opening':p.chapter===5&&p.paragraph<25?'crisis':p.chapter===4?'busy':'balanced',
   qcAuthority:p.chapter>7||p.chapter===7&&p.paragraph>=16,
   end:Math.min(meta.paragraphs[i+1]?.chapter===p.chapter?meta.paragraphs[i+1].start:meta.chapters[p.chapter-1].end,p.end+2.8)};
 });
 const shots=[];
 for(const ch of meta.chapters){
  shots.push({id:`title-${ch.id}`,chapter:ch.id,start:ch.start,end:storyboard.find(p=>p.chapter===ch.id).start,title:true,layout:'wide'});
  const paras=storyboard.filter(p=>p.chapter===ch.id);
  for(let j=0;j<paras.length;j++){
   const p=paras[j],end=j+1<paras.length?paras[j+1].start:ch.end;
   const n=Math.max(1,Math.ceil((end-p.start)/13));
   for(let k=0;k<n;k++)shots.push({...p,id:`${p.id}-${k}`,start:p.start+(end-p.start)*k/n,end:p.start+(end-p.start)*(k+1)/n,angle:k,detail:k%2===1});
  }
 }
 function at(time){
  if(!Number.isFinite(time))throw Error('Finite film time required');
  const t=Math.min(meta.duration-1/30000,Math.max(0,time));
  const s=shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1),ch=meta.chapters[s.chapter-1];
  const u=smooth((t-s.start)/(s.end-s.start)),target=[...(positions[s.layout]||positions.wide)];
  let offset=s.layout==='wide'?[3,17,31]:s.layout==='vacant'?[2,5,9]:['line','training','sample','qc','held','receiving'].includes(s.layout)?[1.8,4.3,10.7]:['ledger','office'].includes(s.layout)?[1.1,6,9.2]:[1.2,3.7,11.8];
  if(s.detail){offset=offset.map(v=>v*.78);target[1]=2.35}
  if(s.set==='meeting'||s.layout==='old'||s.set==='rented')target.splice(0,3,0,2,-1);
  if(s.set==='rented')offset=[1.4,4.5,12];
  const drift=(u-.5)*.65;let position=target.map((v,i)=>v+offset[i]+(i===0?drift:i===2?-.5*u:0));
  if(s.layout==='vacant'&&s.paragraph===24){position=target.map((v,i)=>v+offset[i]*(1+u*1.25));}
  const night=s.night?1:0;
  return {...s,time:t,progress:u,chapterTitle:ch.title,titleLocal:t-ch.start,night,camera:{position,target},employees:s.employees??(s.chapter<3?0:s.chapter===3?6:7),qcAuthority:s.qcAuthority??s.chapter>7};
 }
 const keyframes=[];
 for(const ch of meta.chapters){
  keyframes.push({time:ch.start+Math.min(1.5,ch.titleDuration/2),id:`title-${ch.id}`,chapter:ch.id});
  const ps=storyboard.filter(p=>p.chapter===ch.id);const chosen=new Set([ch.id===1?5:0,ps.length-1]);
  ps.forEach((p,i)=>{if(p.note||!ps.slice(0,i).some(q=>q.set===p.set)||['held','training','vacant'].includes(p.layout)&&!ps.slice(0,i).some(q=>q.layout===p.layout))chosen.add(i)});
  for(const i of [...chosen].sort((a,b)=>a-b)){if(ch.id===1&&i<5)continue;const p=ps[i];keyframes.push({time:p.start+Math.min(2,(p.end-p.start)/2),id:p.id,chapter:ch.id})}
 }
 return {at,shots,storyboard,keyframes};
}
