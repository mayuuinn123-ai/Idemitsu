const SAMPLE_S=[];const SAMPLE_P="";
const $=id=>document.getElementById(id),p2=n=>String(n).padStart(2,'0');
const T0=new Date();T0.setHours(0,0,0,0);
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const isD=s=>/^\d{4}-\d\d-\d\d$/.test(s||''),toD=s=>new Date(s+'T00:00:00');
const fd=s=>isD(s)?(+s.slice(5,7))+'/'+(+s.slice(8)):(s||'—');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nv=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function nd(v){if(v==null||v==='')return null;
 if(v instanceof Date){return v.getFullYear()<2000?null:iso(new Date(v.getTime()+432e5))}
 const s=String(v).trim(),m=s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
 if(m)return +m[1]<2000?null:m[1]+'-'+p2(m[2])+'-'+p2(m[3]);return s||null}
const num=v=>{if(typeof v==='number')return v;const m=String(v??'').match(/\d+(?!.*\d)/);return m?+m[0]:null};
function parseSales(sheets){const out=[];
 for(const [name,M] of sheets){const h=M.findIndex(r=>r&&r.some(c=>String(c).trim()==='BOOKING #'));if(h<0)continue;
  const b=M[h].findIndex(c=>String(c).trim()==='BOOKING #');
  for(let i=h+1;i<M.length;i++){const r=M[i]||[],g=k=>r[b+k],raw=g(0);
   if(raw==null||String(raw).trim()==='')continue;
   const bk=new Set(String(raw).split(/[\/,\s]+/).filter(x=>x.length>=6)),x=g(18);
   if(typeof x==='string'&&/^[A-Z]{4,}\d/.test(x.trim()))bk.add(x.trim());
   const eta=nd(g(4)),tky=nd(g(16));
   out.push({sh:name,bk:[...bk],raw:String(raw).trim(),line:g(-3),vs:((g(-2)||'')+' '+(g(-1)||'')).trim(),cyo:nd(g(1)),cyc:nd(g(2)),etd:nd(g(3)),eta2:isD(tky)?tky:eta,
    cn:num(g(17))??num(g(5)),ts:g(12),tse:nd(g(13)),tsv:g(14),tsd:nd(g(15)),wk:r[2],shpr:g(8)})}}
 return out}
function csv(t){const R=[];let r=[],c='',q=false;
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
  else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}
  else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=ch}
 if(c!==''||r.length){r.push(c);R.push(r)}return R}
function parseProc(t){const R=csv(t.replace(/^\uFEFF/,'')),H=R[0]||[],ix=n=>H.findIndex(h=>h.startsWith(n));
 const c={etd:ix('ETD 積地港'),eta:ix('ETA 揚地港'),vs:ix('船名'),tsv:ix('積替船名'),bl:ix('マスターB/L'),cn:ix('コンテナ数'),mt:ix('販売数量'),line:ix('船会社'),note:ix('阪和内の備考'),arr:ix('揚地港到着日')};
 return R.slice(1).filter(r=>(r[c.bl]||'').trim()||(r[c.etd]||'').trim()).map(r=>({raw:(r[c.bl]||'').trim(),bk:(r[c.bl]||'').split(/[\/,\s]+/).filter(x=>x.length>=6),
  etd:nd(r[c.etd]),eta:nd(r[c.arr])||nd(r[c.eta]),vs:(r[c.vs]||'').trim(),tsv:(r[c.tsv]||'').trim(),cn:num(r[c.cn]),mt:num(r[c.mt]),line:r[c.line],lot:(r[c.note]||'').split(' ')[0]}))}
let S=parseSales(SAMPLE_S),P=parseProc(SAMPLE_P),rows=[],flt='all';
function build(){const cnt=P.map(()=>0),R=[];
 S.forEach(s=>{const i=P.findIndex(p=>p.bk.some(t=>s.bk.includes(t)));R.push({s,p:i>=0?P[i]:null,pi:i});if(i>=0)cnt[i]++});
 P.forEach((p,i)=>{if(!cnt[i])R.push({s:null,p,pi:i})});
 R.forEach(o=>{const {s,p}=o;o.d=[];
  o.etd=p&&isD(p.etd)?p.etd:(s&&isD(s.etd)?s.etd:null);
  o.eta=p&&isD(p.eta)?p.eta:(s?s.eta2:null);o.eta=isD(o.eta)?o.eta:null;
  if(s&&p){const dd=(a,b)=>Math.round((toD(b)-toD(a))/864e5);
   if(isD(s.etd)&&isD(p.etd)&&s.etd!==p.etd)o.d.push('ETD'),o.bE=dd(s.etd,p.etd);
   const a=s.eta2,b=p.eta;
   if(isD(a)&&isD(b)){if(a!==b)o.d.push('ETA'),o.bA=dd(a,b)}else if(isD(a)!==isD(b))o.d.push('ETA'),o.bA='未確定';
   if(nv(s.vs)&&nv(p.vs)&&nv(s.vs)!==nv(p.vs))o.d.push('本船');
   if(cnt[o.pi]===1&&s.cn!=null&&p.cn!=null&&s.cn!==p.cn)o.d.push('数量')}
  o.st=s&&p?(o.d.length?'bad':'ok'):(s?'nop':'nos');
  o.sh=!!o.etd&&toD(o.etd)<=T0});
 R.sort((a,b)=>(a.etd||'9').localeCompare(b.etd||'9'));rows=R;render()}
const pr=(a,b,bad)=>`<div class="${bad?'d':''}"><span class="mut">営</span> ${a}</div><div class="${bad?'d':''}"><span class="mut">仕</span> <b>${b}</b></div>`;
function prog(o){if(!o.sh)return'<span class="mut">—</span>';const s=o.s||{},hasTs=s.tse||s.tsd||s.ts;
 const stg=[['積地出港',o.etd]];if(hasTs){stg.push(['T/S着'+(s.ts?'('+s.ts+')':''),s.tse],['T/S発',s.tsd])}stg.push(['徳山着',o.eta]);
 const dn=d=>isD(d)&&toD(d)<=T0,L=stg.length;let t;
 if(dn(o.eta))t='到着済';else if(hasTs&&dn(s.tsd))t='T/S出港済 → 徳山へ航行中';else if(hasTs&&dn(s.tse))t='T/Sで積替待ち';
 else t=hasTs?'積地出港済 → T/S'+(s.ts?'（'+esc(s.ts)+'）':'')+'へ航行中':'積地出港済 → 徳山へ航行中';
 return `<div class="stp">${stg.map(x=>`<div class="st ${dn(x[1])?'dn':''}">${esc(x[0])}<br>${fd(x[1])}</div>`).join('')}</div><div class="sm"><b>${t}</b>${s.tsv?' ／ T/S船 '+esc(s.tsv):''}</div>`}
function render(){const ym=$('mon').value,cur=rows.filter(o=>o.etd&&o.etd.slice(0,7)===ym);
 const sum=a=>a.reduce((x,o)=>x+(((o.p&&o.p.cn)??(o.s&&o.s.cn))||0),0),sh=cur.filter(o=>o.sh),ns=cur.filter(o=>!o.sh),bd=cur.filter(o=>o.st==='bad'),un=cur.filter(o=>o.st==='nop'||o.st==='nos');
 $('kp').innerHTML=[['当月 出荷予定',cur,''],['出荷済',sh,'ok'],['未出荷',ns,''],['不一致',bd,bd.length?'bad':''],['未照合（片側のみ）',un,un.length?'wn':'']].map(k=>`<div class="k ${k[2]}"><span>${k[0]}</span><b>${k[1].length}件</b><span>コンテナ ${sum(k[1])}本</span></div>`).join('');
 $('ch').innerHTML=[['all','すべて'],['sh','出荷済'],['ns','未出荷'],['bad','不一致のみ'],['un','未照合のみ']].map(c=>`<button class="${flt===c[0]?'on':''}" data-f="${c[0]}">${c[1]}</button>`).join(' ');
 const L=cur.filter(o=>flt==='all'||(flt==='sh'&&o.sh)||(flt==='ns'&&!o.sh)||(flt==='bad'&&o.st==='bad')||(flt==='un'&&(o.st==='nop'||o.st==='nos')));
 $('tb').innerHTML=L.map(o=>{const s=o.s,p=o.p,has=k=>o.d.includes(k);
  const tag={ok:'<span class="tag t-ok">一致</span>',bad:'<span class="tag t-bad">不一致</span>',nop:'<span class="tag t-gr">仕入れ側に無し</span>',nos:'<span class="tag t-wn">営業側に無し</span>'}[o.st];
  const why=o.d.map(k=>k==='ETD'?'ETD '+(o.bE>0?'+':'')+o.bE+'日':k==='ETA'?'ETA '+(typeof o.bA==='number'?(o.bA>0?'+':'')+o.bA+'日':'片方未確定'):k).join('／');
  return `<tr class="${o.st==='bad'?'mm':''}"><td>${tag}<div class="sm d">${esc(why)}</div></td>
  <td><b>${esc((s&&s.raw)||(p&&p.raw))}</b><div class="sm">${esc((s&&s.line)||(p&&p.line)||'')} ${s?esc(s.wk||'')+' '+esc(s.sh):''} ${p&&p.lot?esc(p.lot):''}</div></td>
  <td>${s?fd(s.cyo)+'〜'+fd(s.cyc):'—'}</td>
  <td>${pr(s?s.cn??'—':'—',p?p.cn??'—':'—',has('数量'))}${p&&p.mt?'<div class="sm">'+p.mt+'MT</div>':''}</td>
  <td>${pr(s?fd(s.etd):'—',p?fd(p.etd):'—',has('ETD'))}</td><td>${pr(s?fd(s.eta2):'—',p?fd(p.eta):'—',has('ETA'))}</td>
  <td>${pr(s?esc(s.vs||'—'):'—',p?esc(p.vs||'—'):'—',has('本船'))}</td>
  <td><span class="tag ${o.sh?'t-ac':'t-gr'}">${o.sh?'出荷済':'未出荷'}</span></td><td>${prog(o)}</td></tr>`}).join('')||'<tr><td colspan="9" class="mut">該当データなし</td></tr>'}
async function txt(f){const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('shift_jis').decode(b)}}
$('fs').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const wb=XLSX.read(await f.arrayBuffer(),{cellDates:true});
 S=parseSales(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null})]));info('ms',f.name,S.length);build()}catch(x){alert('営業ファイルを読み込めませんでした：'+x.message)}};
$('fp').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{P=parseProc(await txt(f));info('mp',f.name,P.length);build()}catch(x){alert('仕入れファイルを読み込めませんでした：'+x.message)}};
const info=(id,n,c)=>$(id).textContent=n+'：'+c+'件を読み込み';
$('ch').onclick=e=>{if(e.target.dataset.f){flt=e.target.dataset.f;render()}};$('mon').onchange=render;
$('today').textContent=iso(T0);$('mon').value=iso(T0).slice(0,7);
$('ms').textContent='未読み込み：営業ステータスレポート（.xlsx）を選択してください';$('mp').textContent='未読み込み：仕入れCSVを選択してください';build();
