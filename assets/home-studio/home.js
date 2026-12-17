const diagnosticBook = document.querySelector("[data-diagnostic]");
const usefulLibrary = document.querySelector("[data-useful-library]");
const usefulTabs = document.querySelectorAll("[data-useful-tab]");
const usefulArticles = document.querySelectorAll("[data-useful-article]");
const processRoute = document.querySelector("[data-process-route]");
const processKasper = document.querySelector(".process-route__guide");
const processSteps = document.querySelectorAll("[data-process-step]");
const aboutStory = document.querySelector("[data-about-story]");
const aboutCards = document.querySelectorAll("[data-about-card]");
const faqItems = document.querySelectorAll(".faq-item");
const kasperHelper = document.querySelector("[data-kasper-helper]");
const kasperHelperToggle = document.querySelector("[data-kasper-helper-toggle]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (kasperHelper && kasperHelperToggle) {
  const panel = document.getElementById("kasper-helper-panel");
  const closeButton = kasperHelper.querySelector("[data-kasper-helper-close]");

  if (panel && closeButton) {
    const closeHelper = (returnFocus = false) => {
      panel.hidden = true;
      kasperHelperToggle.setAttribute("aria-expanded", "false");
      if (returnFocus) kasperHelperToggle.focus();
    };

    let helperDismissed = false;
    try {
      helperDismissed = window.sessionStorage.getItem("hrneiroway-kasper-dismissed") === "true";
    } catch (error) {
      // Помощника можно скрыть и при недоступном хранилище
    }
    kasperHelper.hidden = helperDismissed;
    // The launcher must not obscure either hero action on short screens.
    const hero = document.querySelector(".hero");
    if (hero) {
      const updateLauncher = () => {
        const pastHero = hero.getBoundingClientRect().bottom <= 0;
        document.body.classList.toggle("home-gifts-past-hero", pastHero);
        if (!pastHero && !panel.hidden) closeHelper();
      };
      updateLauncher();
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(updateLauncher).observe(hero);
        const gifts = document.querySelector(".home-gifts");
        if (gifts) new IntersectionObserver(([entry]) => {
          document.body.classList.toggle("home-gifts-in-view", entry.isIntersecting);
        }).observe(gifts);
      } else {
        window.addEventListener("scroll", updateLauncher, { passive: true });
      }
    }
    kasperHelper.querySelector("[data-kasper-helper-dismiss]")?.addEventListener("click", () => {
      closeHelper();
      kasperHelper.hidden = true;
      try {
        window.sessionStorage.setItem("hrneiroway-kasper-dismissed", "true");
      } catch (error) {
        // На текущей странице помощник всё равно останется скрытым
      }
      document.querySelector(".site-logo")?.focus({ preventScroll: true });
    });
    kasperHelperToggle.addEventListener("click", () => {
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      kasperHelperToggle.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) panel.querySelector("a")?.focus();
    });
    closeButton.addEventListener("click", () => closeHelper(true));
    panel.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeHelper();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) closeHelper(true);
    });
    document.addEventListener("click", (event) => {
      if (!kasperHelper.contains(event.target)) closeHelper();
    });
    kasperHelper.addEventListener("focusout", (event) => {
      if (!kasperHelper.contains(event.relatedTarget)) closeHelper();
    });
  }
}

if (processRoute && processKasper && processSteps.length) {
  const setProcessState = (progress) => {
    const clampedProgress = Math.min(Math.max(progress, 0), 1);
    const isMobile = window.innerWidth <= 760;

    processRoute.style.setProperty("--process-progress", clampedProgress);
    processRoute.style.setProperty(
      "--process-progress-percent",
      `${clampedProgress * 100}%`
    );

    if (isMobile) {
      const travel = Math.max(
        processRoute.clientHeight - processKasper.offsetHeight - 8,
        0
      );
      processRoute.style.setProperty(
        "--process-y",
        `${travel * clampedProgress}px`
      );
      processRoute.style.setProperty("--process-x", "0px");
    } else {
      const routePoints = [
        { x: 0.076, y: 0.803 },
        { x: 0.292, y: 0.887 },
        { x: 0.512, y: 0.803 },
        { x: 0.706, y: 0.887 },
        { x: 0.904, y: 0.953 },
      ];
      const routePosition = clampedProgress * (routePoints.length - 1);
      const segmentIndex = Math.min(
        Math.floor(routePosition),
        routePoints.length - 2
      );
      const segmentProgress = routePosition - segmentIndex;
      const startPoint = routePoints[segmentIndex];
      const endPoint = routePoints[segmentIndex + 1];
      const pointX =
        startPoint.x + (endPoint.x - startPoint.x) * segmentProgress;
      const pointY =
        startPoint.y + (endPoint.y - startPoint.y) * segmentProgress;
      const x =
        pointX * processRoute.clientWidth - processKasper.offsetWidth / 2;
      const y =
        pointY * processRoute.clientHeight - processKasper.offsetHeight / 2;

      processRoute.style.setProperty("--process-x", `${x}px`);
      processRoute.style.setProperty("--process-y", `${y}px`);
    }

    const activeIndex = Math.min(
      processSteps.length - 1,
      Math.round(clampedProgress * (processSteps.length - 1))
    );

    processSteps.forEach((step, index) => {
      step.classList.toggle("is-active", index === activeIndex);
      step.classList.toggle("is-complete", index < activeIndex);
    });
  };

  if (reduceMotion) {
    setProcessState(1);
  } else {
    let processFramePending = false;

    const updateProcessRoute = () => {
      const rect = processRoute.getBoundingClientRect();
      const start = window.innerHeight * 0.84;
      const travel = Math.max(rect.height - window.innerHeight * 0.22, 1);
      const progress = (start - rect.top) / travel;

      setProcessState(progress);
      processFramePending = false;
    };

    const requestProcessUpdate = () => {
      if (processFramePending) {
        return;
      }

      processFramePending = true;
      window.requestAnimationFrame(updateProcessRoute);
    };

    updateProcessRoute();
    window.addEventListener("scroll", requestProcessUpdate, { passive: true });
    window.addEventListener("resize", requestProcessUpdate);
  }
}
const diagnosticQuestions = [
  {
    category: "route",
    question: "Есть ли у нового сотрудника понятный маршрут первых недель?",
    context:
      "Оцените не намерение, а реальный опыт: знает ли человек, что делать, где искать информацию и к кому обращаться.",
    options: [
      ["Да, всё понятно", "Маршрут зафиксирован и работает одинаково для всех"],
      ["Частично", "Что-то есть, но многое зависит от руководителя или коллег"],
      ["Нет", "Новый сотрудник собирает информацию по частям"],
    ],
    risk: "Нет единого маршрута первых недель",
  },
  {
    category: "knowledge",
    question: "Может ли новичок самостоятельно найти ответы на частые вопросы?",
    context:
      "Представьте первый рабочий день без подсказок коллег: насколько быстро человек найдёт нужную информацию сам.",
    options: [
      ["Да, за пару минут", "Есть понятное место с актуальными ответами"],
      ["Не всегда", "Часть ответов есть, часть приходится уточнять"],
      ["Нет, нужно спрашивать", "Информация разбросана по чатам и папкам"],
    ],
    risk: "Ответы приходится собирать в чатах и у коллег",
  },
  {
    category: "route",
    question: "Понятны ли задачи, роли и ожидаемый результат на испытательный срок?",
    context:
      "Хорошая адаптация снимает неопределённость: сотрудник понимает приоритеты и критерии успешной работы.",
    options: [
      ["Да, зафиксированы", "Есть цели, этапы и понятные критерии результата"],
      ["Только в общих чертах", "Приоритеты уточняются уже в процессе"],
      ["Нет единой картины", "Ожидания существуют только в голове руководителя"],
    ],
    risk: "Нет ясных ожиданий на испытательный срок",
  },
  {
    category: "guides",
    question: "Инструкции актуальны и ими действительно удобно пользоваться?",
    context:
      "Важно не наличие файла, а то, помогает ли он выполнить задачу без дополнительных расшифровок.",
    options: [
      ["Да, помогают в работе", "Шаги понятны, документы регулярно обновляются"],
      ["Есть, но не все", "Часть инструкций устарела или перегружена"],
      ["Скорее нет", "Документы существуют формально или их никто не открывает"],
    ],
    risk: "Инструкции устарели или не помогают выполнить задачу",
  },
  {
    category: "guides",
    question: "Все руководители используют одинаковые материалы для адаптации?",
    context:
      "Единая база снижает разницу между командами и не превращает качество адаптации в лотерею.",
    options: [
      ["Да, есть стандарт", "Материалы и логика едины для всех подразделений"],
      ["Частично", "Есть основа, но каждый дополняет её по-своему"],
      ["Нет", "Каждый руководитель начинает адаптацию с нуля"],
    ],
    risk: "Качество адаптации зависит от конкретного руководителя",
  },
  {
    category: "knowledge",
    question: "Есть ли одно место, где собраны правила, процессы и полезные материалы?",
    context:
      "Сотрудник не должен помнить названия десятков папок и каналов, чтобы найти рабочий документ.",
    options: [
      ["Да, единая база", "Структура понятна, поиск занимает минимум времени"],
      ["Есть несколько мест", "Нужно знать, где именно искать каждый тип информации"],
      ["Нет", "Документы распределены между чатами, дисками и личными папками"],
    ],
    risk: "Материалы разбросаны по разным каналам",
  },
  {
    category: "feedback",
    question: "Собираете ли вы обратную связь после адаптации?",
    context:
      "Без обратной связи система не замечает, где новичок теряет время и какие объяснения не работают.",
    options: [
      ["Да, регулярно", "Есть вопросы, сроки и ответственный за улучшения"],
      ["Иногда", "Отзывы собираются не у всех и не всегда используются"],
      ["Нет", "О качестве адаптации судят по общему впечатлению"],
    ],
    risk: "Нет регулярной обратной связи от новичков",
  },
  {
    category: "feedback",
    question: "Повторяющиеся вопросы превращаются в новые материалы и улучшения?",
    context:
      "Каждый повторный вопрос — сигнал, что системе не хватает понятного объяснения или удобного формата.",
    options: [
      ["Да, мы обновляем систему", "Вопросы фиксируются и становятся частью материалов"],
      ["Иногда", "Изменения зависят от инициативы отдельных людей"],
      ["Нет", "Команда продолжает отвечать на одно и то же вручную"],
    ],
    risk: "Повторяющиеся вопросы не превращаются в улучшения",
  },
];

if (diagnosticBook) {
  const questionStep = diagnosticBook.querySelector(".diagnostic-book__step");
  const questionTitle = diagnosticBook.querySelector(".diagnostic-book__question h3");
  const questionContext = diagnosticBook.querySelector(".diagnostic-book__question p");
  const progressText = diagnosticBook.querySelector(".diagnostic-book__progress strong");
  const answerButtons = [...diagnosticBook.querySelectorAll("[data-diagnostic-score]")];
  const backButton = diagnosticBook.querySelector(".diagnostic-book__back");
  const result = diagnosticBook.querySelector(".diagnostic-result");
  const resultScore = diagnosticBook.querySelector("[data-diagnostic-result-score]");
  const resultMeter = diagnosticBook.querySelector(".diagnostic-result__meter span");
  const resultLabel = diagnosticBook.querySelector(".diagnostic-result__label");
  const resultTitle = diagnosticBook.querySelector(".diagnostic-result__copy h3");
  const resultRisks = diagnosticBook.querySelector("[data-diagnostic-risks]");
  const resultRecommendation = diagnosticBook.querySelector(
    "[data-diagnostic-recommendation]"
  );
  const restartButton = diagnosticBook.querySelector("[data-diagnostic-restart]");
  const answers = Array(diagnosticQuestions.length).fill(null);
  let currentQuestion = 0;
  let pageIsTurning = false;

  const renderDiagnosticQuestion = () => {
    const item = diagnosticQuestions[currentQuestion];
    const savedAnswer = answers[currentQuestion];

    questionStep.textContent = `Вопрос ${String(currentQuestion + 1).padStart(
      2,
      "0"
    )} / ${String(diagnosticQuestions.length).padStart(2, "0")}`;
    questionTitle.textContent = item.question;
    questionContext.textContent = item.context;
    progressText.textContent = `${currentQuestion + 1} из ${diagnosticQuestions.length}`;
    backButton.disabled = currentQuestion === 0;
    diagnosticBook.style.setProperty(
      "--diagnostic-progress",
      String(currentQuestion / (diagnosticQuestions.length - 1))
    );

    answerButtons.forEach((button, index) => {
      const label = button.querySelector("strong");
      const description = button.querySelector("small");
      const score = 2 - index;
      const isSelected = savedAnswer === score;

      label.textContent = item.options[index][0];
      description.textContent = item.options[index][1];
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    diagnosticBook.classList.remove("is-turning");
    pageIsTurning = false;
  };

  const turnDiagnosticPage = (callback) => {
    if (reduceMotion) {
      callback();
      return;
    }

    pageIsTurning = true;
    diagnosticBook.classList.add("is-turning");
    window.setTimeout(callback, 260);
  };

  const diagnosticSummaries = {
    low: {
      label: "Системе нужна опора",
      title: "Сотрудники тратят время на поиск ответов",
    },
    middle: {
      label: "Основа уже есть",
      title: "Материалы работают неравномерно и зависят от людей",
    },
    high: {
      label: "Система помогает",
      title: "Адаптация выстроена — осталось усилить отдельные точки",
    },
  };

  const recommendationByCategory = {
    route:
      "Начните с welcome book и маршрута адаптации: зафиксируйте первые недели, роли, задачи и точки контакта.",
    knowledge:
      "Соберите единую базу знаний с понятной навигацией, поиском и владельцами разделов.",
    guides:
      "Пересоберите HR-гайды и инструкции: сократите текст, добавьте сценарии, шаги и удобный редактируемый формат.",
    feedback:
      "Добавьте короткий цикл обратной связи и журнал повторяющихся вопросов, чтобы материалы регулярно улучшались.",
  };

  const showDiagnosticResult = () => {
    const total = answers.reduce((sum, value) => sum + (value ?? 0), 0);
    const score = Math.round((total / (diagnosticQuestions.length * 2)) * 100);
    const summary =
      score >= 75
        ? diagnosticSummaries.high
        : score >= 45
          ? diagnosticSummaries.middle
          : diagnosticSummaries.low;
    const categoryScores = diagnosticQuestions.reduce((scores, item, index) => {
      scores[item.category] = (scores[item.category] || 0) + (answers[index] ?? 0);
      return scores;
    }, {});
    const weakestCategory = Object.entries(categoryScores).sort(
      (first, second) => first[1] - second[1]
    )[0][0];
    const risks = diagnosticQuestions
      .filter((item, index) => (answers[index] ?? 0) < 2)
      .sort(
        (first, second) =>
          answers[diagnosticQuestions.indexOf(first)] -
          answers[diagnosticQuestions.indexOf(second)]
      )
      .slice(0, 3)
      .map((item) => item.risk);

    resultScore.textContent = String(score);
    resultLabel.textContent = summary.label;
    resultTitle.textContent = summary.title;
    resultRisks.replaceChildren();

    (risks.length ? risks : ["Критичных разрывов не обнаружено"]).forEach(
      (risk) => {
        const item = document.createElement("li");
        item.textContent = risk;
        resultRisks.append(item);
      }
    );

    resultRecommendation.textContent = recommendationByCategory[weakestCategory];
    result.hidden = false;
    diagnosticBook.style.setProperty("--diagnostic-progress", "1");

    window.requestAnimationFrame(() => {
      diagnosticBook.classList.add("is-complete");
      resultMeter.style.width = `${score}%`;
      result.focus?.();
    });
  };

  const chooseDiagnosticAnswer = (button) => {
    if (pageIsTurning) {
      return;
    }

    const score = Number(button.dataset.diagnosticScore);
    answers[currentQuestion] = score;
    answerButtons.forEach((item) => {
      const isSelected = item === button;
      item.classList.toggle("is-selected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });

    turnDiagnosticPage(() => {
      if (currentQuestion === diagnosticQuestions.length - 1) {
        showDiagnosticResult();
        diagnosticBook.classList.remove("is-turning");
        pageIsTurning = false;
        return;
      }

      currentQuestion += 1;
      renderDiagnosticQuestion();
    });
  };

  answerButtons.forEach((button) => {
    button.addEventListener("click", () => chooseDiagnosticAnswer(button));
  });

  backButton.addEventListener("click", () => {
    if (currentQuestion === 0 || pageIsTurning) {
      return;
    }

    turnDiagnosticPage(() => {
      currentQuestion -= 1;
      renderDiagnosticQuestion();
    });
  });

  restartButton.addEventListener("click", () => {
    answers.fill(null);
    currentQuestion = 0;
    resultMeter.style.width = "0";
    diagnosticBook.classList.remove("is-complete");
    diagnosticBook.style.setProperty("--diagnostic-progress", "0");
    window.setTimeout(() => {
      result.hidden = true;
      renderDiagnosticQuestion();
    }, reduceMotion ? 0 : 320);
  });

  renderDiagnosticQuestion();
}

const responses=["17+ лет в HR помогают мне быстро разбираться в задаче, процессах и контексте компании. Не нужно долго объяснять, как устроены адаптация, внутренние коммуникации и работа с сотрудниками.", "После согласования структуры последовательно собираю текст, визуальную подачу и финальные материалы. На каждом этапе понятно, что уже готово и что будет дальше.", "Сначала собираю смысл и логику материала, затем согласую структуру с вами. Так мы не тратим время на переделку уже готового дизайна.", "Материал должен не просто красиво выглядеть, а помогать людям в работе. Передаю результат в удобном редактируемом формате, чтобы его можно было обновлять и использовать дальше."];
all('.note').forEach((btn,i)=>btn.onclick=()=>{
 let active=btn.getAttribute('aria-expanded')==='true';
 all('.note').forEach(el=>el.setAttribute('aria-expanded',el===btn&&!active));
 q('.answer').hidden=active;q('.answer').textContent=responses[i];
 if(!active && q('.answer').getBoundingClientRect().bottom>innerHeight) q('.answer').scrollIntoView({block:'nearest',behavior:reduceMotion?'instant':'smooth'})
});
function follow(){
 const busy=['#process','#quiz','#faq','#contacts'].some(sel=>{const box=q(sel).getBoundingClientRect();return box.top<innerHeight&&box.bottom>innerHeight-115});
 kasperHelper.classList.toggle('busy',busy)
}
follow();addEventListener('scroll',follow,{passive:true});addEventListener('resize',follow);
q('#quiz').addEventListener('click',e=>{if(e.target.closest('button')&&innerWidth<761)q('#quiz').scrollIntoView({block:'start'})});

const moreMail=q('#moreletters'),mailToggle=q('#allmail');
mailToggle.onclick=()=>{
 const expand=moreMail.hidden;
 moreMail.hidden=!expand;
 mailToggle.setAttribute('aria-expanded',expand);
 mailToggle.textContent=expand?'Свернуть вопросы ↑':'Все 8 вопросов ↓';
 if(expand)moreMail.querySelector('summary').focus({preventScroll:true});
 (expand?moreMail:q('#faq')).scrollIntoView({block:'start',behavior:'instant'});
};
all('.letter').forEach(el=>el.querySelector('summary').addEventListener('click',e=>{
 e.preventDefault();
 const y=el.getBoundingClientRect().top;
 const expand=!el.open;
 all('.letter').forEach(other=>{other.open=other===el&&expand});
 const diff=el.getBoundingClientRect().top-y;
 if(diff)window.scrollBy(0,diff);
 if(expand)el.scrollIntoView({block:'nearest',behavior:'instant'});
}));
const scene6=q('.scene6');
if('IntersectionObserver' in window&&!reduceMotion){
 const enter6=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){scene6.classList.add('arrived');enter6.disconnect()}},{threshold:.2});enter6.observe(scene6)
}
