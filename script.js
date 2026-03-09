// ملف JavaScript الرئيسي - رياض الأطفال

let currentQuestion = 0;
let score = 0;
let quizData = [];
let totalQuestions = 0;
let appContainer = document.getElementById('app');

// تحميل ملف JSON عند بدء التشغيل
fetch('data/content.json')
    .then(response => response.json())
    .then(data => {
        renderSite(data);
        initializeQuiz(data.quiz);
        setupExerciseToggles();
        setupScrollAnimations();
    })
    .catch(error => console.error('خطأ في تحميل المحتوى:', error));

// بناء الصفحة من بيانات JSON
function renderSite(data) {
    let html = '';

    // HERO
    html += `
    <section class="hero">
        <div class="hexagon-grid"></div>
        <div class="hero-badge">${data.hero.badge}</div>
        <h1 class="hero-title">${data.hero.title.replace('<span>', '<span>').replace('</span>', '</span>')}</h1>
        <p class="hero-subtitle">${data.hero.subtitle}</p>
        <div class="hero-stats">
    `;
    data.hero.stats.forEach(stat => {
        html += `
            <div class="stat-item">
                <span class="stat-number">${stat.number}</span>
                <span class="stat-label">${stat.label}</span>
            </div>
        `;
    });
    html += `
        </div>
        <div class="hero-scroll" onclick="document.getElementById('toc').scrollIntoView({behavior:'smooth'})">
            اكتشف المحتوى
        </div>
    </section>
    `;

    // HOOK
    html += `
    <section class="hook-section">
        <div class="hook-content">
            <div class="hook-quote fade-in">
                ${data.hook.quote}<br>
                <small style="font-size:0.55em;color:var(--text-muted);font-weight:400">${data.hook.small}</small>
            </div>
    `;
    data.hook.stories.forEach(story => {
        html += `
            <div class="story-box fade-in">
                <h3>${story.title}</h3>
                <p>${story.content}</p>
            </div>
        `;
    });
    html += `
            <div class="benefits-grid">
    `;
    data.hook.benefits.forEach(benefit => {
        html += `
            <div class="benefit-card fade-in">
                <div class="benefit-icon" style="background:linear-gradient(135deg,rgba(212,175,55,0.2),rgba(212,175,55,0.05))">${benefit.icon}</div>
                <h4>${benefit.title}</h4>
                <p>${benefit.text}</p>
            </div>
        `;
    });
    html += `
            </div>
        </div>
    </section>
    `;

    // TOC
    html += `
    <div id="toc" class="toc">
        <h2>${data.toc.title}</h2>
        <div class="toc-grid">
    `;
    data.toc.items.forEach(item => {
        html += `
            <a class="toc-item" onclick="document.getElementById('${item.target}').scrollIntoView({behavior:'smooth'})">
                <div class="toc-num">${item.num}</div>
                <div>${item.text}</div>
            </a>
        `;
    });
    html += `
        </div>
    </div>
    `;

    // CHAPTERS
    data.chapters.forEach(ch => {
        html += `
        <div id="${ch.id}" class="chapter" ${ch.bg ? `style="background:${ch.bg}"` : ''}>
            <div class="chapter-hero section">
                <div class="chapter-number">${ch.number}</div>
                <h2 class="chapter-title">${ch.emoji} <span class="highlight">${ch.title}</span></h2>
                <p class="chapter-intro">${ch.intro}</p>
                ${ch.highlight ? `
                <div class="highlight-box fade-in">
                    <span class="highlight-icon">${ch.highlight.icon}</span>
                    <p><strong>${ch.highlight.strong}</strong> ${ch.highlight.text}</p>
                </div>` : ''}
                <div class="component-card fade-in">
                    <div class="component-header">
                        <div class="component-icon-wrap" style="background:linear-gradient(135deg,rgba(59,130,246,0.2),rgba(59,130,246,0.05))">${ch.emoji}</div>
                        <div class="component-header-text">
                            <h3>${ch.subtitle}</h3>
                            <p>${ch.subdesc || ''}</p>
                        </div>
                    </div>
                    <div class="component-body">
                        <div class="info-grid">
        `;
        ch.blocks.forEach(block => {
            html += `
            <div class="info-block">
                <h4>${block.title}</h4>
                <ul>
                    ${block.items.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
            `;
        });
        html += `</div>`;
        if (ch.keyQuestions) {
            html += `
            <div class="key-questions fade-in">
                <h4>🔑 ${ch.keyQuestions.title}</h4>
                <ul>
                    ${ch.keyQuestions.items.map(q => `<li><span>▸</span> ${q}</li>`).join('')}
                </ul>
            </div>
            `;
        }
        if (ch.example) {
            html += `
            <div class="example-box fade-in">
                <h4>${ch.example.title}</h4>
                <p>${ch.example.content}</p>
            </div>
            `;
        }
        if (ch.exercise) {
            html += `
            <div class="exercise-box fade-in">
                <div class="exercise-label">✏️ ${ch.exercise.label}</div>
                <h3>${ch.exercise.title}</h3>
                <div class="exercise-questions">
            `;
            ch.exercise.questions.forEach((q, idx) => {
                html += `
                <div class="exercise-q" onclick="this.classList.toggle('expanded')">
                    <div class="q-num">${idx+1}</div>
                    <div>
                        <p>${q.question}</p>
                        <div class="answer-area">${q.answer}</div>
                    </div>
                </div>
                `;
            });
            html += `
                </div>
            </div>
            `;
        }
        html += `
                    </div>
                </div>
            </div>
        </div>
        `;
    });

    // QUIZ SECTION
    html += `
    <div id="quiz" class="quiz-section">
        <div style="max-width:1100px;margin:0 auto">
            <div class="section-header">
                <div class="section-badge">${data.quiz.badge}</div>
                <h2 class="section-title">${data.quiz.title}</h2>
                <p class="section-desc">${data.quiz.desc}</p>
            </div>
            <div class="quiz-container">
                <div class="quiz-progress">
                    <span id="qCounter" style="color:var(--gold);font-weight:700;font-size:0.9rem">السؤال 1 من ${data.quiz.questions.length}</span>
                    <div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:${100/data.quiz.questions.length}%"></div></div>
                    <span id="scoreCounter" style="color:var(--text-muted);font-size:0.85rem">النقاط: 0</span>
                </div>
    `;
    data.quiz.questions.forEach((q, index) => {
        html += `
        <div class="quiz-card" data-correct="${q.correct}" data-idx="${index}">
            <div class="quiz-q">${index+1}. ${q.question}</div>
            <div class="quiz-options">
                ${q.options.map((opt, optIdx) => `<div class="quiz-opt" onclick="checkAnswer(this,${optIdx})">${opt}</div>`).join('')}
            </div>
            <div class="quiz-feedback" id="feedback-${index}"></div>
            <button class="btn btn-gold" onclick="nextQuestion()" style="display:none" id="nextBtn-${index}">${index === data.quiz.questions.length-1 ? 'عرض النتيجة 🏆' : 'السؤال التالي ←'}</button>
        </div>
        `;
    });
    html += `
                <div class="score-display" id="scoreDisplay">
                    <span class="score-number" id="finalScore">0/${data.quiz.questions.length}</span>
                    <div class="score-label" id="scoreMsg">جاري الحساب...</div>
                    <div style="margin-top:20px;display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
                        <button class="btn btn-gold" onclick="restartQuiz()">إعادة الاختبار 🔄</button>
                        <button class="btn btn-outline" onclick="document.getElementById('ch1').scrollIntoView({behavior:'smooth'})">مراجعة المحتوى 📚</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;

    // AUTHOR
    if (data.author) {
        html += `
        <section class="author-section">
            <div style="text-align:center;margin-bottom:40px">
                <div class="section-badge">${data.author.badge}</div>
                <h2 class="section-title" style="margin-top:16px">${data.author.title}</h2>
            </div>
            <div class="author-card">
                <img src="${data.author.avatar}" alt="${data.author.name}" class="author-avatar">
                <div class="author-info">
                    <h3>${data.author.name}</h3>
                    <div class="author-title">${data.author.role}</div>
                    <p>${data.author.bio}</p>
                    <div class="author-contacts">
                        <a href="${data.author.phone.link}" class="contact-link contact-phone">${data.author.phone.text}</a>
                        <a href="${data.author.facebook.link}" class="contact-link contact-fb">${data.author.facebook.text}</a>
                    </div>
                </div>
            </div>
        </section>
        `;
    }

    // FOOTER
    if (data.footer) {
        html += `
        <footer>
            <span class="footer-logo">${data.footer.logo}</span>
            <p>${data.footer.copyright}</p>
        </footer>
        `;
    }

    appContainer.innerHTML = html;
}

// إعداد التمرينات القابلة للطي
function setupExerciseToggles() {
    document.querySelectorAll('.exercise-q').forEach(q => {
        q.addEventListener('click', function(e) {
            if (e.target.closest('.answer-area')) return;
            this.classList.toggle('expanded');
        });
    });
}

// إعداد تأثير الظهور عند التمرير
function setupScrollAnimations() {
    const faders = document.querySelectorAll('.fade-in');
    const appearOptions = { threshold: 0.3, rootMargin: '0px 0px -50px 0px' };
    const appearOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, appearOptions);
    faders.forEach(fader => appearOnScroll.observe(fader));
}

// ==================== QUIZ FUNCTIONS ====================
window.checkAnswer = function(element, selectedIdx) {
    const card = element.closest('.quiz-card');
    if (card.classList.contains('answered')) return;

    const correctIdx = parseInt(card.dataset.correct);
    const options = card.querySelectorAll('.quiz-opt');
    const feedbackDiv = card.querySelector('.quiz-feedback');
    const nextBtn = card.querySelector('.btn');

    options.forEach(opt => opt.style.pointerEvents = 'none');
    card.classList.add('answered');

    if (selectedIdx === correctIdx) {
        element.classList.add('correct');
        feedbackDiv.textContent = '✅ إجابة صحيحة! أحسنت.';
        feedbackDiv.classList.add('success', 'show');
        score++;
    } else {
        element.classList.add('wrong');
        options[correctIdx].classList.add('correct');
        feedbackDiv.textContent = `❌ إجابة خاطئة. الإجابة الصحيحة هي: ${options[correctIdx].textContent}`;
        feedbackDiv.classList.add('error', 'show');
    }

    document.getElementById('scoreCounter').textContent = `النقاط: ${score}`;
    nextBtn.style.display = 'inline-block';
};

window.nextQuestion = function() {
    const currentCard = document.querySelector('.quiz-card.active');
    if (currentCard) {
        currentCard.classList.remove('active');
    }
    currentQuestion++;
    const nextCard = document.querySelector(`.quiz-card[data-idx="${currentQuestion}"]`);
    if (nextCard) {
        nextCard.classList.add('active');
        const progress = ((currentQuestion) / totalQuestions) * 100;
        document.getElementById('progressFill').style.width = progress + '%';
        document.getElementById('qCounter').textContent = `السؤال ${currentQuestion+1} من ${totalQuestions}`;
    } else {
        showFinalScore();
    }
};

function showFinalScore() {
    document.querySelector('.quiz-progress').style.display = 'none';
    const scoreDisplay = document.getElementById('scoreDisplay');
    const finalScore = document.getElementById('finalScore');
    const scoreMsg = document.getElementById('scoreMsg');
    finalScore.textContent = `${score}/${totalQuestions}`;
    let msg = '';
    if (score === totalQuestions) msg = '🎉 ممتاز! إتقان كامل. أنت مستعد للتدريس.';
    else if (score >= totalQuestions*0.7) msg = '👍 جيد جداً! راجع النقاط التي أخطأت فيها لتعزيز فهمك.';
    else msg = '📚 تحتاج لمراجعة الفصول مرة أخرى، لكن لا تقلق، الاستمرارية تصنع الخبراء.';
    scoreMsg.textContent = msg;
    scoreDisplay.classList.add('show');
}

window.restartQuiz = function() {
    currentQuestion = 0;
    score = 0;
    document.getElementById('scoreCounter').textContent = 'النقاط: 0';
    document.getElementById('progressFill').style.width = (100/totalQuestions) + '%';
    document.getElementById('qCounter').textContent = `السؤال 1 من ${totalQuestions}`;
    document.querySelector('.quiz-progress').style.display = 'flex';
    document.getElementById('scoreDisplay').classList.remove('show');

    document.querySelectorAll('.quiz-card').forEach((card, idx) => {
        card.classList.remove('active', 'answered');
        if (idx === 0) card.classList.add('active');
        const options = card.querySelectorAll('.quiz-opt');
        options.forEach(opt => {
            opt.classList.remove('correct', 'wrong');
            opt.style.pointerEvents = 'auto';
        });
        const feedback = card.querySelector('.quiz-feedback');
        feedback.classList.remove('show', 'success', 'error');
        const nextBtn = card.querySelector('.btn');
        nextBtn.style.display = 'none';
    });
};

function initializeQuiz(quiz) {
    quizData = quiz.questions;
    totalQuestions = quizData.length;
}