
const STORE='jsStartAcademyProgressV1';
function getProgress(){try{return JSON.parse(localStorage.getItem(STORE))||{completed:{},tests:{},tasks:{}}}catch(e){return {completed:{},tests:{},tasks:{}}}}
function saveProgress(p){localStorage.setItem(STORE,JSON.stringify(p))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderHome(){
 const p=getProgress(), grid=document.getElementById('moduleGrid');
 const picker=document.getElementById('homeModuleSelect');
 if(picker){
   picker.innerHTML=JS_MODULES.map(m=>`<option value="${m.id}">Модуль ${m.id} — ${esc(m.name)}</option>`).join('');
   document.getElementById('openSelectedModule').onclick=()=>location.href='practice.html?module='+picker.value;
 }
 grid.innerHTML=JS_MODULES.map(m=>{const done=!!p.completed[m.id],score=p.tests[m.id];return `<a class="module-card card" href="practice.html?module=${m.id}"><div class="module-card-top"><span class="num">${String(m.id).padStart(2,'0')}</span><span class="module-card-label">${done?'Изучен':score!==undefined?'Тест пройден':'В программе'}</span></div><div class="module-card-content"><h3>${esc(m.name)}</h3><p>${esc(m.topic)}</p></div><div class="module-card-bottom"><div class="progress"><span style="width:${done?100:score!==undefined?score:0}%"></span></div><span class="tag">${done?'✓ Модуль изучен':score!==undefined?'Результат теста: '+score+'%':'Перейти к уроку →'}</span></div></a>`}).join('');
 const done=Object.keys(p.completed).filter(k=>p.completed[k]).length,tests=Object.keys(p.tests).length,best=tests?Math.max(...Object.values(p.tests))+'%':'—';
 document.getElementById('doneModules').textContent=done+'/10';document.getElementById('doneTests').textContent=tests+'/10';document.getElementById('bestScore').textContent=best;document.getElementById('overallBar').style.width=((done+tests)/20*100)+'%';
}
let currentModule=1,qIndex=0,answers={},answered=false;
function initPractice(){
 const sel=document.getElementById('moduleSelect');sel.innerHTML=JS_MODULES.map(m=>`<option value="${m.id}">Модуль ${m.id}: ${m.name}</option>`).join('');
 const params=new URLSearchParams(location.search);currentModule=Math.min(10,Math.max(1,Number(params.get('module'))||1));sel.value=currentModule;
 sel.addEventListener('change',()=>loadModule(Number(sel.value)));
 document.getElementById('runCode').onclick=runUserCode;
 document.getElementById('resetCode').onclick=()=>{document.getElementById('codeInput').value=exampleFor(currentModule);document.getElementById('codeOutput').textContent='Пример восстановлен.'};
 document.getElementById('taskDone').onclick=markTask;
 document.getElementById('nextQuestion').onclick=nextQuestion;
 document.getElementById('restartQuiz').onclick=()=>{qIndex=0;answers={};answered=false;renderQuestion()};
 loadModule(currentModule);
}
function exampleFor(id){return JS_MODULES[id-1].example}
function loadModule(id){
 currentModule=id;qIndex=0;answers={};answered=false;
 document.getElementById('moduleSelect').value=id;document.getElementById('codeInput').value=exampleFor(id);document.getElementById('codeOutput').textContent='Нажми «Запустить код».';
 const m=JS_MODULES[id-1],p=getProgress();
 document.getElementById('lessonTitle').textContent='Модуль '+id+'. '+m.topic;
 document.getElementById('lessonTheory').textContent=m.theory;
 document.getElementById('lessonExample').textContent=m.example;
 document.getElementById('lessonTip').textContent=m.tip;
 const detailHost=document.getElementById('lessonDetails');
 if(detailHost) detailHost.innerHTML=(m.details||[]).map((d,i)=>`<section class="lesson-detail"><h3>${i+1}. ${esc(d.heading)}</h3><p class="muted">${esc(d.text)}</p>${d.example?`<div class="example-label">Пример</div><pre class="code lesson-code">${esc(d.example)}</pre>`:''}</section>`).join('')+`<section class="exam-notes"><div class="eyebrow">Подготовка к тесту</div><h3>Что важно знать по этой теме</h3><p class="muted">Эти пункты соответствуют вопросам теста. Прочитай объяснение и посмотри пример перед проверкой знаний.</p><div class="exam-note-grid">${(m.examNotes||[]).map((n,i)=>`<article class="exam-note"><h4>${i+1}. ${esc(n.heading)}</h4><p>${esc(n.text)}</p><div class="example-label">Пример</div><pre class="code lesson-code">${esc(n.example)}</pre></article>`).join('')}</div></section>`;
 (m.quiz||[]).forEach((q,i)=>{if(m.examNotes&&m.examNotes[i])q.explain=m.examNotes[i].text;});
 const videoHost=document.getElementById('moduleVideos');
 if(videoHost){const videos=m.videos||[];videoHost.innerHTML=videos.map(v=>{const seconds=Math.max(0,Number(v.start)||0);const stamp=esc(v.stamp||"00:00");const directUrl=`https://youtu.be/maPRR_jjyOE?t=${seconds}`;const embedUrl=`https://www.youtube-nocookie.com/embed/maPRR_jjyOE?start=${seconds}&rel=0`;return `<article class="video-lesson"><div class="video-heading"><div><h3>${esc(v.title)}</h3><p class="muted">Начало темы: <strong>${stamp}</strong> (${seconds} сек.)</p></div><a class="btn secondary" href="${directUrl}" target="_blank" rel="noopener noreferrer">Открыть с ${stamp} на YouTube ↗</a></div><div class="video-frame"><iframe src="${embedUrl}" title="${esc(v.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><p class="muted video-note">${esc(v.note)} Видео можно смотреть прямо здесь и разворачивать на весь экран. Если YouTube запрещает встроенное воспроизведение, используй кнопку над плеером.</p></article>`;}).join('');}

 document.getElementById('taskTitle').textContent='Задание: '+m.name;
 const tasks=[
 'Выведи в консоль короткое сообщение о том, что ты изучаешь JavaScript.',
 'Создай const с именем и let со счётом. Увеличь счёт и выведи оба значения.',
 'Создай переменные разных типов и выведи для каждой результат typeof.',
 'Вычисли остаток от деления 17 на 5 и проверь, больше ли 17 числа 10.',
 'Напиши условие: если число больше 10 — выведи «Большое», иначе — «Небольшое».',
 'С помощью for выведи числа от 1 до 5.',
 'Создай функцию, которая принимает два числа и возвращает их сумму.',
 'Создай массив из трёх любимых игр и выведи второй элемент.',
 'Создай объект с полями name и age, затем выведи name.',
 'Найди кнопку по id и добавь обработчик click, который меняет текст сообщения.'
 ];
 document.getElementById('taskText').textContent=tasks[id-1];
 document.getElementById('taskHint').textContent='Подсказка: используй пример и теорию модуля «'+m.name+'». Попробуй сначала самостоятельно, затем запусти код в редакторе выше.';
 document.getElementById('taskStatus').textContent=p.tasks[id]?'✓ Выполнено':'';
 document.getElementById('taskDone').textContent=p.tasks[id]?'Отменить отметку':'Отметить задание выполненным';
 document.getElementById('quizModule').textContent='Модуль '+id+': '+m.name;renderQuestion();
}
function markTask(){const p=getProgress();p.tasks[currentModule]=!p.tasks[currentModule];saveProgress(p);document.getElementById('taskStatus').textContent=p.tasks[currentModule]?'✓ Выполнено':'';document.getElementById('taskDone').textContent=p.tasks[currentModule]?'Отменить отметку':'Отметить задание выполненным'}
function runUserCode(){
 const code=document.getElementById('codeInput').value, out=document.getElementById('codeOutput');out.textContent='Выполнение…';
 const frame=document.createElement('iframe');frame.sandbox='allow-scripts';frame.style.display='none';
 const safe=code.replace(/<\/script/gi,'<\\/script');
 frame.srcdoc=`<script>const logs=[];const old=console.log;console.log=(...a)=>logs.push(a.map(x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' '));try{new Function(${JSON.stringify(safe)})();parent.postMessage({type:'jsstart-output',logs,error:null},'*')}catch(e){parent.postMessage({type:'jsstart-output',logs,error:e.message},'*')}<\/script>`;
 const handler=e=>{if(e.data&&e.data.type==='jsstart-output'){window.removeEventListener('message',handler);out.textContent=(e.data.logs||[]).join('\n')||'(Код выполнен, console.log ничего не вывел)';if(e.data.error)out.textContent+='\\nОшибка: '+e.data.error;frame.remove()}};
 window.addEventListener('message',handler);document.body.appendChild(frame);setTimeout(()=>{window.removeEventListener('message',handler);if(frame.isConnected){out.textContent='Выполнение остановлено по тайм-ауту.';frame.remove()}},1800);
}
function renderQuestion(){
 const m=JS_MODULES[currentModule-1],q=m.quiz[qIndex];
 document.getElementById('quizProgress').textContent=`Вопрос ${qIndex+1} из 10`;document.getElementById('quizBar').style.width=(qIndex/10*100)+'%';document.getElementById('questionText').textContent=q.q;
 document.getElementById('options').innerHTML=q.opts.map((o,i)=>`<button class="quiz-option" data-i="${i}">${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join('');
 document.querySelectorAll('.quiz-option').forEach(b=>b.onclick=()=>chooseAnswer(Number(b.dataset.i)));
 document.getElementById('feedback').classList.add('hide');document.getElementById('nextQuestion').disabled=true;document.getElementById('nextQuestion').textContent=qIndex===9?'Завершить тест':'Далее →';document.getElementById('quizResult').classList.add('hide');answered=false;
}
function chooseAnswer(i){if(answered)return;answered=true;const q=JS_MODULES[currentModule-1].quiz[qIndex],ok=i===q.a;answers[qIndex]=ok;document.querySelectorAll('.quiz-option').forEach((b,n)=>{b.disabled=true;if(n===q.a)b.classList.add('correct');if(n===i&&!ok)b.classList.add('wrong')});const f=document.getElementById('feedback');f.textContent=(ok?'Верно! Отличная работа. ':'Пока неверно. Правильный ответ: '+q.opts[q.a]+'. ')+(q.explain||'');f.classList.remove('hide');document.getElementById('nextQuestion').disabled=false}
function nextQuestion(){if(!answered)return;if(qIndex<9){qIndex++;renderQuestion();return}const score=Object.values(answers).filter(Boolean).length*10,p=getProgress();p.tests[currentModule]=Math.max(p.tests[currentModule]||0,score);if(score>=70)p.completed[currentModule]=true;saveProgress(p);document.getElementById('quizBar').style.width='100%';document.getElementById('options').innerHTML='';document.getElementById('questionText').textContent='Тест завершён!';document.getElementById('feedback').classList.add('hide');document.getElementById('nextQuestion').disabled=true;document.getElementById('quizResult').innerHTML=`<h2>Твой результат: ${score}/100</h2><p class="muted">${score>=70?'Модуль отмечен как изученный. Отличный результат!':'Попробуй повторить теорию и пройти тест ещё раз.'}</p><button class="btn" onclick="location.href='index.html'">К списку модулей</button>`;document.getElementById('quizResult').classList.remove('hide');document.getElementById('quizProgress').textContent='10 из 10';}
const refs=window.JS_REFERENCE||[
['console.log()','Выводит сообщение в консоль.','console.log("Привет!");'],
['let','Объявляет переменную, которой можно присваивать новое значение.','let score = 0; score = 10;'],
['const','Объявляет переменную, которую нельзя переназначить.','const siteName = "JS Start";'],
['string','Тип данных для текста.','const city = "Тирасполь";'],
['number','Тип данных для чисел.','const price = 125;'],
['boolean','Логический тип: true или false.','const isOnline = true;'],
['typeof','Возвращает строку с типом значения.','console.log(typeof 42);'],
['if / else','Выполняет код в зависимости от условия.','if (score >= 50) { console.log("Сдал"); } else { console.log("Повтори"); }'],
['for','Цикл с начальным значением, условием и шагом.','for (let i = 0; i < 3; i++) { console.log(i); }'],
['while','Повторяет код, пока условие истинно.','while (count > 0) { count--; }'],
['function','Объявляет функцию.','function greet(name) { return "Привет, " + name; }'],
['return','Возвращает значение из функции.','function square(n) { return n * n; }'],
['Массив []','Упорядоченный список значений с индексами от нуля.','const colors = ["синий", "зелёный"];'],
['push()','Добавляет элемент в конец массива.','colors.push("жёлтый");'],
['map()','Создаёт новый массив, преобразуя каждый элемент.','const doubled = [1,2,3].map(n => n * 2);'],
['filter()','Создаёт массив элементов, прошедших проверку.','const adults = ages.filter(age => age >= 18);'],
['Объект {}','Хранит свойства в формате ключ–значение.','const user = { name: "Аня", age: 15 };'],
['this','В методе объекта обычно ссылается на объект-владелец вызова.','const user = { name: "Аня", say(){ return this.name; } };'],
['DOM','Объектная модель документа — представление HTML-страницы в виде объектов.','document.querySelector("h1");'],
['querySelector()','Находит первый элемент, подходящий под CSS-селектор.','const title = document.querySelector("#title");'],
['textContent','Читает или задаёт текстовое содержимое элемента.','title.textContent = "Новый заголовок";'],
['addEventListener()','Добавляет обработчик события элементу.','button.addEventListener("click", () => alert("Клик!"));'],
['===','Сравнивает значения без автоматического преобразования типов.','5 === "5" // false'],
['&& / || / !','Логические И, ИЛИ и НЕ.','isReady && hasAccess']
];
function initReference(){const list=document.getElementById('refList'),input=document.getElementById('refSearch');function render(){const q=input.value.toLowerCase();const found=refs.filter(r=>r.join(' ').toLowerCase().includes(q));list.innerHTML=found.map(r=>`<article class="card ref-item"><h3>${esc(r[0])}</h3><p class="muted">${esc(r[1])}</p><div class="code">${esc(r[2])}</div></article>`).join('')||'<p class="muted">Ничего не найдено. Попробуй другой запрос.</p>'}input.addEventListener('input',render);render()}
