/**
 * モラル道中記 〜たこ焼き小僧の知財と善行審判〜 (main.js)
 */
const sound = new LegoSoundEngine();
let karma = 50;
const clearedStages = { 1: false, 2: false, 3: false, 4: false };
const s2Ok = { 1: false, 2: false };

const GATES = [
    { q: '関所1：バッハ(1750年没)の曲を自分で弾いて動画投稿した', ans: 'ok', exp: '死後70年を大きく経過しており著作権の保護期間終了！適法タコ！', done: false },
    { q: '関所2：抽選用アンケート住所を別サービスのDMに無断流用した', ans: 'ng', exp: '個人情報保護法の「目的外利用の禁止」違反！NGタコ！', done: false },
    { q: '関所3：レポートで出典明記・カギ括弧・主従関係を守り引用した', ans: 'ok', exp: '適法な引用の要件を満たしておりOKタコ！', done: false },
];

function getRealm() { return karma >= 80 ? '🌈 天国界' : karma >= 40 ? '🌍 人間界' : '🔥 反省地獄'; }
function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (btn) sound.toggleMute(btn, 'main'); }
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
}

function updateHud() {
    const realm = getRealm();
    document.getElementById('hud-karma') && (document.getElementById('hud-karma').textContent = String(karma));
    document.getElementById('hud-realm') && (document.getElementById('hud-realm').textContent = realm);
    const doneCnt = GATES.filter(g => g.done).length;
    document.getElementById('hud-gates') && (document.getElementById('hud-gates').textContent = `${doneCnt}/3`);
    document.getElementById('km-label') && (document.getElementById('km-label').textContent = `現在：${realm}（徳点 ${karma}）`);
    document.getElementById('km-fill') && (document.getElementById('km-fill').style.width = `${Math.max(0, Math.min(100, karma))}%`);
    document.getElementById('clear-karma') && (document.getElementById('clear-karma').textContent = String(karma));
    document.getElementById('clear-realm') && (document.getElementById('clear-realm').textContent = realm);
    for (let i = 1; i <= 4; i++) document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
}

function renderGates() {
    const wrap = document.getElementById('s1-gates'); if (!wrap) return;
    wrap.innerHTML = GATES.map((g, i) => `<div class="gate-card ${g.done ? 'ok' : ''}">
        <strong>${g.q}</strong>
        ${g.done ? `<div style="margin-top:6px;color:#A7F3D0;font-size:0.78rem;">✓ ${g.exp}</div>` : `
        <div class="opts-row">
            <button type="button" class="opt-btn" onclick="judgeGate(${i},'ok',this)">○ 適法(OK)</button>
            <button type="button" class="opt-btn" onclick="judgeGate(${i},'ng',this)">× 違反(NG)</button>
        </div>`}
    </div>`).join('');
}

function judgeGate(i, pick, btn) {
    const g = GATES[i]; if (!g || g.done) return;
    if (pick === g.ans) {
        g.done = true; karma = Math.min(100, karma + 15);
        sound.playSuccess();
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `✨ 正解！徳点+15！${g.exp}`);
    } else {
        karma = Math.max(0, karma - 15);
        sound.playAlert(); btn.classList.add('wrong');
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `❌ 不正解！徳点-15…${g.exp}`);
    }
    const doneCnt = GATES.filter(x => x.done).length;
    const b1 = document.getElementById('badge-s1');
    if (b1) { b1.textContent = `審判 ${doneCnt}/3`; if (doneCnt === 3) { b1.classList.add('ok'); clearedStages[1] = true; } }
    renderGates(); updateHud();
}

function renderS2() {
    const w = document.getElementById('s2-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s2Ok[1] ? 'ok' : ''}"><strong>問1：</strong>無審査で出願から10年保護される産業財産権は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(1,true,this)">実用新案権</button><button type="button" class="opt-btn" onclick="chkS2(1,false,this)">特許権</button></div></div>
        <div class="chk-card ${s2Ok[2] ? 'ok' : ''}"><strong>問2：</strong>CCライセンスの「NC」が意味する条件は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(2,true,this)">非営利</button><button type="button" class="opt-btn" onclick="chkS2(2,false,this)">改変禁止</button></div></div>`;
}
function chkS2(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s2Ok[id] = true; if (s2Ok[1] && s2Ok[2]) { clearedStages[2] = true; const b = document.getElementById('badge-s2'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

function runJudgment() {
    const box = document.getElementById('judge-result');
    const realm = getRealm();
    if (box) {
        if (karma >= 80) box.innerHTML = `<strong style="color:#38BDF8;font-size:1.2rem;">🌈 天国界行き（徳点 ${karma}）！</strong><br>知財も個人情報も完璧に守った聖人たこ焼きタコ！`;
        else if (karma >= 40) box.innerHTML = `<strong style="color:#FACC15;font-size:1.2rem;">🌍 人間界ステイ（徳点 ${karma}）</strong><br>あと少し善行を積めば天国界！S1の関所を見直そうタコ！`;
        else box.innerHTML = `<strong style="color:#FB7185;font-size:1.2rem;">🔥 反省地獄（徳点 ${karma}）</strong><br>コンプライアンス再研修タコ！虎の巻で復習だタコ！`;
    }
    clearedStages[3] = true;
    const b3 = document.getElementById('badge-s3');
    if (b3) { b3.textContent = '審判済 ✓'; b3.classList.add('ok'); }
    sound.playSuccess(); updateHud();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：著作権・個人情報・CC', soundEngine: sound,
    tabs: [
        { label: '1. 著作権', html: '<p><strong>無方式主義</strong>（届出不要）・保護期間は原則<strong>死後70年</strong>。引用は「主従関係・出典明記・カギ括弧区別・必然性」を守る！</p>' },
        { label: '2. 個人情報', html: '<p>利用目的を明示し、原則として<strong>目的外利用は禁止</strong>！本人の同意なく第三者提供もしない。</p>' },
        { label: '3. CC記号', html: '<p><code>BY</code>=表示 / <code>NC</code>=非営利 / <code>ND</code>=改変禁止 / <code>SA</code>=継承。</p>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・バイアス0/6） */
const quizDataRaw = [
    {
        title: 'Q1. 著作権の保護期間（2025年追試験型）',
        text: '図のように、1750年に亡くなった作曲家の曲を自分で演奏し投稿する判断として正しいものはどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#FEF08A" font-size="11" font-family="Consolas" text-anchor="middle">1750年没 → 原則死後70年経過済</text></svg>',
        opts: ['作曲者の著作権は侵害しない', '常に懲役刑の対象になるよ', '作曲家の子孫へ毎日送金必須', '演奏動画は全て法律違反だ'],
        ans: 0, exp: '日本の著作権は原則「著作者の死後70年」で消滅します。1750年没の曲の作曲者の著作権は満了しています。',
        elimReasons: { '常に懲役刑の対象になるよ': '保護期間が満了した曲の自演は侵害にあたりません。', '作曲家の子孫へ毎日送金必須': '満了後はパブリックドメインであり送金不要です。', '演奏動画は全て法律違反だ': '権利満了作品や許諾済みの演奏動画は適法です。' }
    },
    {
        title: 'Q2. 個人情報の利用目的（2025プレ模試型）',
        text: '図のように「景品郵送のみ」と明示して集めた住所データを適切に扱う方法はどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#93C5FD" font-size="11" font-family="Consolas" text-anchor="middle">明示目的：当選者へ景品郵送のみ</text></svg>',
        opts: ['別企業の広告を勝手に送る', '当選者への景品郵送のみ利用', '名簿をSNS上で全体に公開', '友人の名簿と自由に交換する'],
        ans: 1, exp: '個人情報保護法では、収集時に明示した利用目的の範囲外での利用（目的外利用）を原則禁止しています。',
        elimReasons: { '別企業の広告を勝手に送る': '本人同意のない第三者提供・目的外利用はNGです。', '名簿をSNS上で全体に公開': '重大な個人情報漏えい事故になります。', '友人の名簿と自由に交換する': '同意なく他者へ渡すことは許されません。' }
    },
    {
        title: 'Q3. 適法な「引用」の要件',
        text: '図のように自分のレポートで他人の文章を引用する際、必ず行うべきことはどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#A7F3D0" font-size="11" font-family="Consolas" text-anchor="middle">自文（主） ＋ 「他文」（従） ＋ 出典</text></svg>',
        opts: ['出典を消して自分の文に見せる', 'カギ括弧等で区別し出典を明記', '本文より引用を10倍長くする', '元の文章を勝手に面白く改変す'],
        ans: 1, exp: '適法な引用では①自分の文が主・引用が従、②カギ括弧等で明確に区別、③出典を明記、④改変しないことが重要です。',
        elimReasons: { '出典を消して自分の文に見せる': '出典の非表示は盗用・著作権侵害にあたります。', '本文より引用を10倍長くする': '主従関係が逆転して引用と認められません。', '元の文章を勝手に面白く改変す': '同一性保持権を侵害する恐れがあります。' }
    },
    {
        title: 'Q4. 産業財産権の比較',
        text: '図の4つの産業財産権のうち、更新を繰り返して半永久的に権利を維持できるものはどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#FDBA74" font-size="11" font-family="Consolas" text-anchor="middle">特許 / 実用新案 / 意匠 / 商標</text></svg>',
        opts: ['特許権（20年）', '実用新案（10年）', '意匠権（25年）', '商標権（更新可）'],
        ans: 3, exp: '商標権は10年ごとですが更新申請を繰り返すことで半永久的にブランド名やロゴを保護できます。',
        elimReasons: { '特許権（20年）': '原則出願から20年で満了し更新できません。', '実用新案（10年）': '出願から10年で満了し更新できません。', '意匠権（25年）': '出願から最長25年で満了し更新できません。' }
    },
    {
        title: 'Q5. クリエイティブ・コモンズ（CC）',
        text: '図の <code>BY-NC</code> 条件が付いた素材で、必ず守る必要がある組合せはどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#FEF08A" font-size="12" font-family="Consolas" text-anchor="middle">CC 条件：BY ＋ NC</text></svg>',
        opts: ['商用販売してもよい', '作者表示し非営利利用', '作者名を絶対に消すよ', '改変を完全に禁止する'],
        ans: 1, exp: 'BYは「著作者の表示」、NCは「非営利目的のみ」を表します（改変禁止はND、継承はSA）。',
        elimReasons: { '商用販売してもよい': 'NCが付いているため営利利用は不可です。', '作者名を絶対に消すよ': 'BYが付いているため作者名の表示が必須です。', '改変を完全に禁止する': '改変禁止を表す記号はNDでありNCではありません。' }
    },
    {
        title: 'Q6. 不正アクセス禁止法',
        text: '図のように他人のIDとパスワードを勝手に使ってログインする行為は何という法で禁止されるか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#FDA4AF" font-size="11" font-family="Consolas" text-anchor="middle">他人のID/PWを無断入力 → ログイン</text></svg>',
        opts: ['不正アクセス禁止法', '著作権法（無方式）', '食品衛生管理基本法', '道路交通法の速度則'],
        ans: 0, exp: '他人の識別符号（ID/PW）を無断入力して侵入する行為や、それを助長する提供行為は不正アクセス禁止法で罰せられます。',
        elimReasons: { '著作権法（無方式）': '著作物を守る法律でありログイン侵入罪とは別です。', '食品衛生管理基本法': 'ネットワーク侵入を扱う法律ではありません。', '道路交通法の速度則': '情報セキュリティとは無関係な法律です。' }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() { quizData = quizDataRaw.map(q => { const ord = [0, 1, 2, 3].sort(() => Math.random() - 0.5); return { ...q, opts: ord.map(i => q.opts[i]), ans: ord.indexOf(q.ans) }; }); }
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="q-head"><span>${q.title}</span><span>未解答</span></div>
        <div class="q-text">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <button type="button" class="guide-cut-btn" onclick="applyGuideCut(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
        <div class="guide-cut-box" id="qguide-${qi}"></div>
        <div class="quiz-opts">${q.opts.map((o, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${o}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function applyGuideCut(qi) {
    const q = quizData[qi]; if (!q) return;
    const cuts = []; q.opts.forEach((o, oi) => { if (oi !== q.ans && cuts.length < 2) cuts.push({ o, oi }); });
    cuts.forEach(c => document.getElementById(`qrow-${qi}-${c.oi}`)?.classList.add('elim'));
    const box = document.getElementById(`qguide-${qi}`);
    if (box) { box.innerHTML = cuts.map(c => `<div>✂️ 「${c.o}」→ ${(q.elimReasons && q.elimReasons[c.o]) || '条件と不一致のため除外！'}</div>`).join(''); box.classList.add('show'); }
    sound.playClick();
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    if (oi === q.ans) { sound.playSuccess(); karma = Math.min(100, karma + 5); } else sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解タコ！</strong>' : '❌ <strong>不正解タコ！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateHud(); } }
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${correct}/6`);
    updateHud();
}
function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateHud();
    LegoUI.mountPasscodeBox('passcode-slot', '著作権の保護期間と目的外利用禁止を守って天国へ行くタコ', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 }, { icon: '👑', label: '天国界完全制覇', earned: qCnt === 6 }]
    });
}

prepareQuiz(); renderQuiz(); renderGates(); renderS2(); updateHud();
