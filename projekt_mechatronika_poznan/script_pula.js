/* LOGIKA TESTU AI VS HUMAN */

const rawData = {
    easy: {
        ludzie: [{ h: "images/easy/Cieszy_Morde.jpg", ai: "images/easy/Bomba_ai.png" }, { h: "img/easy/h_r.jpg", ai: "images/easy/Ai_1.png" }],
        architektura: [{ h: "img/easy/h_d1.jpg", ai: "images/easy/Ai_3.jpg" }],
        tekst: [{ h: "img/easy/h_g.jpg", ai: "img/easy/ai_g.jpg" }]
    },
    medium: {
        natura: [{ h: "img/med/h_l.jpg", ai: "img/med/ai_l.jpg" }],
        zwierzeta: [{ h: "img/med/h_p.jpg", ai: "img/med/ai_p.jpg" }]
    },
    hard: {
        detale: [{ h: "img/hard/h_o.jpg", ai: "img/hard/ai_o.jpg" }],
        oswietlenie: [{ h: "img/hard/h_c.jpg", ai: "img/hard/ai_c.jpg" }]
    }
};

let sessionData = {
    sessionId: 'SID-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
    ageGroup: '',
    totalCorrect: 0,
    details: []
};

let currentRoundIdx = 0;
let selectedSlot = null;
let correctSlot = null;
let shuffledQuestions = [];

function showScreen(id) {
    document.querySelectorAll('.game-card > div').forEach(d => d.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

function shuffle(arr) { return arr.sort(() => Math.random() - 0.5); }

function prepareLevel(levelName, count) {
    let pool = [];
    for (let cat in rawData[levelName]) {
        pool = pool.concat(rawData[levelName][cat]);
    }
    return shuffle([...pool]).slice(0, count);
}

function startTest(age) {
    sessionData.ageGroup = age;
    // Losujemy 10 pytań z każdego poziomu
    shuffledQuestions = [
        ...prepareLevel('easy', 10),
        ...prepareLevel('medium', 10),
        ...prepareLevel('hard', 10)
    ];
    showScreen('screen-game');
    loadQuestion();
}

function loadQuestion() {
    const q = shuffledQuestions[currentRoundIdx];
    selectedSlot = null;
    document.getElementById('confirmBtn').disabled = true;
    document.getElementById('round-num').innerText = currentRoundIdx + 1;

    const tag = document.getElementById('diff-tag');
    if(currentRoundIdx < 10) { tag.innerText = "ŁATWY"; tag.className = "difficulty-badge easy"; }
    else if(currentRoundIdx < 20) { tag.innerText = "ŚREDNI"; tag.className = "difficulty-badge medium"; }
    else { tag.innerText = "TRUDNY"; tag.className = "difficulty-badge hard"; }

    correctSlot = Math.random() > 0.5 ? 0 : 1;
    render(0, correctSlot === 0 ? q.h : q.ai);
    render(1, correctSlot === 1 ? q.h : q.ai);
}

function render(slotIdx, path) {
    const box = document.getElementById(`box-${slotIdx}`);
    const isVid = path.toLowerCase().endsWith('.mp4');
    box.innerHTML = isVid 
        ? `<video src="${path}" class="slot" muted loop playsinline onclick="select(${slotIdx})"></video>`
        : `<img src="${path}" class="slot" onclick="select(${slotIdx})">`;
    if(isVid) box.querySelector('video').play();
}

function select(idx) {
    selectedSlot = idx;
    document.querySelectorAll('.slot').forEach((s, i) => s.classList.toggle('wybrany', i === idx));
    document.getElementById('confirmBtn').disabled = false;
}

function submitAnswer() {
    const isCorrect = (selectedSlot === correctSlot);
    if(isCorrect) sessionData.totalCorrect++;
    sessionData.details.push({
        round: currentRoundIdx + 1,
        isCorrect: isCorrect,
        difficulty: currentRoundIdx < 10 ? 'easy' : (currentRoundIdx < 20 ? 'medium' : 'hard')
    });
    currentRoundIdx++;
    if(currentRoundIdx < 30) loadQuestion(); else finishTest();
}

function finishTest() {
    showScreen('screen-results');
    document.getElementById('final-score').innerText = `${sessionData.totalCorrect} / 30`;
    const res = { easy: 0, medium: 0, hard: 0 };
    sessionData.details.forEach(d => { if(d.isCorrect) res[d.difficulty]++; });
    document.getElementById('res-easy').innerText = res.easy + "/10";
    document.getElementById('res-medium').innerText = res.medium + "/10";
    document.getElementById('res-hard').innerText = res.hard + "/10";
    
    saveToDatabase(sessionData);
}

function saveToDatabase(data) {
    fetch('save.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(res => {
        if(res.status === "success") {
            document.getElementById('db-status').innerText = "Dane zapisane pomyślnie.";
            document.getElementById('db-status').className = "badge bg-success";
        } else {
            throw new Error(res.message);
        }
    })
    .catch((err) => {
        console.error("Błąd zapisu:", err);
        document.getElementById('db-status').innerText = "Błąd zapisu do bazy!";
        document.getElementById('db-status').className = "badge bg-danger";
    });
}