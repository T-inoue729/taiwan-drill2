const $=s=>document.querySelector(s),KEY='taiwan-drill-v1',app=$('#app');
const DEF={rate:.8,kana:1,mode:'p',by:'s'};
let st=Common.load(KEY,DEF);
const save=()=>Common.save(KEY,st);
const sh=Common.sh;
const wait=Common.wait;
const tts='speechSynthesis'in window,SR=window.SpeechRecognition||window.webkitSpeechRecognition;let tok=0,curRec=null;const hooks=[];
const voice=()=>{const v=tts?speechSynthesis.getVoices().filter(x=>/^zh/i.test(x.lang)):[],tw=v.filter(x=>/zh[-_]TW/i.test(x.lang));return tw.find(x=>x.localService)||tw[0]||v.find(x=>x.localService)||v[0]};
const say=(t,rate)=>new Promise(res=>{if(!tts)return res();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';const v=voice();if(v)u.voice=v;u.rate=rate;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);setTimeout(()=>res(),3000+t.length*350)});
if(tts){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{const w=document.getElementById('vw');if(w&&voice())w.remove()}}
const stop=()=>{tok++;hooks.splice(0).forEach(f=>f());tts&&speechSynthesis.cancel();if(curRec){try{curRec.r.stop()}catch(e){}curRec=null}};
const acc=k=>Common.acc(st,k);
const hg=s=>s.replace(/(^|\D)2(?=\s*[位個个杯碗份張瓶件次條百千塊元點])/g,'$1兩').replace(/\d+/g,m=>zh(+m)).replace(/[^\u4e00-\u9fff]/g,'');
function lc(a,b){const d=[];for(let i=0;i<=a.length;i++)d[i]=Array(b.length+1).fill(0);
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return d[a.length][b.length]}
const sim=(a,b)=>{a=hg(a);b=hg(b);return a&&b?Math.round(100*lc(a,b)/Math.max(a.length,b.length)):0};
// 音声認識（中国語）。使えなければ null、聞き取れなければ []
const SRERR={'not-allowed':'マイクまたは音声認識が許可されていません。端末やブラウザの設定で許可してください。','service-not-allowed':'この端末では音声認識が許可されていません。端末やブラウザの設定を確認してください。','audio-capture':'マイクが使えません。接続と設定を確認してください。',network:'通信エラーで音声認識を使えませんでした。接続を確認してください。','language-not-supported':'この端末の音声認識は中国語（台湾）に対応していません。'};
function listen(lang){return new Promise(res=>{if(!SR)return res(null);let t=[],r;try{r=new SR()}catch(e){return res(null)}
 r.lang=typeof lang==='string'?lang:'zh-TW';r.maxAlternatives=3;r.onresult=e=>{t=[...e.results[0]].map(a=>a.transcript)};r.onend=()=>res(t);r.onerror=e=>{const x=e&&e.error;if(x&&x!=='no-speech'&&x!=='aborted')t.err=SRERR[x]||'音声認識を利用できませんでした（発音の問題ではありません）。';res(t)};
 try{r.start()}catch(e){return res(null)}setTimeout(()=>{try{r.stop()}catch(e){}setTimeout(()=>res(t),1500)},6000)})}

let lastSec=null;const back=()=>lastSec?section(lastSec):home();
const SECN={m:'🔤 発音（声調）',p:'📖 フレーズ',c:'💬 会話',r:'🔁 復習'},rn=n=>Math.floor(Math.random()*n);

function home(){stop();lastSec=null;const nm=Object.keys(st.miss).length;
 app.innerHTML=`<h1>台湾華語ゼロから<small>修学旅行で使うひとことを、聞いて・まねて・話せるように</small></h1>${tts&&voice()?'':'<p class="exp b" id="vw">中国語（台湾）の音声が見つかりません。端末の設定（テキスト読み上げ）で中国語（台湾）の音声を追加してください。</p>'}${dcard()}<div class="rv"><b>はじめての方へ</b><div class="row"><button class="play" data-st="1">① 声調表</button><button class="play" data-st="2">② ステージ1</button><button class="play" data-st="3">③ 今日の5問</button></div></div>
 <div class="menu"><button class="card" id="wd"><b>📚 ことば一覧（発音練習）</b><span>好きな言葉を選んで、聞く・声に出す・録音して聞き比べ</span><em>${DATA.length}語</em></button><button class="card" data-sec="m"><b>🔤 発音（声調）</b><span>声調表・声調の聞き取りクイズ</span></button><button class="card" data-sec="p"><b>📖 フレーズ</b><span>あいさつ〜長い文、数字と値段</span><em>${DATA.length}文</em></button><button class="card" data-sec="c"><b>💬 会話</b><span>場面別ロールプレイ・自分から話しかける</span><em>${SCENES.length}場面・${SPEAK.length}問</em></button><button class="card" data-sec="r"><b>🔁 復習</b><span>苦手な文の復習・記録</span><em>${nm?nm+'文が復習待ち':'苦手な文はありません'}</em></button><button class="card" id="tk"><b>🗣 日本語で話す</b><span>話したい日本語を台湾華語に変えて練習</span></button></div>
 <p class="foot"><a href="#" id="cf">⚙ 設定（速度・カタカナ）</a>　<a href="#" id="tp">台湾華語のコツ</a></p>`;
 $('#dy').onclick=()=>daily();$('#wd').onclick=()=>WORDS.list();$('#tk').onclick=()=>TALK.open();document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const k=b.dataset.st;if(k==='1'){lastSec='m';tchart()}else if(k==='2'){lastSec='p';run(1)}else daily()});document.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>section(b.dataset.sec));
 $('#cf').onclick=e=>{e.preventDefault();settings()};
 $('#tp').onclick=e=>{e.preventDefault();app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>台湾華語のコツ</span></div><h1>台湾華語のコツ</h1>${TIPS.map(t=>`<div class="rv">${t}</div>`).join('')}`;$('#bk').onclick=e=>{e.preventDefault();home()}}}
function settings(){const c=st.cfg;app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>設定</span></div><h1>⚙ 設定</h1><div class="set">音声の速度 <select id="rt">${[.6,.7,.8,.9,1].map(r=>`<option ${r==c.rate?'selected':''}>${r}</option>`).join('')}</select></div><div class="set"><label><input type="checkbox" id="ka" ${c.kana?'checked':''}> ピンイン・カタカナを表示</label></div><button class="card" id="tst"><b>音声テスト</b><span>你好 を再生します</span></button>${Common.backupUI()}<p class="foot">カタカナ読みは目安です。音声をよく聞いてまねしましょう。発音判定は音声認識を使います（端末により通信が必要）。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();home()};$('#rt').onchange=()=>{c.rate=+$('#rt').value;save()};$('#ka').onchange=()=>{c.kana=+$('#ka').checked;save()};$('#tst').onclick=()=>say('你好。',c.rate);
 Common.bindBackup('taiwan',DEF,()=>st,v=>{st=v;save()},home)}
function section(k){stop();lastSec=k;const c=st.cfg,nm=Object.keys(st.miss).length;let h='';
 if(k==='m')h=`<button class="card" id="tc"><b>声調表</b><span>4つの声調を聞いて覚える（タップで発音）</span><em>まずここから</em></button><button class="card" id="tq"><b>声調聞き取りクイズ</b><span>音を聞いて、正しい声調を選ぶ</span><em>${acc('tq')}</em></button>`;
 else if(k==='p')h=`<div class="set">モード <select id="md"><option value="p" ${c.mode=='p'?'selected':''}>練習（聞く→まねる）</option><option value="q" ${c.mode=='q'?'selected':''}>クイズ（聞き取り）</option></select>　ステージ分け <select id="by"><option value="s" ${c.by=='s'?'selected':''}>場面別</option><option value="l" ${c.by=='l'?'selected':''}>長さ別（短い文から）</option></select></div><div class="menu">${(c.by==='l'?LSTG:STG).map(g=>`<button class="card" data-g="${g[0]}"><b>ステージ${g[0]}：${g[1]}</b><span>${g[2]}</span><em>${acc(c.mode+(c.by==='l'?'L':'')+g[0])}　${DATA.filter(d=>(c.by==='l'?lstage(d):d.s)===g[0]).length}文（1回8問まで）</em></button>`).join('')}<button class="card" id="nc"><b>数字表</b><span>数字と値段の言い方を聞いて覚える</span><em>まずここから</em></button><button class="card" id="nq"><b>数字・値段クイズ</b><span>聞いて、数字や値段を選ぶ</span><em>値段 ${acc('nw')}</em></button></div>`;
 else if(k==='c')h=`<button class="card" id="sc"><b>場面別の会話（ロールプレイ）</b><span>相手のセリフを聞いて、返事を選ぶ</span><em>${SCENES.length}場面</em></button><button class="card" id="sk"><b>自分から話しかける練習</b><span>日本語の指示を見て、中国語で言ってみる（ヒントなしほど高得点）</span><em>${SPEAK.length}問</em></button>`;
 else h=`<button class="card" id="rv" ${nm?'':'disabled'}><b>苦手の復習（70点未満・不正解）</b><span>全ステージの苦手な文から出題（70点以上で消えます）</span><em>${nm?nm+'文が復習待ち':'復習する文はありません'}</em></button><p class="foot">自己判定（「言えた」）の回数：${(st.s.self||{n:0}).n}回（平均点には含みません）</p><p class="foot">毎日の復習は、ホームの「📅今日の5問」が間隔をあけて自動で出題します。</p><p class="foot"><a href="#" id="rs">記録をリセット</a></p>`;
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>${SECN[k]}</span></div><h1>${SECN[k]}</h1>${h}`;$('#bk').onclick=e=>{e.preventDefault();home()};
 const on=(i,f)=>{const e=$('#'+i);if(e)e.onclick=f};on('tc',()=>tchart());on('tq',tquiz);on('nc',ntable);on('nq',nmenu);on('sc',smenu);on('sk',skmenu);on('rv',()=>run(0,1));
 on('rs',e=>{e.preventDefault();if(confirm('記録を消しますか？')){st=Common.fresh(c,DEF);save();home()}});
 document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>run(+b.dataset.g));
 if(k==='p'){const cf=()=>{c.mode=$('#md').value;c.by=$('#by').value;save();section('p')};$('#md').onchange=cf;$('#by').onchange=cf}}

// 声調表・声調クイズ・数字／値段
function tchart(){stop();const c=st.cfg;app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>声調表</span></div><h1>声調表<small>タップで発音を聞く</small></h1>${TONED.map(t=>`<div class="rv">${t}</div>`).join('')}${TONES.map(s=>`<h2>${s[0]}</h2><div class="g5" style="grid-template-columns:repeat(4,1fr)">${s[1].map(x=>`<button class="hb" data-s="${x[0]}"><span class="ko">${x[0]}</span>${x[1]}<br><small>${x[2]}</small></button>`).join('')}</div>`).join('')}<p class="foot">同じ音（ma など）でも、声調で意味が変わります。まず1声〜4声の高さの違いを、耳で確かめましょう。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();stop();back()};document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say(b.dataset.s,c.rate))}
function tquiz(){stop();const c=st.cfg,my=tok,alive=()=>my===tok,N=8;let i=0,ok=0;
 const item=async()=>{if(!alive())return;if(i>=N)return end();const s=TONES[rn(TONES.length)],ti=rn(4),q=s[1][ti];
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${i+1} / ${N}</span></div><div class="q">🔊 聞こえた声調はどれ？</div><button class="play" id="pl">▶ もう一度聞く</button><div class="ch" id="cc">${s[1].map((x,j)=>`<button data-j="${j}" style="font-size:1.4rem;text-align:center">${x[1]}</button>`).join('')}</div><div id="fb"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};$('#pl').onclick=()=>say(q[0],.7);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=+b.dataset.j===ti;document.querySelectorAll('#cc button').forEach((x,j)=>{x.disabled=true;if(j===ti)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　<b>${q[0]}</b> ${q[1]}（${q[2]}）＝ ${TONED[ti]}</div><button class="next">${i+1<N?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()}});
  await say(q[0],.7)};
 const end=()=>{const z=st.s.tq=st.s.tq||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/N);save();app.innerHTML=`<h1>結果<small>声調聞き取り</small></h1><p class="score">${ok} / ${N}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=tquiz;$('#hm').onclick=home};
 item()}
function ntable(){stop();const c=st.cfg;app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>数字表</span></div><h1>数字表<small>タップで発音を聞く</small></h1><div class="g5">${DIG.map(x=>`<button class="hb" data-t="${x[0]}"><span class="ko">${x[0]}</span>${x[3].toLocaleString()}<br>${x[1]}<br>${x[2]}</button>`).join('')}</div><h2>数え方のルール</h2>${NRULES.map(t=>`<div class="rv">${t}</div>`).join('')}`;
 $('#bk').onclick=e=>{e.preventDefault();stop();back()};document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>say(b.dataset.t,c.rate))}
function nmenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>数字・値段クイズ</span></div><h1>数字・値段クイズ</h1><button class="card" data-k="s"><b>数字 1〜99</b><span>三十五 などを聞いて数字を選ぶ</span><em>${acc('ns')}</em></button><button class="card" data-k="w"><b>値段（元）</b><span>一百五十元 などを聞いて金額を選ぶ</span><em>${acc('nw')}</em></button>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>nquiz(b.dataset.k))}
function nquiz(kind){stop();const c=st.cfg,my=tok,alive=()=>my===tok,N=8;let i=0,ok=0;
 const gen=()=>kind==='s'?1+rn(99):(Math.random()<.6?(1+rn(199))*5:(1+rn(99))*100);
 const txt=n=>kind==='s'?zh(n):zh(n)+'元',lab=n=>kind==='w'?n.toLocaleString()+'元':String(n),good=m=>m>0&&(kind==='s'?m<100:m<10000);
 const near=n=>{const S=new Set([n]);sh(kind==='s'?[1,-1,10,-10,11,-11,9,-9]:[5,-5,10,-10,50,-50,100,-100]).forEach(d=>{if(S.size<4&&good(n+d))S.add(n+d)});while(S.size<4)S.add(kind==='s'?1+rn(99):n+(1+rn(9))*(n%100?5:100));return sh([...S])};
 const item=async()=>{if(!alive())return;if(i>=N)return end();const n=gen(),o=near(n);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${i+1} / ${N}</span></div><div class="q">🔊 聞こえた${kind==='w'?'金額':'数字'}はどれ？</div><button class="play" id="pl">▶ もう一度聞く</button><div class="ch" id="cc">${o.map((x,j)=>`<button data-j="${j}" style="font-size:1.4rem;text-align:center">${lab(x)}</button>`).join('')}</div><div id="fb"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();nmenu()};$('#pl').onclick=()=>say(txt(n),c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=o[+b.dataset.j]===n;document.querySelectorAll('#cc button').forEach((x,j)=>{x.disabled=true;if(o[j]===n)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${lab(n)} ＝ <b>${txt(n)}</b><br>${zhInfo(txt(n))}</div><button class="next">${i+1<N?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()}});
  await say(txt(n),c.rate)};
 const end=()=>{const key='n'+kind,z=st.s[key]=st.s[key]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/N);save();app.innerHTML=`<h1>結果<small>数字・値段クイズ</small></h1><p class="score">${ok} / ${N}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">メニューへ</button></div>`;$('#ag').onclick=()=>nquiz(kind);$('#hm').onclick=nmenu};
 item()}

function run(stg,rv){const c=st.cfg,mode=c.mode;stop();
 let L=DATA.filter(d=>rv?st.miss[d.id]:(c.by==='l'?lstage(d):d.s)===stg);if(!L.length){alert('出題できる文がありません。');return back()}const seen=st.seen=st.seen||{};L=sh(L).sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)).slice(0,8);if(mode==='p'&&!rv&&c.by==='l')L.sort((a,b)=>hgLen(a)-hgLen(b));
 const my=tok,alive=()=>my===tok;let i=0,ok=0;const ng=[];
 const rec=(d,sc)=>{const k=mode+(c.by==='l'?'L'+lstage(d):d.s),z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=sc;sc<70?st.miss[d.id]=1:delete st.miss[d.id];save()};
 const head=()=>`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${stg?'ステージ'+stg:'復習'}　${i+1} / ${L.length}</span></div>`;
 const nxt=()=>`<button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;
 const go=()=>{$('.next').onclick=()=>{i++;item()}};
 const item=()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];seen[d.id]=(seen[d.id]||0)+1;save();mode==='q'?qz(d):pr(d)};
 const pr=async d=>{
  app.innerHTML=head()+`<div class="q"><div class="ko">${d.k}</div>${c.kana?`<div class="ka">${d.y}</div>`:''}<div>${d.j}</div><small style="text-align:left">${d.e}</small></div><button class="play" id="p1">▶ 聞く</button><button class="play" id="p2">▶ ゆっくり</button><button class="play" id="p3">🎤 声に出す</button><button class="play" id="p4">🎙 お手本のあとに録音して聞き比べ</button><div id="rc"></div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};$('#p1').onclick=()=>say(d.k,c.rate);$('#p2').onclick=()=>say(d.k,.6);
  let clip='';const ids=['p1','p2','p3'];
  $('#p4').onclick=async()=>{const b=$('#p4');if(curRec){curRec.r.stop();return}
   ids.forEach(i=>$('#'+i).disabled=true);b.disabled=true;$('#rc').innerHTML='<div class="exp g">🔊 お手本のあと、録音が始まります（あなたの番）</div>';
   await say(d.k,c.rate);if(!alive())return;
   b.disabled=false;b.textContent='■ 止める（6秒で自動停止）';$('#rc').innerHTML='<div class="exp g">🎙 あなたの番です。声に出してください！</div>';
   const rr=await recClip(6000);if(!alive())return;
   ids.forEach(i=>$('#'+i).disabled=false);b.textContent='🎙 録音し直す';
   if(rr.err){$('#rc').innerHTML=`<div class="exp b">${rr.err}</div>`;return}
   if(clip)URL.revokeObjectURL(clip);clip=rr.url;const ply=()=>new Audio(clip).play().catch(()=>{});
   $('#rc').innerHTML='<div class="exp g">録音できました。お手本と聞き比べましょう。</div><div class="row"><button class="play" id="c1">▶ お手本</button><button class="play" id="c2">▶ 自分の声</button></div><button class="play" id="c3">▶▶ 続けて聞き比べ（お手本→自分）</button>';
   $('#c1').onclick=()=>say(d.k,c.rate);$('#c2').onclick=()=>{tts&&speechSynthesis.cancel();ply()};$('#c3').onclick=async()=>{await say(d.k,c.rate);if(alive()){await wait(400);ply()}}};
  let first=true;const fin=(sc,msg,self)=>{if(first){first=false;if(self){st.s.self=st.s.self||{n:0,sum:0};st.s.self.n++;save();ok++}else{rec(d,sc);sc>=70?ok++:ng.push(d)}}$('#fb').innerHTML=`<div class="exp ${sc>=70?'g':'b'}">${msg}</div>${nxt()}`;go()};
  $('#p3').onclick=async()=>{const fb=$('#fb');fb.innerHTML='<div class="exp g">🎤 お手本のあとに、声に出してください…（6秒）</div>';$('#p4').disabled=true;const r=await listen();if(!alive())return;$('#p4').disabled=false;
   if(r===null){fb.innerHTML=`<div class="exp b">この端末は音声認識に未対応です。自分で判定してください。</div><div class="row"><button class="play" id="ok">言えた</button><button id="ag">もう一度</button></div>`;$('#ok').onclick=()=>fin(100,'よくできました！（自己判定・平均点には入りません）',true);$('#ag').onclick=()=>{fb.innerHTML=''};return}
   if(!r.length){fb.innerHTML=`<div class="exp b">${r.err||'声を認識できませんでした。もう一度、はっきり話してみましょう。'}</div>`;return}
   const b=Math.max(...r.map(t=>sim(t,d.k)));fin(b,`認識結果：${r[0]}<br>一致度 ${b}点　${b>=70?'通じました！':'もう一度、「ゆっくり」を聞いてまねしてみましょう。'}`)};
  await say(d.k,c.rate)};
 const qz=async d=>{const A=i%2===0,opts=sh([d,...sh(DATA.filter(x=>x.id!==d.id&&x.j!==d.j)).slice(0,3)]);
  app.innerHTML=head()+`<div class="q">${A?'<span id="stt">🔊 聞いて、意味を選んでください</span>':`<div>${d.j}</div><small style="text-align:left">中国語はどれ？</small>`}</div>${A?'<button class="play" id="pl">▶ もう一度聞く</button>':''}<div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${A?x.j:x.k+'<br><small>'+x.y+'</small>'}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};if(A)$('#pl').onclick=()=>say(d.k,c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===d;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d)x.classList.add('ok');else if(x===b)x.classList.add('ng')});
   rec(d,g?100:0);g?ok++:ng.push(d);$('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'不正解'}</b><br><b>${d.k}</b>　${d.y}<br>${d.j}　${d.e}</div><button class="play" id="rp">▶ 聞く</button>${nxt()}`;$('#rp').onclick=()=>say(d.k,c.rate);go();if(!A)say(d.k,c.rate)});
  if(A)await say(d.k,c.rate)};
 const end=()=>{stop();app.innerHTML=`<h1>結果<small>${stg?'ステージ'+stg:'復習'}・${mode==='q'?'クイズ':'練習'}</small></h1><p class="score">${ok} / ${L.length}</p>${ng.length?`<h2>もう一度練習したい文</h2>${ng.map(d=>`<div class="rv"><b>${d.k}</b>　${d.y}<br>${d.j}</div>`).join('')}`:'<p>全部できました！次のステージへ進みましょう。</p>'}<div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=()=>run(stg,rv);$('#hm').onclick=home};
 item()}
function smenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>場面別の会話</span></div><h1>場面別の会話<small>相手のセリフを聞いて、正しい返事を選ぼう</small></h1>${SCENES.map((x,j)=>`<button class="card" data-i="${j}"><b>${x.n}（${x.t.length}やりとり）</b><span>${x.d}</span><em>${acc('sc'+x.n)}</em></button>`).join('')}<p class="foot">セリフが聞き取れないときは「セリフを表示」で確認できます。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>scene(+b.dataset.i))}
function scene(si){stop();const c=st.cfg,S=SCENES[si],my=tok,alive=()=>my===tok;let i=0,ok=0;
 const item=async()=>{if(!alive())return;if(i>=S.t.length)return end();const t=S.t[i],right=t[3][0],opts=sh(t[3]);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${S.n}　${i+1} / ${S.t.length}</span></div><div class="q"><small style="text-align:left">${S.d}</small><div style="margin-top:6px">相手：<b>🔊 聞いてください</b></div><div id="qt" hidden><div class="ko" style="font-size:1.4rem">${t[0]}</div>${c.kana?`<div class="ka">${t[1]}</div>`:''}<div>${t[2]}</div></div></div><div class="row"><button class="play" id="pl">▶ もう一度聞く</button><button class="play" id="sw">セリフを表示</button></div><p class="foot">あなたの返事は？</p><div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}"><b>${x[0]}</b>${c.kana?'<br>'+x[1]:''}<br><small>${x[2]}</small></button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();smenu()};$('#pl').onclick=()=>say(t[0],c.rate);$('#sw').onclick=()=>{$('#qt').hidden=!$('#qt').hidden};
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===right;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===right)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;$('#qt').hidden=false;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${t[4]}</div><div class="row"><button class="play" id="rp">▶ 返事を聞く</button><button class="play" id="sp">🎤 言ってみる</button></div><div id="sr"></div><button class="next">${i+1<S.t.length?'次へ':'結果を見る'}</button>`;
   $('#rp').onclick=()=>say(right[0],c.rate);$('.next').onclick=()=>{i++;item()};
   $('#sp').onclick=async()=>{$('#sr').innerHTML='<div class="exp g">🎤 正しい返事を声に出してください…（6秒）</div>';const r=await listen();if(!alive())return;
    $('#sr').innerHTML=r===null?'<div class="exp b">この端末は音声認識に未対応です。「返事を聞く」をまねして言ってみましょう。</div>':!r.length?`<div class="exp b">${r.err||'声を認識できませんでした。'}</div>`:(()=>{const m=Math.max(...r.map(x=>sim(x,right[0])));return`<div class="exp ${m>=70?'g':'b'}">認識結果：${r[0]}<br>一致度 ${m}点　${m>=70?'通じました！':'もう一度、まねしてみましょう。'}</div>`})()};});
  await say(t[0],c.rate)};
 const end=()=>{const k='sc'+S.n,z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/S.t.length);save();app.innerHTML=`<h1>結果<small>${S.n}</small></h1><p class="score">${ok} / ${S.t.length}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">場面の一覧へ</button></div>`;$('#ag').onclick=()=>scene(si);$('#hm').onclick=smenu};
 item()}
function skmenu(){stop();const G=[...new Set(SPEAK.map(x=>x.sc))];
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>自分から話しかける</span></div><h1>自分から話しかける<small>日本語の指示を見て、中国語で言ってみよう</small></h1><button class="card" data-i="-1"><b>ミックス（10問）</b><span>全場面からランダムに出題</span><em>${acc('spx')}</em></button>${G.map((g,j)=>`<button class="card" data-i="${j}"><b>${g}（${SPEAK.filter(x=>x.sc===g).length}問）</b><em>${acc('sp'+g)}</em></button>`).join('')}<p class="foot">ヒントなし＝★3、ピンイン・カナのヒント＝★2、中国語の表示＝★1。言えたら相手が返事をします。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>skrun(+b.dataset.i))}
function skrun(gi){stop();const c=st.cfg,G=[...new Set(SPEAK.map(x=>x.sc))],my=tok,alive=()=>my===tok,key='sp'+(gi<0?'x':G[gi]);
 const L=sh(gi<0?SPEAK:SPEAK.filter(x=>x.sc===G[gi])).slice(0,gi<0?10:8);let i=0,pts=0,selfN=0;
 const item=()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];let h=0,ok=false;
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${gi<0?'ミックス':G[gi]}　${i+1} / ${L.length}</span></div><div class="q"><small>${d.sc}</small><div style="font-size:1.15rem;margin:6px 0"><b>${d.g}</b></div><div id="hn"></div></div><div class="row"><button class="play" id="mic">🎤 話す</button><button class="play" id="hint">💡 ヒント</button></div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();skmenu()};
  const win=(tr,self)=>{if(ok)return;ok=true;pts+=3-h;if(self)selfN++;$('#mic').disabled=$('#hint').disabled=true;
   $('#fb').innerHTML=`<div class="exp g"><b>${'★'.repeat(3-h)}${'☆'.repeat(h)}</b>　言えました！${tr?'<br>認識結果：'+tr:''}</div><div class="exp">相手：<b>${d.rk}</b>　${d.ry}<br>${d.rj}</div><div class="exp g">${d.e}</div><button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()};say(d.rk,c.rate)};
  $('#hint').onclick=()=>{if(ok)return;h=Math.min(2,h+1);$('#hn').innerHTML=h===1?`<div class="ka">${d.y}</div>`:`<div class="ko" style="font-size:1.5rem">${d.k}</div><div class="ka">${d.y}</div><div>${d.j}</div>`;if(h===2)say(d.k,c.rate)};
  $('#mic').onclick=async()=>{const fb=$('#fb');fb.innerHTML='<div class="exp g">🎤 中国語で言ってください…（6秒）</div>';const r=await listen();if(!alive()||ok)return;
   if(r===null){fb.innerHTML=`<div class="exp b">この端末は音声認識に未対応です。自分で判定してください。</div><div class="row"><button class="play" id="yes">言えた</button><button id="no">もう一度</button></div>`;$('#yes').onclick=()=>win('',true);$('#no').onclick=()=>{fb.innerHTML=''};return}
   if(!r.length){fb.innerHTML=`<div class="exp b">${r.err||'声を認識できませんでした。もう一度、はっきり話してみましょう。'}</div>`;return}
   const m=Math.max(...r.map(t=>sim(t,d.k)));if(m>=70)win(r[0]);else fb.innerHTML=`<div class="exp b">認識結果：${r[0]}<br>一致度 ${m}点　もう一度、またはヒントを使ってみましょう。</div>`}};
 const end=()=>{const kk=selfN?'self':key,z=st.s[kk]=st.s[kk]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*pts/(3*L.length));save();app.innerHTML=`<h1>結果<small>自分から話しかける</small></h1><p class="score">★ ${pts} / ${3*L.length}</p><p>ヒントなしで言えるほど星が増えます。</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">一覧へ</button></div>`;$('#ag').onclick=()=>skrun(gi);$('#hm').onclick=skmenu};
 item()}
// 今日の5問：苦手・復習期限の文を優先し、足りなければ新しい文（短い順）で補う。正解で復習間隔が 1→3→7→14→30日 と延びる
const tdy=Common.today,addD=Common.addDays,IV=Common.IV,isDue=(d,T)=>Common.isDue(st,d.id,T),streak=()=>Common.streak(st);
function dcard(){const T=tdy(),S=st.today,done=S&&S.d===T&&S.i>=S.ids.length,nd=DATA.filter(d=>isDue(d,T)).length;
 return `<button class="card" id="dy" style="border:2px solid var(--ac)"><b>📅 今日の5問${done?'　✓ 完了':''}</b><span>苦手な文から、毎日5問だけ復習</span><em>連続 ${streak()}日　復習待ち ${nd}文</em></button>`}
function pick5(T){return Common.pick(st,DATA,T,5,hgLen)}
function daily(fresh){stop();const T=tdy(),c=st.cfg,my=tok,alive=()=>my===tok;
 if(fresh||!st.today||st.today.d!==T){st.today={d:T,ids:pick5(T),i:0,ok:0};save()}
 const S=st.today,L=S.ids.map(id=>DATA.find(d=>d.id===id));
 const item=async()=>{if(!alive())return;if(S.i>=L.length)return end();const d=L[S.i],A=S.i%2===0,opts=sh([d,...sh(DATA.filter(x=>x.id!==d.id&&x.j!==d.j)).slice(0,3)]),r0=st.rv[d.id];
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>今日の5問　${S.i+1} / ${L.length}</span></div><div class="q"><small>${r0?'復習 '+(st.miss[d.id]?'（苦手）':''):'新しい文'}</small><div>${A?'🔊 聞いて、意味を選んでください':`<b>${d.j}</b><br><small>中国語はどれ？</small>`}</div></div>${A?'<button class="play" id="pl">▶ もう一度聞く</button>':''}<div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${A?x.j:x.k+'<br><small>'+x.y+'</small>'}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};if(A)$('#pl').onclick=()=>say(d.k,c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===d;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d)x.classList.add('ok');else if(x===b)x.classList.add('ng')});
   const r=Common.review(st,d.id,g,T);if(g)S.ok++;S.i++;Common.markDay(st,T);save();
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${g?'次の復習は '+IV[r.b-1]+'日後':'明日もう一度出ます'}<br><b>${d.k}</b>　${d.y}<br>${d.j}　${d.e}</div><div class="row"><button class="play" id="rp">▶ 聞く</button><button class="play" id="sp">🎤 言ってみる</button></div><div id="sr"></div><button class="next">${S.i<L.length?'次へ':'結果を見る'}</button>`;
   $('#rp').onclick=()=>say(d.k,c.rate);$('.next').onclick=item;
   $('#sp').onclick=async()=>{$('#sr').innerHTML='<div class="exp g">🎤 声に出してください…（6秒）</div>';const t=await listen();if(!alive())return;$('#sr').innerHTML=t===null?'<div class="exp b">この端末は音声認識に未対応です。お手本をまねして言ってみましょう。</div>':!t.length?`<div class="exp b">${t.err||'声を認識できませんでした。'}</div>`:(()=>{const m=Math.max(...t.map(x=>sim(x,d.k)));return`<div class="exp ${m>=70?'g':'b'}">認識結果：${t[0]}　一致度 ${m}点</div>`})()};
   say(d.k,c.rate)});
  if(A)await say(d.k,c.rate)};
 const end=()=>{Common.markDay(st,T);save();
  app.innerHTML=`<h1>今日の5問<small>おつかれさまでした</small></h1><p class="score">${S.ok} / ${L.length}</p><p>連続 <b>${streak()}</b> 日</p>${L.map(d=>{const r=st.rv[d.id]||{b:0};return`<div class="rv"><b>${d.k}</b>　${d.y}<br>${d.j}　<small>${r.b?'次の復習：'+IV[r.b-1]+'日後':'明日もう一度'}</small></div>`}).join('')}<div class="row"><button class="card" id="more">もう5問</button><button class="card" id="hm">ホームへ</button></div><p class="foot">毎日少しずつ続けるのがコツです。正解を重ねるほど、復習の間隔がのびます（1→3→7→14→30日）。</p>`;
  $('#more').onclick=()=>daily(true);$('#hm').onclick=home};
 item()}

// 録音（音声認識とは同時に使わない）。maxMs で自動停止。マイクは停止時に必ず解放する
function recClip(maxMs){return new Promise(async res=>{
 if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder))return res({err:'この環境では録音できません。Safari／Chrome で開いてください。'});
 let mic;try{mic=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return res({err:'マイクを使えませんでした。マイクの許可を確認してください。'})}
 const ch=[],r=new MediaRecorder(mic);let tm;curRec={r};
 r.ondataavailable=e=>e.data&&e.data.size&&ch.push(e.data);
 r.onstop=()=>{clearTimeout(tm);mic.getTracks().forEach(t=>t.stop());curRec=null;res({url:URL.createObjectURL(new Blob(ch,{type:r.mimeType||'audio/mp4'}))})};
 tm=setTimeout(()=>{if(r.state==='recording')r.stop()},maxMs);r.start()})}
// ことば一覧（発音練習）：共通部品 Common.words
const WORDS=Common.words({DATA,groups:STG.map(g=>[g[0],g[1]]),gid:d=>d.s,text:d=>d.k,read:d=>d.y,mean:d=>d.j,tip:d=>d.e,spk:d=>d.k,st:()=>st,save,say,listen,sim,rec:recClip,recStop:()=>{if(curRec){try{curRec.r.stop()}catch(e){}return true}return false},tok:()=>tok,stop,wait,rate:()=>st.cfg.rate,home:()=>home()});
home();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
