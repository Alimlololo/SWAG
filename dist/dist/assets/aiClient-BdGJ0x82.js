function y(e){return e?e.trim().replace(/^["']|["']$/g,""):""}function g(){const n="AIzaSyBIQYuHG7UApki0vr9BCdcvhbLjNCIrpaw,AIzaSyAHJIz8jEUTN3JDs_d_htZ-m_OtE2apnh8".split(",").map(t=>y(t)).filter(Boolean);if(n.length)return n;const s=y(void 0);if(!s||s.includes("PASTE_YOUR_REAL_KEY_HERE"))throw new Error("Не задан VITE_GEMINI_API_KEY или VITE_GEMINI_API_KEYS в .env.local");return[s]}async function d(e){var i,r,o,a;const n=g(),s=["gemini-2.5-flash","gemini-2.0-flash"];let t="Не удалось получить ответ от Gemini.";for(const u of n){let p=!1;for(const $ of s){const h=`https://generativelanguage.googleapis.com/v1beta/models/${$}:generateContent?key=${u}`,c=await fetch(h,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:e}]}]})});if(c.ok){const f=(a=(o=(r=(i=(await c.json()).candidates)==null?void 0:i[0])==null?void 0:r.content)==null?void 0:o.parts)==null?void 0:a.map(A=>A.text??"").join(`
`).trim();if(!f)throw new Error("Gemini вернул пустой ответ");return f}const l=await c.text();if(l.includes("API_KEY_INVALID")){t="Один из ключей Gemini недействителен. Проверь ключи в .env.local и убедись, что Gemini API включен.",p=!0;break}if(l.includes("RESOURCE_EXHAUSTED")||c.status===429){const m=l.match(/retry in ([0-9.]+)s/i);t=`Лимит Gemini временно исчерпан (429). Повтори через ~${m?Math.ceil(Number(m[1])):30}с или добавь еще ключи.`;continue}if(l.includes("NOT_FOUND")){t="Указанная модель Gemini недоступна. Перезапусти приложение.";continue}t=`Ошибка Gemini API: ${c.status}. ${l}`}}throw new Error(t)}function I(e){const n=e.incidents.length?e.incidents.map((t,i)=>`${i+1}. ${t}`).join(`
`):"Активных инцидентов нет.",s=e.impacts.length?e.impacts.map((t,i)=>`${i+1}. ${t}`).join(`
`):"Прогнозных сценариев нет.";return`
Ты помощник диспетчерского центра Smart Pipe Almaty.
Ответь на русском языке.
Пиши только фактами из входных данных, без теории и без предположений.
Если есть числа, проценты, сроки или районы — обязательно укажи их.
Верни только JSON без markdown и пояснений в формате:
{
  "facts": ["факт 1", "факт 2", "факт 3"],
  "criticality": "краткая оценка критичности на основе фактов",
  "actions": ["действие 1", "действие 2", "действие 3"]
}
Ограничения:
- facts: 2-4 коротких пункта
- actions: 2-4 коротких пункта
- каждый пункт до 140 символов
- никаких вводных фраз, только содержание

Инциденты:
${n}

Прогноз цифрового двойника:
${s}
`}function E(e){const n=e.trim(),s=n.startsWith("{")?n:n.slice(n.indexOf("{"),n.lastIndexOf("}")+1),t=JSON.parse(s),i=Array.isArray(t.facts)?t.facts.filter(a=>typeof a=="string").map(a=>a.trim()).filter(Boolean):[],r=Array.isArray(t.actions)?t.actions.filter(a=>typeof a=="string").map(a=>a.trim()).filter(Boolean):[],o=typeof t.criticality=="string"?t.criticality.trim():"";if(!i.length||!r.length||!o)throw new Error("Некорректный формат AI-ответа");return{facts:i,criticality:o,actions:r}}function w(e){const n=e.split(`
`).map(s=>s.replace(/^[-*0-9.\s]+/,"").trim()).filter(Boolean);return{facts:n.slice(0,3).length?n.slice(0,3):["Нет структурированных фактов в ответе AI."],criticality:n.find(s=>/крит|риск|высок|средн|низк/i.test(s))??"Критичность не определена явно.",actions:n.slice(3,6).length?n.slice(3,6):["Проверьте инциденты вручную и уточните приоритет."]}}async function S(e){const n=await d(I(e));try{return{...E(n),raw:n}}catch{return{...w(n),raw:n}}}async function _(e){const s=`
Ты AI-ассистент Smart Pipe Almaty.
Ты должен отвечать логично и естественно.

Правила поведения:
- Если вопрос бытовой (например: "привет", "как дела", "спасибо", "кто ты"), отвечай коротко и по-человечески, 1-2 предложения.
- Если вопрос по системе/рискам/прогнозам, отвечай строго по данным из контекста и пиши фактами.
- Если вопрос неполный, сначала уточни 1 коротким вопросом.
- Не придумывай данные, которых нет.
- Если пользователь пишет эмоционально или грубо, отвечай спокойно и по делу.
- Держи ответ максимально коротким и понятным.

Для аналитических вопросов используй формат:
1) Факты: 1-2 короткие строки с числами.
2) Критичность: 1 строка.
3) Действие: 1-2 коротких шага.

Ограничения по длине:
- максимум 6 строк в ответе;
- максимум 420 символов;
- без markdown, без звездочек, без длинных вступлений.

Не пиши теорию и "в целом". Если данных не хватает — скажи это одной строкой.

Последние сообщения чата:
${(e.history??[]).slice(-8).map((t,i)=>`${i+1}. ${t.role==="assistant"?"Ассистент":"Пользователь"}: ${t.text}`).join(`
`)||"История пуста."}

Вопрос:
${e.question}

KPI:
${e.context.kpis.map((t,i)=>`${i+1}. ${t}`).join(`
`)}

AI-решения по датчикам:
${e.context.aiDecisions.map((t,i)=>`${i+1}. ${t}`).join(`
`)}

Прогноз цифрового двойника:
${e.context.twinForecasts.map((t,i)=>`${i+1}. ${t}`).join(`
`)}

Интернет-сигналы (live):
${e.context.internetSignals.map((t,i)=>`${i+1}. ${t}`).join(`
`)}
`;return d(s)}export{_ as a,S as g};
