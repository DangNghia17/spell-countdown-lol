(function () {
    'use strict';

    const COOLDOWNS = {
        'images/flash.png': 300,
        'images/Barrier_HD.png': 180,
        'images/Teleport_HD.png': 360,
        'images/exhaust.png': 210,
        'images/ghost.png': 210,
        'images/heal.png': 240,
        'images/ignite.png': 180,
        'images/smite.png': 77,
        'images/thanh-tay.png': 210,
        'images/dragon.png': 300,
        'images/Rift_Herald_Render.png': 360,
        'images/baron.png': 360,
        'images/flash_sp.png': 255
    };

    const SUMMONER_SPELLS = [
        { value: 'images/flash.png', label: 'Tốc biến' },
        { value: 'images/Barrier_HD.png', label: 'Lá chắn' },
        { value: 'images/Teleport_HD.png', label: 'Dịch chuyển' },
        { value: 'images/exhaust.png', label: 'Kiệt sức' },
        { value: 'images/ghost.png', label: 'Tăng tốc' },
        { value: 'images/heal.png', label: 'Hồi máu' },
        { value: 'images/ignite.png', label: 'Thiêu đốt' },
        { value: 'images/smite.png', label: 'Trừng phạt' },
        { value: 'images/thanh-tay.png', label: 'Thanh tẩy' }
    ];

    const OBJECTIVES = [
        { value: 'images/dragon.png', label: 'Rồng' },
        { value: 'images/baron.png', label: 'Baron Nashor' },
        { value: 'images/Rift_Herald_Render.png', label: 'Sử giả' }
    ];

    const SPELLBOOK_FLASH = [
        { value: 'images/flash_sp.png', label: 'Tốc biến (Sách phép)' }
    ];

    const LANES = [
        {
            id: 'mid',
            name: 'Mid Lane',
            icon: 'images/lanes/mid.png',
            spells: SUMMONER_SPELLS,
            defaults: ['images/flash.png', 'images/ignite.png']
        },
        {
            id: 'bot',
            name: 'Bot Lane',
            icon: 'images/lanes/bot.png',
            spells: SUMMONER_SPELLS,
            defaults: ['images/flash.png', 'images/heal.png']
        },
        {
            id: 'top',
            name: 'Top Lane',
            icon: 'images/lanes/top.png',
            spells: SUMMONER_SPELLS,
            defaults: ['images/flash.png', 'images/Teleport_HD.png']
        },
        {
            id: 'support',
            name: 'Support',
            icon: 'images/lanes/support.png',
            spells: SUMMONER_SPELLS,
            defaults: ['images/flash.png', 'images/exhaust.png']
        },
        {
            id: 'jungle',
            name: 'Jungle',
            icon: 'images/lanes/jungle.png',
            spells: SUMMONER_SPELLS,
            defaults: ['images/flash.png', 'images/smite.png']
        },
        {
            id: 'objectives',
            name: 'Mục tiêu',
            icon: 'images/dragon_icon.png',
            spells: OBJECTIVES,
            defaults: ['images/dragon.png', 'images/Rift_Herald_Render.png', 'images/flash_sp.png'],
            spellLists: [OBJECTIVES, OBJECTIVES, SPELLBOOK_FLASH]
        }
    ];

    const WARNING_THRESHOLD = 20;
    const RING_RADIUS = 24;
    const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

    let soundEnabled = true;
    let alertSound = null;
    const timers = [];

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return m + ':' + String(s).padStart(2, '0');
    }

    function getCooldown(spellPath) {
        return COOLDOWNS[spellPath] || 0;
    }

    function playAlertSound() {
        if (!soundEnabled) return;
        if (!alertSound) {
            alertSound = new Howl({ src: ['sound/analog-timer.mp3'], volume: 0.6 });
        }
        alertSound.play();
    }

    function showAlert(message, laneName, type) {
        const container = document.getElementById('alerts-container');
        const toast = document.createElement('div');
        toast.className = 'alert-toast alert-' + (type || 'warning');

        const msg = document.createElement('p');
        msg.className = 'alert-toast-message';
        msg.innerHTML = '<strong>' + laneName + '</strong> — ' + message;

        const closeBtn = document.createElement('button');
        closeBtn.className = 'alert-toast-close';
        closeBtn.setAttribute('aria-label', 'Đóng thông báo');
        closeBtn.textContent = '×';
        closeBtn.addEventListener('click', function () {
            toast.remove();
        });

        toast.appendChild(msg);
        toast.appendChild(closeBtn);
        container.appendChild(toast);

        setTimeout(function () {
            if (toast.parentNode) toast.remove();
        }, 8000);
    }

    function buildSpellOptions(spells, selected) {
        return spells.map(function (spell) {
            const opt = document.createElement('option');
            opt.value = spell.value;
            opt.textContent = spell.label;
            if (spell.value === selected) opt.selected = true;
            return opt;
        });
    }

    function createProgressRing() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'progress-ring');
        svg.setAttribute('viewBox', '0 0 56 56');

        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bg.setAttribute('class', 'progress-ring-bg');
        bg.setAttribute('cx', '28');
        bg.setAttribute('cy', '28');
        bg.setAttribute('r', String(RING_RADIUS));

        const fill = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        fill.setAttribute('class', 'progress-ring-fill');
        fill.setAttribute('cx', '28');
        fill.setAttribute('cy', '28');
        fill.setAttribute('r', String(RING_RADIUS));
        fill.setAttribute('stroke-dasharray', String(RING_CIRCUMFERENCE));
        fill.setAttribute('stroke-dashoffset', '0');

        svg.appendChild(bg);
        svg.appendChild(fill);
        return { svg: svg, fill: fill };
    }

    function updateProgressRing(fillEl, timeLeft, total) {
        const ratio = total > 0 ? timeLeft / total : 0;
        fillEl.setAttribute('stroke-dashoffset', String(RING_CIRCUMFERENCE * (1 - ratio)));
    }

    function createTimerRow(lane, defaultSpell, spellList) {
        const spells = spellList || lane.spells;
        const row = document.createElement('div');
        row.className = 'timer-row';

        const iconWrap = document.createElement('div');
        iconWrap.className = 'timer-icon-wrap';
        const ring = createProgressRing();
        iconWrap.appendChild(ring.svg);

        const icon = document.createElement('img');
        icon.className = 'timer-icon selected-image';
        icon.src = defaultSpell;
        icon.alt = '';
        iconWrap.appendChild(icon);

        const body = document.createElement('div');
        body.className = 'timer-body';

        const select = document.createElement('select');
        select.className = 'spell-select image-select';
        buildSpellOptions(spells, defaultSpell).forEach(function (opt) {
            select.appendChild(opt);
        });

        const meta = document.createElement('div');
        meta.className = 'timer-meta';

        const label = document.createElement('span');
        label.className = 'cooldown-label';
        label.textContent = 'Cooldown';

        const display = document.createElement('span');
        display.className = 'countdown-display is-hidden';
        display.textContent = formatTime(getCooldown(defaultSpell));

        meta.appendChild(label);
        meta.appendChild(display);
        body.appendChild(select);
        body.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'timer-actions';

        const startBtn = document.createElement('button');
        startBtn.type = 'button';
        startBtn.className = 'btn-timer btn-start start-button';
        startBtn.textContent = 'Bắt đầu';

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn-timer btn-reset reset-button';
        resetBtn.textContent = 'Reset';

        actions.appendChild(startBtn);
        actions.appendChild(resetBtn);

        row.appendChild(iconWrap);
        row.appendChild(body);
        row.appendChild(actions);

        const state = {
            row: row,
            select: select,
            display: display,
            startBtn: startBtn,
            resetBtn: resetBtn,
            ringFill: ring.fill,
            laneName: lane.name,
            intervalId: null,
            timeLeft: 0,
            total: 0,
            warned: false,
            finished: false
        };

        select.addEventListener('change', function () {
            if (state.intervalId) return;
            icon.src = select.value;
            display.textContent = formatTime(getCooldown(select.value));
        });

        startBtn.addEventListener('click', function () {
            startCountdown(state);
        });

        resetBtn.addEventListener('click', function () {
            resetCountdown(state);
        });

        timers.push(state);
        return row;
    }

    function startCountdown(state) {
        resetCountdown(state, true);

        const spell = state.select.value;
        state.total = getCooldown(spell);
        state.timeLeft = state.total;
        state.warned = false;
        state.finished = false;

        state.select.disabled = true;
        state.startBtn.classList.add('is-hidden');
        state.resetBtn.classList.add('is-visible');
        state.display.classList.remove('is-hidden');
        state.row.classList.add('is-running');
        state.row.classList.remove('is-ready', 'is-warning');

        state.display.textContent = formatTime(state.timeLeft);
        updateProgressRing(state.ringFill, state.timeLeft, state.total);

        function tick() {
            if (state.timeLeft <= 0) {
                state.display.textContent = 'Sẵn sàng!';
                state.row.classList.remove('is-running', 'is-warning');
                state.row.classList.add('is-ready');
                updateProgressRing(state.ringFill, 0, state.total);
                if (!state.finished) {
                    showAlert('Đã hồi chiêu!', state.laneName, 'ready');
                    playAlertSound();
                    state.finished = true;
                }
                return;
            }

            if (state.timeLeft <= WARNING_THRESHOLD && !state.warned) {
                state.row.classList.add('is-warning');
                showAlert('Sắp hồi — còn ' + state.timeLeft + 's', state.laneName, 'warning');
                playAlertSound();
                state.warned = true;
            }

            state.display.textContent = formatTime(state.timeLeft);
            updateProgressRing(state.ringFill, state.timeLeft, state.total);
            state.timeLeft--;
            state.intervalId = setTimeout(tick, 1000);
        }

        tick();
    }

    function resetCountdown(state, silent) {
        if (state.intervalId) {
            clearTimeout(state.intervalId);
            state.intervalId = null;
        }

        state.select.disabled = false;
        state.startBtn.classList.remove('is-hidden');
        state.resetBtn.classList.remove('is-visible');
        state.display.classList.add('is-hidden');
        state.row.classList.remove('is-running', 'is-ready', 'is-warning');
        state.warned = false;
        state.finished = false;
        updateProgressRing(state.ringFill, 0, state.total || getCooldown(state.select.value));

        if (!silent) {
            state.display.textContent = formatTime(getCooldown(state.select.value));
        }
    }

    function renderLanes() {
        const grid = document.getElementById('lanes-grid');

        LANES.forEach(function (lane) {
            const card = document.createElement('article');
            card.className = 'lane-card';
            card.setAttribute('data-lane', lane.id);

            const header = document.createElement('div');
            header.className = 'lane-card-header';

            const laneIcon = document.createElement('img');
            laneIcon.className = 'lane-icon';
            laneIcon.src = lane.icon;
            laneIcon.alt = '';

            const laneTitle = document.createElement('h2');
            laneTitle.className = 'lane-name';
            laneTitle.textContent = lane.name;

            header.appendChild(laneIcon);
            header.appendChild(laneTitle);

            const timersEl = document.createElement('div');
            timersEl.className = 'lane-timers';

            lane.defaults.forEach(function (defaultSpell, i) {
                const spellList = lane.spellLists ? lane.spellLists[i] : null;
                timersEl.appendChild(createTimerRow(lane, defaultSpell, spellList));
            });

            card.appendChild(header);
            card.appendChild(timersEl);
            grid.appendChild(card);
        });
    }

    function bindGlobalControls() {
        const soundToggle = document.getElementById('sound-toggle');
        const resetAll = document.getElementById('reset-all');

        soundToggle.addEventListener('click', function () {
            soundEnabled = !soundEnabled;
            soundToggle.setAttribute('aria-pressed', String(soundEnabled));
            soundToggle.querySelector('.control-icon').textContent = soundEnabled ? '🔊' : '🔇';
        });

        resetAll.addEventListener('click', function () {
            timers.forEach(function (state) {
                resetCountdown(state);
            });
            document.getElementById('alerts-container').innerHTML = '';
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        renderLanes();
        bindGlobalControls();
    });
})();
