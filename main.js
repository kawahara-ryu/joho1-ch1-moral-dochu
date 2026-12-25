/**
 * モラル道中記 〜たこ焼き小僧の知財と善行審判〜 (main.js)
 */
const sound = new LegoSoundEngine();
let karma = 50;
const clearedStages = { 1: false, 2: false, 3: false, 4: false };
const s2Ok = { 1: false, 2: false };
const ccState = { BY: true, NC: true, ND: false, SA: true };
const snsFixes = { blur: false, bgm: false, cite: false };
const citeFixes = { ratio: false, src: false, mod: false };

const GATES = [
    { q: '関所1：バッハ(1750年没)の曲を自分で弾いて動画投稿した', badge: '死後70年', ans: 'ok', exp: '死後70年を大きく経過しており著作権の保護期間終了！適法タコ！', done: false, wrong: false },
    { q: '関所2：抽選用アンケート住所を別サービスのDMに無断流用した', badge: '目的外利用禁止', ans: 'ng', exp: '個人情報保護法の「目的外利用の禁止」違反！NGタコ！', done: false, wrong: false },
    { q: '関所3：レポートで出典明記・カギ括弧・主従関係を守り引用した', badge: '引用4要件', ans: 'ok', exp: '適法な引用の要件を満たしておりOKタコ！', done: false, wrong: false },
    { q: '関所4：既存アニメキャラに酷似したAI生成画像をグッズ販売した', badge: '類似性・依拠性', ans: 'ng', exp: 'AI生成でも既存作品に似せて依存すれば著作権侵害の恐れ！NGタコ！', done: false, wrong: false },
    { q: '関所5：通行人の顔がはっきり映る動画を本人同意なくSNS公開した', badge: '肖像権', ans: 'ng', exp: '個人が特定できる顔を無断公開すると肖像権侵害！ぼかし必須タコ！', done: false, wrong: false },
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
    document.getElementById('hud-gates') && (document.getElementById('hud-gates').textContent = `${doneCnt}/${GATES.length}`);
    document.getElementById('km-label') && (document.getElementById('km-label').textContent = `現在：${realm}（徳点 ${karma}）`);
    document.getElementById('km-fill') && (document.getElementById('km-fill').style.width = `${Math.max(0, Math.min(100, karma))}%`);
    document.getElementById('clear-karma') && (document.getElementById('clear-karma').textContent = String(karma));
    document.getElementById('clear-realm') && (document.getElementById('clear-realm').textContent = realm);
    for (let i = 1; i <= 4; i++) document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
}

function renderGates() {
    const wrap = document.getElementById('s1-gates'); if (!wrap) return;
    wrap.innerHTML = GATES.map((g, i) => `<div class="gate-card ${g.done ? 'ok' : ''}">
        <div class="gate-top"><strong>${g.q}</strong><span class="law-badge">${g.badge}</span></div>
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
        g.done = true; karma = Math.min(100, karma + 10);
        sound.playSuccess();
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `✨ 正解！徳点+10！${g.exp}`);
    } else {
        g.wrong = true; karma = Math.max(0, karma - 10);
        sound.playAlert(); btn.classList.add('wrong');
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `❌ 不正解！徳点-10…${g.exp}`);
    }
    const doneCnt = GATES.filter(x => x.done).length;
    const b1 = document.getElementById('badge-s1');
    if (b1) { b1.textContent = `審判 ${doneCnt}/${GATES.length}`; if (doneCnt === GATES.length) { b1.classList.add('ok'); clearedStages[1] = true; if (window.LegoDeepLearn) LegoDeepLearn.markTodo(1, 0); } }
    renderGates(); updateHud();
}

function toggleSnsFix(k) {
    snsFixes[k] = !snsFixes[k];
    sound.playClick();
    if (snsFixes.blur && snsFixes.bgm && snsFixes.cite && window.LegoDeepLearn) LegoDeepLearn.markTodo(1, 1);
    renderSnsSim();
}
function renderSnsSim() {
    const el = document.getElementById('s1-sns-sim'); if (!el) return;
    const fixedCnt = ['blur', 'bgm', 'cite'].filter(k => snsFixes[k]).length;
    const risk = Math.max(0, 100 - Math.round((fixedCnt / 3) * 100));
    const col = risk === 0 ? '#34D399' : (risk < 50 ? '#FACC15' : '#FB7185');
    el.innerHTML = `<div class="lab-mini-title">📱 SNS投稿・炎上リスク添削ラボ（危険度 ${risk}% ${risk === 0 ? '✨ 安全投稿OK!' : '🔥'}）</div>
        <div class="sns-meter"><div class="sns-fill" style="width:${risk}%;background:${col};"></div></div>
        <div class="sns-preview">文化祭PR動画：${snsFixes.blur ? '✓ 観客の顔ぼかし済' : '⚠️ 通行人の顔がクッキリ'} ／ ${snsFixes.bgm ? '✓ フリーBGM使用' : '⚠️ 流行曲無断使用'} ／ ${snsFixes.cite ? '✓ 参考統計の出典明記' : '⚠️ 他サイトの図を出典なし掲載'}</div>
        <div class="lab-pills">
            <button type="button" class="lab-pill ${snsFixes.blur ? 'on' : ''}" onclick="toggleSnsFix('blur')">${snsFixes.blur ? '✓' : '☐'} 通行人ぼかしON</button>
            <button type="button" class="lab-pill ${snsFixes.bgm ? 'on' : ''}" onclick="toggleSnsFix('bgm')">${snsFixes.bgm ? '✓' : '☐'} フリーBGMへ変更</button>
            <button type="button" class="lab-pill ${snsFixes.cite ? 'on' : ''}" onclick="toggleSnsFix('cite')">${snsFixes.cite ? '✓' : '☐'} 出典リンク明記</button>
        </div>`;
}

function toggleCiteFix(k) {
    citeFixes[k] = true;
    sound.playSuccess();
    if (citeFixes.ratio && citeFixes.src && citeFixes.mod && window.LegoDeepLearn) LegoDeepLearn.markTodo(3, 1);
    renderCiteFix();
}
function renderCiteFix() {
    const el = document.getElementById('s3-cite-fix'); if (!el) return;
    const okCnt = ['ratio', 'src', 'mod'].filter(k => citeFixes[k]).length;
    el.innerHTML = `<div class="lab-mini-title">🖊️ ダメ引用レポート 赤ペン間違い探し（${okCnt}/3 修正済${okCnt === 3 ? ' ✓ 適法引用スタンプ獲得！' : ''}）</div>
        <div class="lab-note" style="margin-bottom:6px;">下の3つの違反箇所をタップして赤ペンで直そう！</div>
        <div class="cite-items">
            <button type="button" class="cite-btn ${citeFixes.ratio ? 'fixed' : ''}" onclick="toggleCiteFix('ratio')">${citeFixes.ratio ? '✓ 修正済：自文を主、引用を短く従にした！' : '① 【主従逆転】自文1行＋引用50行 → タップで修正'}</button>
            <button type="button" class="cite-btn ${citeFixes.src ? 'fixed' : ''}" onclick="toggleCiteFix('src')">${citeFixes.src ? '✓ 修正済：著者名・書名・URLを明記した！' : '② 【出典なし】「誰かの本より」 → タップで修正'}</button>
            <button type="button" class="cite-btn ${citeFixes.mod ? 'fixed' : ''}" onclick="toggleCiteFix('mod')">${citeFixes.mod ? '✓ 修正済：原文をそのままカギ括弧で引用！' : '③ 【無断改変】語尾を面白く書き換え → タップで修正'}</button>
        </div>`;
}

function toggleCc(k) {
    if (k === 'BY') return; // 基本必須として切替例も許可したい場合は下に変更可
    ccState[k] = !ccState[k];
    sound.playClick();
    if (window.LegoDeepLearn) LegoDeepLearn.markTodo(2, 0);
    renderCcSim();
}
function renderCcSim() {
    const el = document.getElementById('s2-cc-sim'); if (!el) return;
    const code = 'CC ' + ['BY', 'NC', 'ND', 'SA'].filter(k => ccState[k]).join('-');
    const checks = [
        { act: 'クレジット表記なしで使用', ok: !ccState.BY, reason: ccState.BY ? 'BYがあるため作者表示必須！' : 'BYなしなら表示不要' },
        { act: '文化祭ポスター（非営利）', ok: true, reason: '非営利利用は基本OK！' },
        { act: '色味加工・トリミング（改変）', ok: !ccState.ND, reason: ccState.ND ? 'ND（改変禁止）がONのためNG！' : 'NDがないため加工OK！' + (ccState.SA ? '（公開時は同条件SA継承）' : '') },
        { act: 'グッズ化して営利販売', ok: !ccState.NC, reason: ccState.NC ? 'NC（非営利）がONのため営利NG！' : 'NCなしのため営利利用OK！' }
    ];
    el.innerHTML = `<div class="lab-mini-title">🧪 CCライセンス実験室：<code>${code}</code></div>
        <div class="lab-pills">
            <button type="button" class="lab-pill on" title="表示（基本条件）">BY 表示(固定)</button>
            <button type="button" class="lab-pill ${ccState.NC ? 'on' : ''}" onclick="toggleCc('NC')">NC 非営利: ${ccState.NC ? 'ON' : 'OFF'}</button>
            <button type="button" class="lab-pill ${ccState.ND ? 'on' : ''}" onclick="toggleCc('ND')">ND 改変禁止: ${ccState.ND ? 'ON' : 'OFF'}</button>
            <button type="button" class="lab-pill ${ccState.SA ? 'on' : ''}" onclick="toggleCc('SA')">SA 継承: ${ccState.SA ? 'ON' : 'OFF'}</button>
        </div>
        <div class="cc-grid">${checks.map(c => `<div class="cc-item ${c.ok ? 'ok' : 'ng'}"><strong>${c.ok ? '⭕ OK' : '❌ NG'}｜${c.act}</strong><span>${c.reason}</span></div>`).join('')}</div>`;
}

function renderS2() {
    renderCcSim();
    const w = document.getElementById('s2-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s2Ok[1] ? 'ok' : ''}" id="chk-s2-1"><strong>問1：</strong>無審査で出願から10年保護される産業財産権は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(1,true,this)">実用新案権</button><button type="button" class="opt-btn" onclick="chkS2(1,false,this)">特許権</button></div>
            <div class="chk-fb" id="chk-s2-fb-1"></div></div>
        <div class="chk-card ${s2Ok[2] ? 'ok' : ''}" id="chk-s2-2"><strong>問2：</strong>CCライセンスの「NC」が意味する条件は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(2,true,this)">非営利</button><button type="button" class="opt-btn" onclick="chkS2(2,false,this)">改変禁止</button></div>
            <div class="chk-fb" id="chk-s2-fb-2"></div></div>`;
}
function chkS2(id, ok, btn) {
    const card = document.getElementById(`chk-s2-${id}`);
    card?.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(ok ? 'correct' : 'wrong');
    const fb = document.getElementById(`chk-s2-fb-${id}`);
    const msgs = {
        1: ok ? '⭕ 正解！実用新案権は審査なしでスピーディに登録でき、期間は出願から10年だよ！' : '❌ 惜しい！特許権は厳しい審査があり期間は出願から20年だよ。',
        2: ok ? '⭕ 正解！NCは NonCommercial（非営利のみ）。上の実験室でもON/OFFで確かめてみてね！' : '❌ 惜しい！改変禁止は ND（NoDerivatives）だよ。NCは非営利！'
    };
    if (fb) { fb.textContent = msgs[id]; fb.className = `chk-fb show ${ok ? 'ok' : 'ng'}`; }
    if (ok) { sound.playSuccess(); s2Ok[id] = true; card?.classList.add('ok'); if (s2Ok[1] && s2Ok[2]) { clearedStages[2] = true; if (window.LegoDeepLearn) LegoDeepLearn.markTodo(2, 1); const b = document.getElementById('badge-s2'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

function runJudgment() {
    const box = document.getElementById('judge-result');
    const missList = GATES.filter(g => !g.done || g.wrong).map(g => `<span class="law-badge">${g.badge}</span>`).join(' ');
    if (box) {
        let head = '';
        if (karma >= 80) head = `<strong style="color:#38BDF8;font-size:1.2rem;">🌈 天国界行き（徳点 ${karma}）！</strong><br>知財も個人情報も完璧に守った聖人たこ焼きタコ！`;
        else if (karma >= 40) head = `<strong style="color:#FACC15;font-size:1.2rem;">🌍 人間界ステイ（徳点 ${karma}）</strong><br>あと少し善行を積めば天国界！5関所を見直そうタコ！`;
        else head = `<strong style="color:#FB7185;font-size:1.2rem;">🔥 反省地獄（徳点 ${karma}）</strong><br>コンプライアンス再研修タコ！虎の巻で復習だタコ！`;
        const diag = missList ? `<div class="judge-diag">要注意ポイント：${missList} <button type="button" class="lab-act-btn" onclick="switchStage(1)">⛩ 関所を見直す</button></div>` : `<div class="judge-diag ok">全5関所ノーミス達成！完璧タコ！</div>`;
        box.innerHTML = head + diag;
    }
    clearedStages[3] = true;
    if (window.LegoDeepLearn) LegoDeepLearn.markTodo(3, 0);
    const b3 = document.getElementById('badge-s3');
    if (b3) { b3.textContent = '審判済 ✓'; b3.classList.add('ok'); }
    sound.playSuccess(); updateHud();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：著作権・産業財産権・CC', soundEngine: sound,
    tabs: [
        { label: '1. 著作権・引用', html: '<p><strong>無方式主義</strong>（届出不要）で創作と同時に発生。保護期間は原則<strong>著作者の死後70年</strong>。</p><table class="tora-tbl"><thead><tr><th>適法引用の4要件</th><th>内容</th></tr></thead><tbody><tr><td>主従関係</td><td>自分の文が「主」・引用が「従」</td></tr><tr><td>明確区分</td><td>カギ括弧等で範囲を明確に分ける</td></tr><tr><td>出典明記</td><td>著作者名・作品名・URL等を記載</td></tr><tr><td>無改変</td><td>勝手に書き換えない（同一性保持）</td></tr></tbody></table>' },
        { label: '2. 産業財産権', html: '<table class="tora-tbl"><thead><tr><th>権利</th><th>対象</th><th>期間</th><th>審査</th></tr></thead><tbody><tr><td>特許権</td><td>発明</td><td>出願20年</td><td>あり</td></tr><tr><td>実用新案権</td><td>考案</td><td>出願10年</td><td>なし</td></tr><tr><td>意匠権</td><td>デザイン</td><td>出願25年</td><td>あり</td></tr><tr><td>商標権</td><td>ロゴ・名</td><td>10年(更新可)</td><td>あり</td></tr></tbody></table>' },
        { label: '3. CC4記号', html: '<table class="tora-tbl"><thead><tr><th>記号</th><th>意味</th><th>注意点</th></tr></thead><tbody><tr><td><code>BY</code></td><td>表示</td><td>作者クレジットを必ず表示</td></tr><tr><td><code>NC</code></td><td>非営利</td><td>商用・営利販売はNG</td></tr><tr><td><code>ND</code></td><td>改変禁止</td><td>トリミングや加工公開NG</td></tr><tr><td><code>SA</code></td><td>継承</td><td>改変物も同じCC条件で公開</td></tr></tbody></table>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・バイアス0/6） */
const quizDataRaw = [
    {
        title: 'Q1. 著作権の保護期間（2025年追試験型）',
        text: '図のように、1750年に亡くなった作曲家の曲を自分で演奏し投稿する判断として正しいものはどれか。',
        guideHint: "1750年没＋70年＝1820年頃に満了済み！今の投稿は誰の著作権も侵害しないよ。",
        conceptCard: {"img": "./card_ip_4rights.jpg", "title": "🐧 1コマ図解：出願で並ぶ産業財産権 vs 自動発生の著作権", "caption": "著作権はコタツで描いた瞬間に自動発生（無方式主義）、死後70年経つとみんなの財産になるよ！"},
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図1：著作権の保護期間年表（原則＝著作者の死後70年）</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 112" role="img" aria-label="1750年没の作曲家の著作権保護期間年表">
                <rect x="0" y="0" width="560" height="112" rx="6" fill="#0B152B"/>
                <line x1="36" y1="58" x2="524" y2="58" stroke="#94A3B8" stroke-width="2.5"/>
                <rect x="44" y="38" width="210" height="40" rx="6" fill="#1E3A8A" stroke="#38BDF8" stroke-width="2"/>
                <text x="149" y="62" fill="#BAE6FD" font-size="12" font-weight="bold" text-anchor="middle">保護期間（死後70年）</text>
                <rect x="258" y="38" width="258" height="40" rx="6" fill="#064E3B" stroke="#34D399" stroke-width="2" data-focus="1"/>
                <text x="387" y="62" fill="#A7F3D0" font-size="12" font-weight="bold" text-anchor="middle">満了後 → 現在（パブリックドメイン）</text>
                <circle cx="44" cy="58" r="6" fill="#FACC15"/><text x="44" y="25" fill="#FEF08A" font-size="11" font-weight="bold" text-anchor="middle">1750年没</text>
                <circle cx="256" cy="58" r="6" fill="#FACC15"/><text x="256" y="25" fill="#FEF08A" font-size="11" font-weight="bold" text-anchor="middle">1820年頃</text>
                <text x="280" y="99" fill="#CBD5E1" font-size="10.5" text-anchor="middle">保護期間が切れた名曲の「自分の演奏」を投稿するのはOK？</text>
            </svg>
        </div>
    </div>`,
        opts: ['作曲者の著作権は侵害しない', '常に懲役刑の対象になるよ', '作曲家の子孫へ毎日送金必須', '演奏動画は全て法律違反だ'],
        ans: 0, exp: '日本の著作権は原則「著作者の死後70年」で消滅します。1750年没の曲の作曲者の著作権は満了しています。',
        elimReasons: { '常に懲役刑の対象になるよ': '保護期間が満了した曲の自演は侵害にあたりません。', '作曲家の子孫へ毎日送金必須': '満了後はパブリックドメインであり送金不要です。', '演奏動画は全て法律違反だ': '権利満了作品や許諾済みの演奏動画は適法です。' }
    },
    {
        title: 'Q2. 個人情報の利用目的（2025プレ模試型）',
        text: '図のように「景品郵送のみ」と明示して集めた住所データを適切に扱う方法はどれか。',
        guideHint: "「集めるときに約束した目的（景品郵送のみ）」からハミ出ない選択肢を選ぼう！",
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表2：個人情報の利用範囲チェック表（目的外利用の原則禁止）</div>
        <table class="mock-tbl">
            <thead><tr><th>項目</th><th>収集時に明示した内容</th><th>判定基準</th></tr></thead>
            <tbody>
                <tr><td>利用目的</td><td><strong>景品郵送のみ</strong></td><td>この範囲内だけ原則OK</td></tr>
                <tr><td>別目的・第三者提供</td><td>他社広告／SNS公開／交換</td><td class="q-blank" data-reveal="本人同意なくNG" data-focus="1">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['別企業の広告を勝手に送る', '当選者への景品郵送のみ利用', '名簿をSNS上で全体に公開', '友人の名簿と自由に交換する'],
        ans: 1, exp: '個人情報保護法では、収集時に明示した利用目的の範囲外での利用（目的外利用）を原則禁止しています。',
        elimReasons: { '別企業の広告を勝手に送る': '本人同意のない第三者提供・目的外利用はNGです。', '名簿をSNS上で全体に公開': '重大な個人情報漏えい事故になります。', '友人の名簿と自由に交換する': '同意なく他者へ渡すことは許されません。' }
    },
    {
        title: 'Q3. 適法な「引用」の要件',
        text: '図のように自分のレポートで他人の文章を引用する際、必ず行うべきことはどれか。',
        guideHint: "「明確に区別＋出典明記＋自分の文が主＋改変しない」をすべて満たす肢を選ぼう！",
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表3：適法な「引用」の4要件チェックリスト</div>
        <table class="mock-tbl">
            <thead><tr><th>要件</th><th>守るべきルール</th></tr></thead>
            <tbody>
                <tr><td>① 主従関係</td><td>自分の文章が「主」・引用部分が「従」</td></tr>
                <tr><td>② 明確区分</td><td>カギ括弧などで引用範囲をはっきり区別</td></tr>
                <tr><td>③ 出典明記</td><td class="q-blank" data-reveal="作者名・作品名・URL等" data-focus="1">［ ？ ］</td></tr>
                <tr><td>④ 無改変</td><td>元の文章を勝手に書き換えない（同一性保持）</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['出典を消して自分の文に見せる', 'カギ括弧等で区別し出典を明記', '本文より引用を10倍長くする', '元の文章を勝手に面白く改変す'],
        ans: 1, exp: '適法な引用では①自分の文が主・引用が従、②カギ括弧等で明確に区別、③出典を明記、④改変しないことが重要です。',
        elimReasons: { '出典を消して自分の文に見せる': '出典の非表示は盗用・著作権侵害にあたります。', '本文より引用を10倍長くする': '主従関係が逆転して引用と認められません。', '元の文章を勝手に面白く改変す': '同一性保持権を侵害する恐れがあります。' }
    },
    {
        title: 'Q4. 産業財産権の比較',
        text: '図の4つの産業財産権のうち、更新を繰り返して半永久的に権利を維持できるものはどれか。',
        guideHint: "お店の看板やブランドロゴを守る権利だけ、10年ごとに更新して半永久維持できるよ！",
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表4：産業財産権4種の対象・期間・更新可否</div>
        <table class="mock-tbl">
            <thead><tr><th>権利名</th><th>守る対象</th><th>存続期間</th><th>更新</th></tr></thead>
            <tbody>
                <tr><td>特許権</td><td>高度な発明</td><td>出願20年</td><td>不可</td></tr>
                <tr><td>実用新案権</td><td>物品の考案</td><td>出願10年</td><td>不可</td></tr>
                <tr><td>意匠権</td><td>形・画面デザイン</td><td>出願25年</td><td>不可</td></tr>
                <tr><td><strong>商標権</strong></td><td>商品名・ロゴ</td><td>10年</td><td class="q-blank" data-reveal="何回でも更新可" data-focus="1">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['特許権（20年）', '実用新案（10年）', '意匠権（25年）', '商標権（更新可）'],
        ans: 3, exp: '商標権は10年ごとですが更新申請を繰り返すことで半永久的にブランド名やロゴを保護できます。',
        elimReasons: { '特許権（20年）': '原則出願から20年で満了し更新できません。', '実用新案（10年）': '出願から10年で満了し更新できません。', '意匠権（25年）': '出願から最長25年で満了し更新できません。' }
    },
    {
        title: 'Q5. クリエイティブ・コモンズ（CC）',
        text: '図の <code>BY-NC</code> 条件が付いた素材で、必ず守る必要がある組合せはどれか。',
        guideHint: "NC ＝ NonCommercial（営利ダメ・非営利のみ）！BY（作者表示）も忘れずに！",
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表5：CCライセンス 4記号の早見表（BY-NC の確認）</div>
        <table class="mock-tbl">
            <thead><tr><th>記号</th><th>英語の由来</th><th>条件の意味</th></tr></thead>
            <tbody>
                <tr><td><strong>BY</strong></td><td>Attribution</td><td>著作者名（クレジット）を表示</td></tr>
                <tr><td><strong>NC</strong></td><td>NonCommercial</td><td class="q-blank" data-reveal="非営利目的のみOK" data-focus="1">［ ？ ］</td></tr>
                <tr><td>ND</td><td>NoDerivatives</td><td>改変禁止</td></tr>
                <tr><td>SA</td><td>ShareAlike</td><td>同じ条件で継承</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['商用販売してもよい', '作者表示し非営利利用', '作者名を絶対に消すよ', '改変を完全に禁止する'],
        ans: 1, exp: 'BYは「著作者の表示」、NCは「非営利目的のみ」を表します（改変禁止はND、継承はSA）。',
        elimReasons: { '商用販売してもよい': 'NCが付いているため営利利用は不可です。', '作者名を絶対に消すよ': 'BYが付いているため作者名の表示が必須です。', '改変を完全に禁止する': '改変禁止を表す記号はNDでありNCではありません。' }
    },
    {
        title: 'Q6. 不正アクセス禁止法',
        text: '図のように他人のIDとパスワードを勝手に使ってログインする行為は何という法で禁止されるか。',
        guideHint: "他人の識別符号（IDとパスワード）を勝手に使う侵入行為を取り締まる法律を選ぼう！",
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図6：他人の ID/PW を無断使用してログインする構図</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 100" role="img" aria-label="不正アクセスの構図">
                <rect x="0" y="0" width="560" height="100" rx="6" fill="#0B152B"/>
                <rect x="24" y="28" width="124" height="44" rx="8" fill="#7F1D1D" stroke="#FB7185" stroke-width="2"/>
                <text x="86" y="54" fill="#FFE4E6" font-size="12" font-weight="bold" text-anchor="middle">第三者（無断）</text>
                <line x1="148" y1="50" x2="210" y2="50" stroke="#FB7185" stroke-width="2.5"/>
                <rect x="210" y="22" width="146" height="56" rx="8" fill="#1E293B" stroke="#FACC15" stroke-width="2" data-focus="1"/>
                <text x="283" y="46" fill="#FEF08A" font-size="12" font-weight="bold" text-anchor="middle">他人の ID / PW</text>
                <text x="283" y="65" fill="#CBD5E1" font-size="10.5" text-anchor="middle">なりすまし入力！</text>
                <line x1="356" y1="50" x2="412" y2="50" stroke="#FB7185" stroke-width="2.5"/>
                <rect x="412" y="28" width="124" height="44" rx="8" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
                <text x="474" y="54" fill="#7DD3FC" font-size="12" font-weight="bold" text-anchor="middle">Webサービス</text>
            </svg>
        </div>
    </div>`,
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
    if (expEl) {
        const rows = q.opts.map((o) => {
            const isOk = o === q.opts[q.ans];
            const reason = isOk ? q.exp : ((q.elimReasons && q.elimReasons[o]) || '条件と合わないため除外できます。');
            return `<div class="anat-row ${isOk ? 'ok' : 'ng'}"><strong>${isOk ? '⭕ 正解' : '❌ ×'}「${o}」</strong><span>${reason}</span></div>`;
        }).join('');
        expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解タコ！</strong>' : '❌ <strong>不正解タコ！</strong>'} ${q.exp}<div class="anat-wrap"><button type="button" class="btn-anat-all" onclick="toggleAnat(${qi})">📋 全4選択肢の○×解剖を見る</button><div class="anat-all-box" id="qanat-${qi}">${rows}</div></div>`;
        expEl.classList.add('show');
    }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateHud(); } }
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${correct}/6`);
    if (window.LegoDeepLearn) LegoDeepLearn.onAnswer(qi, oi === q.ans);
    updateHud();
}
function toggleAnat(qi) {
    document.getElementById(`qanat-${qi}`)?.classList.toggle('show');
    sound.playClick();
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

prepareQuiz(); renderQuiz(); renderGates(); renderSnsSim(); renderS2(); renderCiteFix(); updateHud();
if (window.LegoDeepLearn) {
    LegoDeepLearn.init({
        charName: 'たこ焼き小僧',
        sound,
        stageTodos: {
            1: ['5関所を審判', '炎上リスクを0%にする'],
            2: ['CC実験室を操作', '確認2問を正解'],
            3: ['虚無審判を受ける', 'ダメ引用3箇所を修正']
        },
        hintsByTitle: {
            'Q1. 著作権の保護期間（2025年追試験型）': '亡くなってから何年で保護期間が終了するか年表で見よう！',
            'Q2. 個人情報の利用目的（2025プレ模試型）': '集めるときに約束した目的「景品郵送のみ」を守れる選択肢はどれ？',
            'Q3. 適法な「引用」の要件': '主従関係・明確区分（カギ括弧）・出典明記の3点セットを探そう！',
            'Q4. 産業財産権の比較': 'お店の名前やブランドロゴを守る権利だけ「更新」できるよ！',
            'Q5. クリエイティブ・コモンズ（CC）': 'BY＝作者表示、NC＝NonCommercial（非営利）！',
            'Q6. 不正アクセス禁止法': '他人の鍵（ID/PW）で勝手に入る行為を取り締まる法律は？'
        },
        analogyByTitle: {
            'Q1. 著作権の保護期間（2025年追試験型）': { story: '昔の偉人のクラシック曲はもうみんなのもの（パブリックドメイン）で自由に弾けるタコ！', trap: '著作権が切れた後の曲もずっと有料だと誤解しやすいよ！' },
            'Q2. 個人情報の利用目的（2025プレ模試型）': { story: '「景品送るから住所教えて！」でもらったのに、別のお店のチラシ送ったら約束違反タコ！', trap: '「いい情報なら送ってもOK」と思うのは目的外利用NG！' },
            'Q3. 適法な「引用」の要件': { story: '自分のたこ焼き（主）に紅しょうが（従）を少し乗せて「どこの店産か」書く感じタコ！', trap: 'ネットの文章を少し言い換えて出典を消すのもNGだよ！' },
            'Q4. 産業財産権の比較': { story: 'お店の看板は何十年でも使い続けたいから、商標権だけ更新でずっと守れるんだ！', trap: '特許権（20年）と更新制の混同に要注意！' },
            'Q5. クリエイティブ・コモンズ（CC）': { story: '素材の「お約束ステッカー」だよ。NCは「お金もうけ禁止」、NDは「改造禁止」タコ！', trap: 'NCとND（改変禁止）を取り違えるのがテスト最頻出ワナ！' },
            'Q6. 不正アクセス禁止法': { story: '他人の合鍵をこっそり借りて勝手に家に忍び込むのを取り締まるデジタル版の法律タコ！', trap: 'パスワードを他人に教える・助長する行為も禁止対象だよ！' }
        },
        weapons: [
            { title: '著作権＆引用4要件', formula: '死後70年 ／ 主従・区分・出典・無改変', tip: '無方式主義（届出不要）で創作と同時に発生！' },
            { title: '産業財産権4種', formula: '特許20・実用10・意匠25・商標更新', tip: '無審査なのは実用新案だけ、更新できるのは商標だけ！' },
            { title: 'CCライセンス4記号', formula: 'BY表示 / NC非営利 / ND改変不可 / SA継承', tip: 'NDがなければ加工OK、NCがなければ商用OK。' }
        ],
        okawariGen() {
            const pick = Math.floor(Math.random() * 2);
            if (pick === 0) {
                const sc = [
                    { code: 'CC BY-NC', act: '自分のサイトでグッズを営利販売する', ok: false, exp: 'NC（非営利）が付いているため営利販売はNG！' },
                    { code: 'CC BY-ND', act: '写真の明るさを加工してSNSに公開する', ok: false, exp: 'ND（改変禁止）があるため加工公開はNG！' },
                    { code: 'CC BY-NC-SA', act: '非営利の文化祭で作者表示して加工公開（同条件継承）', ok: true, exp: 'NDがないため加工OK、非営利・表示・継承を守れば適法！' },
                    { code: 'CC BY', act: '作者名を表示して商品パッケージに利用する', ok: true, exp: 'NCがないので営利OK！BYの表示だけ守れば適法！' }
                ];
                const it = sc[Math.floor(Math.random() * sc.length)];
                const opts = ['適法（OK）', '違反（NG）', '特許出願が必要', '登録後のみOK'].sort(() => Math.random() - 0.5);
                const ans = it.ok ? '適法（OK）' : '違反（NG）';
                return { qHtml: `ライセンス <code>${it.code}</code> の素材を「<strong>${it.act}</strong>」と使うのは？`, opts, ansIdx: opts.indexOf(ans), exp: it.exp };
            }
            const ips = [
                { k: '特許権', period: '出願から20年', exam: 'あり', target: '高度な発明' },
                { k: '実用新案権', period: '出願から10年', exam: 'なし', target: '物品の考案' },
                { k: '意匠権', period: '出願から25年', exam: 'あり', target: 'デザイン' },
                { k: '商標権', period: '10年（更新可）', exam: 'あり', target: 'ロゴ・名称' }
            ];
            const ansObj = ips[Math.floor(Math.random() * ips.length)];
            const opts = ips.map(x => x.k).sort(() => Math.random() - 0.5);
            return { qHtml: `保護対象が「<strong>${ansObj.target}</strong>」・存続期間「<strong>${ansObj.period}</strong>」・審査「<strong>${ansObj.exam}</strong>」の産業財産権は？`, opts, ansIdx: opts.indexOf(ansObj.k), exp: `<strong>${ansObj.k}</strong> の特徴だよ！` };
        }
    });
}
