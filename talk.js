// 「日本語で話す」：日本語を音声か文字で入力 → 翻訳 → 読みと発音練習（韓国語版・台湾華語版で共通）
const TALK=(()=>{
const zhMode=KEY.startsWith('taiwan'),TL=zhMode?'zh-TW':'ko',NAME=zhMode?'台湾華語':'韓国語';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
// 翻訳：MyMemory（キー不要・無料、1日の利用上限あり）
async function tr(q,pair){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),10000);
 try{const r=await(await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(q)+'&langpair='+pair,{signal:ac.signal})).json();
  const t=r.responseData&&r.responseData.translatedText;if(+r.responseStatus!==200||!t||/MYMEMORY WARNING/i.test(t))throw 0;
  const e=document.createElement('textarea');e.innerHTML=t;return e.value}finally{clearTimeout(tm)}}
// ハングル → カタカナ（主な発音変化を反映した目安）
function koKana(text){
 const C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',J=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
 const a=[...text].map(ch=>{const n=ch.charCodeAt(0)-44032;return n<0||n>11171?{x:ch}:{c:C[n/588|0],v:n%588/28|0,f:J[n%28].trim()}});
 const split={'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'};
 const one={'ㄲ':'ㄱ','ㄳ':'ㄱ','ㅋ':'ㄱ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ','ㅍ':'ㅂ','ㅄ':'ㅂ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㄺ':'ㄱ','ㄻ':'ㅁ','ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㄿ':'ㅂ','ㅀ':'ㄹ'};
 const asp={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ'},ten={'ㄱ':'ㄲ','ㄷ':'ㄸ','ㅂ':'ㅃ','ㅅ':'ㅆ','ㅈ':'ㅉ'};
 a.forEach((s,i)=>{const t=a[i+1];if(!s.f)return;const nx=t&&t.c?t:null;let p=split[s.f]||s.f,last=p.slice(-1),rest=p.slice(0,-1);
  if(nx&&nx.c==='ㅇ'){if(s.f==='ㅇ')return;if(last==='ㅎ'){s.f='';if(rest)nx.c=rest}else{s.f=rest;nx.c=last}return}
  if(nx&&last==='ㅎ'&&asp[nx.c]){nx.c=asp[nx.c];s.f=rest;return}
  s.f=one[s.f]||s.f;if(!nx)return;
  if(nx.c==='ㅎ'){if(asp[s.f]){nx.c=asp[s.f];s.f=''}else if(s.f==='ㄴ'||s.f==='ㄹ'){nx.c=s.f;if(s.f==='ㄴ')s.f=''}}
  else if('ㄱㄷㅂ'.includes(s.f)&&'ㄴㅁ'.includes(nx.c))s.f={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'}[s.f];
  else if('ㄱㄷㅂ'.includes(s.f)&&ten[nx.c])nx.c=ten[nx.c];
  else if((s.f==='ㄴ'&&nx.c==='ㄹ')||(s.f==='ㄹ'&&nx.c==='ㄴ')){s.f='ㄹ';nx.c='ㄹ'}});
 const row={'ㄱ':'カキクケコ','ㄲ':'カキクケコ','ㅋ':'カキクケコ','ㄴ':'ナニヌネノ','ㄷ':['タ','ティ','トゥ','テ','ト'],'ㄸ':['タ','ティ','トゥ','テ','ト'],'ㅌ':['タ','ティ','トゥ','テ','ト'],'ㄹ':'ラリルレロ','ㅁ':'マミムメモ','ㅂ':'パピプペポ','ㅃ':'パピプペポ','ㅍ':'パピプペポ','ㅅ':'サシスセソ','ㅆ':'サシスセソ','ㅇ':'アイウエオ','ㅈ':['チャ','チ','チュ','チェ','チョ'],'ㅉ':['チャ','チ','チュ','チェ','チョ'],'ㅊ':['チャ','チ','チュ','チェ','チョ'],'ㅎ':['ハ','ヒ','フ','ヘ','ホ']};
 const vo={'ㄱ':'ガギグゲゴ','ㄷ':['ダ','ディ','ドゥ','デ','ド'],'ㅂ':'バビブベボ','ㅈ':['ジャ','ジ','ジュ','ジェ','ジョ']};
 const V=['a','e','ya','ye','o','e','yo','ye','o','wa','we','we','yo','u','wo','we','wi','yu','u','wi','i'],K={a:0,i:1,u:2,e:3,o:4};
 let prev=null,out='';
 for(const s of a){if(s.x){out+=s.x==='.'?'。':s.x;if(s.x!==' ')prev=null;continue}
  const voiced=prev!==null&&['','ㄴ','ㅁ','ㅇ','ㄹ'].includes(prev)&&vo[s.c],r=voiced?vo[s.c]:row[s.c],v=V[s.v],g=v.length>1?v[0]:'',b=K[v.slice(-1)];
  let k;if(s.c==='ㅇ')k=g==='y'?{a:'ヤ',u:'ユ',e:'イェ',o:'ヨ'}[v[1]]:g==='w'?{a:'ワ',o:'ウォ',e:'ウェ',i:'ウィ'}[v[1]]:r[b];
  else if(g==='y')k=r[1][0]+{a:'ャ',u:'ュ',e:'ェ',o:'ョ'}[v[1]];else if(g==='w')k=r[2][0]+{a:'ァ',o:'ォ',e:'ェ',i:'ィ'}[v[1]];else k=r[b];
  if(prev!==null&&'ㄲㄸㅃㅆㅉ'.includes(s.c))k='ッ'+k;
  out+=k+(s.f?{'ㄱ':'ク','ㄴ':'ン','ㄷ':'ッ','ㄹ':'ル','ㅁ':'ム','ㅂ':'プ','ㅇ':'ン'}[s.f]||'':'');prev=s.f}
 return out.replace(/ッッ/g,'ッ')}
// ピンイン → カタカナ（目安）
function pyKana(p){
 let s=p.normalize('NFD').replace(/u\u0308/g,'v').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const W={zhi:'ジー',chi:'チー',shi:'シー',ri:'リー',zi:'ズー',ci:'ツー',si:'スー',er:'アル',yi:'イー',ya:'ヤー',ye:'イエ',yao:'ヤオ',you:'ヨウ',yan:'イエン',yin:'イン',yang:'ヤン',ying:'イン',yong:'ヨン',yu:'ユー',yue:'ユエ',yuan:'ユエン',yun:'ユン',wu:'ウー',wa:'ワー',wo:'ウォ',wai:'ワイ',wei:'ウェイ',wan:'ワン',wen:'ウェン',wang:'ワン',weng:'ウォン'};
 if(W[s])return W[s];
 let m=s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])?(.*)$/),i=m[1]||'',f=m[2];if('jqx'.includes(i)&&i&&f[0]==='u')f='v'+f.slice(1);
 const R={'':'ア,イ,ウ,エ,オ',b:'バ,ビ,ブ,ベ,ボ',p:'パ,ピ,プ,ペ,ポ',m:'マ,ミ,ム,メ,モ',f:'ファ,フィ,フ,フェ,フォ',d:'ダ,ディ,ドゥ,デ,ド',t:'タ,ティ,トゥ,テ,ト',n:'ナ,ニ,ヌ,ネ,ノ',l:'ラ,リ,ル,レ,ロ',g:'ガ,ギ,グ,ゲ,ゴ',k:'カ,キ,ク,ケ,コ',h:'ハ,ヒ,フ,ヘ,ホ',j:'ジャ,ジ,ジュ,ジェ,ジョ',q:'チャ,チ,チュ,チェ,チョ',x:'シャ,シ,シュ,シェ,ショ',zh:'ジャ,ジ,ジュ,ジェ,ジョ',ch:'チャ,チ,チュ,チェ,チョ',sh:'シャ,シ,シュ,シェ,ショ',r:'ラ,リ,ル,レ,ロ',z:'ザ,ズィ,ズ,ゼ,ゾ',c:'ツァ,ツィ,ツ,ツェ,ツォ',s:'サ,スィ,ス,セ,ソ'};
 const F={a:'0',ai:'0イ',an:'0ン',ang:'0ン',ao:'0オ',e:'4ァ',ei:'3イ',en:'3ン',eng:'4ン',o:'4',ou:'4ウ',ong:'4ン',u:'2ー',ua:'2ァ',uo:'2ォ',uai:'2ァイ',ui:'2ェイ',uan:'2ァン',uang:'2ァン',un:'2ン',i:'1ー',ia:'1ャ',ie:'1エ',iao:'1ャオ',iu:'1ウ',ian:'1エン',in:'1ン',iang:'1ャン',ing:'1ン',iong:'1ョン',v:'1ュ',ve:'1ュエ',van:'1ュエン',vn:'1ュン'};
 const x=F[f];return x?R[i].split(',')[+x[0]]+x.slice(1):p}
function reading(t){
 if(!zhMode)return{py:'',kana:koKana(t)};
 if(!window.pinyinPro)return{py:'',kana:''};
 pinyinPro.customPinyin({'垃圾':'lè sè','車':'chē','嗎':'ma','救護車':'jiù hù chē'});
 const L=pinyinPro.pinyin(t,{type:'all'});
 return{py:L.map(x=>x.isZh?x.pinyin:x.origin).join(' ').replace(/ ([，。？！,.?!])/g,'$1'),kana:L.map(x=>x.isZh?pyKana(x.pinyin):x.origin).join('')}}
// 緊急フレーズ（内蔵：翻訳サービスを使わないので、回数の上限がなく圏外でも表示できる）
const EM=[['助けてください','도와주세요.','請幫幫我。'],['救急車を呼んでください','구급차를 불러 주세요.','請幫我叫救護車。'],['警察を呼んでください','경찰을 불러 주세요.','請幫我報警。'],['病院に行きたいです','병원에 가고 싶어요.','我想去醫院。'],['ここが痛いです','여기가 아파요.','我這裡很痛。'],['これにアレルギーがあります','이것에 알레르기가 있어요.','我對這個過敏。'],['パスポートをなくしました','여권을 잃어버렸어요.','我的護照不見了。'],['財布を盗まれました','지갑을 도둑맞았어요.','我的錢包被偷了。'],['道に迷いました','길을 잃었어요.','我迷路了。'],['トイレはどこですか','화장실이 어디예요?','請問洗手間在哪裡？'],['この住所へ行ってください','이 주소로 가 주세요.','請到這個地址。'],['言葉がよく分かりません','한국어를 잘 못해요.','我不太會說中文。'],['日本語が話せる人はいますか','일본어 할 수 있는 사람 있어요?','有會說日文的人嗎？']];
const TEL=zhMode?[['警察',110],['救急・消防',119]]:[['警察',112],['救急・消防',119]];
function open(){
 stop();lastSec=null;st.talk=st.talk||[];
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>日本語で話す</span></div><h1>日本語で話す<small>${NAME}に変えて、発音を練習</small></h1>
<details id="em"><summary class="card"><b>🆘 緊急フレーズ（通信なしで表示）</b></summary>${EM.map((e,i)=>`<button class="card" data-e="${i}"><b>${esc(e[0])}</b><span lang="${TL}">${esc(e[zhMode?2:1])}</span></button>`).join('')}<p>${TEL.map(x=>`<a href="tel:${x[1]}" style="color:var(--ac);margin-right:16px">📞 ${x[0]} ${x[1]}</a>`).join('')}</p></details>
<textarea id="ja" rows="2" maxlength="100" placeholder="話したい日本語（100文字まで）" style="width:100%;font-size:1.1rem;background:transparent;color:inherit"></textarea>
<button class="play" id="mic">🎤 日本語で話して入力</button><button class="next" id="go">${NAME}に変換</button><div id="msg" aria-live="polite"></div><div id="out"></div>
<p><small>音声はブラウザの音声認識に、変換する文は外部の翻訳サービス（MyMemory）に送られます。名前や連絡先は入れないでください。</small></p>
${st.talk.length?'<h2>最近の文</h2>'+st.talk.map((h,i)=>`<button class="card" data-h="${i}"><b>${esc(h.t)}</b><span>${esc(h.ja)}</span></button>`).join(''):''}`;
 const my=tok,alive=()=>my===tok,msg=(t,c='b')=>{$('#msg').innerHTML=t?`<div class="exp ${c}">${esc(t)}</div>`:''};
 $('#bk').onclick=e=>{e.preventDefault();home()};
 document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const h=st.talk[+b.dataset.h];$('#ja').value=h.ja;show(h);scrollTo(0,0)});
 document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const e=EM[+b.dataset.e];$('#ja').value=e[0];$('#em').open=false;msg('');show({ja:e[0],t:e[zhMode?2:1],back:''});$('#out').scrollIntoView()});
 $('#mic').onclick=async()=>{msg('🎤 日本語で話してください…','g');$('#mic').disabled=true;const r=await listen('ja-JP');if(!alive())return;$('#mic').disabled=false;
  if(r&&r.length){$('#ja').value=r[0].slice(0,100);msg('内容を確認して「変換」を押してください。','g')}else msg(r===null?'この端末は音声認識に未対応です。文字で入力してください。':r.err||'聞き取れませんでした。')};
 $('#go').onclick=async()=>{const ja=$('#ja').value.trim();if(!ja)return msg('日本語を入力してください。');
  msg('変換しています…','g');$('#go').disabled=true;$('#out').innerHTML='';
  try{const t=await tr(ja,'ja|'+TL);let back='';try{back=await tr(t,TL+'|ja')}catch(e){}if(!alive())return;
   const h={ja,t,back};st.talk=[h,...st.talk.filter(x=>x.ja!==ja)].slice(0,10);save();msg('');show(h)}
  catch(e){if(!alive())return;msg('変換できませんでした（通信か、1日の利用上限を確認してください）。下の「Google翻訳で確かめる」を使うか、🆘緊急フレーズを開いてください。訳文は下の欄に貼り付けられます。');show({ja,t:'',back:''})}
  $('#go').disabled=false};
 function show(h){
  const g='https://translate.google.com/?sl=ja&tl='+TL+'&op=translate&text='+encodeURIComponent(h.ja);
  $('#out').innerHTML=`<h2>${NAME}（直せます）</h2><textarea id="tx" rows="2" lang="${TL}" style="width:100%;font-size:1.5rem;background:transparent;color:inherit">${esc(h.t)}</textarea><div id="rd"></div>
${h.back?`<p>日本語に戻すと：<b>${esc(h.back)}</b><br><small>機械翻訳です。意味が違うときは日本語を言い換えてください。</small></p>`:''}<p><a href="${g}" target="_blank" rel="noopener" style="color:var(--ac)">Google翻訳で確かめる</a></p>
<button class="next" id="big">📱 相手に大きく見せる</button><button class="play" id="s1">▶ 聞く</button><button class="play" id="s2">▶ ゆっくり</button><button class="play" id="s3">🎤 声に出す</button><button class="play" id="s4">🎙 録音して聞き比べ</button><div id="fb" aria-live="polite"></div>`;
  const text=()=>$('#tx').value.trim(),fb=(x,c='g')=>{$('#fb').innerHTML=`<div class="exp ${c}">${x}</div>`};
  const draw=()=>{const r=reading(text());$('#rd').innerHTML=(r.py?`<div class="ka">${esc(r.py)}</div>`:'')+(st.cfg.kana&&r.kana?`<div class="ka">${esc(r.kana)}</div><small>読みは目安です。音声も聞いてください。</small>`:'')};
  $('#tx').oninput=draw;draw();
  $('#big').onclick=()=>{if(!text())return;const d=document.createElement('div');d.lang=TL;d.style.cssText='position:fixed;inset:0;z-index:20;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;overflow:auto;font-size:2.6rem;font-weight:700';d.textContent=text();d.onclick=()=>d.remove();hooks.push(()=>d.remove());document.body.appendChild(d)};
  $('#s1').onclick=()=>text()&&say(text(),st.cfg.rate);$('#s2').onclick=()=>text()&&say(text(),.6);
  $('#s3').onclick=async()=>{const t=text();if(!t)return;fb('🎤 声に出してください…');const r=await listen();if(!alive())return;
   if(!r||!r.length)return fb(esc(r===null?'この端末は音声認識に未対応です。録音の聞き比べを使ってください。':r.err||'声を認識できませんでした。'),'b');
   const m=Math.max(...r.map(x=>sim(x,t)));fb(`認識結果：${esc(r[0])}<br>認識の一致度 ${m}点　${m>=70?'通じました！':'もう一度、まねしてみましょう。'}`,m>=70?'g':'b')};
  $('#s4').onclick=async()=>{if(curRec){curRec.r.stop();return}const t=text(),b=$('#s4');if(!t)return;b.disabled=true;fb('🔊 お手本のあと、録音が始まります');await say(t,st.cfg.rate);if(!alive())return;
   b.disabled=false;b.textContent='■ 止める（8秒で自動停止）';fb('🎙 あなたの番です');const x=await recClip(8000);if(!alive())return;b.textContent='🎙 録音して聞き比べ';
   if(x.err)return fb(esc(x.err),'b');fb(`あなたの声<br><audio controls src="${x.url}" style="width:100%"></audio>`)}}
}
return{open,koKana,pyKana,reading}})();
