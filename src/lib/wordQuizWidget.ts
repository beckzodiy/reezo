// The word of the morning as a widget of Telegram (Bot API 10.4), drawn inside the message itself. Telegram runs this
// HTML without any network. All it can do is ask the bot, see widgetQueries.ts, and only the bot changes what it knows.
//
// Rules: https://core.telegram.org/bots/widgets. At most 4096 bytes after zlib, count them with scripts/widget-size.py, and at
// most 600 pixels high, also with large letters. The HTML of a message that was sent can't be changed, so older messages keep
// the older widget: the answers of the bot have to stay readable for it.

/** What a widget knows from the beginning. It has the answer in it too, so that the student sees it at once, also on a slow network */
export interface QuizFacts {
  day: string;
  word: string;
  options: string[];
  right: number;
  /** What the word means, with its emoji */
  meaning: string;
  /** A sentence with it, in English and Uzbek */
  example: [string, string];
  /** How many words in a row the student has answered so far, or 0 if that is over */
  streak: number;
}

/** What the bot tells it after the answer */
export interface QuizResult {
  pick: number;
  /** null for a word of an earlier day, which does not count any more */
  streak: number | null;
}

/** Bo'ta waves, 96 pixels high: public/bota/hello.webp */
const BOTA = "data:image/webp;base64,UklGRq4HAABXRUJQVlA4WAoAAAAQAAAARwAAXwAAQUxQSEwCAAARL6CmbQM2FTZ9+62ICJTckGRbW9VYH+gAIBX7Jjf287Jv6oZ+qXzzHwzw/389BhDR/wmAYbj/f78f/w4O9uGeWU8fZrdMqTP6pLyzeVE5ALd8UWXNhJDJThGoTVhJTopRRZdJJsHJmZwpuzF1uOrexdzKZHKLrjo1riTZW/WNr2L+skmusRbcbI5oflVsL2hf7c6QZjMnepkdOwk+rZIMp8d/E3oZsP6I3abrFNnmrQi0TZCPRtOPmBVXo/Qj6P4MLxt/UycLfwaykf8RTrHZJChXm1mz2Eya0abXwMarNosE9WIxtM6NkA18Y2FXw6pLaG4cGuFbplDDSzVXrpdiO9awa6bKzm5lYmqMmqFCzjvJuXHV9JWd1aGxaXzlVesbWZFQDTVfG6mcatiKhPqi8Y1rMTdWxQXNUPSNTTa7FnaSXWMXXRyEC8nBxEH8Sc4WCUqS3oCdYicHi9nLFjK5yiZi+uckI8ljZZWRsxdgJ+mLRcPkBQvJdABwVTG5Vsgk+Tzfs45DC6/COAlCtmPXwtXmeM/kIMDNZMCVnCS4WUxA5izC+Hi/H4oZ2EgvKhfdTk6qTZdJOs2uCiTpNZsKmWSnWXU7yUEz3lUbyVmD0SR9zwTsJkE2IJDkUYUs6jAWXreLPJATZ+izqANO/tbpAjW2tXS4fd/FIXzLUvTAWAxWWzEBS8EPm5CLGdgqdCYLyyToTdYKnWsMuhjjVjvEV22K0Yli+aqkGGOuHGOMUYLilPnMvMQYX+Tz/YwxRicqXTy40zmW57MLqANWUDggPAUAANAYAJ0BKkgAYAA/DXSwUawnJKKyOW9ZgCGJbBFAStRzgCJwG7nWuFIrbOROgIcE/by+YDzn9Ng3kj+92rXRMtjmcMKuOL/XeGhgMzK1yn6IrlqJH+8eNf9GO1gnuEocCIo2d+5n6H/LnRCzceOMouhA55vspxyVpxjlBFXASXqvddp9mQchkrn+FTRqPESvadEYdJkRyT6qx+MW5SxI/ZymxkMxd11WLduRnAs8xE5weWb4DQpSe4ft+A6Y3T7FOd1Y31L8aAVzlvtgJDcEAAD++Etf8PhH92AUZOrl1XIsIV1vfnSe5yTVSJovei/R+oiyj9v3dBpEASJH0mfGuon3WZ3yqzb/+GA+n/XXU6MwvusxU5KSgPVHcTx0ktluMtG8B5qY5Bts4TNVa7BX2D9ONq68bMEdZkvQXg/wQAEZJB71uy7DMREsfYbFx+AHeazLUJm9oWGuJZsv5KdeSAsHoytv2WJ2TFs3Xm9rwGqUaXpgET57Om23WXkleelmuqn8VdUCO8Hfh+c7MXmFSGVgoUffN2EUgxJflgoG7xddD/gJSnHCeHT9RbbtXD/Iyb+v9+CI3/9kDA+koq824eBTSgFgd1gOTfCoc3U2reQHKPNqyOFB+6PiW4L4FKaU7THVi/zWzf41J2zvIjkqWdZx2BIzSjj0cyeSvr8vUenWbZtF3xeJbj6SLY6f0qseLhdkGuqhwnZs164QoDrvvkYeW2Z8r59ujLWFO0SInx8VpL2Ydr3HStReVuwOQJGwzsKlCcP04jNH8Q0A3H5VEF2JWr98VX1KkzEVfwJB1LuN7ZONQ7QVqC4zYWBfLHcRTHhAcocIXVbVaaUmV0OEwLYol1BTr+BtQT+shbmgv9i7oR6bte+yZqYatI8h0D9ugtPSlYrZBJTcjkfP804JOwZavK1Hp/GGfVLot/N1kJiDd8x8oidwPS7lwUA3sW1g5M/F4gyv8X3XonS8hWWFQaKSayl6FkyYGwNplNwJBr8/rL03zcBpsj6KnuyknZdF7B1Il1DBKWa++DG/GsyAFaRFimVvyLVKqQQi6yXPFVPog+nYS+wwMRb5kO83/zzGYqnb30xJOxTCDLZTqVK4us+opGU/1TKOxYvTTMwdXTKOY2lYmeJmKkf1c3dlNRiKxFc/FeO+0paxjtZvxhGmBg1caOwqP8xmSqcHdw4pdkIP93YImAi/GvfXyfEE0dIpEh5ZqE72Jh93HC8vK3nu8C2GJ9e1nifjDiSfT1R15X0gRhMmNps8tiP2zjuxshFZpT4Dbp1lEk7vnHSc8QnZJvlU5F642pwOIMOCHDrVXwnNTOGt/B/0+hIgImCw3r1GtkULKCCUVwJC93dVlIMX6uBf+A8fP/obo6t+x55cZUU73X2sldWB28+jLfOK9z7UBZB9tMRNc07VYH6ici3DomJXrIg1/Zz6NusKfbpMD1Z+2uClwYSAbfOma/2JNBXHh8tInRWdq0tkT4vnQOYOZOD/fD+Qm1p/CW1t0NtZ0Tysluj6+hfYECagj14dYpBbtmXHIE2JtbjdVbZ4nR5uLo5s1aIgzW67Hkxbk0u/Otq88bVliqhuQRj/j60yX2v9HO0kjo10hUvBY3HofHAkN+PisqpwK9B1cGW7cCVEZnNp8sk1bZ9KVoAo0Fm+60xyuSKuyVQyiwKXGrMAdt/bYz2BpuYq+KJ7zE6Di4R9bxc2uzM7phVP9DwyHkP9AB78GnUQShoNZP6ZYEOTzTjsACtYjQw8NInwszm4Wmxzp9MXwZygIznzK9q09AAA";

export const QUIZ_HTML = `<style>
body{margin:0;padding:14px 14px 10px;font-size:min(1em,18px)}
header{display:flex;align-items:center;gap:12px}
img{width:54px;height:72px}
.w{flex:1;min-width:0}
.h{color:var(--tg-theme-hint-color);font-size:.87em}
.t{font-size:1.75em;line-height:1.15;font-weight:700;overflow-wrap:break-word}
.f{align-self:flex-start;padding:3px 9px;border-radius:99px;background:rgba(242,177,52,.2);font-weight:600;font-size:.87em;white-space:nowrap}
.o{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 2px}
button{margin:0;width:100%}
.o button{min-height:50px;padding:6px 8px;border-radius:14px;border:2px solid transparent;background:var(--tg-theme-secondary-bg-color);color:var(--tg-theme-text-color);opacity:1;font-size:1em;font-weight:500;line-height:1.2;overflow-wrap:anywhere}
.o button:active{border-color:#0b7a80}
.o .y{background:#2f7d3b;color:#fff}
.o .n{background:#cc3d34;color:#fff}
.o .z{grid-column:1/-1}
.a{margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(47,125,59,.13);animation:u .35s}
.a b{font-size:1.13em}
.a p{margin:6px 0 0}
.s{margin:10px 0 0;text-align:center;font-size:.93em}
#g{margin-top:10px;padding:12px;border-radius:14px;background:#0b7a80;color:#fff;font-weight:600}
.j{animation:j .5s}
@keyframes u{from{transform:translateY(8px)}}
@keyframes j{30%{transform:translateY(-9px)}60%{transform:none}80%{transform:translateY(-4px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
[hidden]{display:none!important}
</style>
<header><img id="b" src="${BOTA}"><div class="w"><div class="h" id="h"></div><div class="t" id="t"></div></div><div class="f" id="f"></div></header>
<div class="o" id="o"></div>
<div class="a" id="a" hidden><b id="m"></b><p><i id="e"></i></p><p class="h" id="u"></p></div>
<p class="s" id="s" hidden></p>
<button id="g" hidden></button>
<script>
const T=window.TelegramWidget,$=i=>document.getElementById(i),read=t=>{try{return JSON.parse(t)}catch{return null}};
const q=read(T.publicData),kept=read(localStorage.getItem('pick'));
let r=read(T.chatData),pick=r?r.pick:kept,busy=false,sent=false,failed=false;
const set=(i,t)=>{$(i).hidden=!t;$(i).textContent=t||''};
const opts=q.options.map((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{if(pick===null)answer(i)};$('o').appendChild(b);return b});
function draw(){
const done=pick!==null,ok=pick===q.right;
set('h',done?ok?"To'g'ri!":"Bu safar emas":"Bugungi so'z");
set('t',q.word);
set('f',!done&&q.streak>1?'🔥 '+q.streak:'');
opts.forEach((b,i)=>{b.className=done?i===q.right?ok?'y z':'y':'n':'';b.disabled=done;b.hidden=done&&i!==q.right&&i!==pick});
$('a').hidden=!done;
set('m',q.word+': '+q.meaning);set('e',q.example[0]);set('u',q.example[1]);
set('s',failed?"Javobingiz botga yetib bormadi":!r||r.streak===null?'':r.streak>1?"🔥 So'z seriyangiz: "+r.streak+' kun':"🔥 So'z seriyangiz boshlandi. Ertaga yangi so'z!");
set('g',!done||busy?'':failed||!r?'Qayta yuborish':sent?'':"So'z topish o'yini");
}
function ask(data,then){
busy=true;failed=false;
T.request(data).then(a=>{busy=false;then(read(a.result))},()=>{busy=false;failed=true}).then(draw);
draw();
}
const send=()=>ask('quiz:'+q.day+':'+pick+':'+q.right+':'+q.word,a=>{if(a){r=a;pick=a.pick}else failed=true});
function answer(i){
pick=i;
try{localStorage.setItem('pick',i)}catch{}
if(i===q.right){$('b').className='j';T.HapticFeedback.notificationOccurred('success')}else T.HapticFeedback.impactOccurred('light');
send();
}
$('g').onclick=()=>r?ask('wordle',()=>{sent=true}):send();
T.onEvent('chatDataChanged',()=>{r=read(T.chatData)||r;if(r)pick=r.pick;draw()});
draw();
</script>`;
