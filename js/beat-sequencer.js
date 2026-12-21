/**
 * Beat Lab — 16-step Sequencer with Web Audio API
 * Supports: Kick, Snare, Hi-Hat, Clap, Bass Synth, Lead Synth
 */

(function () {
    function initSequencer() {
        const grid = document.getElementById('seq-grid');
        if (!grid || grid.children.length > 0) return; // Already initialized or not on page

        const instruments = [
            { name: 'Kick', key: 'kick' },
            { name: 'Snare', key: 'snare' },
            { name: 'Hi-Hat', key: 'hihat' },
            { name: 'Clap', key: 'clap' },
            { name: 'Bass', key: 'bass' },
            { name: 'Synth', key: 'synth' }
        ];

        const STEPS = 16;
        let pattern = {};
        let audioCtx = null;
        let isPlaying = false;
        let currentStep = 0;
        let intervalId = null;
        let analyser = null;
        const visualizerCanvas = document.getElementById('seq-visualizer-canvas');
        const visCtx = visualizerCanvas ? visualizerCanvas.getContext('2d') : null;

        // Initialize pattern
        instruments.forEach(inst => {
            pattern[inst.key] = new Array(STEPS).fill(false);
        });

        // Build grid
        instruments.forEach(inst => {
            const row = document.createElement('div');
            row.className = 'seq-row';
            row.dataset.instrument = inst.key;

            const label = document.createElement('div');
            label.className = 'seq-label';
            label.textContent = inst.name;
            row.appendChild(label);

            const steps = document.createElement('div');
            steps.className = 'seq-steps';

            for (let i = 0; i < STEPS; i++) {
                const step = document.createElement('button');
                step.type = 'button';
                step.className = 'seq-step off';
                step.dataset.step = i;
                step.dataset.instrument = inst.key;
                step.setAttribute('aria-label', inst.name + ', step ' + (i + 1));
                step.setAttribute('aria-pressed', 'false');
                step.addEventListener('click', () => {
                    setStep(inst.key, i, !pattern[inst.key][i]);
                });
                steps.appendChild(step);
            }
            row.appendChild(steps);
            grid.appendChild(row);
        });

        function setStep(key, i, on) {
            pattern[key][i] = on;
            const el = grid.querySelector(`.seq-step[data-instrument="${key}"][data-step="${i}"]`);
            if (!el) return;
            el.classList.toggle('on', on);
            el.classList.toggle('off', !on);
            el.setAttribute('aria-pressed', String(on));
        }

        // Audio context
        function getAudioCtx() {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                analyser.connect(audioCtx.destination);
            }
            return audioCtx;
        }

        // Sound synthesis
        function playSound(instrument) {
            const ctx = getAudioCtx();
            const now = ctx.currentTime;

            switch (instrument) {
                case 'kick': {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.3);
                    gain.gain.setValueAtTime(0.8, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                    osc.connect(gain).connect(analyser);
                    osc.start(now);
                    osc.stop(now + 0.3);
                    break;
                }
                case 'snare': {
                    const noise = ctx.createBufferSource();
                    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
                    const data = buf.getChannelData(0);
                    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
                    noise.buffer = buf;
                    const noiseGain = ctx.createGain();
                    noiseGain.gain.setValueAtTime(0.6, now);
                    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                    const filter = ctx.createBiquadFilter();
                    filter.type = 'highpass';
                    filter.frequency.value = 1000;
                    noise.connect(filter).connect(noiseGain).connect(analyser);
                    noise.start(now);
                    const osc = ctx.createOscillator();
                    const oscGain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(200, now);
                    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.1);
                    oscGain.gain.setValueAtTime(0.4, now);
                    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                    osc.connect(oscGain).connect(analyser);
                    osc.start(now);
                    osc.stop(now + 0.1);
                    break;
                }
                case 'hihat': {
                    const noise = ctx.createBufferSource();
                    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
                    const data = buf.getChannelData(0);
                    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
                    noise.buffer = buf;
                    const gain = ctx.createGain();
                    gain.gain.setValueAtTime(0.3, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                    const hp = ctx.createBiquadFilter();
                    hp.type = 'highpass';
                    hp.frequency.value = 7000;
                    noise.connect(hp).connect(gain).connect(analyser);
                    noise.start(now);
                    break;
                }
                case 'clap': {
                    const noise = ctx.createBufferSource();
                    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
                    const data = buf.getChannelData(0);
                    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
                    noise.buffer = buf;
                    const gain = ctx.createGain();
                    gain.gain.setValueAtTime(0.5, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
                    const bp = ctx.createBiquadFilter();
                    bp.type = 'bandpass';
                    bp.frequency.value = 2500;
                    bp.Q.value = 3;
                    noise.connect(bp).connect(gain).connect(analyser);
                    noise.start(now);
                    break;
                }
                case 'bass': {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(55, now);
                    gain.gain.setValueAtTime(0.4, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
                    const lp = ctx.createBiquadFilter();
                    lp.type = 'lowpass';
                    lp.frequency.setValueAtTime(400, now);
                    lp.frequency.exponentialRampToValueAtTime(80, now + 0.2);
                    osc.connect(lp).connect(gain).connect(analyser);
                    osc.start(now);
                    osc.stop(now + 0.25);
                    break;
                }
                case 'synth': {
                    const notes = [261.63, 329.63, 392.00, 523.25];
                    const freq = notes[Math.floor(Math.random() * notes.length)];
                    const osc = ctx.createOscillator();
                    const osc2 = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(freq, now);
                    osc2.type = 'sawtooth';
                    osc2.frequency.setValueAtTime(freq * 1.005, now);
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                    const lp = ctx.createBiquadFilter();
                    lp.type = 'lowpass';
                    lp.frequency.setValueAtTime(2000, now);
                    lp.frequency.exponentialRampToValueAtTime(200, now + 0.3);
                    osc.connect(lp);
                    osc2.connect(lp);
                    lp.connect(gain).connect(analyser);
                    osc.start(now);
                    osc2.start(now);
                    osc.stop(now + 0.3);
                    osc2.stop(now + 0.3);
                    break;
                }
            }
        }

        // Controls
        const playBtn = document.getElementById('seq-play');
        const clearBtn = document.getElementById('seq-clear');
        const bpmSlider = document.getElementById('seq-bpm');
        const bpmVal = document.getElementById('seq-bpm-val');

        function getBPM() { return parseInt(bpmSlider.value); }

        bpmSlider.addEventListener('input', () => {
            bpmVal.textContent = bpmSlider.value;
            if (isPlaying) {
                clearInterval(intervalId);
                intervalId = setInterval(tick, (60 / getBPM() / 4) * 1000);
            }
        });

        function tick() {
            document.querySelectorAll('.seq-step.active').forEach(s => s.classList.remove('active'));
            document.querySelectorAll(`.seq-step[data-step="${currentStep}"]`).forEach(s => s.classList.add('active'));
            instruments.forEach(inst => {
                if (pattern[inst.key][currentStep]) playSound(inst.key);
            });
            currentStep = (currentStep + 1) % STEPS;
        }

        playBtn.addEventListener('click', () => {
            if (isPlaying) {
                isPlaying = false;
                clearInterval(intervalId);
                playBtn.textContent = '▶ Play';
                playBtn.classList.remove('active');
                document.querySelectorAll('.seq-step.active').forEach(s => s.classList.remove('active'));
                currentStep = 0;
            } else {
                getAudioCtx();
                isPlaying = true;
                playBtn.textContent = '⏹ Stop';
                playBtn.classList.add('active');
                currentStep = 0;
                intervalId = setInterval(tick, (60 / getBPM() / 4) * 1000);
                drawVisualizer();
            }
        });

        function clearAll() {
            instruments.forEach(inst => {
                for (let i = 0; i < STEPS; i++) setStep(inst.key, i, false);
            });
        }

        clearBtn.addEventListener('click', clearAll);

        // Demo beat, so a first-time visitor hears something straight away
        const demoBtn = document.getElementById('seq-demo');
        const DEMO = {
            kick:  [0, 4, 8, 11, 12],
            snare: [4, 12],
            hihat: [0, 2, 4, 6, 8, 10, 12, 14],
            clap:  [12],
            bass:  [0, 3, 8, 10],
            synth: [6, 14]
        };
        if (demoBtn) {
            demoBtn.addEventListener('click', () => {
                clearAll();
                Object.keys(DEMO).forEach(key => DEMO[key].forEach(i => setStep(key, i, true)));
                if (!isPlaying) playBtn.click();
            });
        }

        // Visualizer
        function drawVisualizer() {
            if (!analyser || !visCtx || !visualizerCanvas) return;
            const canvas = visualizerCanvas;
            canvas.width = canvas.offsetWidth * 2;
            canvas.height = canvas.offsetHeight * 2;
            visCtx.setTransform(2, 0, 0, 2, 0, 0); // was scale(2,2), which compounded on every Play

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            function draw() {
                if (!isPlaying) {
                    visCtx.clearRect(0, 0, canvas.width, canvas.height);
                    return;
                }
                requestAnimationFrame(draw);
                analyser.getByteFrequencyData(dataArray);
                const w = canvas.offsetWidth;
                const h = canvas.offsetHeight;
                visCtx.clearRect(0, 0, w, h);
                const barWidth = w / bufferLength * 2.5;
                let x = 0;
                for (let i = 0; i < bufferLength; i++) {
                    const barHeight = (dataArray[i] / 255) * h;
                    visCtx.fillStyle = i % 4 === 0 ? '#c8452d' : '#1d1c1a';
                    visCtx.fillRect(x, h - barHeight, barWidth - 1, barHeight);
                    x += barWidth;
                }
            }
            draw();
        }
    }

    // Init on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', initSequencer);

    // Also expose globally for SPA re-init
    window.initSequencer = initSequencer;
})();
