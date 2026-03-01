// ========================================
// 定数
// ========================================
const GRADES = [1, 2, 3, 4, 5, 6];
const DAYS = ['月', '火', '水', '木', '金'];
const MAX_PERIODS = 6;
const MAX_CLASSES = 3;
const RETRY_LIMIT = 100;

// デフォルトの科目（学年ごと）
// 文部科学省 平成29年告示 小学校学習指導要領 標準授業時数に基づく
// 年間時数を35週で割り、整数に丸めて週合計と一致させている
const DEFAULT_SUBJECTS = {
  1: [
    // 年間850時間 ≒ 週25コマ（34週換算）
    { name: '国語', hours: 9 },  // 306時間
    { name: '算数', hours: 4 },  // 136時間
    { name: '生活', hours: 3 },  // 102時間
    { name: '音楽', hours: 2 },  // 68時間
    { name: '図工', hours: 2 },  // 68時間
    { name: '体育', hours: 3 },  // 102時間
    { name: '道徳', hours: 1 },  // 34時間
    { name: '学活', hours: 1 },  // 34時間
  ],
  2: [
    // 年間910時間 ＝ 週26コマ（35週換算）
    { name: '国語', hours: 9 },  // 315時間
    { name: '算数', hours: 5 },  // 175時間
    { name: '生活', hours: 3 },  // 105時間
    { name: '音楽', hours: 2 },  // 70時間
    { name: '図工', hours: 2 },  // 70時間
    { name: '体育', hours: 3 },  // 105時間
    { name: '道徳', hours: 1 },  // 35時間
    { name: '学活', hours: 1 },  // 35時間
  ],
  3: [
    // 年間980時間 ＝ 週28コマ（35週換算）
    { name: '国語', hours: 7 },  // 245時間
    { name: '社会', hours: 2 },  // 70時間
    { name: '算数', hours: 5 },  // 175時間
    { name: '理科', hours: 3 },  // 90時間
    { name: '音楽', hours: 2 },  // 60時間
    { name: '図工', hours: 2 },  // 60時間
    { name: '体育', hours: 3 },  // 105時間
    { name: '外国語活動', hours: 1 },  // 35時間
    { name: '道徳', hours: 1 },  // 35時間
    { name: '総合', hours: 1 },  // 70時間
    { name: '学活', hours: 1 },  // 35時間
  ],
  4: [
    // 年間1015時間 ＝ 週29コマ（35週換算）
    { name: '国語', hours: 7 },  // 245時間
    { name: '社会', hours: 3 },  // 90時間
    { name: '算数', hours: 5 },  // 175時間
    { name: '理科', hours: 3 },  // 105時間
    { name: '音楽', hours: 2 },  // 60時間
    { name: '図工', hours: 2 },  // 60時間
    { name: '体育', hours: 3 },  // 105時間
    { name: '外国語活動', hours: 1 },  // 35時間
    { name: '道徳', hours: 1 },  // 35時間
    { name: '総合', hours: 1 },  // 70時間
    { name: '学活', hours: 1 },  // 35時間
  ],
  5: [
    // 年間1015時間 ＝ 週29コマ（35週換算）
    { name: '国語', hours: 5 },  // 175時間
    { name: '社会', hours: 3 },  // 100時間
    { name: '算数', hours: 5 },  // 175時間
    { name: '理科', hours: 3 },  // 105時間
    { name: '音楽', hours: 1 },  // 50時間
    { name: '図工', hours: 1 },  // 50時間
    { name: '家庭', hours: 2 },  // 60時間
    { name: '体育', hours: 3 },  // 90時間
    { name: '外国語', hours: 2 },  // 70時間
    { name: '道徳', hours: 1 },  // 35時間
    { name: '総合', hours: 2 },  // 70時間
    { name: '学活', hours: 1 },  // 35時間
  ],
  6: [
    // 年間1015時間 ＝ 週29コマ（35週換算）
    { name: '国語', hours: 5 },  // 175時間
    { name: '社会', hours: 3 },  // 105時間
    { name: '算数', hours: 5 },  // 175時間
    { name: '理科', hours: 3 },  // 105時間
    { name: '音楽', hours: 1 },  // 50時間
    { name: '図工', hours: 1 },  // 50時間
    { name: '家庭', hours: 2 },  // 55時間
    { name: '体育', hours: 3 },  // 90時間
    { name: '外国語', hours: 2 },  // 70時間
    { name: '道徳', hours: 1 },  // 35時間
    { name: '総合', hours: 2 },  // 70時間
    { name: '学活', hours: 1 },  // 35時間
  ],
};

// デフォルトの曜日ごと時間数
const DEFAULT_HOURS = {
  1: { '月': 5, '火': 5, '水': 5, '木': 5, '金': 5 },
  2: { '月': 5, '火': 5, '水': 5, '木': 5, '金': 6 },
  3: { '月': 6, '火': 6, '水': 5, '木': 6, '金': 5 },
  4: { '月': 6, '火': 6, '水': 5, '木': 6, '金': 6 },
  5: { '月': 6, '火': 6, '水': 5, '木': 6, '金': 6 },
  6: { '月': 6, '火': 6, '水': 5, '木': 6, '金': 6 },
};

// ========================================
// 状態管理
// ========================================
const state = {
  grades: {},
  activeSubjectTab: 1,
  specialConditions: {
    altConstraint: {
      enabled: false,
      availableDays: { '月': true, '火': true, '水': true, '木': true, '金': true },
      altCount: 1,
    },
  },
};

function initState() {
  for (const grade of GRADES) {
    state.grades[grade] = {
      classes: 2,
      dayHours: { ...DEFAULT_HOURS[grade] },
      subjects: DEFAULT_SUBJECTS[grade].map(s => ({ ...s })),
    };
  }
}

// ========================================
// ステップ1: 学年基本設定
// ========================================
function renderGradeSettings() {
  const container = document.getElementById('grade-settings');
  container.innerHTML = '';

  for (const grade of GRADES) {
    const data = state.grades[grade];
    const card = document.createElement('div');
    card.className = 'grade-card';

    // ヘッダー
    const header = document.createElement('div');
    header.className = 'grade-card-header';

    const h3 = document.createElement('h3');
    h3.textContent = `${grade}年生`;

    const label = document.createElement('label');
    label.textContent = 'クラス数: ';
    const classSelect = document.createElement('select');
    [1, 2, 3].forEach(n => {
      const opt = document.createElement('option');
      opt.value = n;
      opt.textContent = n;
      if (data.classes === n) opt.selected = true;
      classSelect.appendChild(opt);
    });
    classSelect.addEventListener('change', () => {
      state.grades[grade].classes = parseInt(classSelect.value);
    });
    label.appendChild(classSelect);

    header.appendChild(h3);
    header.appendChild(label);

    // 曜日ごとの時間数
    const dayHoursDiv = document.createElement('div');
    dayHoursDiv.className = 'day-hours';
    for (const day of DAYS) {
      const item = document.createElement('div');
      item.className = 'day-item';

      const span = document.createElement('span');
      span.textContent = `${day}:`;

      const daySelect = document.createElement('select');
      [1, 2, 3, 4, 5, 6, 7].forEach(n => {
        const opt = document.createElement('option');
        opt.value = n;
        opt.textContent = n;
        if (data.dayHours[day] === n) opt.selected = true;
        daySelect.appendChild(opt);
      });
      daySelect.addEventListener('change', () => {
        state.grades[grade].dayHours[day] = parseInt(daySelect.value);
        document.getElementById(`total-grade-${grade}`).textContent =
          `週合計: ${calcWeeklyTotal(grade)}コマ`;
      });

      item.appendChild(span);
      item.appendChild(daySelect);
      dayHoursDiv.appendChild(item);
    }

    // 週合計
    const totalDiv = document.createElement('div');
    totalDiv.className = 'weekly-total';
    totalDiv.id = `total-grade-${grade}`;
    totalDiv.textContent = `週合計: ${calcWeeklyTotal(grade)}コマ`;

    card.appendChild(header);
    card.appendChild(dayHoursDiv);
    card.appendChild(totalDiv);
    container.appendChild(card);
  }
}

function calcWeeklyTotal(grade) {
  return DAYS.reduce((sum, day) => sum + state.grades[grade].dayHours[day], 0);
}

// ========================================
// ステップ2: 科目設定
// ========================================
function renderSubjectSettings() {
  renderGradeTabs();
  renderSubjectPanels();
}

function renderGradeTabs() {
  const container = document.getElementById('grade-tabs');
  container.innerHTML = '';

  for (const grade of GRADES) {
    const tab = document.createElement('button');
    tab.className = 'grade-tab' + (state.activeSubjectTab === grade ? ' active' : '');
    tab.textContent = `${grade}年`;
    tab.dataset.grade = grade;

    // バリデーション状態
    const valid = validateSubjects(grade);
    if (valid) {
      tab.classList.add('valid');
    } else {
      tab.classList.add('invalid');
    }

    tab.addEventListener('click', () => {
      state.activeSubjectTab = grade;
      renderSubjectSettings();
    });
    container.appendChild(tab);
  }
}

function renderSubjectPanels() {
  const container = document.getElementById('subject-settings');
  container.innerHTML = '';

  for (const grade of GRADES) {
    const data = state.grades[grade];
    const panel = document.createElement('div');
    panel.className = 'subject-panel' + (state.activeSubjectTab === grade ? ' active' : '');
    panel.id = `subject-panel-${grade}`;

    // テーブル
    const table = document.createElement('table');
    table.className = 'subject-table';
    table.innerHTML = `
      <thead>
        <tr><th>科目名</th><th>週時間数</th><th></th></tr>
      </thead>
    `;

    const tbody = document.createElement('tbody');
    data.subjects.forEach((subj, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="text" value="${subj.name}" data-grade="${grade}" data-idx="${idx}" data-field="name"></td>
        <td><input type="number" value="${subj.hours}" min="1" max="10" data-grade="${grade}" data-idx="${idx}" data-field="hours"></td>
        <td><button class="delete-row-btn" data-grade="${grade}" data-idx="${idx}">✕</button></td>
      `;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    // 行追加ボタン
    const addBtn = document.createElement('button');
    addBtn.className = 'add-subject-btn';
    addBtn.textContent = '+ 科目を追加';
    addBtn.addEventListener('click', () => {
      data.subjects.push({ name: '', hours: 1 });
      renderSubjectSettings();
    });

    // バリデーション表示
    const validation = document.createElement('div');
    validation.className = 'subject-validation';
    const subjectTotal = data.subjects.reduce((sum, s) => sum + s.hours, 0);
    const weeklyTotal = calcWeeklyTotal(grade);
    if (subjectTotal === weeklyTotal) {
      validation.classList.add('valid');
      validation.textContent = `科目合計: ${subjectTotal}コマ ＝ 週合計: ${weeklyTotal}コマ（OK）`;
    } else {
      validation.classList.add('invalid');
      validation.textContent = `科目合計: ${subjectTotal}コマ ≠ 週合計: ${weeklyTotal}コマ（不一致: ${subjectTotal - weeklyTotal > 0 ? '+' : ''}${subjectTotal - weeklyTotal}）`;
    }

    panel.appendChild(table);
    panel.appendChild(addBtn);
    panel.appendChild(validation);
    container.appendChild(panel);

    // イベント: 入力変更
    table.addEventListener('input', (e) => {
      const el = e.target;
      const g = parseInt(el.dataset.grade);
      const idx = parseInt(el.dataset.idx);
      if (isNaN(g) || isNaN(idx)) return;

      if (el.dataset.field === 'name') {
        state.grades[g].subjects[idx].name = el.value;
      } else if (el.dataset.field === 'hours') {
        state.grades[g].subjects[idx].hours = parseInt(el.value) || 0;
      }
      renderGradeTabs();
      updateValidation(g);
    });

    // イベント: 行削除
    table.addEventListener('click', (e) => {
      if (e.target.classList.contains('delete-row-btn')) {
        const g = parseInt(e.target.dataset.grade);
        const idx = parseInt(e.target.dataset.idx);
        state.grades[g].subjects.splice(idx, 1);
        renderSubjectSettings();
      }
    });
  }
}

function updateValidation(grade) {
  const panel = document.getElementById(`subject-panel-${grade}`);
  if (!panel) return;
  const validation = panel.querySelector('.subject-validation');
  if (!validation) return;

  const data = state.grades[grade];
  const subjectTotal = data.subjects.reduce((sum, s) => sum + s.hours, 0);
  const weeklyTotal = calcWeeklyTotal(grade);

  validation.className = 'subject-validation';
  if (subjectTotal === weeklyTotal) {
    validation.classList.add('valid');
    validation.textContent = `科目合計: ${subjectTotal}コマ ＝ 週合計: ${weeklyTotal}コマ（OK）`;
  } else {
    validation.classList.add('invalid');
    validation.textContent = `科目合計: ${subjectTotal}コマ ≠ 週合計: ${weeklyTotal}コマ（不一致: ${subjectTotal - weeklyTotal > 0 ? '+' : ''}${subjectTotal - weeklyTotal}）`;
  }
}

function validateSubjects(grade) {
  const data = state.grades[grade];
  const subjectTotal = data.subjects.reduce((sum, s) => sum + s.hours, 0);
  return subjectTotal === calcWeeklyTotal(grade);
}

// ========================================
// ステップ3: 特殊事情
// ========================================
function renderSpecialConditions() {
  const container = document.getElementById('special-conditions');
  const alt = state.specialConditions.altConstraint;

  container.innerHTML = `
    <div class="special-conditions-card">
      <div class="condition-item">
        <div class="condition-header">
          <label class="condition-toggle">
            <input type="checkbox" id="alt-enabled" ${alt.enabled ? 'checked' : ''}>
            <span>ALT（外国語指導助手）の来校日制限を使用する</span>
          </label>
        </div>
        <div class="condition-detail ${alt.enabled ? '' : 'disabled'}" id="alt-detail-container">
          <p class="condition-description">ALTが来校できる曜日を選択してください。外国語・外国語活動はこの曜日にのみ配置されます。</p>
          <div class="day-checkboxes">
            ${DAYS.map(day => `
              <label class="day-checkbox">
                <input type="checkbox" data-day="${day}" ${alt.availableDays[day] ? 'checked' : ''} ${alt.enabled ? '' : 'disabled'}>
                <span>${day}</span>
              </label>
            `).join('')}
          </div>
          <div class="alt-count-setting">
            <label class="alt-count-label">
              <span>ALTの人数:</span>
              <select id="alt-count" ${alt.enabled ? '' : 'disabled'}>
                <option value="1" ${alt.altCount === 1 ? 'selected' : ''}>1人</option>
                <option value="2" ${alt.altCount === 2 ? 'selected' : ''}>2人</option>
              </select>
            </label>
            <p class="alt-count-description">
              ${alt.altCount === 1 
                ? '同じ時間帯に外国語・外国語活動が重ならないように配置します。' 
                : '同じ時間帯に外国語・外国語活動が最大2つまで重なることを許容します。'}
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  // イベントリスナー
  document.getElementById('alt-enabled').addEventListener('change', (e) => {
    state.specialConditions.altConstraint.enabled = e.target.checked;
    renderSpecialConditions();
  });

  const dayCheckboxes = container.querySelectorAll('.day-checkboxes input[type="checkbox"]');
  dayCheckboxes.forEach(cb => {
    cb.addEventListener('change', (e) => {
      const day = e.target.dataset.day;
      state.specialConditions.altConstraint.availableDays[day] = e.target.checked;
    });
  });

  document.getElementById('alt-count').addEventListener('change', (e) => {
    state.specialConditions.altConstraint.altCount = parseInt(e.target.value);
    renderSpecialConditions();
  });
}

// ========================================
// ステップ4: 生成ルール表示
// ========================================
function renderGenerationRules() {
  const container = document.getElementById('generation-rules');

  // 連続科目のうち、実際に設定されている科目を収集
  const usedConsecutive = new Set();
  for (const grade of GRADES) {
    for (const subj of state.grades[grade].subjects) {
      if (isConsecutiveSubject(subj.name) && subj.hours >= 2) {
        usedConsecutive.add(subj.name);
      }
    }
  }

  // 1日最大コマ数が2以上の科目を収集
  const multiPerDay = new Set();
  for (const grade of GRADES) {
    for (const subj of state.grades[grade].subjects) {
      const maxPerDay = Math.ceil(subj.hours / DAYS.length);
      if (maxPerDay >= 2) {
        multiPerDay.add(`${subj.name}（${grade}年: 週${subj.hours}コマ → 1日最大${maxPerDay}コマ）`);
      }
    }
  }

  const rules = [];
  rules.push('同じ科目は原則1日1コマまで（週コマ数が曜日数を超える場合は複数配置）');

  if (usedConsecutive.size > 0) {
    rules.push(`${[...usedConsecutive].join('・')}は2時間続きで配置`);
  }

  if (multiPerDay.size > 0) {
    rules.push('1日に複数コマ配置される科目: ' + [...multiPerDay].join(', '));
  }

  if (SPECIALIST_SUBJECTS.length > 0) {
    rules.push(`${SPECIALIST_SUBJECTS.join('・')}は同じ学年内で同じ時間に配置しない（専科の先生が1人のため・必須）`);
  }

  if (SOFT_CONSTRAINT_SUBJECTS.length > 0) {
    rules.push(`${SOFT_CONSTRAINT_SUBJECTS.join('・')}は同じ学年内でなるべく同じ時間を避ける（特別教室・施設の競合防止）`);
  }

  rules.push('クラスごとに異なる時間割を生成（ランダム配置）');

  // ALT来校日制限の表示
  const alt = state.specialConditions.altConstraint;
  if (alt.enabled) {
    const altDays = DAYS.filter(day => alt.availableDays[day]);
    if (altDays.length > 0) {
      rules.push(`外国語・外国語活動はALT来校日（${altDays.join('・')}）のみに配置`);
      if (alt.altCount === 1) {
        rules.push('ALTは1人のため、外国語・外国語活動は同じ時間に重ならないように配置');
      } else {
        rules.push(`ALTは${alt.altCount}人のため、外国語・外国語活動は同じ時間に最大${alt.altCount}つまで許容`);
      }
    } else {
      rules.push('⚠️ ALT来校日が選択されていません');
    }
  }

  container.innerHTML = `
    <h3>生成ルール</h3>
    <ul>${rules.map(r => `<li>${r}</li>`).join('')}</ul>
  `;
}

// ========================================
// ステップ3: 時間割生成アルゴリズム
// ========================================
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 2時間続きで配置する科目
const CONSECUTIVE_SUBJECTS = ['図工', '家庭', '家庭科'];

// 専科の先生が担当する科目（同じ学年内で同じ時間に配置できない：必須制約）
const SPECIALIST_SUBJECTS = ['図工', '音楽'];

// 特別教室・施設を使う科目（同じ学年内でなるべく重ならない：ソフト制約）
const SOFT_CONSTRAINT_SUBJECTS = ['理科', '体育'];

function isConsecutiveSubject(name) {
  return CONSECUTIVE_SUBJECTS.some(s => name === s);
}

function isSpecialistSubject(name) {
  return SPECIALIST_SUBJECTS.some(s => name === s);
}

function isSoftConstraintSubject(name) {
  return SOFT_CONSTRAINT_SUBJECTS.some(s => name === s);
}

// 外国語関連の科目か判定
const FOREIGN_LANGUAGE_SUBJECTS = ['外国語', '外国語活動'];

function isForeignLanguageSubject(name) {
  return FOREIGN_LANGUAGE_SUBJECTS.some(s => name === s);
}

// 位置固定が必要な科目か（シャッフル時に動かさない）
function isFixedPositionSubject(name) {
  return isSpecialistSubject(name) || isSoftConstraintSubject(name);
}

// 専科スケジュールに空きがあるスロットを探す（必須制約）
function findAvailableSlot(daySlots, day, schedule) {
  for (let i = 0; i < daySlots.length; i++) {
    if (daySlots[i] === null && !schedule.has(`${day}-${i}`)) {
      return i;
    }
  }
  return -1;
}

// 専科スケジュールに空きがある連続2スロットを探す（必須制約）
function findConsecutiveAvailableSlots(daySlots, day, schedule) {
  for (let i = 0; i < daySlots.length - 1; i++) {
    if (daySlots[i] === null && daySlots[i + 1] === null
        && !schedule.has(`${day}-${i}`) && !schedule.has(`${day}-${i + 1}`)) {
      return i;
    }
  }
  return -1;
}

// ソフト制約: 重複しない枠を優先し、なければ任意の空き枠を返す
function findPreferredSlot(daySlots, day, softSchedule) {
  // まず重複しない枠を探す
  for (let i = 0; i < daySlots.length; i++) {
    if (daySlots[i] === null && !softSchedule.has(`${day}-${i}`)) {
      return i;
    }
  }
  // なければ任意の空き枠（ソフト制約なので許容）
  return daySlots.indexOf(null);
}

// ソフト制約: その曜日の重複しない空き枠数をカウント
function countFreeSlots(daySlots, day, softSchedule) {
  let count = 0;
  for (let i = 0; i < daySlots.length; i++) {
    if (daySlots[i] === null && !softSchedule.has(`${day}-${i}`)) {
      count++;
    }
  }
  return count;
}

// ALT制約: ALT人数に応じて空きスロットを探す
function findAltAvailableSlot(daySlots, day, altSchedule, altCount) {
  for (let i = 0; i < daySlots.length; i++) {
    if (daySlots[i] === null) {
      const key = `${day}-${i}`;
      const currentUsage = altSchedule.get(key) || 0;
      if (currentUsage < altCount) {
        return i;
      }
    }
  }
  return -1;
}

// ALT制約: その曜日のALT空き枠数をカウント
function countAltFreeSlots(daySlots, day, altSchedule, altCount) {
  let count = 0;
  for (let i = 0; i < daySlots.length; i++) {
    if (daySlots[i] === null) {
      const key = `${day}-${i}`;
      const currentUsage = altSchedule.get(key) || 0;
      if (currentUsage < altCount) {
        count++;
      }
    }
  }
  return count;
}

function generateTimetableForClass(dayHours, subjects, specialistSchedule, softSchedule, altDays, altSchedule, altCount) {
  // dayHours: { '月': 5, '火': 5, ... }
  // subjects: [{ name: '国語', hours: 9 }, ...]
  // specialistSchedule: Set of "曜日-時限"（必須: 図工・音楽の重複禁止）
  // softSchedule: Set of "曜日-時限"（ソフト: 理科・体育はなるべく避ける）
  // altDays: ALTが来校可能な曜日の配列（null の場合は制限なし）
  // altSchedule: Map of "曜日-時限" -> 使用数（ALT重複制約用）
  // altCount: ALTの人数（1人なら重複不可、2人なら2つまで許容）

  const numDays = DAYS.length;
  let lastFailure = null;

  for (let attempt = 0; attempt < RETRY_LIMIT; attempt++) {
    const timetable = {};
    for (const day of DAYS) {
      timetable[day] = new Array(dayHours[day]).fill(null);
    }

    // 科目を週時間数の多い順にソート（ランダム要素を追加）
    const sortedSubjects = shuffle(subjects.map(s => ({ ...s })))
      .sort((a, b) => b.hours - a.hours);

    // 連続科目と通常科目を分離（連続科目を先に配置）
    const consecutiveSubjs = sortedSubjects.filter(s => isConsecutiveSubject(s.name) && s.hours >= 2);
    const normalSubjs = sortedSubjects.filter(s => !isConsecutiveSubject(s.name) || s.hours < 2);

    let success = true;

    // --- 連続科目を2コマセットで配置 ---
    for (const subj of consecutiveSubjs) {
      let remaining = subj.hours;
      const specialist = isSpecialistSubject(subj.name);

      // 2コマずつ配置
      while (remaining >= 2) {
        const availableDays = shuffle(DAYS.filter(day => {
          const countOnDay = timetable[day].filter(x => x === subj.name).length;
          if (countOnDay > 0) return false;
          if (specialist) {
            return findConsecutiveAvailableSlots(timetable[day], day, specialistSchedule) !== -1;
          } else {
            const emptyCount = timetable[day].filter(x => x === null).length;
            return emptyCount >= 2;
          }
        })).sort((a, b) => {
          const emptyA = timetable[a].filter(x => x === null).length;
          const emptyB = timetable[b].filter(x => x === null).length;
          return emptyB - emptyA;
        });

        if (availableDays.length === 0) {
          const dayStatus = DAYS.map(d => {
            const empty = timetable[d].filter(x => x === null).length;
            const has = timetable[d].filter(x => x === subj.name).length;
            return `${d}:空${empty}/済${has}`;
          }).join(', ');
          lastFailure = specialist
            ? `連続科目「${subj.name}」の2コマ連続配置先が見つかりません（残り${remaining}コマ）。専科の先生が他クラスと重複しない空き枠が不足しています。各曜日: ${dayStatus}`
            : `連続科目「${subj.name}」の2コマ連続配置先が見つかりません（残り${remaining}コマ）。各曜日: ${dayStatus}`;
          success = false;
          break;
        }

        const day = availableDays[0];
        if (specialist) {
          const startIdx = findConsecutiveAvailableSlots(timetable[day], day, specialistSchedule);
          timetable[day][startIdx] = subj.name;
          timetable[day][startIdx + 1] = subj.name;
        } else {
          let placed = 0;
          for (let i = 0; i < timetable[day].length && placed < 2; i++) {
            if (timetable[day][i] === null) {
              timetable[day][i] = subj.name;
              placed++;
            }
          }
        }
        remaining -= 2;
      }

      if (!success) break;

      // 奇数の場合、残り1コマは通常配置
      if (remaining === 1) {
        const availableDays = shuffle(DAYS.filter(day => {
          const countOnDay = timetable[day].filter(x => x === subj.name).length;
          if (countOnDay > 0) return false;
          if (specialist) {
            return findAvailableSlot(timetable[day], day, specialistSchedule) !== -1;
          } else {
            return timetable[day].includes(null);
          }
        }));

        if (availableDays.length === 0) {
          const dayStatus = DAYS.map(d => {
            const empty = timetable[d].filter(x => x === null).length;
            const has = timetable[d].filter(x => x === subj.name).length;
            return `${d}:空${empty}/済${has}`;
          }).join(', ');
          lastFailure = `連続科目「${subj.name}」の残り1コマの配置先が見つかりません。各曜日: ${dayStatus}`;
          success = false;
          break;
        }

        const day = availableDays[0];
        if (specialist) {
          const slotIdx = findAvailableSlot(timetable[day], day, specialistSchedule);
          timetable[day][slotIdx] = subj.name;
        } else {
          const emptyIdx = timetable[day].indexOf(null);
          timetable[day][emptyIdx] = subj.name;
        }
      }
    }

    if (!success) continue;

    // --- 通常科目を配置 ---
    for (const subj of normalSubjs) {
      let remaining = subj.hours;
      const maxPerDay = Math.ceil(subj.hours / numDays);
      const specialist = isSpecialistSubject(subj.name);
      const softConstrained = isSoftConstraintSubject(subj.name);
      const foreignLanguage = isForeignLanguageSubject(subj.name);

      while (remaining > 0) {
        const availableDays = shuffle(DAYS.filter(day => {
          // 外国語科目はALT来校日のみ
          if (foreignLanguage && altDays !== null && !altDays.includes(day)) {
            return false;
          }
          const countOnDay = timetable[day].filter(x => x === subj.name).length;
          if (countOnDay >= maxPerDay) return false;
          if (specialist) {
            return findAvailableSlot(timetable[day], day, specialistSchedule) !== -1;
          } else if (foreignLanguage && altSchedule) {
            // ALT制約: ALT人数に応じた空き枠があるか
            return findAltAvailableSlot(timetable[day], day, altSchedule, altCount) !== -1;
          } else {
            return timetable[day].includes(null);
          }
        })).sort((a, b) => {
          // ソフト制約科目は重複しない枠が多い曜日を優先
          if (softConstrained) {
            const freeA = countFreeSlots(timetable[a], a, softSchedule);
            const freeB = countFreeSlots(timetable[b], b, softSchedule);
            if (freeA !== freeB) return freeB - freeA;
          }
          // 外国語科目はALT空き枠が多い曜日を優先
          if (foreignLanguage && altSchedule) {
            const freeA = countAltFreeSlots(timetable[a], a, altSchedule, altCount);
            const freeB = countAltFreeSlots(timetable[b], b, altSchedule, altCount);
            if (freeA !== freeB) return freeB - freeA;
          }
          const emptyA = timetable[a].filter(x => x === null).length;
          const emptyB = timetable[b].filter(x => x === null).length;
          return emptyB - emptyA;
        });

        if (availableDays.length === 0) {
          const dayStatus = DAYS.map(d => {
            const empty = timetable[d].filter(x => x === null).length;
            const has = timetable[d].filter(x => x === subj.name).length;
            return `${d}:空${empty}/済${has}`;
          }).join(', ');
          if (foreignLanguage && altDays !== null) {
            lastFailure = `「${subj.name}」（週${subj.hours}コマ）の配置先が見つかりません（残り${remaining}コマ）。ALT来校日（${altDays.join('・')}）の空き枠またはALT（${altCount}人）の空きが不足しています。各曜日: ${dayStatus}`;
          } else if (specialist) {
            lastFailure = `「${subj.name}」（週${subj.hours}コマ）の配置先が見つかりません（残り${remaining}コマ）。専科の先生が他クラスと重複しない空き枠が不足しています。各曜日: ${dayStatus}`;
          } else {
            lastFailure = `「${subj.name}」（週${subj.hours}コマ, 1日最大${maxPerDay}コマ）の配置先が見つかりません（残り${remaining}コマ）。各曜日: ${dayStatus}`;
          }
          success = false;
          break;
        }

        const day = availableDays[0];
        if (specialist) {
          const slotIdx = findAvailableSlot(timetable[day], day, specialistSchedule);
          timetable[day][slotIdx] = subj.name;
        } else if (foreignLanguage && altSchedule) {
          const slotIdx = findAltAvailableSlot(timetable[day], day, altSchedule, altCount);
          timetable[day][slotIdx] = subj.name;
        } else if (softConstrained) {
          const slotIdx = findPreferredSlot(timetable[day], day, softSchedule);
          timetable[day][slotIdx] = subj.name;
        } else {
          const emptyIdx = timetable[day].indexOf(null);
          timetable[day][emptyIdx] = subj.name;
        }
        remaining--;
      }

      if (!success) break;
    }

    if (success) {
      // 各曜日内でシャッフル（専科科目は位置固定、連続科目はペア維持）
      for (const day of DAYS) {
        shuffleKeepingConstraints(timetable[day]);
      }
      return { timetable, error: null };
    }
  }

  console.error(`時間割生成失敗（${RETRY_LIMIT}回試行）: ${lastFailure}`);
  return { timetable: null, error: lastFailure };
}

// 専科科目の位置を固定し、連続科目のペアを維持しながらシャッフル
function shuffleKeepingConstraints(items) {
  // 専科科目・施設制約科目の位置を固定
  const fixedPositions = new Set();
  for (let i = 0; i < items.length; i++) {
    if (items[i] && isFixedPositionSubject(items[i])) {
      fixedPositions.add(i);
    }
  }

  // 移動可能な位置とアイテムを収集
  const movablePositions = [];
  const movableItems = [];
  for (let i = 0; i < items.length; i++) {
    if (!fixedPositions.has(i)) {
      movablePositions.push(i);
      movableItems.push(items[i]);
    }
  }

  // 移動可能アイテム内で連続ペアをブロック化
  const blocks = [];
  const usedIndices = new Set();

  const subjectIndices = {};
  movableItems.forEach((item, idx) => {
    if (!subjectIndices[item]) subjectIndices[item] = [];
    subjectIndices[item].push(idx);
  });

  for (const [name, indices] of Object.entries(subjectIndices)) {
    if (isConsecutiveSubject(name) && indices.length >= 2) {
      for (let p = 0; p + 1 < indices.length; p += 2) {
        blocks.push([name, name]);
        usedIndices.add(indices[p]);
        usedIndices.add(indices[p + 1]);
      }
      if (indices.length % 2 === 1) {
        blocks.push([name]);
        usedIndices.add(indices[indices.length - 1]);
      }
    }
  }

  for (let i = 0; i < movableItems.length; i++) {
    if (!usedIndices.has(i)) {
      blocks.push([movableItems[i]]);
    }
  }

  // ブロック単位でシャッフル
  for (let i = blocks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
  }

  // 移動可能な位置に書き戻し
  const flat = blocks.flat();
  for (let i = 0; i < movablePositions.length; i++) {
    items[movablePositions[i]] = flat[i];
  }
}

function generateAllTimetables() {
  const results = {};
  const errors = [];

  // ALT来校日制限の取得
  const alt = state.specialConditions.altConstraint;
  let altDays = null;
  let altCount = 1;
  if (alt.enabled) {
    altDays = DAYS.filter(day => alt.availableDays[day]);
    altCount = alt.altCount;
    if (altDays.length === 0) {
      errors.push('ALT来校日が1日も選択されていません。外国語・外国語活動を配置できません。');
    }
  }

  for (const grade of GRADES) {
    const data = state.grades[grade];

    if (!validateSubjects(grade)) {
      errors.push(`${grade}年生: 科目の合計時間数が週のコマ数と一致しません。`);
      continue;
    }

    // 空の科目名チェック
    const emptySubjects = data.subjects.filter(s => !s.name.trim());
    if (emptySubjects.length > 0) {
      errors.push(`${grade}年生: 科目名が空の行があります。`);
      continue;
    }

    results[grade] = [];

    // 学年内でスケジュールを共有
    const specialistSchedule = new Set(); // 必須: 図工・音楽の重複禁止
    const softSchedule = new Set();       // ソフト: 理科・体育はなるべく避ける
    const altSchedule = new Map();        // ALTスケジュール: "曜日-時限" -> 使用数

    for (let c = 0; c < data.classes; c++) {
      const result = generateTimetableForClass(data.dayHours, data.subjects, specialistSchedule, softSchedule, altDays, altSchedule, altCount);
      if (result.timetable) {
        // この組の制約科目の枠をスケジュールに記録
        for (const day of DAYS) {
          result.timetable[day].forEach((subj, period) => {
            if (subj && isSpecialistSubject(subj)) {
              specialistSchedule.add(`${day}-${period}`);
            }
            if (subj && isSoftConstraintSubject(subj)) {
              softSchedule.add(`${day}-${period}`);
            }
            if (subj && isForeignLanguageSubject(subj)) {
              const key = `${day}-${period}`;
              altSchedule.set(key, (altSchedule.get(key) || 0) + 1);
            }
          });
        }
        results[grade].push(result.timetable);
      } else {
        errors.push(`${grade}年生 ${c + 1}組: 時間割の生成に失敗しました。${result.error}`);
      }
    }
  }

  return { results, errors };
}

// ========================================
// ステップ3: 結果表示
// ========================================
function renderTimetableResults(results, errors) {
  const container = document.getElementById('timetable-result');
  container.innerHTML = '';

  if (errors.length > 0) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
    container.appendChild(errorDiv);
  }

  for (const grade of GRADES) {
    if (!results[grade] || results[grade].length === 0) continue;

    const section = document.createElement('div');
    section.className = 'grade-result';

    const h3 = document.createElement('h3');
    h3.textContent = `${grade}年生`;
    section.appendChild(h3);

    const classTablesDiv = document.createElement('div');
    classTablesDiv.className = 'class-tables';

    results[grade].forEach((timetable, classIdx) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'class-table-wrapper';

      const h4 = document.createElement('h4');
      h4.textContent = `${classIdx + 1}組`;
      wrapper.appendChild(h4);

      const table = document.createElement('table');
      table.className = 'timetable';

      // ヘッダー行
      const thead = document.createElement('thead');
      const headerRow = document.createElement('tr');
      headerRow.innerHTML = '<th></th>' + DAYS.map(d => `<th>${d}</th>`).join('');
      thead.appendChild(headerRow);
      table.appendChild(thead);

      // 最大時間数を計算
      const maxPeriods = Math.max(...DAYS.map(d => timetable[d].length));

      // 各時限
      const tbody = document.createElement('tbody');
      for (let p = 0; p < maxPeriods; p++) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${p + 1}</td>`;
        for (const day of DAYS) {
          const cell = timetable[day][p];
          if (cell) {
            tr.innerHTML += `<td>${cell}</td>`;
          } else if (p < timetable[day].length) {
            tr.innerHTML += `<td>${cell || ''}</td>`;
          } else {
            tr.innerHTML += '<td class="empty-cell">-</td>';
          }
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);

      wrapper.appendChild(table);
      classTablesDiv.appendChild(wrapper);
    });

    section.appendChild(classTablesDiv);
    container.appendChild(section);
  }
}

// ========================================
// ナビゲーション
// ========================================
function switchStep(stepNum) {
  document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.step-btn').forEach(el => el.classList.remove('active'));

  document.getElementById(`step${stepNum}`).classList.add('active');
  document.querySelector(`.step-btn[data-step="${stepNum}"]`).classList.add('active');

  if (stepNum === 2) {
    renderSubjectSettings();
  } else if (stepNum === 3) {
    renderSpecialConditions();
  } else if (stepNum === 4) {
    renderGenerationRules();
  }
}

// ========================================
// 初期化
// ========================================
function init() {
  initState();
  renderGradeSettings();

  // ステップナビゲーション
  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchStep(parseInt(btn.dataset.step));
    });
  });

  document.getElementById('to-step2').addEventListener('click', () => switchStep(2));
  document.getElementById('to-step1').addEventListener('click', () => switchStep(1));
  document.getElementById('to-step3').addEventListener('click', () => switchStep(3));
  document.getElementById('to-step2-back').addEventListener('click', () => switchStep(2));
  document.getElementById('to-step4').addEventListener('click', () => switchStep(4));
  document.getElementById('to-step3-back').addEventListener('click', () => switchStep(3));

  // 生成ボタン
  document.getElementById('generate-btn').addEventListener('click', () => {
    // 全学年のバリデーション
    const invalidGrades = GRADES.filter(g => !validateSubjects(g));
    if (invalidGrades.length > 0) {
      const { results, errors } = generateAllTimetables();
      renderTimetableResults(results, errors);
      return;
    }

    const { results, errors } = generateAllTimetables();
    renderTimetableResults(results, errors);
  });
}

document.addEventListener('DOMContentLoaded', init);
