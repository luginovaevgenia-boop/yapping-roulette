import { topics, categories, directions, topicsForDirection } from './topics.js?v=topics-20261204';
import { STORAGE_KEY, MAX_SPINS, localDate, freshState, normalizeState, drawTopic, resultTopicId } from './state.js?v=topics-20261204';
const $ = id => document.getElementById(id);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const topicById = id => topics.find(topic => topic.id === id);
let storageEnabled = true;
let state = readState(), spinning = false, rotation = 0, spinTimer, toastTimer;
let revealedId = state.selected || state.drawn.at(-1);
let resultVisible = true;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function readState() {
  try { return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
  catch { return freshState(); }
}
function saveState() {
  if (!storageEnabled) return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { storageEnabled = false; $('storage-notice').hidden = false; }
}
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message; $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3200);
}
function resetIfNewDay() {
  if (state.date === localDate()) return false;
  clearTimeout(spinTimer); spinning = false;
  state = freshState(); revealedId = null; resultVisible = false; saveState(); render();
  toast('Новый день — три новые попытки!'); return true;
}
function refreshFromStorage() {
  if (!storageEnabled) { resetIfNewDay(); return; }
  // Re-read before each mutation so another tab cannot grant extra attempts.
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored) state = normalizeState(stored);
  } catch { /* Memory-only mode remains usable when storage is denied. */ }
  resetIfNewDay();
}
let wheelLabels = [];
let wheelDirection;
const colors = ['#FFE637','#FF593E','#FFFBF2','#8DC5F7'];
function buildWheel() {
  wheelDirection = state.direction;
  wheelLabels = state.direction ? Array.from({length: 12}, (_, i) => `ТЕМА ${String(i+1).padStart(2,'0')}`) : Object.values(directions).map(direction => direction.short);
  const svg = $('wheel'); svg.replaceChildren(); const ns = 'http://www.w3.org/2000/svg';
  const segment = 360 / wheelLabels.length;
  for (let i=0; i<wheelLabels.length; i++) {
    const start = (i*segment-90)*Math.PI/180, end = ((i+1)*segment-90)*Math.PI/180;
    const path = document.createElementNS(ns,'path');
    path.setAttribute('d', `M250 250L${250+243*Math.cos(start)} ${250+243*Math.sin(start)}A243 243 0 0 1 ${250+243*Math.cos(end)} ${250+243*Math.sin(end)}Z`);
    path.setAttribute('fill',colors[i%colors.length]);path.setAttribute('stroke','#10100F');path.setAttribute('stroke-width','2');svg.append(path);
    const text = document.createElementNS(ns,'text'); const angle = i*segment+segment/2-90;
    text.setAttribute('x','479'); text.setAttribute('y','255'); text.setAttribute('text-anchor','end');
    text.setAttribute('fill', '#10100F');
    text.setAttribute('transform',`rotate(${angle} 250 250)`); text.textContent = wheelLabels[i]; svg.append(text);
  }
  const ring = document.createElementNS(ns,'circle');
  ring.setAttribute('cx','250');ring.setAttribute('cy','250');ring.setAttribute('r','244');ring.setAttribute('fill','none');ring.setAttribute('stroke','#10100F');ring.setAttribute('stroke-width','5');svg.append(ring);
  const inside = document.createElementNS(ns,'circle');inside.setAttribute('cx','250');inside.setAttribute('cy','250');inside.setAttribute('r','233');inside.setAttribute('fill','none');inside.setAttribute('stroke','#10100F');inside.setAttribute('stroke-width','1');svg.append(inside);
}
function render() {
  const active = document.activeElement;
  const focusArea = active.closest?.('#topic-result, #topics-grid');
  const focusSelector = focusArea && active.dataset.action
    ? `button[data-action="${active.dataset.action}"][data-id="${active.dataset.id}"]` : null;
  const remaining = MAX_SPINS - state.drawn.length;
  document.body.classList.toggle('is-spinning',spinning);
  $('spin-button').disabled = spinning || remaining === 0 || !state.direction;
  $('direction-select').value = state.direction || '';
  $('direction-select').disabled = spinning || remaining === 0;
  $('direction-hint').textContent = remaining === 0 ? 'Новые попытки появятся завтра.' : 'Направление можно менять — попытки остаются общими.';
  if (wheelDirection !== state.direction) buildWheel();
  $('stage-caption').querySelector('.handwritten').textContent = directions[state.direction]?.label || 'Ну что, поболтаем?';
  $('spin-button').querySelector('span').textContent = spinning ? 'Ищем твою тему…' : remaining === 0 ? 'На сегодня всё!' : !state.direction ? 'Сначала выбери направление' : state.drawn.length ? 'Крутить ещё' : 'Крутить рулетку';
  $('attempt-tokens').setAttribute('aria-label',`Осталось попыток: ${remaining}`);
  [...$('attempt-tokens').children].forEach((el,i) => el.classList.toggle('used',i<state.drawn.length));
  $('spin-caption').textContent = remaining === 0 ? 'На сегодня попытки закончились. Выбери одну из выпавших тем.' : '3 попытки. Любая тема — твоя. Новые — завтра.';
  $('topic-count').textContent = `${state.drawn.length} / 3`;
  $('topics-description').textContent = state.selected ? 'Тема выбрана. Можно передумать и взять другую из выпавших.' : 'Три шанса найти ту самую. Выбрать можно любую.';
  renderTopics();
  const current = topicById(resultTopicId(state, revealedId));
  const hasResult = !!current && !spinning && resultVisible;
  $('roulette-stage').classList.toggle('has-result',hasResult);
  $('topic-result').hidden = !hasResult;
  if (hasResult) renderResult(current);
  $('selection-tools').hidden = !state.selected;
  if (focusSelector) $(focusArea.id).querySelector(focusSelector)?.focus({preventScroll:true});
}
function renderTopics() {
  const grid = $('topics-grid'); grid.replaceChildren();
  for (let i=0;i<MAX_SPINS;i++) {
    const topic = topicById(state.drawn[i]);
    if (!topic) {
      const empty = document.createElement('div');empty.className='empty-topic';
      empty.innerHTML=`<span aria-hidden="true">${i+1}</span><p>${['Первая тема ждёт','А вдруг ещё интереснее?','Третья — на удачу'][i]}<br><span>Крути и узнаешь</span></p>`;grid.append(empty);continue;
    }
    const selected = state.selected === topic.id;
    const card = document.createElement('article');card.className=`topic-card${selected?' selected':''}`;card.dataset.topicId=topic.id;
    card.innerHTML=`<div class="topic-meta"><span>${categories[topic.category]}</span><span class="topic-number">0${i+1}</span></div><h3></h3><div class="topic-card-actions"><button class="choose-button" aria-pressed="${selected}" data-action="select" data-id="${topic.id}">${selected?icon('check')+'Тема выбрана':'Выбрать эту тему'}</button><button class="copy-button" data-action="copy" data-id="${topic.id}" aria-label="Скопировать тему ${i+1}">${icon('copy')}Скопировать</button></div>`;
    card.querySelector('h3').textContent=topic.text;grid.append(card);
  }
}
function renderResult(topic) {
  const selected=state.selected===topic.id;
  $('topic-result').innerHTML=`<p class="result-category">${categories[topic.category]}</p><h3 class="result-text"></h3><div class="result-actions"><button class="choose-button" data-action="select" data-id="${topic.id}" aria-pressed="${selected}">${selected?icon('check')+'Тема выбрана':'Выбрать эту тему'}</button><button class="copy-button" data-action="copy" data-id="${topic.id}">${icon('copy')}Скопировать</button></div><p class="result-hint">${selected?'Сохрани Stories-карточку в блоке «Твои темы сегодня».':'Это твой знак снять видео. Или крутануть ещё раз.'}</p>`;
  $('topic-result').querySelector('h3').textContent=topic.text;
}
async function spin() {
  if(spinning) return;
  refreshFromStorage();
  const topic=drawTopic(state);
  if(!topic){render();return;}
  // Reserve the attempt before animating: reloading never loses a drawn topic.
  state.drawn.push(topic.id);revealedId=topic.id;resultVisible=true;saveState();spinning=true;render();
  const segment=360/wheelLabels.length;
  const slot=topicsForDirection(state.direction).findIndex(item=>item.id===topic.id)%wheelLabels.length;
  const target=360-(slot*segment+segment/2);
  rotation+=1080+((target-(rotation%360)+360)%360);
  $('wheel').style.transform=`rotate(${rotation}deg)`;
  spinTimer=setTimeout(()=>{spinning=false;resetIfNewDay();render();},reducedMotion.matches?100:1700);
}
function selectTopic(id) {
  refreshFromStorage(); if(!state.drawn.includes(id)) {render();return;}
  state.selected=id;revealedId=id;resultVisible=true;saveState();render();toast('Тема выбрана. Теперь слово тебе!');
}
async function copyTopic(id) {
  const topic=topicById(id);if(!topic)return;
  try {await navigator.clipboard.writeText(topic.text);toast('Тема скопирована!');}
  catch {
    $('copy-text').value=topic.text;$('copy-dialog').showModal();$('copy-text').focus();$('copy-text').select();
  }
}
function wrapText(ctx,text,maxWidth) {
  const lines=[];let line='';
  for(const word of text.split(' ')) {
    const next=line?`${line} ${word}`:word;
    if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);return lines;
}
async function downloadStory() {
  const topic=topicById(state.selected);if(!topic)return;
  const button=$('download-button');button.disabled=true;button.textContent='Создаём карточку…';
  try {
    await document.fonts.ready;
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#FFFBF2';ctx.fillRect(0,0,1080,1920);
    ctx.fillStyle='#10100F';ctx.font='700 36px Golos';ctx.fillText('ТЕБЕ ТОЧНО ЕСТЬ ЧТО СКАЗАТЬ',70,110);
    ctx.strokeStyle='#10100F';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(70,150);ctx.lineTo(1010,150);ctx.stroke();
    ctx.font='700 160px Oswald';ctx.fillText('YAPPING',63,340);ctx.fillStyle='#10100F';ctx.fillText('ROULETTE',63,510);
    ctx.save();ctx.translate(843,349);ctx.rotate(.15);ctx.fillStyle='#8DC5F7';ctx.beginPath();ctx.ellipse(0,0,117,98,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#10100F';ctx.font='700 54px Oswald';ctx.textAlign='center';ctx.fillText('LET’S',0,-5);ctx.fillText('TALK!',0,58);ctx.restore();
    ctx.fillStyle='#10100F';for(let x=812;x<1020;x+=15)for(let y=613;y<1415;y+=15){ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#FFE637';ctx.fillRect(70,650,925,750);ctx.strokeRect(70,650,925,750);
    ctx.fillStyle='#10100F';ctx.font='700 27px Golos';ctx.fillText(categories[topic.category].toUpperCase(),116,718);
    let size=85, lines;
    do {ctx.font=`700 ${size}px Golos`;lines=wrapText(ctx,topic.text,810);if(lines.length*size*1.23<=480)break;size-=3;}while(size>40);
    const lineHeight=size*1.23;const start=825+(460-lines.length*lineHeight)/2;
    lines.forEach((line,i)=>ctx.fillText(line,116,start+i*lineHeight));
    ctx.font='700 24px Golos';ctx.fillText('ТВОЯ ТЕМА ДЛЯ REELS',116,1345);
    ctx.save();ctx.translate(557,1504);ctx.rotate(-.045);ctx.fillStyle='#FF593E';ctx.fillRect(-487,-20,974,100);ctx.strokeRect(-487,-20,974,100);ctx.fillStyle='#10100F';ctx.textAlign='center';ctx.font='700 43px Oswald';ctx.fillText('КРУТИ. БОЛТАЙ. ВЫКЛАДЫВАЙ.',0,48);ctx.restore();
    ctx.fillStyle='#10100F';ctx.textAlign='center';ctx.font='700 35px Golos';ctx.fillText('Created by @evgeniya_luginova',540,1765);
    ctx.font='400 25px Golos';ctx.fillText('Не ищи идеальные слова. Начни со своих.',540,1825);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw new Error('PNG creation failed');
    const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`yapping-roulette-${state.date}.png`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);toast('Stories-карточка готова!');
  }catch{toast('Не удалось создать карточку. Попробуй скачать ещё раз.');}
  finally{button.disabled=false;button.innerHTML=icon('download')+'Скачать карточку для сторис';}
}
for (const [value, direction] of Object.entries(directions)) {
  const option=document.createElement('option');option.value=value;option.textContent=direction.label;$('direction-select').append(option);
}
$('direction-select').addEventListener('change',()=>{
  const chosenDirection=$('direction-select').value;
  refreshFromStorage();
  if(spinning || state.drawn.length>=MAX_SPINS){render();return;}
  state.direction=Object.hasOwn(directions,chosenDirection)?chosenDirection:null;
  resultVisible=false;
  saveState();render();
});
$('spin-button').addEventListener('click',()=>{
  if(navigator.locks)navigator.locks.request(STORAGE_KEY,spin).catch(()=>toast('Не удалось запустить рулетку. Попробуй ещё раз.'));
  else spin();
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');if(!button)return;
  const id=Number(button.dataset.id);
  if(button.dataset.action==='copy')copyTopic(id);
  else if(button.dataset.action==='select')selectTopic(id);
});
$('download-button').addEventListener('click',downloadStory);
$('change-button').addEventListener('click',()=>{
  refreshFromStorage();state.selected=null;revealedId=state.drawn.at(-1);saveState();render();
  $('today').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'});
  $('topics-grid').querySelector('.choose-button')?.focus({preventScroll:true});
});
window.addEventListener('storage',event=>{
  if(!storageEnabled || event.key!==STORAGE_KEY)return;
  clearTimeout(spinTimer);spinning=false;state=readState();resultVisible=true;revealedId=state.selected||state.drawn.at(-1);render();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){resetIfNewDay();if(!spinning){refreshFromStorage();render();}}});
// Catch midnight while the page is open, including after device sleep.
setInterval(resetIfNewDay,15000);
$('year').textContent=new Date().getFullYear();buildWheel();saveState();render();

// Enable home-screen installation and the cached app shell on iOS and Android.
if ('serviceWorker' in navigator) {
  const registerAppShell = () => navigator.serviceWorker.register(new URL('./sw.js', import.meta.url), {
    scope: new URL('./', import.meta.url).href,
    updateViaCache: 'none'
  }).catch(() => { /* The website still works when service workers are unavailable. */ });
  if (document.readyState === 'complete') registerAppShell();
  else window.addEventListener('load', registerAppShell, { once: true });
}
