// ============================================================
// Mahjong Match-2 Puzzle Game - V3 (Unified Grid + Center Hole)
// ============================================================

// --- Constants ---
const CANVAS_W = 480;
const CANVAS_H = 800;
const TILE_NATIVE_W = 112;
const TILE_NATIVE_H = 148;
const BOARD_PADDING = 10;
const HEADER_HEIGHT = 60;
const DOCK_AREA_HEIGHT = 120;
const DOCK_SLOT_COUNT = 4;
const DOCK_SLOT_GAP = 6;
const MAX_HINTS = 3;
const MAX_UNDOS = 3;

const ALL_TILE_KEYS = [
    'bamboo1','bamboo2','bamboo3','bamboo4','bamboo5','bamboo6','bamboo7','bamboo8','bamboo9',
    'dots1','dots2','dots3','dots4','dots5','dots6','dots7','dots8','dots9',
    'numbers1','numbers2','numbers3','numbers4','numbers5','numbers6','numbers7','numbers8','numbers9',
    'dragons_red','dragons_green','dragons_white',
    'winds_east','winds_north','winds_south','winds_west',
    'flowers_plum','flowers_orchid','flowers_chris','flowers_bamboo',
    'seasons_spring','seasons_summer','seasons_automn','seasons_winter'
];

// Tile pools by difficulty
const EASY_TILES = ['bamboo1','bamboo2','bamboo3','bamboo4','bamboo5','dots1','dots2','dots3','dots4','dots5','dragons_red','dragons_green','winds_east','winds_north'];
const MEDIUM_TILES = [...EASY_TILES,'bamboo6','bamboo7','bamboo8','dots6','dots7','dots8','numbers1','numbers2','numbers3','numbers4','winds_south','winds_west','dragons_white'];
const HARD_TILES = [...MEDIUM_TILES,'bamboo9','dots9','numbers5','numbers6','numbers7','numbers8','numbers9','flowers_plum','flowers_orchid','flowers_chris','flowers_bamboo','seasons_spring','seasons_summer','seasons_automn','seasons_winter'];

// --- Themes ---
const THEMES = {
    classic: { name: 'Classic', bg: 0x1a6b3c, bgAlt: 0x2d7a3a, panel: 0x0a3a1f, accent: 0x3a9a5a, text: '#ffffff', dockBg: 0x0a3a1f, slotBg: 0x153d22 },
    dark: { name: 'Dark', bg: 0x1a1a2e, bgAlt: 0x16213e, panel: 0x0f3460, accent: 0x533483, text: '#e0e0e0', dockBg: 0x0f3460, slotBg: 0x16213e },
    ocean: { name: 'Ocean', bg: 0x0077b6, bgAlt: 0x0096c7, panel: 0x023e8a, accent: 0x48cae4, text: '#caf0f8', dockBg: 0x023e8a, slotBg: 0x03045e }
};

// --- Hole Cell Generator (single center cell) ---
function generateHoleCells(rows, cols) {
    const centerR = Math.floor(rows / 2);
    const centerC = Math.floor(cols / 2);
    return [{ row: centerR, col: centerC }];
}

// --- Level Definitions (20 levels) ---
function generateLevels() {
    const levels = [];

    // Level 1: 5x5 grid, 1 hole = 24 tiles
    levels.push({
        name: 'Level 1', rows: 5, cols: 5,
        holeCells: generateHoleCells(5, 5),
        tileCounts: { 'bamboo1': 2, 'bamboo2': 2, 'bamboo3': 2, 'bamboo4': 2, 'dots1': 2, 'dots2': 2, 'dots3': 2, 'dots4': 2, 'dragons_red': 2, 'dragons_green': 2, 'winds_east': 2, 'winds_north': 2 }
    });

    // Level 2: 5x5 grid, 1 hole = 24 tiles (harder tile mix)
    levels.push({
        name: 'Level 2', rows: 5, cols: 5,
        holeCells: generateHoleCells(5, 5),
        tileCounts: { 'bamboo1': 2, 'bamboo2': 2, 'bamboo3': 2, 'bamboo4': 2, 'bamboo5': 2, 'dots1': 2, 'dots2': 2, 'dots3': 2, 'dots4': 2, 'dots5': 2, 'numbers1': 2, 'numbers2': 2 }
    });

    // Level 3: 5x7 grid, 1 hole = 34 tiles
    levels.push({
        name: 'Level 3', rows: 5, cols: 7,
        holeCells: generateHoleCells(5, 7),
        tileCounts: { 'bamboo1': 4, 'bamboo2': 4, 'bamboo3': 4, 'dots1': 4, 'dots2': 4, 'dots3': 4, 'numbers1': 2, 'numbers2': 2, 'numbers3': 2, 'dragons_red': 2, 'dragons_green': 2 }
    });

    // Level 4: 7x7 grid, 1 hole = 48 tiles
    levels.push({
        name: 'Level 4', rows: 7, cols: 7,
        holeCells: generateHoleCells(7, 7),
        tileCounts: { 'bamboo1': 4, 'bamboo2': 4, 'bamboo3': 4, 'bamboo4': 4, 'dots1': 4, 'dots2': 4, 'dots3': 4, 'dots4': 4, 'numbers1': 4, 'numbers2': 4, 'numbers3': 4, 'numbers4': 4 }
    });

    // Level 5: 7x9 grid, 1 hole = 62 tiles
    levels.push({
        name: 'Level 5', rows: 7, cols: 9,
        holeCells: generateHoleCells(7, 9),
        tileCounts: { 'bamboo1': 4, 'bamboo2': 4, 'bamboo3': 4, 'bamboo4': 4, 'bamboo5': 4, 'dots1': 4, 'dots2': 4, 'dots3': 4, 'dots4': 4, 'dots5': 4, 'numbers1': 4, 'numbers2': 4, 'dragons_red': 4, 'dragons_green': 4, 'dragons_white': 2 }
    });

    // Levels 6-20: procedural
    for (let lvl = 6; lvl <= 20; lvl++) {
        const rows = Math.min(5 + Math.floor((lvl - 1) / 3), 9);
        const cols = Math.min(5 + Math.floor((lvl - 1) / 4), 9);
        const holeCells = generateHoleCells(rows, cols);
        let totalTiles = rows * cols - holeCells.length;
        // Ensure even
        if (totalTiles % 2 !== 0) totalTiles--;

        const pool = lvl <= 10 ? MEDIUM_TILES : HARD_TILES;
        const tilesPerType = lvl <= 8 ? 4 : 2;
        const numTypes = Math.floor(totalTiles / tilesPerType);
        const selectedTypes = shuffle([...pool]).slice(0, numTypes);

        const tileCounts = {};
        let assigned = 0;
        for (let i = 0; i < selectedTypes.length && assigned < totalTiles; i++) {
            tileCounts[selectedTypes[i]] = tilesPerType;
            assigned += tilesPerType;
        }
        let ri = 0;
        while (assigned < totalTiles) {
            const key = selectedTypes[ri % selectedTypes.length];
            tileCounts[key] += 2;
            assigned += 2;
            ri++;
        }

        let specials = {};
        if (lvl >= 8 && lvl < 12) specials = { wildCount: 1 };
        else if (lvl >= 12 && lvl < 16) specials = { wildCount: 1, frozenCount: 2 };
        else if (lvl >= 16) specials = { wildCount: 2, frozenCount: 2, bombCount: 1 };

        levels.push({
            name: 'Level ' + lvl, rows, cols, holeCells,
            tileCounts, ...specials
        });
    }
    return levels;
}

// --- Utility ---
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function seededRandom(seed) {
    return function() {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

function seededShuffle(array, rng) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// --- Save Manager ---
const SaveManager = {
    _key: 'mahjong_match2_save',
    getDefault() {
        return {
            highestLevel: 0,
            totalScore: 0,
            levelScores: {},
            levelStars: {},
            settings: { musicOn: true, sfxOn: true, theme: 'classic' },
            achievements: [],
            dailyBest: {}
        };
    },
    load() {
        try {
            const data = localStorage.getItem(this._key);
            if (data) {
                const parsed = JSON.parse(data);
                return { ...this.getDefault(), ...parsed };
            }
        } catch(e) {}
        return this.getDefault();
    },
    save(data) {
        try {
            localStorage.setItem(this._key, JSON.stringify(data));
        } catch(e) {}
    }
};

// --- Sound Manager (Web Audio synthesis) ---
const SoundFX = {
    ctx: null,
    enabled: true,
    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) { this.enabled = false; }
    },
    resume() {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    play(type) {
        if (!this.enabled || !this.ctx) return;
        this.resume();
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;

        switch(type) {
            case 'click':
                osc.frequency.value = 800; osc.type = 'sine';
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.start(now); osc.stop(now + 0.08); break;
            case 'slide':
                osc.frequency.setValueAtTime(400, now);
                osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                osc.start(now); osc.stop(now + 0.15); break;
            case 'match':
                osc.frequency.setValueAtTime(523, now);
                osc.frequency.setValueAtTime(659, now + 0.08);
                osc.frequency.setValueAtTime(784, now + 0.16);
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                osc.start(now); osc.stop(now + 0.3); break;
            case 'dock':
                osc.frequency.value = 150; osc.type = 'triangle';
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                osc.start(now); osc.stop(now + 0.1); break;
            case 'win':
                osc.frequency.setValueAtTime(523, now);
                osc.frequency.setValueAtTime(659, now + 0.12);
                osc.frequency.setValueAtTime(784, now + 0.24);
                osc.frequency.setValueAtTime(1047, now + 0.36);
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.setValueAtTime(0.2, now + 0.36);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
                osc.start(now); osc.stop(now + 0.6); break;
            case 'lose':
                osc.frequency.setValueAtTime(400, now);
                osc.frequency.exponentialRampToValueAtTime(150, now + 0.4);
                osc.type = 'sawtooth';
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                osc.start(now); osc.stop(now + 0.4); break;
            case 'button':
                osc.frequency.value = 600; osc.type = 'square';
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                osc.start(now); osc.stop(now + 0.05); break;
            case 'freeze':
                osc.frequency.setValueAtTime(1200, now);
                osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.start(now); osc.stop(now + 0.2); break;
            case 'bomb':
                osc.frequency.setValueAtTime(100, now);
                osc.frequency.exponentialRampToValueAtTime(40, now + 0.3);
                osc.type = 'sawtooth';
                gain.gain.setValueAtTime(0.25, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                osc.start(now); osc.stop(now + 0.3); break;
        }
    }
};

// --- Achievements ---
const ACHIEVEMENT_DEFS = [
    { id: 'first_match', name: 'First Match', desc: 'Complete your first level' },
    { id: 'speed_demon', name: 'Speed Demon', desc: 'Complete a level in under 30 seconds' },
    { id: 'perfect', name: 'Perfect', desc: 'Complete a level without hints or undos' },
    { id: 'combo_king', name: 'Combo King', desc: 'Achieve a 5x combo' },
    { id: 'halfway', name: 'Halfway There', desc: 'Complete 10 levels' },
    { id: 'marathon', name: 'Marathon', desc: 'Complete all 20 levels' },
    { id: 'high_scorer', name: 'High Scorer', desc: 'Score over 500 points total' },
    { id: 'daily_player', name: 'Daily Player', desc: 'Complete a daily challenge' }
];

const LEVELS = generateLevels();

// ============================================================
// BootScene
// ============================================================
class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }
    create() {
        SoundFX.init();
        this.scene.start('PreloadScene');
    }
}

// ============================================================
// PreloadScene
// ============================================================
class PreloadScene extends Phaser.Scene {
    constructor() { super('PreloadScene'); }

    preload() {
        const barW = 300, barH = 30;
        const barX = (CANVAS_W - barW) / 2;
        const barY = CANVAS_H / 2;

        const bg = this.add.graphics();
        bg.fillStyle(0x444444, 1);
        bg.fillRoundedRect(barX, barY, barW, barH, 8);

        const fill = this.add.graphics();
        this.load.on('progress', (pct) => {
            fill.clear();
            fill.fillStyle(0x88cc44, 1);
            fill.fillRoundedRect(barX + 2, barY + 2, (barW - 4) * pct, barH - 4, 6);
        });

        this.add.text(CANVAS_W / 2, barY - 30, 'Loading...', {
            fontSize: '20px', fontFamily: 'Arial', color: '#ffffff'
        }).setOrigin(0.5);

        ALL_TILE_KEYS.forEach(key => {
            this.load.image(key, `Mahjong_Assets/${key}.png`);
        });
        this.load.image('back', 'Mahjong_Assets/back.png');
    }

    create() {
        // Generate particle texture
        const gfx = this.make.graphics({ x: 0, y: 0, add: false });
        gfx.fillStyle(0xffffff, 1);
        gfx.fillCircle(4, 4, 4);
        gfx.generateTexture('particle', 8, 8);
        gfx.destroy();

        // Generate star texture for particles (draw star polygon)
        const starGfx = this.make.graphics({ x: 0, y: 0, add: false });
        starGfx.fillStyle(0xffd700, 1);
        const cx = 6, cy = 6, outerR = 6, innerR = 3, points = 5;
        const starPoints = [];
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (Math.PI / 2 * 3) + (i * Math.PI / points);
            starPoints.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
        }
        starGfx.beginPath();
        starGfx.moveTo(starPoints[0].x, starPoints[0].y);
        for (let i = 1; i < starPoints.length; i++) {
            starGfx.lineTo(starPoints[i].x, starPoints[i].y);
        }
        starGfx.closePath();
        starGfx.fillPath();
        starGfx.generateTexture('star_particle', 12, 12);
        starGfx.destroy();

        // Generate ice overlay texture
        const iceGfx = this.make.graphics({ x: 0, y: 0, add: false });
        iceGfx.fillStyle(0x88ccff, 0.5);
        iceGfx.fillRoundedRect(0, 0, TILE_NATIVE_W, TILE_NATIVE_H, 8);
        iceGfx.lineStyle(2, 0xaaddff, 0.8);
        iceGfx.strokeRoundedRect(2, 2, TILE_NATIVE_W - 4, TILE_NATIVE_H - 4, 6);
        iceGfx.lineStyle(1, 0xffffff, 0.6);
        iceGfx.lineBetween(20, 10, 50, 50);
        iceGfx.lineBetween(50, 50, 30, 90);
        iceGfx.lineBetween(60, 20, 90, 60);
        iceGfx.lineBetween(90, 60, 70, 110);
        iceGfx.generateTexture('ice_overlay', TILE_NATIVE_W, TILE_NATIVE_H);
        iceGfx.destroy();

        this.scene.start('MenuScene');
    }
}

// ============================================================
// MenuScene (V3 - Level Select)
// ============================================================
class MenuScene extends Phaser.Scene {
    constructor() { super('MenuScene'); }

    create() {
        this.saveData = SaveManager.load();
        const theme = THEMES[this.saveData.settings.theme] || THEMES.classic;

        this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2, CANVAS_W, CANVAS_H, theme.bg);

        this.add.text(CANVAS_W / 2, 50, 'Mahjong Match-2', {
            fontSize: '32px', fontFamily: 'Arial', color: '#ffd700', fontStyle: 'bold',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5);

        this.add.text(CANVAS_W / 2, 85, 'Total Score: ' + (this.saveData.totalScore || 0), {
            fontSize: '14px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);

        const cols = 5;
        const btnW = 70, btnH = 70, gapX = 10, gapY = 10;
        const gridW = cols * btnW + (cols - 1) * gapX;
        const startX = (CANVAS_W - gridW) / 2 + btnW / 2;
        const startY = 130;

        for (let i = 0; i < LEVELS.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * (btnW + gapX);
            const y = startY + row * (btnH + gapY);

            const unlocked = i <= (this.saveData.highestLevel || 0);
            const stars = this.saveData.levelStars[i] || 0;

            const btnColor = unlocked ? theme.accent : 0x555555;
            const btn = this.add.rectangle(x, y, btnW, btnH, btnColor, unlocked ? 1 : 0.5)
                .setStrokeStyle(2, unlocked ? 0xffd700 : 0x333333);

            this.add.text(x, y - 10, '' + (i + 1), {
                fontSize: '22px', fontFamily: 'Arial', color: unlocked ? '#ffffff' : '#888888', fontStyle: 'bold'
            }).setOrigin(0.5);

            if (stars > 0) {
                let starStr = '';
                for (let s = 0; s < 3; s++) starStr += s < stars ? '\u2605' : '\u2606';
                this.add.text(x, y + 18, starStr, { fontSize: '12px', color: '#ffd700' }).setOrigin(0.5);
            } else if (unlocked) {
                this.add.text(x, y + 18, '\u2606\u2606\u2606', { fontSize: '12px', color: '#888888' }).setOrigin(0.5);
            }

            if (unlocked) {
                btn.setInteractive({ useHandCursor: true });
                btn.on('pointerover', () => btn.setFillStyle(0xffd700));
                btn.on('pointerout', () => btn.setFillStyle(btnColor));
                btn.on('pointerdown', () => {
                    SoundFX.play('button');
                    this.scene.start('GameScene', { level: i, mode: 'normal' });
                });
            }
        }

        const btnY = CANVAS_H - 120;

        const dailyBtn = this.add.rectangle(CANVAS_W / 2, btnY, 260, 45, 0xcc8800).setStrokeStyle(2, 0xffd700);
        this.add.text(CANVAS_W / 2, btnY, 'Daily Challenge', {
            fontSize: '20px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
        }).setOrigin(0.5);
        dailyBtn.setInteractive({ useHandCursor: true });
        dailyBtn.on('pointerover', () => dailyBtn.setFillStyle(0xddaa00));
        dailyBtn.on('pointerout', () => dailyBtn.setFillStyle(0xcc8800));
        dailyBtn.on('pointerdown', () => {
            SoundFX.play('button');
            this.scene.start('GameScene', { level: -1, mode: 'daily' });
        });

        const themeBtn = this.add.rectangle(CANVAS_W / 2 - 70, btnY + 55, 120, 35, theme.panel).setStrokeStyle(1, theme.accent);
        this.add.text(CANVAS_W / 2 - 70, btnY + 55, 'Theme: ' + theme.name, {
            fontSize: '12px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);
        themeBtn.setInteractive({ useHandCursor: true });
        themeBtn.on('pointerdown', () => {
            SoundFX.play('button');
            const themeKeys = Object.keys(THEMES);
            const currentIdx = themeKeys.indexOf(this.saveData.settings.theme);
            const nextTheme = themeKeys[(currentIdx + 1) % themeKeys.length];
            this.saveData.settings.theme = nextTheme;
            SaveManager.save(this.saveData);
            this.scene.restart();
        });

        const achBtn = this.add.rectangle(CANVAS_W / 2 + 70, btnY + 55, 120, 35, theme.panel).setStrokeStyle(1, theme.accent);
        this.add.text(CANVAS_W / 2 + 70, btnY + 55, 'Achievements', {
            fontSize: '12px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);
        achBtn.setInteractive({ useHandCursor: true });
        achBtn.on('pointerdown', () => {
            SoundFX.play('button');
            this.showAchievements(theme);
        });

        const soundOn = this.saveData.settings.sfxOn !== false;
        const soundBtn = this.add.rectangle(CANVAS_W / 2, btnY + 95, 120, 30, theme.panel).setStrokeStyle(1, theme.accent);
        const soundLabel = this.add.text(CANVAS_W / 2, btnY + 95, 'Sound: ' + (soundOn ? 'ON' : 'OFF'), {
            fontSize: '12px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);
        soundBtn.setInteractive({ useHandCursor: true });
        soundBtn.on('pointerdown', () => {
            this.saveData.settings.sfxOn = !this.saveData.settings.sfxOn;
            SoundFX.enabled = this.saveData.settings.sfxOn;
            SaveManager.save(this.saveData);
            soundLabel.setText('Sound: ' + (this.saveData.settings.sfxOn ? 'ON' : 'OFF'));
            SoundFX.play('button');
        });
    }

    showAchievements(theme) {
        const overlay = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2, CANVAS_W, CANVAS_H, 0x000000, 0.7).setInteractive();
        const panel = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2, 400, 500, theme.bg, 0.98).setStrokeStyle(2, theme.accent);

        this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 220, 'Achievements', {
            fontSize: '24px', fontFamily: 'Arial', color: '#ffd700', fontStyle: 'bold'
        }).setOrigin(0.5);

        const unlocked = this.saveData.achievements || [];
        const elements = [overlay, panel];

        ACHIEVEMENT_DEFS.forEach((ach, i) => {
            const y = CANVAS_H / 2 - 170 + i * 50;
            const isUnlocked = unlocked.includes(ach.id);
            const icon = isUnlocked ? '\u2605' : '\u2606';
            const color = isUnlocked ? '#ffd700' : '#666666';

            elements.push(this.add.text(60, y, icon, { fontSize: '20px', color }).setOrigin(0, 0.5));
            elements.push(this.add.text(85, y - 8, ach.name, {
                fontSize: '14px', fontFamily: 'Arial', color: isUnlocked ? '#ffffff' : '#888888', fontStyle: 'bold'
            }));
            elements.push(this.add.text(85, y + 10, ach.desc, {
                fontSize: '11px', fontFamily: 'Arial', color: '#aaaaaa'
            }));
        });

        const closeBtn = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 + 220, 100, 35, theme.accent).setStrokeStyle(1, 0xffd700);
        elements.push(closeBtn);
        const closeTxt = this.add.text(CANVAS_W / 2, CANVAS_H / 2 + 220, 'Close', {
            fontSize: '16px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
        }).setOrigin(0.5);
        elements.push(closeTxt);
        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerdown', () => {
            elements.forEach(e => e.destroy());
            closeTxt.destroy();
        });
    }
}

// ============================================================
// GameScene
// ============================================================
class GameScene extends Phaser.Scene {
    constructor() { super('GameScene'); }

    init(data) {
        this.levelIndex = data.level !== undefined ? data.level : 0;
        this.gameMode = data.mode || 'normal';
    }

    create() {
        this.saveData = SaveManager.load();
        this.currentTheme = THEMES[this.saveData.settings.theme] || THEMES.classic;
        SoundFX.enabled = this.saveData.settings.sfxOn !== false;
        this.score = 0;
        this.combo = 0;
        this.hintsRemaining = MAX_HINTS;
        this.undosRemaining = MAX_UNDOS;
        this.usedHint = false;
        this.usedUndo = false;
        this.undoHistory = [];
        this.levelStartTime = Date.now();
        this.startLevel();
    }

    // --- Layout ---
    calculateLayout(config) {
        const availableH = CANVAS_H - HEADER_HEIGHT - DOCK_AREA_HEIGHT - (2 * BOARD_PADDING);
        const availableW = CANVAS_W - (2 * BOARD_PADDING);

        const scaleByWidth = (availableW / config.cols) / TILE_NATIVE_W;
        const scaleByHeight = (availableH / config.rows) / TILE_NATIVE_H;
        this.tileScale = Math.min(scaleByWidth, scaleByHeight);

        this.tileDisplayW = TILE_NATIVE_W * this.tileScale;
        this.tileDisplayH = TILE_NATIVE_H * this.tileScale;

        const boardW = config.cols * this.tileDisplayW;
        this.boardOffsetX = (CANVAS_W - boardW) / 2;

        const boardH = config.rows * this.tileDisplayH;
        this.boardOffsetY = HEADER_HEIGHT + BOARD_PADDING + (availableH - boardH) / 2;

        // Compute hole center from hole cells
        this.holeCenterX = CANVAS_W / 2;
        this.holeCenterY = this.boardOffsetY + boardH / 2;
        if (config.holeCells && config.holeCells.length > 0) {
            let sumX = 0, sumY = 0;
            config.holeCells.forEach(h => {
                sumX += this.boardOffsetX + (h.col + 0.5) * this.tileDisplayW;
                sumY += this.boardOffsetY + (h.row + 0.5) * this.tileDisplayH;
            });
            this.holeCenterX = sumX / config.holeCells.length;
            this.holeCenterY = sumY / config.holeCells.length;
        }

        this.dockY = CANVAS_H - DOCK_AREA_HEIGHT / 2;
        this.levelConfig = config;
    }

    getTileX(col) { return this.boardOffsetX + (col * this.tileDisplayW) + (this.tileDisplayW / 2); }
    getTileY(row) { return this.boardOffsetY + (row * this.tileDisplayH) + (this.tileDisplayH / 2); }

    getDockSlotX(index) {
        const totalW = DOCK_SLOT_COUNT * this.tileDisplayW + (DOCK_SLOT_COUNT - 1) * DOCK_SLOT_GAP;
        const startX = (CANVAS_W - totalW) / 2;
        return startX + index * (this.tileDisplayW + DOCK_SLOT_GAP) + (this.tileDisplayW / 2);
    }

    // --- Board Generation (Unified Grid) ---
    generateBoard(config) {
        let tileBag = [];
        for (const [tileType, count] of Object.entries(config.tileCounts)) {
            for (let i = 0; i < count; i++) tileBag.push(tileType);
        }

        const holeSet = new Set((config.holeCells || []).map(h => `${h.row}_${h.col}`));
        const totalSlots = config.rows * config.cols - holeSet.size;

        if (tileBag.length !== totalSlots) {
            console.error(`Tile count ${tileBag.length} != grid slots ${totalSlots}`);
        }

        if (this.gameMode === 'daily') {
            const todaySeed = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''));
            seededShuffle(tileBag, seededRandom(todaySeed));
        } else {
            shuffle(tileBag);
        }

        let idx = 0;
        this.grid = [];
        for (let r = 0; r < config.rows; r++) {
            this.grid[r] = [];
            for (let c = 0; c < config.cols; c++) {
                if (holeSet.has(`${r}_${c}`)) {
                    this.grid[r][c] = 'HOLE';
                } else {
                    this.grid[r][c] = tileBag[idx++];
                }
            }
        }

        // Place special tiles (V3) — key format: "row_col"
        this.specialTiles = {};
        const allPositions = [];
        for (let r = 0; r < config.rows; r++) {
            for (let c = 0; c < config.cols; c++) {
                if (this.grid[r][c] !== 'HOLE') {
                    allPositions.push({ row: r, col: c });
                }
            }
        }
        shuffle(allPositions);

        let si = 0;
        const wildCount = config.wildCount || 0;
        const frozenCount = config.frozenCount || 0;
        const bombCount = config.bombCount || 0;

        for (let w = 0; w < wildCount * 2 && si < allPositions.length; w++, si++) {
            const pos = allPositions[si];
            const key = `${pos.row}_${pos.col}`;
            this.specialTiles[key] = 'wild';
            this.grid[pos.row][pos.col] = 'wild';
        }

        for (let f = 0; f < frozenCount && si < allPositions.length; si++) {
            const pos = allPositions[si];
            const key = `${pos.row}_${pos.col}`;
            if (!this.specialTiles[key]) {
                this.specialTiles[key] = 'frozen';
                f++;
            }
        }

        for (let b = 0; b < bombCount * 2 && si < allPositions.length; si++) {
            const pos = allPositions[si];
            const key = `${pos.row}_${pos.col}`;
            if (!this.specialTiles[key]) {
                this.specialTiles[key] = 'bomb';
                this.grid[pos.row][pos.col] = 'bomb';
            }
        }
    }

    // --- Board Rendering ---
    renderBoard() {
        this.allTileSprites = [];
        const config = this.levelConfig;
        const holeSet = new Set((config.holeCells || []).map(h => `${h.row}_${h.col}`));

        // Render tiles with entrance animation
        let delay = 0;
        const halfCols = config.cols / 2;
        for (let r = 0; r < config.rows; r++) {
            for (let c = 0; c < config.cols; c++) {
                if (holeSet.has(`${r}_${c}`)) continue;
                if (this.grid[r][c] === null) continue;

                const x = this.getTileX(c);
                const y = this.getTileY(r);
                const startX = c < halfCols ? -100 : CANVAS_W + 100;
                const sprite = this.createTileSprite(startX, y, this.grid[r][c], r, c);
                this.allTileSprites.push(sprite);
                this.tweens.add({ targets: sprite, x, delay: delay, duration: 200, ease: 'Back.easeOut' });
                delay += 15;
            }
        }

        this.time.delayedCall(delay + 250, () => {
            this.updateSelectableVisuals();
        });
    }

    createTileSprite(x, y, tileType, row, col) {
        const isWild = tileType === 'wild';
        const isBomb = tileType === 'bomb';
        const textureKey = isWild ? 'back' : (isBomb ? 'dragons_red' : tileType);

        const sprite = this.add.sprite(x, y, textureKey);
        sprite.setScale(this.tileScale);
        sprite.setData('tileType', tileType);
        sprite.setData('row', row);
        sprite.setData('col', col);
        sprite.setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => this.onTileClick(sprite));

        if (isWild) {
            sprite.setTint(0xff88ff);
            this.tweens.add({ targets: sprite, angle: 360, duration: 4000, repeat: -1 });
        }

        if (isBomb) {
            this.tweens.add({
                targets: sprite, scaleX: this.tileScale * 1.05, scaleY: this.tileScale * 1.05,
                duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        }

        const posKey = `${row}_${col}`;
        if (this.specialTiles[posKey] === 'frozen') {
            const ice = this.add.sprite(x, y, 'ice_overlay');
            ice.setScale(this.tileScale);
            ice.setAlpha(0.7);
            sprite.setData('iceOverlay', ice);
            sprite.setData('frozen', true);
        }

        return sprite;
    }

    // --- Selectability (Cardinal Neighbor Open) ---
    getSelectableTiles() {
        const selectable = [];
        const config = this.levelConfig;
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        for (let r = 0; r < config.rows; r++) {
            for (let c = 0; c < config.cols; c++) {
                const cell = this.grid[r][c];
                if (cell === null || cell === 'HOLE') continue;

                let hasOpenNeighbor = false;
                for (const [dr, dc] of directions) {
                    const nr = r + dr;
                    const nc = c + dc;
                    // Board edges act as walls — out-of-bounds is NOT open
                    if (nr < 0 || nr >= config.rows || nc < 0 || nc >= config.cols) {
                        continue;
                    }
                    if (this.grid[nr][nc] === null || this.grid[nr][nc] === 'HOLE') {
                        hasOpenNeighbor = true;
                        break;
                    }
                }

                if (hasOpenNeighbor) {
                    selectable.push({ row: r, col: c, tileType: cell });
                }
            }
        }
        return selectable;
    }

    updateSelectableVisuals() {
        const selectableSet = new Set(
            this.getSelectableTiles().map(s => `${s.row}_${s.col}`)
        );

        this.allTileSprites.forEach(sprite => {
            if (!sprite.active) return;
            const key = `${sprite.getData('row')}_${sprite.getData('col')}`;
            const isFrozen = sprite.getData('frozen');

            if (selectableSet.has(key) && !isFrozen) {
                sprite.setTint(sprite.getData('tileType') === 'wild' ? 0xff88ff : 0xffffff);
                sprite.setInteractive({ useHandCursor: true });

                if (!sprite.getData('glowTween')) {
                    const tw = this.tweens.add({
                        targets: sprite, alpha: { from: 1, to: 0.8 },
                        duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
                    });
                    sprite.setData('glowTween', tw);
                }
            } else {
                if (isFrozen) {
                    sprite.setTint(0xaaddff);
                } else {
                    sprite.setTint(0x888888);
                }
                sprite.disableInteractive();
                const glow = sprite.getData('glowTween');
                if (glow) { glow.stop(); sprite.setAlpha(1); sprite.setData('glowTween', null); }
            }
        });
    }

    // --- Tile Click ---
    onTileClick(sprite) {
        if (this.isAnimating) return;
        if (this.dockTileCount >= DOCK_SLOT_COUNT) return;

        const isFrozen = sprite.getData('frozen');
        if (isFrozen) {
            SoundFX.play('freeze');
            sprite.setData('frozen', false);
            const ice = sprite.getData('iceOverlay');
            if (ice) {
                this.tweens.add({ targets: ice, alpha: 0, scaleX: this.tileScale * 1.5, scaleY: this.tileScale * 1.5, duration: 300, onComplete: () => ice.destroy() });
            }
            delete this.specialTiles[`${sprite.getData('row')}_${sprite.getData('col')}`];
            this.updateSelectableVisuals();
            return;
        }

        this.isAnimating = true;
        SoundFX.play('click');

        const row = sprite.getData('row');
        const col = sprite.getData('col');
        const tileType = sprite.getData('tileType');

        // Save undo state
        this.undoHistory.push({
            row, col, tileType,
            dockSlots: this.dockSlots.map(s => s ? { ...s } : null),
            dockTileCount: this.dockTileCount,
            score: this.score, combo: this.combo
        });
        if (this.undoHistory.length > MAX_UNDOS) this.undoHistory.shift();

        // Remove from grid
        this.grid[row][col] = null;

        // Remove glow tween
        const glow = sprite.getData('glowTween');
        if (glow) { glow.stop(); sprite.setAlpha(1); sprite.setData('glowTween', null); }

        const idx = this.allTileSprites.indexOf(sprite);
        if (idx !== -1) this.allTileSprites.splice(idx, 1);

        const insertionIndex = this.findDockInsertionIndex(tileType);

        // Fly directly to dock
        SoundFX.play('slide');
        this.shiftDockTilesForInsertion(insertionIndex, () => {
            const dockX = this.getDockSlotX(insertionIndex);
            SoundFX.play('dock');
            this.tweens.add({
                targets: sprite, x: dockX, y: this.dockY, duration: 250, ease: 'Back.easeOut',
                onComplete: () => {
                    this.insertIntoDock(insertionIndex, sprite, tileType);
                    this.updateTilesRemaining();
                    this.checkDockMatches(() => {
                        this.updateSelectableVisuals();
                        this.updateDockDanger();
                        this.isAnimating = false;
                        this.checkGameState();
                    });
                }
            });
        });
    }

    // --- Dock System ---
    initDock() {
        this.dockSlots = [null, null, null, null];
        this.dockTileCount = 0;

        const theme = this.currentTheme;
        const dockBgY = CANVAS_H - DOCK_AREA_HEIGHT;
        this.dockBgRect = this.add.rectangle(CANVAS_W / 2, dockBgY + DOCK_AREA_HEIGHT / 2, CANVAS_W - 20, DOCK_AREA_HEIGHT - 10, theme.dockBg, 0.9)
            .setStrokeStyle(2, theme.accent);

        this.add.text(CANVAS_W / 2, dockBgY + 8, 'DOCK', {
            fontSize: '11px', fontFamily: 'Arial', color: '#3a9a5a', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.dockSlotBgs = [];
        for (let i = 0; i < DOCK_SLOT_COUNT; i++) {
            const x = this.getDockSlotX(i);
            const bg = this.add.rectangle(x, this.dockY, this.tileDisplayW + 4, this.tileDisplayH + 4, theme.slotBg, 0.6)
                .setStrokeStyle(1, theme.accent);
            this.dockSlotBgs.push(bg);
        }
    }

    findDockInsertionIndex(tileType) {
        if (tileType === 'wild') {
            for (let i = 0; i < DOCK_SLOT_COUNT; i++) {
                if (this.dockSlots[i] !== null) return i + 1;
            }
            return this.dockTileCount;
        }
        for (let i = 0; i < DOCK_SLOT_COUNT; i++) {
            if (this.dockSlots[i] !== null && (this.dockSlots[i].tileType === tileType || this.dockSlots[i].tileType === 'wild')) {
                return i + 1;
            }
        }
        return this.dockTileCount;
    }

    shiftDockTilesForInsertion(insertionIndex, onComplete) {
        const tilesToShift = [];
        if (insertionIndex < this.dockTileCount) {
            for (let i = this.dockTileCount - 1; i >= insertionIndex; i--) {
                this.dockSlots[i + 1] = this.dockSlots[i];
                this.dockSlots[i] = null;
                if (this.dockSlots[i + 1] !== null) {
                    tilesToShift.push({ sprite: this.dockSlots[i + 1].sprite, targetX: this.getDockSlotX(i + 1) });
                }
            }
        }
        if (tilesToShift.length === 0) { onComplete(); return; }
        let completed = 0;
        tilesToShift.forEach(t => {
            this.tweens.add({
                targets: t.sprite, x: t.targetX, duration: 120, ease: 'Power2',
                onComplete: () => { completed++; if (completed === tilesToShift.length) onComplete(); }
            });
        });
    }

    insertIntoDock(index, sprite, tileType) {
        this.dockSlots[index] = { sprite, tileType };
        this.dockTileCount++;
    }

    checkDockMatches(onComplete) {
        let matchIdx = -1;
        for (let i = 0; i < DOCK_SLOT_COUNT - 1; i++) {
            if (this.dockSlots[i] !== null && this.dockSlots[i + 1] !== null) {
                const t1 = this.dockSlots[i].tileType;
                const t2 = this.dockSlots[i + 1].tileType;
                if (t1 === t2 || t1 === 'wild' || t2 === 'wild') {
                    matchIdx = i;
                    break;
                }
            }
        }

        if (matchIdx === -1) {
            this.combo = 0;
            onComplete();
            return;
        }

        const sprite1 = this.dockSlots[matchIdx].sprite;
        const sprite2 = this.dockSlots[matchIdx + 1].sprite;
        const isBombMatch = this.dockSlots[matchIdx].tileType === 'bomb' || this.dockSlots[matchIdx + 1].tileType === 'bomb';

        const floatX = (sprite1.x + sprite2.x) / 2;
        const floatY = this.dockY - 30;

        SoundFX.play(isBombMatch ? 'bomb' : 'match');
        this.emitMatchParticles(floatX, this.dockY);

        this.tweens.add({
            targets: [sprite1, sprite2],
            scaleX: this.tileScale * 1.3, scaleY: this.tileScale * 1.3, alpha: 0,
            duration: 300, ease: 'Power2',
            onComplete: () => {
                sprite1.destroy();
                sprite2.destroy();

                this.dockSlots[matchIdx] = null;
                this.dockSlots[matchIdx + 1] = null;
                this.dockTileCount -= 2;

                this.combo++;
                const comboMultiplier = Math.min(this.combo, 10);
                const points = 10 * comboMultiplier;
                this.score += points;
                this.updateScoreText();
                this.showFloatingScore(floatX, floatY, points, comboMultiplier);
                this.updateTilesRemaining();

                if (this.combo >= 5) this.unlockAchievement('combo_king');

                if (isBombMatch) {
                    this.doBombEffect(() => {
                        this.compactDock(() => { this.checkDockMatches(onComplete); });
                    });
                } else {
                    this.compactDock(() => { this.checkDockMatches(onComplete); });
                }
            }
        });
    }

    doBombEffect(onComplete) {
        SoundFX.play('bomb');
        const selectable = this.getSelectableTiles();
        const toRemove = selectable.slice(0, Math.min(2, selectable.length));

        if (toRemove.length === 0) { onComplete(); return; }

        let done = 0;
        toRemove.forEach(t => {
            this.grid[t.row][t.col] = null;

            const sprite = this.allTileSprites.find(s =>
                s.getData('row') === t.row && s.getData('col') === t.col
            );
            if (sprite) {
                const si = this.allTileSprites.indexOf(sprite);
                if (si !== -1) this.allTileSprites.splice(si, 1);

                this.emitMatchParticles(sprite.x, sprite.y);
                this.tweens.add({
                    targets: sprite, scaleX: 0, scaleY: 0, alpha: 0, angle: 360,
                    duration: 400, ease: 'Power2',
                    onComplete: () => { sprite.destroy(); done++; if (done === toRemove.length) onComplete(); }
                });
            } else {
                done++;
                if (done === toRemove.length) onComplete();
            }
        });
    }

    compactDock(onComplete) {
        const nonNull = this.dockSlots.filter(s => s !== null);
        for (let i = 0; i < DOCK_SLOT_COUNT; i++) {
            this.dockSlots[i] = i < nonNull.length ? nonNull[i] : null;
        }
        this.dockTileCount = nonNull.length;

        const tweenList = [];
        for (let i = 0; i < nonNull.length; i++) {
            const targetX = this.getDockSlotX(i);
            if (Math.abs(nonNull[i].sprite.x - targetX) > 1) {
                tweenList.push({ sprite: nonNull[i].sprite, targetX });
            }
        }

        if (tweenList.length === 0) { onComplete(); return; }
        let completed = 0;
        tweenList.forEach(t => {
            this.tweens.add({
                targets: t.sprite, x: t.targetX, duration: 150, ease: 'Power2',
                onComplete: () => { completed++; if (completed === tweenList.length) onComplete(); }
            });
        });
    }

    // --- Particle Effects (V2) ---
    emitMatchParticles(x, y) {
        const colors = [0xffd700, 0xff6600, 0xff0066, 0x00ccff, 0x66ff00];
        for (let i = 0; i < 12; i++) {
            const p = this.add.circle(x, y, Phaser.Math.Between(2, 5), Phaser.Utils.Array.GetRandom(colors));
            this.tweens.add({
                targets: p,
                x: x + Phaser.Math.Between(-80, 80),
                y: y + Phaser.Math.Between(-80, 80),
                alpha: 0, scaleX: 0, scaleY: 0,
                duration: Phaser.Math.Between(300, 600),
                ease: 'Power2',
                onComplete: () => p.destroy()
            });
        }
    }

    // --- Dock Danger (V2) ---
    updateDockDanger() {
        if (this.dockTileCount >= 3) {
            if (!this.dangerTween) {
                if (!this.dangerOverlay) {
                    const dockBgY = CANVAS_H - DOCK_AREA_HEIGHT;
                    this.dangerOverlay = this.add.rectangle(CANVAS_W / 2, dockBgY + DOCK_AREA_HEIGHT / 2, CANVAS_W - 20, DOCK_AREA_HEIGHT - 10, 0xff0000, 0);
                }
                this.dangerTween = this.tweens.add({
                    targets: this.dangerOverlay, alpha: { from: 0, to: 0.2 },
                    duration: 400, yoyo: true, repeat: -1
                });
            }
        } else {
            if (this.dangerTween) {
                this.dangerTween.stop();
                this.dangerTween = null;
                if (this.dangerOverlay) { this.dangerOverlay.setAlpha(0); }
            }
        }
    }

    // --- Floating Score (V2) ---
    showFloatingScore(x, y, points, comboMultiplier) {
        const text = comboMultiplier > 1 ? `+${points} (x${comboMultiplier})` : `+${points}`;
        const color = comboMultiplier > 1 ? '#ff6600' : '#ffdd44';
        const size = comboMultiplier > 1 ? '24px' : '20px';

        const txt = this.add.text(x, y, text, {
            fontSize: size, fontFamily: 'Arial', color, fontStyle: 'bold',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5);

        this.tweens.add({
            targets: txt, y: y - 50, alpha: 0, duration: 800, ease: 'Power2',
            onComplete: () => txt.destroy()
        });
    }

    updateScoreText() {
        if (this.scoreText) this.scoreText.setText('Score: ' + this.score);
    }

    updateTilesRemaining() {
        if (!this.tilesRemainingText) return;
        let count = 0;
        const config = this.levelConfig;
        for (let r = 0; r < config.rows; r++) {
            for (let c = 0; c < config.cols; c++) {
                if (this.grid[r][c] !== null && this.grid[r][c] !== 'HOLE') count++;
            }
        }
        count += this.dockTileCount;
        this.tilesRemainingText.setText('Tiles: ' + count);
    }

    // --- Hint System (V2) ---
    findHintMove() {
        const selectable = this.getSelectableTiles();
        const dockTypes = this.dockSlots.filter(s => s !== null).map(s => s.tileType);

        for (const s of selectable) {
            if (dockTypes.includes(s.tileType) || s.tileType === 'wild' || dockTypes.includes('wild')) return s;
        }
        const typeMap = {};
        for (const s of selectable) {
            if (typeMap[s.tileType]) return s;
            typeMap[s.tileType] = s;
        }
        return selectable.length > 0 ? selectable[0] : null;
    }

    showHint() {
        if (this.hintsRemaining <= 0 || this.isAnimating) return;
        this.hintsRemaining--;
        this.usedHint = true;
        this.hintText.setText('Hint: ' + this.hintsRemaining);

        const hint = this.findHintMove();
        if (!hint) return;

        const sprite = this.allTileSprites.find(s =>
            s.getData('row') === hint.row && s.getData('col') === hint.col
        );
        if (!sprite) return;

        this.tweens.add({
            targets: sprite, scaleX: this.tileScale * 1.15, scaleY: this.tileScale * 1.15,
            duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeInOut',
            onStart: () => sprite.setTint(0xffff00),
            onComplete: () => {
                sprite.setTint(0xffffff);
                sprite.setScale(this.tileScale);
            }
        });
    }

    // --- Undo System (V2) ---
    doUndo() {
        if (this.undosRemaining <= 0 || this.isAnimating || this.undoHistory.length === 0) return;
        this.undosRemaining--;
        this.usedUndo = true;
        this.undoText.setText('Undo: ' + this.undosRemaining);

        const state = this.undoHistory.pop();

        // Restore grid (unified grid)
        this.grid[state.row][state.col] = state.tileType;

        // Destroy current dock sprites
        this.dockSlots.forEach(s => { if (s && s.sprite) s.sprite.destroy(); });

        // Restore dock state
        this.dockSlots = state.dockSlots.map(s => {
            if (!s) return null;
            const sprite = this.add.sprite(0, 0, s.tileType === 'wild' ? 'back' : (s.tileType === 'bomb' ? 'dragons_red' : s.tileType));
            sprite.setScale(this.tileScale);
            sprite.setData('tileType', s.tileType);
            return { sprite, tileType: s.tileType };
        });
        this.dockTileCount = state.dockTileCount;

        for (let i = 0; i < DOCK_SLOT_COUNT; i++) {
            if (this.dockSlots[i]) {
                this.dockSlots[i].sprite.setPosition(this.getDockSlotX(i), this.dockY);
            }
        }

        this.score = state.score;
        this.combo = state.combo;
        this.updateScoreText();

        // Re-create the board tile sprite
        const x = this.getTileX(state.col);
        const y = this.getTileY(state.row);
        const newSprite = this.createTileSprite(x, y, state.tileType, state.row, state.col);
        this.allTileSprites.push(newSprite);

        newSprite.setScale(0);
        this.tweens.add({
            targets: newSprite, scaleX: this.tileScale, scaleY: this.tileScale,
            duration: 200, ease: 'Back.easeOut'
        });

        this.updateSelectableVisuals();
        this.updateTilesRemaining();
        this.updateDockDanger();
    }

    // --- Win / Lose ---
    checkGameState() {
        const boardEmpty = this.isBoardEmpty();
        if (boardEmpty && this.dockTileCount === 0) {
            this.time.delayedCall(300, () => this.showWinPopup());
            return;
        }

        if (this.dockTileCount >= DOCK_SLOT_COUNT) {
            let hasMatch = false;
            for (let i = 0; i < DOCK_SLOT_COUNT - 1; i++) {
                if (this.dockSlots[i] !== null && this.dockSlots[i + 1] !== null) {
                    const t1 = this.dockSlots[i].tileType;
                    const t2 = this.dockSlots[i + 1].tileType;
                    if (t1 === t2 || t1 === 'wild' || t2 === 'wild') { hasMatch = true; break; }
                }
            }
            if (!hasMatch) {
                this.time.delayedCall(300, () => this.showLosePopup());
            }
        }
    }

    isBoardEmpty() {
        const config = this.levelConfig;
        for (let r = 0; r < config.rows; r++) {
            for (let c = 0; c < config.cols; c++) {
                if (this.grid[r][c] !== null && this.grid[r][c] !== 'HOLE') return false;
            }
        }
        return true;
    }

    // --- Star Rating ---
    calculateStars() {
        const elapsed = (Date.now() - this.levelStartTime) / 1000;
        let stars = 1;
        if (elapsed < 120) stars = 2;
        if (elapsed < 60 && !this.usedHint && !this.usedUndo) stars = 3;
        return stars;
    }

    // --- Popups ---
    showWinPopup() {
        this.isAnimating = true;
        SoundFX.play('win');

        const stars = this.calculateStars();
        const elapsed = Math.floor((Date.now() - this.levelStartTime) / 1000);

        if (this.gameMode === 'normal') {
            if (this.levelIndex >= (this.saveData.highestLevel || 0)) {
                this.saveData.highestLevel = this.levelIndex + 1;
            }
            const prevScore = this.saveData.levelScores[this.levelIndex] || 0;
            if (this.score > prevScore) this.saveData.levelScores[this.levelIndex] = this.score;
            const prevStars = this.saveData.levelStars[this.levelIndex] || 0;
            if (stars > prevStars) this.saveData.levelStars[this.levelIndex] = stars;
            this.saveData.totalScore = Object.values(this.saveData.levelScores).reduce((a, b) => a + b, 0);
        } else if (this.gameMode === 'daily') {
            const today = new Date().toISOString().slice(0, 10);
            const prevBest = this.saveData.dailyBest[today] || 0;
            if (this.score > prevBest) this.saveData.dailyBest[today] = this.score;
            this.unlockAchievement('daily_player');
        }
        SaveManager.save(this.saveData);

        this.unlockAchievement('first_match');
        if (elapsed < 30) this.unlockAchievement('speed_demon');
        if (!this.usedHint && !this.usedUndo) this.unlockAchievement('perfect');
        if ((this.saveData.highestLevel || 0) >= 10) this.unlockAchievement('halfway');
        if ((this.saveData.highestLevel || 0) >= 20) this.unlockAchievement('marathon');
        if ((this.saveData.totalScore || 0) >= 500) this.unlockAchievement('high_scorer');

        const overlay = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2, CANVAS_W, CANVAS_H, 0x000000, 0.6).setInteractive();
        const panel = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 - 10, 360, 280, 0xffffff, 0.95).setStrokeStyle(3, 0xffd700);

        let starStr = '';
        for (let i = 0; i < 3; i++) starStr += i < stars ? '\u2605' : '\u2606';
        this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 110, starStr, { fontSize: '48px', color: '#ffd700' }).setOrigin(0.5);

        this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 60, 'Level Complete!', {
            fontSize: '28px', fontFamily: 'Arial', color: '#2d7a3a', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 25, `Score: ${this.score}  |  Time: ${elapsed}s`, {
            fontSize: '16px', fontFamily: 'Arial', color: '#333333'
        }).setOrigin(0.5);

        const isLastLevel = this.gameMode !== 'normal' || this.levelIndex >= LEVELS.length - 1;

        if (!isLastLevel) {
            const nextBtn = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 + 30, 200, 45, 0x2d7a3a).setStrokeStyle(2, 0x1a5c30);
            this.add.text(CANVAS_W / 2, CANVAS_H / 2 + 30, 'Next Level', {
                fontSize: '20px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
            }).setOrigin(0.5);
            nextBtn.setInteractive({ useHandCursor: true });
            nextBtn.on('pointerover', () => nextBtn.setFillStyle(0x3a9a4a));
            nextBtn.on('pointerout', () => nextBtn.setFillStyle(0x2d7a3a));
            nextBtn.on('pointerdown', () => {
                SoundFX.play('button');
                this.scene.restart({ level: this.levelIndex + 1, mode: 'normal' });
            });
        }

        const menuBtn = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 + (isLastLevel ? 30 : 85), 200, 40, 0x555555).setStrokeStyle(1, 0x888888);
        this.add.text(CANVAS_W / 2, CANVAS_H / 2 + (isLastLevel ? 30 : 85), 'Level Select', {
            fontSize: '18px', fontFamily: 'Arial', color: '#ffffff'
        }).setOrigin(0.5);
        menuBtn.setInteractive({ useHandCursor: true });
        menuBtn.on('pointerdown', () => {
            SoundFX.play('button');
            this.scene.start('MenuScene');
        });
    }

    showLosePopup() {
        this.isAnimating = true;
        SoundFX.play('lose');

        const overlay = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2, CANVAS_W, CANVAS_H, 0x000000, 0.6).setInteractive();
        const panel = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 - 20, 340, 240, 0xffffff, 0.95).setStrokeStyle(3, 0xcc3333);

        this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 70, 'Dock Full!', {
            fontSize: '28px', fontFamily: 'Arial', color: '#cc3333', fontStyle: 'bold'
        }).setOrigin(0.5);
        this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 35, 'No matches available', {
            fontSize: '18px', fontFamily: 'Arial', color: '#666666'
        }).setOrigin(0.5);

        const retryBtn = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 + 15, 200, 45, 0xcc3333).setStrokeStyle(2, 0x992222);
        this.add.text(CANVAS_W / 2, CANVAS_H / 2 + 15, 'Retry', {
            fontSize: '20px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold'
        }).setOrigin(0.5);
        retryBtn.setInteractive({ useHandCursor: true });
        retryBtn.on('pointerover', () => retryBtn.setFillStyle(0xee4444));
        retryBtn.on('pointerout', () => retryBtn.setFillStyle(0xcc3333));
        retryBtn.on('pointerdown', () => {
            SoundFX.play('button');
            this.scene.restart({ level: this.levelIndex, mode: this.gameMode });
        });

        const menuBtn = this.add.rectangle(CANVAS_W / 2, CANVAS_H / 2 + 70, 200, 35, 0x555555).setStrokeStyle(1, 0x888888);
        this.add.text(CANVAS_W / 2, CANVAS_H / 2 + 70, 'Level Select', {
            fontSize: '16px', fontFamily: 'Arial', color: '#ffffff'
        }).setOrigin(0.5);
        menuBtn.setInteractive({ useHandCursor: true });
        menuBtn.on('pointerdown', () => {
            SoundFX.play('button');
            this.scene.start('MenuScene');
        });
    }

    // --- Achievements ---
    unlockAchievement(id) {
        if (!this.saveData.achievements) this.saveData.achievements = [];
        if (this.saveData.achievements.includes(id)) return;
        this.saveData.achievements.push(id);
        SaveManager.save(this.saveData);

        const ach = ACHIEVEMENT_DEFS.find(a => a.id === id);
        if (!ach) return;
        const notif = this.add.rectangle(CANVAS_W / 2, -30, 300, 40, 0x333333, 0.9).setStrokeStyle(1, 0xffd700);
        const notifText = this.add.text(CANVAS_W / 2, -30, '\u2605 ' + ach.name, {
            fontSize: '14px', fontFamily: 'Arial', color: '#ffd700', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: [notif, notifText], y: 30, duration: 400, ease: 'Back.easeOut',
            onComplete: () => {
                this.time.delayedCall(2000, () => {
                    this.tweens.add({
                        targets: [notif, notifText], y: -30, alpha: 0, duration: 300,
                        onComplete: () => { notif.destroy(); notifText.destroy(); }
                    });
                });
            }
        });
    }

    // --- Start Level ---
    startLevel() {
        this.children.removeAll(true);
        this.tweens.killAll();
        this.isAnimating = false;
        this.dangerTween = null;
        this.dangerOverlay = null;

        let config;
        if (this.gameMode === 'daily') {
            const todaySeed = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''));
            const rng = seededRandom(todaySeed);
            const rows = 7;
            const cols = 6;
            const holeCells = generateHoleCells(rows, cols);
            const totalTiles = rows * cols - holeCells.length;
            const pool = [...MEDIUM_TILES];
            seededShuffle(pool, rng);
            const numTypes = Math.floor(totalTiles / 4);
            const selectedTypes = pool.slice(0, numTypes);
            const tileCounts = {};
            let assigned = 0;
            selectedTypes.forEach(t => { tileCounts[t] = 4; assigned += 4; });
            // Fill remainder
            let ri = 0;
            while (assigned < totalTiles) {
                tileCounts[selectedTypes[ri % selectedTypes.length]] += 2;
                assigned += 2;
                ri++;
            }
            config = { name: 'Daily Challenge', rows, cols, holeCells, tileCounts };
        } else {
            config = LEVELS[this.levelIndex];
        }

        this.calculateLayout(config);
        this.drawBackground();

        // Header
        const theme = this.currentTheme;
        this.add.text(CANVAS_W / 2, 15, config.name, {
            fontSize: '22px', fontFamily: 'Arial', color: theme.text, fontStyle: 'bold'
        }).setOrigin(0.5);

        this.scoreText = this.add.text(CANVAS_W - 15, 15, 'Score: ' + this.score, {
            fontSize: '14px', fontFamily: 'Arial', color: '#ffdd44'
        }).setOrigin(1, 0.5);

        const holeCount = (config.holeCells || []).length;
        const totalTiles = config.rows * config.cols - holeCount;
        this.tilesRemainingText = this.add.text(15, 15, 'Tiles: ' + totalTiles, {
            fontSize: '14px', fontFamily: 'Arial', color: '#aaddaa'
        }).setOrigin(0, 0.5);

        // Hint button
        const hintBtn = this.add.rectangle(85, 42, 70, 22, theme.panel).setStrokeStyle(1, theme.accent);
        this.hintText = this.add.text(85, 42, 'Hint: ' + this.hintsRemaining, {
            fontSize: '11px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);
        hintBtn.setInteractive({ useHandCursor: true });
        hintBtn.on('pointerdown', () => { SoundFX.play('button'); this.showHint(); });

        // Undo button
        const undoBtn = this.add.rectangle(170, 42, 70, 22, theme.panel).setStrokeStyle(1, theme.accent);
        this.undoText = this.add.text(170, 42, 'Undo: ' + this.undosRemaining, {
            fontSize: '11px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);
        undoBtn.setInteractive({ useHandCursor: true });
        undoBtn.on('pointerdown', () => { SoundFX.play('button'); this.doUndo(); });

        // Menu button
        const menuSmallBtn = this.add.rectangle(CANVAS_W - 40, 42, 60, 22, theme.panel).setStrokeStyle(1, theme.accent);
        this.add.text(CANVAS_W - 40, 42, 'Menu', {
            fontSize: '11px', fontFamily: 'Arial', color: theme.text
        }).setOrigin(0.5);
        menuSmallBtn.setInteractive({ useHandCursor: true });
        menuSmallBtn.on('pointerdown', () => { SoundFX.play('button'); this.scene.start('MenuScene'); });

        this.add.rectangle(CANVAS_W / 2, 55, CANVAS_W - 20, 1, theme.bgAlt, 0.5);

        // Generate and render
        this.generateBoard(config);
        this.initDock();
        this.renderBoard();
    }

    drawBackground() {
        const theme = this.currentTheme;
        const g = this.add.graphics();
        g.fillStyle(theme.bg, 1);
        g.fillRect(0, 0, CANVAS_W, CANVAS_H);
        g.lineStyle(1, theme.bgAlt, 0.3);
        for (let i = 0; i < CANVAS_H; i += 20) g.lineBetween(0, i, CANVAS_W, i);
        for (let i = 0; i < CANVAS_W; i += 20) g.lineBetween(i, 0, i, CANVAS_H);
    }
}

// ============================================================
// Phaser Config
// ============================================================
const config = {
    type: Phaser.AUTO,
    width: CANVAS_W,
    height: CANVAS_H,
    parent: 'game-container',
    backgroundColor: '#1a6b3c',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, PreloadScene, MenuScene, GameScene]
};

const game = new Phaser.Game(config);
