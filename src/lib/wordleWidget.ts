// The word game as a widget of Telegram like the one in wordQuizWidget.ts, where the rules for both are. There is no
// keyboard in a widget, so it brings its own. It does not know the word: the bot judges every guess, see wordleStore.ts.

/** What the bot tells the widget about the game */
export interface GameState {
  guesses: string[];
  /** One digit for each letter of a guess: 2 in its place, 1 in another place, 0 not in the word */
  marks: string[];
  /** Only when the game is over: the word, what it means, and a sentence with it in English and Uzbek */
  answer?: { word: string; meaning: string; example: string[] };
  /** Why the last guess did not count. "old" is a game of an earlier day */
  problem?: "unknown" | "same" | "old";
}

export const WORDLE_HTML = `<style>
body{margin:0;padding:12px 10px 10px;text-align:center;font-size:min(1em,18px)}
header{display:flex;align-items:baseline;justify-content:space-between;padding:0 4px 8px}
header b{font-size:1.2em}
.h{color:var(--tg-theme-hint-color);font-size:.87em}
#b{display:grid;grid-template-columns:repeat(5,42px);gap:5px;justify-content:center}
#b div{box-sizing:border-box;height:42px;border-radius:10px;border:2px solid var(--tg-theme-section-separator-color);font-size:22px;line-height:38px;font-weight:700}
#b .l{border-color:var(--tg-theme-hint-color)}
#b .c0,#b .c1,#b .c2{border:0;line-height:42px}
#b .c0,#b .c2,#k .c0,#k .c2{color:#fff}
#b .c1,#k .c1{color:#16323a}
.p{animation:p .12s}
.v{animation:v .4s backwards}
.x{animation:x .35s}
#n{min-height:20px;margin:9px 0 8px;font-size:.93em;line-height:20px}
#l i{display:inline-block;width:.8em;height:.8em;margin:0 5px 0 12px;border-radius:3px;vertical-align:-.05em}
#k div{display:flex;gap:4px;margin-top:6px;justify-content:center}
#k button{flex:1 1 0;min-width:0;max-width:38px;height:42px;margin:0;padding:0;border:0;border-radius:8px;background:var(--tg-theme-secondary-bg-color);color:var(--tg-theme-text-color);font-size:16px;font-weight:600}
#b .c0,#k .c0,#l .c0{background:#66747a}
#b .c1,#k .c1,#l .c1{background:#f2b134}
#b .c2,#k .c2,#l .c2{background:#2f7d3b}
#k .w{flex-grow:1.6;max-width:60px}
#k .g{background:#0b7a80;color:#fff}
#a{padding:10px 12px;border-radius:14px;background:rgba(47,125,59,.13)}
#a b{font-size:1.13em}
#a p{margin:6px 0 0}
#g{width:100%;margin:10px 0 0;padding:12px;border-radius:14px;background:#0b7a80;color:#fff;font-weight:600}
@keyframes p{50%{transform:scale(1.1)}}
@keyframes v{from{transform:scaleY(0)}}
@keyframes x{25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
[hidden]{display:none!important}
</style>
<header><b>So'z top</b><span class="h" id="c"></span></header>
<div id="b"></div>
<div id="n"></div>
<div id="l" class="h"><i class="c2"></i>o'z joyida<i class="c1"></i>boshqa joyda<i class="c0"></i>yo'q</div>
<div id="k"></div>
<div id="a" hidden><b id="m"></b><p><i id="e"></i></p><p class="h" id="u"></p></div>
<button id="g" hidden></button>
<script>
const T=window.TelegramWidget,$=i=>document.getElementById(i),read=t=>{try{return JSON.parse(t)}catch{return null}};
const day=read(T.publicData).day,N=5,ROWS=6;
let s={guesses:[],marks:[]},typed='',busy=false,note='',fresh=-1,sent=false;
const take=n=>{if(n&&n.guesses&&(n.guesses.length>s.guesses.length||n.answer&&!s.answer))s=n};
take(read(T.chatData));take(read(localStorage.getItem('game')));
const cells=[],keys={};
for(let i=0;i<N*ROWS;i++){const d=document.createElement('div');$('b').appendChild(d);cells.push(d)}
['qwertyuiop','asdfghjkl','<zxcvbnm>'].forEach(row=>{
const d=document.createElement('div');$('k').appendChild(d);
for(const k of row){const b=document.createElement('button');b.textContent=k==='<'?'⌫':k==='>'?'OK':k.toUpperCase();b.onclick=()=>press(k);keys[k]=b;d.appendChild(b)}
});
keys['<'].className='w';keys['>'].className='w g';
const set=(i,t)=>{$(i).hidden=!t;$(i).textContent=t||''};
const today=()=>new Date(Date.now()+18e6).toISOString().slice(0,10);
function draw(){
const {guesses,marks,answer}=s,n=guesses.length,over=!!answer,best={};
$('c').textContent=n+'/'+ROWS;
cells.forEach((d,i)=>{
const row=Math.floor(i/N),col=i%N,g=row<n?guesses[row]:row===n&&!over?typed:'',t=(g[col]||'').toUpperCase();
if(d.textContent!==t)d.textContent=t;
const c=row<n?'c'+marks[row][col]+(row===fresh?' v':''):t?'l'+(col===typed.length-1?' p':''):'';
d.hidden=over&&row>=n;
if(d.className!==c){d.className=c;d.style.animationDelay=row===fresh?col*.12+'s':''}
});
guesses.forEach((g,i)=>[...g].forEach((l,j)=>best[l]=Math.max(best[l]||0,+marks[i][j])));
for(const l in best)keys[l].className='c'+best[l];
$('k').hidden=over;$('a').hidden=!over;
const won=over&&n&&!/[01]/.test(marks[n-1]);
$('n').textContent=busy?'Tekshirilmoqda…':note||(over?won?'🎉 Topdingiz! '+n+'/'+ROWS:"Bu safar topilmadi. So'z shu edi:":n?'':"5 harfli inglizcha so'zni toping");
$('l').hidden=n||over||busy;
if(over){set('m',answer.word+': '+answer.meaning);set('e',answer.example[0]);set('u',answer.example[1])}
set('g',over&&!busy&&!sent&&day<today()?"Bugungi so'zni topish":'');
}
function shake(text){
note=text;draw();
const row=cells.slice(s.guesses.length*N).slice(0,N);
row.forEach(d=>d.className='l');row[0].offsetWidth;row.forEach(d=>d.className='l x');
T.HapticFeedback.impactOccurred('light');
}
function press(k){
if(busy||s.answer)return;
note='';fresh=-1;
if(k==='<')typed=typed.slice(0,-1);
else if(k!=='>'){if(typed.length<N)typed+=k}
else if(typed.length<N)return shake('5 ta harf yozing');
else if(s.guesses.includes(typed))return shake("Bu so'zni yozib bo'lgansiz");
else return guess();
draw();
}
function guess(){
busy=true;
T.request('wordle:'+day+':'+typed).then(a=>{
busy=false;
const n=read(a.result),was=s.guesses.length,p=n&&n.problem;
if(!n)return shake("Bo'lmadi. Qayta urinib ko'ring");
if(p==='unknown')return shake("Bunday inglizcha so'z topilmadi");
if(p==='old'){s={...s,answer:n.answer};note="Yangi kun boshlandi. So'z shu edi:"}else take(n);
typed='';fresh=s.guesses.length>was?s.guesses.length-1:-1;
try{localStorage.setItem('game',JSON.stringify(s))}catch{}
if(s.answer&&!p)T.HapticFeedback.notificationOccurred(/[01]/.test(s.marks[s.marks.length-1])?'warning':'success');
draw();
},()=>{busy=false;shake("Internet yo'q shekilli. Qayta OK bosing")});
draw();
}
$('g').onclick=()=>{busy=true;T.request('wordle').then(()=>{busy=false;sent=true;draw()},()=>{busy=false;draw()});draw()};
T.onEvent('chatDataChanged',()=>{if(busy)return;take(read(T.chatData));draw()});
T.onEvent('activated',draw);
draw();
</script>`;
