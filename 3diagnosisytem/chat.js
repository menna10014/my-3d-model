const params = new URLSearchParams(window.location.search);
const region = params.get("region") || "General";

let db = [];
let questions = [];
let answers = {};
let step = 0;

const dict = {
    "Peptic ulcer diseae": "قرحة المعدة", "Hepatitis B": "التهاب الكبد B", "Hepatitis C": "التهاب الكبد C",
    "Tuberculosis": "السل/الدرن", "Common Cold": "نزلات البرد", "Pneumonia": "الالتهاب الرئوي",
    "vomiting": "القيء", "abdominal_pain": "ألم البطن", "chest_pain": "ألم الصدر", "cough": "السعال",
    "high_fever": "حمى", "breathlessness": "ضيق تنفس", "fatigue": "تعب", "loss_of_appetite": "فقدان شهية"
};

fetch("abdomen_chest_diseases.csv").then(r => r.text()).then(csv => {
    parseCSV(csv);
    startAI();
});

function parseCSV(text) {
    const rows = text.split("\n").filter(r => r.trim() !== "");
    const headers = rows[0].split(",").map(h => h.trim());
    for(let i=1; i<rows.length; i++) {
        let cols = rows[i].split(",");
        let obj = {};
        headers.forEach((h, idx) => obj[h] = cols[idx]?.trim().replace(/"/g, ""));
        db.push(obj);
    }
}

function startAI() {
    addMessage("system", `بدأنا فحص منطقة <b>${dict[region] || region}</b>. أجب عن الأسئلة التالية:`);
    let sSet = new Set();
    db.forEach(d => { for(let i=1; i<=17; i++) if(d[`Symptom_${i}`]?.length > 2) sSet.add(d[`Symptom_${i}`]); });
    questions = Array.from(sSet).sort(() => 0.5 - Math.random()).slice(0, 6);
    ask();
}

function ask() {
    if (step < questions.length) {
        let ar = dict[questions[step]] || questions[step].replace(/_/g, " ");
        addMessage("system", `هل تعاني من <b>${ar}</b>؟`);
        renderBtns();
    } else {
        showFinal();
    }
}

function showFinal() {
    let scores = db.map(d => {
        let s = 0;
        for(let i=1; i<=17; i++) if(d[`Symptom_${i}`] && answers[d[`Symptom_${i}`]]) s++;
        return { name: d.Disease, score: s, treat: d.Initial_Treatment };
    });
    scores.sort((a,b) => b.score - a.score);
    let top = scores[0];

    let html = `
        <div class="diag-card" style="text-align:center; padding:10px;">
            <h2 style="color:var(--dark)">${dict[top.name] || top.name}</h2>
            <p style="font-size:14px; color:#666;">${top.treat}</p>
            <button onclick="window.location.href='index.html'" class="primary-btn" style="padding:10px; margin-top:10px;">فحص جزء آخر</button>
        </div>
    `;
    addMessage("system", html);
}

function addMessage(t, txt) {
    const b = document.getElementById("chatBox");
    const d = document.createElement("div");
    d.className = `msg ${t}`;
    d.innerHTML = txt;
    b.appendChild(d);
    b.scrollTop = b.scrollHeight;
}

function renderBtns() {
    document.getElementById("inputArea").innerHTML = `
        <button class="opt-btn" onclick="send('yes')">نعم</button>
        <button class="opt-btn" onclick="send('no')">لا</button>
    `;
}

function send(v) {
    answers[questions[step]] = (v === 'yes');
    addMessage("user", v === 'yes' ? "نعم" : "لا");
    document.getElementById("inputArea").innerHTML = "";
    step++;
    setTimeout(ask, 500);
}