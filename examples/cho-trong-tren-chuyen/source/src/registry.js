// Film-specific design definitions; upstream Papercraft is kept unchanged.
function freeze(v){Object.values(v).forEach(x=>{if(x&&typeof x==='object')freeze(x)});return Object.freeze(v)}
export const VERSION='0.1.0';
export const PALETTE=freeze({floor:'#c4c7bd',grout:'#a9afa4',wall:'#dfdfce',cream:'#eee6ce',ink:'#343c3d',navy:'#405968',jade:'#618783',leaf:'#7f8d70',red:'#ae6550',skin:'#d6a07d',shadow:'#63746f',kraft:'#b89b73',wood:'#9a7b57'});
export const CHARACTERS=freeze({
 lien:{name:'Liên',role:'Chủ xưởng · 34 tuổi khi mở xưởng',shirt:'#405968',accent:'#b9c4b3',trousers:'#474d4c',skin:'#d6a07d',hair:'low-bun',height:3.8,face:.47,apron:false},
 thu:{name:'Thu',role:'Thợ may · nhanh, thẳng thắn',shirt:'#ae6550',accent:'#e0b79a',trousers:'#4e5353',skin:'#dca685',hair:'crop',height:3.67,face:.5,apron:false},
 hoa:{name:'Hòa',role:'Kiểm hàng · hoàn thiện',shirt:'#7b8a70',accent:'#d4d9bc',trousers:'#4e5d5b',skin:'#cb9776',hair:'bob',height:3.72,face:.49,apron:true,glasses:true},
 dung:{name:'Dũng',role:'Đầu mối giao hàng',shirt:'#9b8062',accent:'#dbc6a3',trousers:'#425464',skin:'#cd9877',hair:'side-part',height:4.02,face:.48,apron:false},
 nhi:{name:'Nhi',role:'Bạn của Liên',shirt:'#876b81',accent:'#e2c9c9',trousers:'#565363',skin:'#dda887',hair:'ponytail',height:3.82,face:.45,apron:false},
 worker1:{name:'Thợ nền 01',role:'Thợ may',shirt:'#a58b67',accent:'#d7c5a6',trousers:'#545d58',skin:'#d7a483',hair:'crop',height:3.75},
 worker2:{name:'Thợ nền 02',role:'Thợ may',shirt:'#7a8f9a',accent:'#c9d4cc',trousers:'#56605b',skin:'#d09b7c',hair:'bob',height:3.6},
 worker3:{name:'Thợ nền 03',role:'Thợ may',shirt:'#a0807a',accent:'#d8c2ae',trousers:'#4e5c63',skin:'#dba580',hair:'low-bun',height:3.7},
 worker4:{name:'Thợ nền 04',role:'Thợ may',shirt:'#747b61',accent:'#c7c6aa',trousers:'#5a5860',skin:'#c58f6c',hair:'side-part',height:3.9},
 worker5:{name:'Thợ nền 05',role:'Người thứ bảy',shirt:'#658785',accent:'#c3cbbc',trousers:'#555e65',skin:'#d3a07f',hair:'crop',height:3.8}
});
export const PRINCIPALS=freeze(['lien','thu','hoa','dung','nhi']);
export const POSES=freeze(['stand','sew','inspect','carry','phone','point']);
export const MODES=freeze(['opening','busy','crisis','balanced']);
export const STATIONS=freeze(Array.from({length:10},(_,i)=>({id:`station-${String(i+1).padStart(2,'0')}`,x:-10+(i%5)*4.1,z:-1.2+Math.floor(i/5)*5.9,type:i>=8?'overlock':'lockstitch'})));
export const ZONES=freeze([{id:'receiving',name:'Nhận hàng',position:[-14,0,5.4]},{id:'line',name:'Chuyền may',position:[-1.8,0,1.6]},{id:'qc',name:'Kiểm & hoàn thiện',position:[12.3,0,3.2]},{id:'sample',name:'Làm mẫu',position:[8.4,0,-5.7]},{id:'office',name:'Lịch & chứng từ',position:[-8.6,0,-6.5]}]);
export function registry(){const m=new Map();return {add(id,v){if(typeof id!=='string'||!id)throw Error('Asset ID required');if(m.has(id))throw Error(`Duplicate asset: ${id}`);m.set(id,v);return v},get(id){if(!m.has(id))throw Error(`Unknown asset: ${id}`);return m.get(id)},entries:()=>[...m.entries()]}}
