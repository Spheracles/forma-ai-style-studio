'use strict';
/*
 * FORMA 2.0：個人化造型控制台 + 各國風格地圖
 * 依賴 countries.js（COUNTRIES、REGIONS、COUNTRY_OUTFITS、countryById）
 * 與 app.js（H、O、C、$、el、show、hairSVG、outfitSVG、setMode、render* 與工作台狀態）。
 * 個人檔案與造型組合只存在這個瀏覽器的 localStorage；稱呼永遠不會送到 AI 服務。
 */
const PROFILE_KEY='forma-profile-v1',PRESET_KEY='forma-presets-v1',MAX_PRESETS=12;
const PF={
 vibe:['極簡','經典','浪漫','街頭','自然','前衛','優雅','運動'],
 occasion:['通勤上班','面試','約會','正式宴會','婚禮賓客','校園','旅行','戶外活動'],
 palette:['黑白灰','大地色','低飽和','海軍藍','高彩度','粉嫩色','寶石色','單色系'],
 fit:['不指定','合身俐落','寬鬆舒適','結構挺版','柔軟垂墜'],
 upkeep:['不指定','5 分鐘內','15 分鐘左右','30 分鐘以上'],
 season:['不指定','春夏','秋冬','全年濕熱','全年溫和','寒冷地區'],
 budget:['不指定','平價實穿','中價質感','精品投資']
};
// u：每日打理程度（1 低、2 中、3 高）；v：適合的風格關鍵字。僅用於推薦排序，不限制任何人選用。
const HAIR_TRAITS={
 '俐落寸頭':{u:1,v:['極簡','運動','前衛']},'高漸層短髮':{u:1,v:['街頭','運動','前衛']},'法式短碎髮':{u:1,v:['自然','經典','極簡']},'精靈短髮':{u:1,v:['前衛','極簡','優雅']},
 '經典側分':{u:2,v:['經典','優雅']},'後梳油頭':{u:3,v:['經典','優雅','前衛']},'韓式兩側推短':{u:2,v:['街頭','極簡']},'法式鮑伯':{u:2,v:['經典','優雅','浪漫']},
 '一刀切短鮑伯':{u:1,v:['極簡','前衛']},'短層次狼尾':{u:2,v:['街頭','前衛']},'中性極簡短髮':{u:1,v:['極簡','自然']},
 '日系中分':{u:2,v:['自然','極簡']},'鎖骨外翹':{u:2,v:['經典','浪漫']},'公主切':{u:3,v:['前衛','優雅']},'空氣瀏海':{u:2,v:['浪漫','自然']},'幕簾瀏海':{u:2,v:['浪漫','自然','經典']},'中長狼尾':{u:2,v:['街頭','前衛']},
 '自然直長髮':{u:1,v:['自然','極簡','經典']},'蝴蝶層次剪':{u:3,v:['浪漫','優雅']},'法式慵懶長髮':{u:2,v:['浪漫','自然','優雅']},'高馬尾':{u:1,v:['運動','經典']},'低髮髻':{u:1,v:['優雅','經典','極簡']},'半束髮':{u:2,v:['浪漫','自然']},'柔順羽毛層次':{u:2,v:['浪漫','優雅']},
 '蓬鬆紋理燙':{u:2,v:['街頭','自然']},'韓式 S 波浪':{u:3,v:['浪漫','優雅']},'復古大波浪':{u:3,v:['優雅','經典','浪漫']},'嬉皮螺旋捲':{u:3,v:['前衛','自然']},'自然緊密捲':{u:2,v:['自然']},'自然 Afro 圓蓬':{u:2,v:['自然','前衛']},'錐形自然捲':{u:1,v:['自然','極簡','運動']},'蓬鬆捲髮鮑伯':{u:2,v:['浪漫','自然']},
 'Box braids 盒式辮':{u:1,v:['街頭','前衛']},'Cornrows 貼頭辮':{u:1,v:['街頭','運動']},'Twists 雙股扭辮':{u:1,v:['自然','街頭']},'Locs 鎖辮':{u:1,v:['自然','前衛']},'法式單辮':{u:2,v:['浪漫','經典']},'雙辮造型':{u:2,v:['運動','浪漫']},'自然捲高髮髻':{u:1,v:['自然','優雅']},'復古濕髮造型':{u:3,v:['前衛','優雅']}
};
const OUTFIT_TRAITS={
 '都會商務':{v:['經典','極簡'],o:['通勤上班','面試']},'商務休閒':{v:['經典','極簡'],o:['通勤上班','約會']},'極簡日常':{v:['極簡','自然'],o:['校園','旅行','通勤上班']},'法式優雅':{v:['優雅','經典','浪漫'],o:['約會','婚禮賓客']},
 '韓系簡約':{v:['極簡','浪漫'],o:['約會','校園']},'日系文青':{v:['自然','極簡'],o:['校園','旅行']},'街頭潮流':{v:['街頭','前衛'],o:['校園','旅行']},'運動休閒':{v:['運動'],o:['戶外活動','旅行']},
 '復古學院':{v:['經典'],o:['校園']},'晚宴正式':{v:['優雅','經典'],o:['正式宴會','婚禮賓客']},'戶外機能':{v:['運動','自然'],o:['戶外活動','旅行']},'工裝復古':{v:['街頭','自然'],o:['旅行','戶外活動']},
 '地中海度假':{v:['自然','浪漫'],o:['旅行']},'典雅東方':{v:['優雅','經典'],o:['正式宴會','婚禮賓客']},'南亞節慶風':{v:['優雅'],o:['婚禮賓客','正式宴會']},'西非當代印花':{v:['前衛','街頭'],o:['婚禮賓客','旅行']},
 '高級單色':{v:['極簡','前衛','優雅'],o:['通勤上班','正式宴會']},'丹寧休閒':{v:['自然','街頭'],o:['旅行','校園']}
};
const MODE_LABEL={hair:'髮型',outfit:'服裝',look:'整體形象'};
let profile=blankProfile(),presets=[],activeCountry='',atlasRegion='全部',atlasCountry='',recCache={hair:[],outfits:[],country:null},storageWarned=false;

/* ---------- 儲存與資料清理 ---------- */
function blankProfile(){return {name:'',vibe:[],occasion:[],palette:[],fit:'不指定',upkeep:'不指定',season:'不指定',budget:'不指定',destination:'',avoid:'',apply:true};}
function readStore(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch{return fallback;}}
function writeStore(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true;}catch{if(!storageWarned){storageWarned=true;notify('這個瀏覽器禁止本機儲存，檔案與組合只在本次開啟期間有效。',true);}return false;}}
function cleanProfile(p){
 const b=blankProfile();if(!p||typeof p!=='object')return b;
 const many=(arr,opts)=>Array.isArray(arr)?[...new Set(arr.filter(x=>opts.includes(x)))]:[];
 const one=(v,opts)=>opts.includes(v)?v:opts[0];
 return {name:String(p.name||'').slice(0,20),vibe:many(p.vibe,PF.vibe),occasion:many(p.occasion,PF.occasion),palette:many(p.palette,PF.palette),
  fit:one(p.fit,PF.fit),upkeep:one(p.upkeep,PF.upkeep),season:one(p.season,PF.season),budget:one(p.budget,PF.budget),
  destination:countryById(p.destination)?p.destination:'',avoid:String(p.avoid||'').slice(0,120),apply:p.apply!==false};
}
function cleanPreset(p){
 if(!p||typeof p!=='object')return null;
 const opts=id=>[...$(id).options].map(o=>o.value);
 const colorOk=C.some(([n])=>n===p.color)||/^自訂 #[0-9a-f]{6}$/i.test(String(p.color||''));
 return {id:String(p.id||Date.now()).slice(0,40),name:String(p.name||'未命名組合').slice(0,24)||'未命名組合',
  mode:['hair','outfit','look'].includes(p.mode)?p.mode:'hair',
  selected:Array.isArray(p.selected)?[...new Set(p.selected.filter(id=>H.some(h=>h.id===id)))].slice(0,4):[],
  color:colorOk?p.color:C[0][0],length:opts('length').includes(p.length)?p.length:'依款式',curl:opts('curl').includes(p.curl)?p.curl:'依款式',
  outfit:[...O,...COUNTRY_OUTFITS].some(o=>o.id===p.outfit)?p.outfit:'o0',note:String(p.note||'').slice(0,500),
  country:countryById(p.country)?p.country:'',date:String(p.date||new Date().toISOString()).slice(0,40)};
}
function saveProfile(){writeStore(PROFILE_KEY,profile);}
function savePresets(){writeStore(PRESET_KEY,presets);}
function hasProfile(){const p=profile;return !!(p.vibe.length||p.occasion.length||p.palette.length||p.fit!=='不指定'||p.upkeep!=='不指定'||p.season!=='不指定'||p.budget!=='不指定'||p.destination||p.avoid.trim());}

/* ---------- 送往 AI 的脈絡（不含稱呼） ---------- */
function profileText(){
 const p=profile,parts=[];
 if(p.vibe.length)parts.push('風格：'+p.vibe.join('、'));
 if(p.occasion.length)parts.push('場合：'+p.occasion.join('、'));
 if(p.palette.length)parts.push('色彩偏好：'+p.palette.join('、'));
 if(p.fit!=='不指定')parts.push('版型：'+p.fit);
 if(p.upkeep!=='不指定')parts.push('每日打理：'+p.upkeep);
 if(p.season!=='不指定')parts.push('季節氣候：'+p.season);
 if(p.budget!=='不指定')parts.push('預算：'+p.budget);
 if(p.avoid.trim())parts.push('避免：'+p.avoid.trim());
 return parts.join('；');
}
function regionText(c){return `${c.name}（${c.en}）｜美學：${c.aesthetic}｜氣候：${c.climate}｜關鍵字：${c.keywords.join('、')}｜場合禮儀：${c.etiquette.join(' ')}`;}
function styleContext(){
 const c=countryById(activeCountry);
 return {country:c?c.id:'',regionName:c?c.name:'',region:c?regionText(c):'',profile:profile.apply&&hasProfile()?profileText():''};
}

/* ---------- 共用 ---------- */
function notify(msg,error=false){
 let t=$('toast');if(!t){t=el('div','toast');t.id='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.append(t);}
 t.textContent=msg;t.classList.toggle('error',error);t.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.classList.remove('show'),3600);
}
function goStudio(target='studio'){const n=$(target);if(n)n.scrollIntoView({behavior:'smooth',block:'start'});}
function refreshStudio(){renderFilters();renderStyles();renderColors();renderOutfits();updateSelection();}
function syncMarks(){
 document.querySelectorAll('[data-hair]').forEach(b=>{const on=selected.includes(b.dataset.hair);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
 document.querySelectorAll('[data-outfit]').forEach(b=>{const on=b.dataset.outfit===outfit;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
}
function toggleHair(id){
 if(busy)return;const h=H.find(x=>x.id===id);if(!h)return;
 if(selected.includes(id)){selected=selected.filter(x=>x!==id);notify(`已從工作台移除「${h.name}」。`);}
 else if(selected.length>=4)return notify('工作台最多選擇 4 款髮型，請先取消一款。',true);
 else{selected.push(id);if(mode==='outfit')setMode('look');notify(`已加入工作台：「${h.name}」（${selected.length} / 4）。`);}
 renderStyles();updateSelection();
}
function pickOutfit(o){
 if(busy)return;if(o.country&&o.country!==activeCountry)setCountry(o.country,true);
 outfit=o.id;if(mode==='hair')setMode(selected.length?'look':'outfit');renderOutfits();updateSelection();
 notify(`已選擇穿搭「${o.name}」，${mode==='look'?'整體形象':'服裝搭配'}模式。`);
}
// 設定工作台的國家風格脈絡；在地穿搭會出現在服裝選單，生成與評分會附上當地氣候、美學與禮儀。
function setCountry(id,quiet=false){
 const c=countryById(id);activeCountry=c?c.id:'';
 const cur=findOutfit(outfit);if(cur.country&&cur.country!==activeCountry)outfit=c?c.outfits[0].id:'o0';
 if(c)atlasCountry=c.id;
 computeRecs();refreshStudio();renderRecs();renderCountryList();renderCountryDetail();
 if(!quiet&&c)notify(`已將 ${c.name} 風格帶入工作台：在地穿搭已加入服裝選單，生成與評分會參考當地氣候與禮儀。`);
}

/* ---------- 工作台上方的脈絡列 ---------- */
function renderContextBar(){
 const bar=$('contextBar');if(!bar)return;bar.replaceChildren();
 const has=hasProfile(),pb=el('button','ctxchip'+(has&&profile.apply?' on':''),!has?'個人檔案：尚未建立':profile.apply?'個人檔案：套用中':'個人檔案：未套用');
 pb.title=has?'點擊切換是否在生成與評分時套用個人檔案':'前往控制台建立風格檔案';
 pb.onclick=()=>{if(!has){$('profileEditor').open=true;goStudio('console');return;}profile.apply=!profile.apply;$('profileApply').checked=profile.apply;saveProfile();renderProfile();notify(profile.apply?'生成與評分將套用個人檔案。':'已暫停套用個人檔案。');};
 const c=countryById(activeCountry),cb=el('button','ctxchip'+(c?' on':''),c?`國家風格：${c.code}・${c.name}`:'國家風格：未指定');
 cb.title=c?'查看此國家的風格與禮儀':'前往各國風格地圖選擇';
 cb.onclick=()=>{if(c)atlasCountry=c.id;renderCountryList();renderCountryDetail();goStudio('atlas');};
 bar.append(pb,cb);
 if(c){const x=el('button','ctxclear','✕');x.title='移除國家風格';x.setAttribute('aria-label','移除國家風格');x.onclick=()=>{if(busy)return;setCountry('');notify('已移除國家風格脈絡。');};bar.append(x);}
 syncMarks();
}

/* ---------- 風格檔案 ---------- */
function buildEditor(){
 for(const [key,id] of [['vibe','pfVibe'],['occasion','pfOccasion'],['palette','pfPalette']]){
  const root=$(id);root.replaceChildren();
  PF[key].forEach(v=>{const b=el('button',null,v);b.type='button';b.dataset.value=v;b.onclick=()=>{const arr=profile[key];profile[key]=arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];profileChanged();};root.append(b);});
 }
 for(const [key,id] of [['fit','pfFit'],['upkeep','pfUpkeep'],['season','pfSeason'],['budget','pfBudget']]){
  const s=$(id);s.replaceChildren(...PF[key].map(v=>new Option(v,v)));s.onchange=()=>{profile[key]=s.value;profileChanged();};
 }
 const d=$('pfDestination');d.replaceChildren(new Option('不指定',''));
 for(const r of REGIONS){const g=document.createElement('optgroup');g.label=r;COUNTRIES.filter(c=>c.region===r).forEach(c=>g.append(new Option(`${c.name} ${c.en}`,c.id)));d.append(g);}
 d.onchange=()=>{profile.destination=d.value;profileChanged();if(d.value)setCountry(d.value);};
 $('pfName').oninput=()=>{profile.name=$('pfName').value.slice(0,20);saveProfile();renderProfile();};
 $('pfAvoid').oninput=()=>{profile.avoid=$('pfAvoid').value.slice(0,120);saveProfile();renderProfile();};
 $('pfSave').onclick=()=>{saveProfile();$('profileEditor').open=false;notify(hasProfile()?'風格檔案已儲存在這個瀏覽器。':'檔案尚未選擇任何偏好。');};
 $('pfReset').onclick=()=>{if(!confirm('確定重設風格檔案？已儲存的造型組合不受影響。'))return;profile=blankProfile();saveProfile();syncEditor();profileChanged();notify('風格檔案已重設。');};
 $('profileApply').onchange=()=>{profile.apply=$('profileApply').checked;saveProfile();renderProfile();};
 $('pfExport').onclick=exportProfile;$('pfImport').onclick=()=>$('pfImportFile').click();
 $('pfImportFile').onchange=e=>{importProfile(e.target.files[0]);e.target.value='';};
}
function syncEditor(){
 for(const [key,id] of [['vibe','pfVibe'],['occasion','pfOccasion'],['palette','pfPalette']])
  $(id).querySelectorAll('button').forEach(b=>{const on=profile[key].includes(b.dataset.value);b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 for(const [key,id] of [['fit','pfFit'],['upkeep','pfUpkeep'],['season','pfSeason'],['budget','pfBudget']])$(id).value=profile[key];
 $('pfDestination').value=profile.destination;$('pfName').value=profile.name;$('pfAvoid').value=profile.avoid;$('profileApply').checked=profile.apply;
}
function profileChanged(){saveProfile();syncEditor();renderProfile();computeRecs();renderRecs();renderFilters();renderStyles();renderCountryList();}
function renderProfile(){
 const has=hasProfile(),p=profile;
 $('greeting').textContent=p.name?`${p.name} 的風格檔案`:'你的風格檔案';
 const h1=$('heroTitle');h1.replaceChildren((p.name?p.name+'，':'')+'找到屬於你的',el('span',null,'造型語言。'));
 const st=$('profileState');st.textContent=!has?'未建立':p.apply?'套用中':'已暫停';st.classList.toggle('on',has&&p.apply);
 const root=$('profileSummary');root.replaceChildren();
 if(!has){root.append(el('p','muted','還沒有風格檔案。選擇幾個風格關鍵字與常見場合，控制台就會為你推薦髮型與穿搭。'));return renderContextBar();}
 const row=(label,values)=>{if(!values.length)return;const r=el('div','sumrow');r.append(el('span','sumlabel',label));const v=el('div','sumvals');values.forEach(x=>v.append(el('span','pill',x)));r.append(v);root.append(r);};
 row('風格',p.vibe);row('場合',p.occasion);row('色彩',p.palette);
 row('偏好',[p.fit,p.upkeep&&p.upkeep!=='不指定'?'打理 '+p.upkeep:'不指定',p.season,p.budget].filter(x=>x&&x!=='不指定'));
 const c=countryById(p.destination);if(c)row('目的地',[`${c.code}・${c.name}`]);
 if(p.avoid.trim())row('避免',[p.avoid.trim()]);
 renderContextBar();
}

/* ---------- 推薦 ---------- */
function computeRecs(){
 const p=profile,c=countryById(activeCountry)||countryById(p.destination);
 const up={'5 分鐘內':1,'15 分鐘左右':2,'30 分鐘以上':3}[p.upkeep];
 let curly=false;try{curly=/捲|卷|波浪|coil|curl/i.test(getObs().texture||'');}catch{}
 const hair=H.map((h,i)=>{
  const t=HAIR_TRAITS[h.name]||{u:2,v:[]};let s=0;const why=[];
  const vm=t.v.filter(v=>p.vibe.includes(v));if(vm.length){s+=2*vm.length;why.push(vm.join('・'));}
  if(up===1){if(t.u===1){s+=2;why.push('好打理');}else if(t.u===3)s-=2;}
  else if(up===2){if(t.u<=2)s+=1;else s-=1;}
  else if(up===3&&t.u===3){s+=1;why.push('造型變化多');}
  if(c&&c.hair.includes(h.name)){s+=2;why.push(c.name+'靈感');}
  // 髮質只作為已有檔案時的加分參考，依可見髮絲紋理而非任何人口特徵。
  if(curly&&hasProfile()&&h.cat==='波浪與捲髮'){s+=1;why.push('貼近現有髮質');}
  return {h,s,why,i};
 }).filter(x=>x.s>0&&x.why.length).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,4);
 const pool=[...(c?c.outfits:[]),...O];
 const outfits=pool.map((o,i)=>{
  const t=o.country?{v:o.v,o:o.occ}:(OUTFIT_TRAITS[o.name]||{v:[],o:[]});let s=0;const why=[];
  const vm=t.v.filter(v=>p.vibe.includes(v));if(vm.length){s+=2*vm.length;why.push(vm.join('・'));}
  const om=t.o.filter(v=>p.occasion.includes(v));if(om.length){s+=2*om.length;why.push(om.join('・'));}
  if(o.country){s+=2;why.push(c.name+'在地');}
  if(['秋冬','寒冷地區'].includes(p.season)&&['coat','suit'].includes(o.shape)){s+=1;why.push('季節合宜');}
  if(['春夏','全年濕熱'].includes(p.season)&&['shirt','tee','tunic'].includes(o.shape)){s+=1;why.push('透氣合宜');}
  if(['合身俐落','結構挺版'].includes(p.fit)&&o.shape==='suit')s+=1;
  if(['寬鬆舒適','柔軟垂墜'].includes(p.fit)&&['shirt','tunic','wrap','tee'].includes(o.shape))s+=1;
  return {o,s,why,i};
 }).filter(x=>x.s>0&&x.why.length).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,3);
 recCache={hair,outfits,country:c};
}
function recommendedHairIds(){return recCache.hair.map(x=>x.h.id);}
function renderRecs(){
 const root=$('recs');root.replaceChildren();const {hair,outfits,country}=recCache;
 const basis=[];if(hasProfile())basis.push('依檔案');if(country)basis.push(country.name);$('recBasis').textContent=basis.join('・');
 $('applyRecs').disabled=!hair.length&&!outfits.length;
 if(!hair.length&&!outfits.length){root.append(el('p','muted','建立風格檔案或在風格地圖選擇國家後，這裡會出現推薦。'));return syncMarks();}
 if(hair.length){root.append(el('div','fieldlabel','髮型'));const g=el('div','recgrid');
  hair.forEach(({h,why})=>{const b=el('button','reccardbtn');b.type='button';b.dataset.hair=h.id;b.innerHTML=hairSVG(h.shape);const t=el('div','rectext');t.append(el('b',null,h.name),el('small',null,why.join('｜')));b.append(t);b.title='加入或移出工作台';b.onclick=()=>toggleHair(h.id);g.append(b);});root.append(g);}
 if(outfits.length){root.append(el('div','fieldlabel','穿搭'));const g=el('div','recgrid outfits');
  outfits.forEach(({o,why})=>{const b=el('button','reccardbtn');b.type='button';b.dataset.outfit=o.id;b.innerHTML=outfitSVG(o.shape);const t=el('div','rectext');t.append(el('b',null,o.name),el('small',null,why.join('｜')));b.append(t);b.title=o.desc;b.onclick=()=>pickOutfit(o);g.append(b);});root.append(g);}
 syncMarks();
}
function applyRecs(){
 if(busy)return;const {hair,outfits}=recCache;if(!hair.length&&!outfits.length)return;
 const hs=hair.slice(0,2).map(x=>x.h.id),o=outfits[0]?.o;
 if(hs.length)selected=hs;
 if(o){if(o.country&&o.country!==activeCountry)setCountry(o.country,true);outfit=o.id;}
 setMode(hs.length&&o?'look':hs.length?'hair':'outfit');refreshStudio();goStudio();
 const n=mode==='outfit'?1:selected.length;
 notify(`已套用推薦組合：${hs.length?`髮型 ${hs.length} 款`:''}${hs.length&&o?'＋':''}${o?`穿搭「${o.name}」`:''}（${MODE_LABEL[mode]}模式，將生成 ${n} 張）。`);
}

/* ---------- 造型 DNA ---------- */
function renderDNA(entries){
 const root=$('dna');if(!root)return;root.replaceChildren();
 if(entries===null){root.append(el('p','muted','此瀏覽器不支援或禁止本機紀錄，無法分析造型 DNA。'));return;}
 const items=entries||[],scored=items.filter(e=>Number.isFinite(e.item?.score?.score));
 const avg=scored.length?Math.round(scored.reduce((a,e)=>a+e.item.score.score,0)/scored.length):null;
 const countries=[...new Set(items.map(e=>e.item?.settings?.country).filter(countryById))];
 const stats=el('div','stats');
 [['已存造型',items.length],['已評分',scored.length],['平均適合度',avg===null?'—':avg],['探索國家',countries.length]].forEach(([k,v])=>{const s=el('div','stat');s.append(el('b',null,String(v)),el('span',null,k));stats.append(s);});
 root.append(stats);
 if(!items.length){root.append(el('p','muted','在工作台儲存造型後，這裡會整理你最常嘗試的髮型類別、髮色與國家風格。'));return;}
 const cats={};items.forEach(e=>{const h=hairByName(e.item?.settings?.style);if(h)cats[h.cat]=(cats[h.cat]||0)+1;});
 const top=Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,5);
 if(top.length){root.append(el('div','fieldlabel','最常嘗試的髮型類別'));const bars=el('div','bars');const max=top[0][1];
  top.forEach(([cat,n])=>{const r=el('div','barrow');r.title=`${cat}：${n} 筆`;const track=el('div','bartrack'),fill=el('div','barfill');fill.style.width=Math.max(6,n/max*100)+'%';track.append(fill);r.append(el('span','barlabel',cat),track,el('span','barval',String(n)));bars.append(r);});root.append(bars);}
 const colors={};items.forEach(e=>{const s=e.item?.settings;if(s&&s.mode!=='outfit'&&s.color)colors[s.color]=(colors[s.color]||0)+1;});
 const topC=Object.entries(colors).sort((a,b)=>b[1]-a[1]).slice(0,3);
 if(topC.length){root.append(el('div','fieldlabel','常用髮色'));const row=el('div','colorrow');
  topC.forEach(([name,n])=>{const sw=el('span','dot');const known=C.find(([k])=>k===name);sw.style.background=known?known[1]:(name.match(/#[0-9a-f]{6}/i)||['#999'])[0];const t=el('span','pill');t.append(sw,document.createTextNode(`${name} × ${n}`));row.append(t);});root.append(row);}
 const modes={hair:0,outfit:0,look:0};items.forEach(e=>{const m=e.item?.settings?.mode;if(m in modes)modes[m]++;});
 root.append(el('p','tiny',`模式分布：髮型 ${modes.hair}・服裝 ${modes.outfit}・整體 ${modes.look}`+(countries.length?`｜國家：${countries.map(id=>countryById(id).name).join('、')}`:'')));
 if(scored.length){const best=scored.reduce((a,b)=>b.item.score.score>a.item.score.score?b:a);const card=el('div','bestlook');const im=el('img');im.src=best.item.image;im.alt=best.item.name;const t=el('div');t.append(el('span','muted','最高適合度'),el('b',null,best.item.name),el('strong',null,`${best.item.score.score} / 100`));card.append(im,t);root.append(card);}
}

/* ---------- 造型組合 ---------- */
function renderPresets(){
 const root=$('presetList');root.replaceChildren();$('presetCount').textContent=`${presets.length} / ${MAX_PRESETS}`;
 if(!presets.length){root.append(el('p','muted','尚未儲存組合。'));return;}
 presets.forEach(p=>{
  const item=el('div','presetitem'),info=el('div','presetinfo'),o=findOutfit(p.outfit),c=countryById(p.country);
  const hairs=p.selected.map(id=>H.find(h=>h.id===id)?.name).filter(Boolean);
  const meta=[MODE_LABEL[p.mode]];if(p.mode!=='outfit')meta.push(hairs.length?hairs.join('、'):'未選髮型',p.color);if(p.mode!=='hair')meta.push(o.name);if(c)meta.push(`${c.code}・${c.name}`);
  info.append(el('b',null,p.name),el('small',null,meta.join('｜')));
  const use=el('button',null,'套用'),del=el('button','danger','刪除');
  use.onclick=()=>applyPreset(p);del.onclick=()=>{if(!confirm(`確定刪除組合「${p.name}」？`))return;presets=presets.filter(x=>x.id!==p.id);savePresets();renderPresets();};
  item.append(info,use,del);root.append(item);
 });
}
function savePreset(){
 if(presets.length>=MAX_PRESETS)return notify(`最多儲存 ${MAX_PRESETS} 組，請先刪除一組。`,true);
 const name=$('presetName').value.trim()||`組合 ${presets.length+1}`;
 const p=cleanPreset({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),name,mode,selected:[...selected],color,length:$('length').value,curl:$('curl').value,outfit,note:$('note').value,country:activeCountry,date:new Date().toISOString()});
 presets.unshift(p);savePresets();renderPresets();$('presetName').value='';notify(`已儲存組合「${p.name}」。`);
}
function applyPreset(p){
 if(busy)return;selected=[...p.selected];color=p.color;$('length').value=p.length;$('curl').value=p.curl;$('note').value=p.note;
 activeCountry=countryById(p.country)?p.country:'';outfit=p.outfit;if(activeCountry)atlasCountry=activeCountry;
 setMode(p.mode);computeRecs();refreshStudio();renderRecs();renderCountryList();renderCountryDetail();goStudio();
 notify(`已套用組合「${p.name}」。`);
}

/* ---------- 匯出／匯入 ---------- */
function exportProfile(){
 const blob=new Blob([JSON.stringify({app:'FORMA',version:2,exported:new Date().toISOString(),profile,presets},null,2)],{type:'application/json'});
 const a=el('a');a.href=URL.createObjectURL(blob);a.download='FORMA-style-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 notify('已匯出風格檔案與造型組合（不含照片）。');
}
async function importProfile(file){
 if(!file)return;if(file.size>200*1024)return notify('檔案過大，請選擇 FORMA 匯出的 JSON。',true);
 try{const data=JSON.parse(await file.text());if(!data||data.app!=='FORMA')throw Error();
  if(!confirm('匯入會取代目前的風格檔案與造型組合，確定繼續？'))return;
  profile=cleanProfile(data.profile);presets=(Array.isArray(data.presets)?data.presets:[]).map(cleanPreset).filter(Boolean).slice(0,MAX_PRESETS);
  saveProfile();savePresets();syncEditor();if(profile.destination&&!activeCountry)activeCountry=profile.destination;
  profileChanged();renderPresets();refreshStudio();renderCountryDetail();notify('已匯入風格檔案與造型組合。');
 }catch{notify('無法讀取：請選擇 FORMA 匯出的 JSON 檔案。',true);}
}

/* ---------- 各國風格地圖 ---------- */
function renderAtlas(){renderRegionChips();renderCountryList();renderCountryDetail();}
function renderRegionChips(){
 const root=$('regionChips');root.replaceChildren();
 ['全部',...REGIONS].forEach(r=>{const n=r==='全部'?COUNTRIES.length:COUNTRIES.filter(c=>c.region===r).length;const b=el('button',r===atlasRegion?'active':'',`${r} ${n}`);b.onclick=()=>{atlasRegion=r;renderRegionChips();renderCountryList();};root.append(b);});
}
function paletteDots(c){const d=el('div','dots');c.palette.forEach(([hex,name])=>{const s=el('span','dot');s.style.background=hex;s.title=name;d.append(s);});return d;}
function renderCountryList(){
 const root=$('countryList');if(!root)return;root.replaceChildren();
 COUNTRIES.filter(c=>atlasRegion==='全部'||c.region===atlasRegion).forEach(c=>{
  const b=el('button','countrycard'+(c.id===atlasCountry?' selected':''));b.setAttribute('aria-pressed',String(c.id===atlasCountry));
  const head=el('div','cchead');head.append(el('span','badge',c.code));const nm=el('div','ccname');nm.append(el('b',null,c.name),el('small',null,c.en));head.append(nm);
  const tags=el('div','cctags');if(profile.destination===c.id)tags.append(el('span','pill small','目的地'));if(activeCountry===c.id)tags.append(el('span','pill small on','套用中'));head.append(tags);
  b.append(head,el('div','ccclimate',c.climate.split('・')[0]+'・'+c.keywords.slice(0,2).join('、')),paletteDots(c));
  b.onclick=()=>{atlasCountry=c.id;renderCountryList();renderCountryDetail();if(matchMedia('(max-width:900px)').matches)$('countryDetail').scrollIntoView({behavior:'smooth',block:'start'});};
  root.append(b);
 });
}
function renderCountryDetail(){
 const root=$('countryDetail');if(!root)return;root.replaceChildren();
 const c=countryById(atlasCountry)||COUNTRIES[0];atlasCountry=c.id;
 const head=el('div','cdhead');head.append(el('span','badge big',c.code));const t=el('div');const h3=el('h3',null,c.name+' ');h3.append(el('small',null,c.en));t.append(h3,el('div','muted',`${c.region}・${c.climate}`));head.append(t);
 root.append(head,el('p','aesthetic',c.aesthetic));
 const kw=el('div','chips static');c.keywords.forEach(k=>kw.append(el('span','pill',k)));root.append(kw);
 root.append(el('div','fieldlabel','在地色票'));const pal=el('div','palette');c.palette.forEach(([hex,name])=>{const s=el('div','pchip');const sw=el('span','pswatch');sw.style.background=hex;s.append(sw,el('span',null,name));pal.append(s);});root.append(pal);
 const hh=el('div','fieldlabel row');hh.append(el('span',null,'髮型靈感'));const useHair=el('button','mini','套用這 3 款到工作台');hh.append(useHair);root.append(hh);
 const hg=el('div','minigrid');const hairs=c.hair.map(hairByName).filter(Boolean);
 hairs.forEach(h=>{const b=el('button','minicard');b.type='button';b.dataset.hair=h.id;b.innerHTML=hairSVG(h.shape);b.append(el('span',null,h.name));b.title='加入或移出工作台';b.onclick=()=>toggleHair(h.id);hg.append(b);});root.append(hg);
 useHair.onclick=()=>{if(busy)return;selected=hairs.map(h=>h.id).slice(0,4);if(activeCountry!==c.id)setCountry(c.id,true);if(mode==='outfit')setMode('look');filter='local';refreshStudio();goStudio();notify(`已套用 ${c.name} 髮型靈感 ${selected.length} 款。`);};
 root.append(el('div','fieldlabel','在地穿搭'));const ol=el('div','outfitrows');
 c.outfits.forEach(o=>{const r=el('div','outfitrow');const pic=el('button','ofpic');pic.type='button';pic.dataset.outfit=o.id;pic.innerHTML=outfitSVG(o.shape);pic.title='選擇此穿搭';pic.onclick=()=>pickOutfit(o);
  const info=el('div','ofinfo');const nm=el('div','ofname');nm.append(el('b',null,o.name),el('span','pill small',o.tag));info.append(nm,el('p',null,o.desc));
  const go=el('button','mini','試穿');go.onclick=()=>{pickOutfit(o);goStudio();};r.append(pic,info,go);ol.append(r);});
 root.append(ol);
 root.append(el('div','fieldlabel','場合與禮儀'));const ul=el('ul','etiquette');c.etiquette.forEach(x=>ul.append(el('li',null,x)));root.append(ul);
 const actions=el('div','twobtn');const apply=el('button','primary',activeCountry===c.id?`${c.name}風格套用中・前往工作台`:`在工作台套用${c.name}風格`);
 apply.onclick=()=>{if(busy)return;if(activeCountry!==c.id)setCountry(c.id);goStudio();};
 const dest=el('button',null,profile.destination===c.id?'已是我的目的地':'設為我的目的地');dest.disabled=profile.destination===c.id;
 dest.onclick=()=>{profile.destination=c.id;profileChanged();renderCountryDetail();notify(`已將 ${c.name} 設為目的地，推薦會優先參考當地風格。`);};
 actions.append(apply,dest);root.append(actions);
 syncMarks();
}

/* ---------- 啟動（由 app.js 的 boot() 呼叫） ---------- */
function initPersonal(){
 profile=cleanProfile(readStore(PROFILE_KEY,null));
 const raw=readStore(PRESET_KEY,[]);presets=(Array.isArray(raw)?raw:[]).map(cleanPreset).filter(Boolean).slice(0,MAX_PRESETS);
 activeCountry=profile.destination||'';atlasCountry=activeCountry||COUNTRIES[0].id;
 if(activeCountry){const c=countryById(activeCountry);outfit=c.outfits[0].id;}
 buildEditor();syncEditor();$('profileEditor').open=!hasProfile();
 computeRecs();renderProfile();renderRecs();renderPresets();renderAtlas();
 $('applyRecs').onclick=applyRecs;$('savePreset').onclick=savePreset;$('presetName').onkeydown=e=>{if(e.key==='Enter')savePreset();};
 // 自動辨識完成或人工校正後（工作台會更新訊息列），依新的髮質觀察重新排序推薦。
 new MutationObserver(()=>{const before=recommendedHairIds().join();computeRecs();renderRecs();if(recommendedHairIds().join()!==before){renderFilters();if(filter==='rec')renderStyles();}}).observe($('message'),{childList:true,characterData:true,subtree:true});
}
