const STORAGE_KEY = "careerStartResultV1";
const PROFILE_KEY = "careerStartProfileV1";

function $(selector) {
  return document.querySelector(selector);
}

function renderTestPage() {
  if (!$("#startTestBtn")) return;

  const studentInput = $("#studentName");
  const gradeInput = $("#studentGrade");
  const startBtn = $("#startTestBtn");
  startBtn.addEventListener("click", () => {
    if (!studentInput.value.trim()) {
      alert("Аты-жөніңізді енгізіңіз.");
      studentInput.focus();
      return;
    }
    if (gradeInput && !gradeInput.value) {
      alert("Сыныбыңызды таңдаңыз.");
      gradeInput.focus();
      return;
    }
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({ name: studentInput.value.trim(), grade: gradeInput ? gradeInput.value : "" })
    );
    window.location.href = "test_process.html";
  });
}

function renderTestProcessPage() {
  if (!$("#questionIndex")) return;
  const rawProfile = localStorage.getItem(PROFILE_KEY);
  if (!rawProfile) {
    window.location.href = "test.html";
    return;
  }
  const profile = JSON.parse(rawProfile);

  let current = 0;
  const answers = new Array(QUESTIONS.length).fill(0);
  const optionLetters = ["A", "B", "C", "D", "E"];
  const scaleLabels = [
    "Мүлде сай емес",
    "Көбіне сай емес",
    "Бейтарап",
    "Көбіне сай",
    "Толық сай",
  ];

  const questionIndex = $("#questionIndex");
  const questionText = $("#questionText");
  const questionCategory = $("#questionCategory");
  const progressText = $("#progressText");
  const progressPercent = $("#progressPercent");
  const progressFill = $("#progressFill");
  const answerScale = $("#answerScale");
  const nextBtn = $("#nextBtn");
  const prevBtn = $("#prevBtn");

  function paintScale() {
    answerScale.innerHTML = "";
    scaleLabels.forEach((label, index) => {
      const value = index + 1;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "test-option";
      if (answers[current] === value) button.classList.add("active");
      button.innerHTML = `<span class="test-option-letter">${optionLetters[index]}</span><span>${label}</span>`;
      button.addEventListener("click", () => {
        answers[current] = value;
        paintScale();
      });
      answerScale.appendChild(button);
    });
  }

  function paintQuestion() {
    const item = QUESTIONS[current];
    questionIndex.textContent = String(current + 1);
    questionText.textContent = item.text;
    questionCategory.textContent = RIASEC_LABELS[item.type];
    progressText.textContent = `Сұрақ ${current + 1} / ${QUESTIONS.length}`;
    progressPercent.textContent = `${Math.round(((current + 1) / QUESTIONS.length) * 100)}%`;
    progressFill.style.width = `${Math.round(((current + 1) / QUESTIONS.length) * 100)}%`;
    prevBtn.disabled = current === 0;
    nextBtn.innerHTML =
      current === QUESTIONS.length - 1
        ? 'Нәтижені көру <img src="assets/figma/asset_28.svg" alt="" />'
        : 'Келесі сұрақ <img src="assets/figma/asset_28.svg" alt="" />';
    paintScale();
  }

  prevBtn.addEventListener("click", () => {
    if (current > 0) {
      current -= 1;
      paintQuestion();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (!answers[current]) {
      alert("Келесі сұраққа өту үшін жауапты таңда.");
      return;
    }
    if (current < QUESTIONS.length - 1) {
      current += 1;
      paintQuestion();
      return;
    }

    const result = calculateRiasecScores(QUESTIONS, answers);
    const topPair = [result.ranked[0][0], result.ranked[1][0]];
    const topPairLabel = `${RIASEC_LABELS[topPair[0]]} + ${RIASEC_LABELS[topPair[1]]}`;
    const professions = getTopProfessions(topPair);

    const report = {
      name: profile.name,
      grade: profile.grade,
      date: new Date().toLocaleDateString("kk-KZ"),
      percentages: result.percentages,
      topPair,
      topPairLabel,
      professions,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(report));
    window.location.href = "result.html";
  });

  paintQuestion();
}

function renderResultPage() {
  if (!$("#riasecBars")) return;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    window.location.href = "test.html";
    return;
  }

  const report = JSON.parse(raw);
  const labels =
    typeof RIASEC_LABELS !== "undefined"
      ? RIASEC_LABELS
      : {
          R: "Realistic",
          I: "Investigative",
          A: "Artistic",
          S: "Social",
          E: "Enterprising",
          C: "Conventional",
        };
  $("#studentInfo").textContent = `Сәлем, ${report.name}! Сынып: ${report.grade || "-"}, тест күні: ${report.date}.`;

  const bars = $("#riasecBars");
  bars.innerHTML = "";
  const order = ["R", "I", "A", "S", "E", "C"];
  order.forEach((type) => {
    const value = report.percentages[type] || 0;
    const row = document.createElement("div");
    row.className = "riasec-row";
    row.innerHTML = `
      <span>${labels[type].split(" ")[0]}</span>
      <div class="riasec-track"><div class="riasec-fill" style="width:${value}%"></div></div>
      <strong>${value}%</strong>
    `;
    bars.appendChild(row);
  });

  const list = $("#professionList");
  list.innerHTML = "";
  report.professions.slice(0, 5).forEach((item, index) => {
    const block = document.createElement("article");
    block.className = "result-profession-item";
    const score = Math.max(80, (report.percentages[report.topPair[0]] || 0) - index * 3);
    block.innerHTML = `
      <div class="result-prof-num">${index + 1}</div>
      <div class="result-prof-main">
        <h4>${item.name}</h4>
        <p>${item.what}</p>
      </div>
      <div class="result-prof-badge">${score}% Сәйкестік</div>
    `;
    list.appendChild(block);
  });

  const colleges = [
    {
      image: "assets/figma/asset_29.jpg",
      title: "Жамбыл политехникалық жоғары колледжі",
      code: "0911000",
      grant: "250 грант",
      tuition: "280 000 т",
      phone: "+7 (7262) 43-22-11",
      site: "zhpc.kz",
    },
    {
      image: "assets/figma/asset_30.jpg",
      title: "Тараз сервис және технология колледжі",
      code: "1013000",
      grant: "120 грант",
      tuition: "250 000 т",
      phone: "+7 (7262) 54-56-78",
      site: "tstc.kz",
    },
    {
      image: "assets/figma/asset_31.jpg",
      title: "Абай атындағы Жамбыл гуманитарлық жоғары колледжі",
      code: "0105000",
      grant: "180 грант",
      tuition: "260 000 т",
      phone: "+7 (7262) 45-67-89",
      site: "jhgk.kz",
    },
    {
      image: "assets/figma/asset_32.jpg",
      title: "Жамбыл медициналық колледжі",
      code: "0301000",
      grant: "140 грант",
      tuition: "320 000 т",
      phone: "+7 (7262) 55-44-33",
      site: "zmk.kz",
    },
  ];

  const collegeList = $("#collegeList");
  if (collegeList) {
    collegeList.innerHTML = "";
    colleges.forEach((item) => {
      const card = document.createElement("article");
      card.className = "college-card";
      card.innerHTML = `
        <img src="${item.image}" alt="${item.title}" />
        <h4>${item.title}</h4>
        <p><img src="assets/figma/asset_38.svg" alt="" /> Код: ${item.code}</p>
        <p><img src="assets/figma/asset_39.svg" alt="" /> Грант саны: ${item.grant}</p>
        <p><img src="assets/figma/asset_40.svg" alt="" /> Жылдық ақысы: ${item.tuition}</p>
        <div class="college-footer">
          <span><img src="assets/figma/asset_41.svg" alt="" /> ${item.phone}</span>
          <span><img src="assets/figma/asset_42.svg" alt="" /> ${item.site}</span>
        </div>
      `;
      collegeList.appendChild(card);
    });
  }

  const shareBtn = $("#shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      const shareText = `${report.name} үшін CareerStart нәтижесі: ${report.topPairLabel}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: "CareerStart нәтижесі", text: shareText });
          return;
        } catch (_err) {}
      }
      await navigator.clipboard.writeText(shareText);
      alert("Нәтиже мәтіні көшірілді.");
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderTestPage();
  renderTestProcessPage();
  renderResultPage();
});
