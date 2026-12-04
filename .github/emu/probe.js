// Drives the real Android app in an emulator through its WebView and records what happens
// when a sound starts: Web Audio clock progress, the media element's events and the final mix level.
const { _android } = require('playwright');
const MODE = process.argv[2] || 'current';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [device] = await _android.devices();
  await device.shell('am force-stop app.hushfall.sleep');
  await device.shell('pm clear app.hushfall.sleep');
  await device.shell('am start -n app.hushfall.sleep/.MainActivity');
  const wv = await device.webView({ pkg: 'app.hushfall.sleep' });
  const page = await wv.page();
  await page.waitForSelector('.tile[data-id="rain"]');
  await sleep(2000);
  await page.evaluate((MODE) => {
    const T0 = performance.now(); const now = () => Math.round(performance.now() - T0);
    const L = window.__probe = { ev: [], lvl: [], clk: [] };
    if (MODE === 'nomedia') HTMLMediaElement.prototype.play = function () { return Promise.reject(new Error('probe: media element off')); };
    const ce = document.createElement.bind(document);
    document.createElement = function (tag, ...a) {
      const el = ce(tag, ...a);
      if (String(tag).toLowerCase() === 'audio')
        ['play', 'playing', 'waiting', 'stalled', 'pause', 'suspend', 'emptied', 'ended', 'error'].forEach(n => el.addEventListener(n, () => L.ev.push([now(), 'audio.' + n])));
      return el;
    };
    const AC = window.AudioContext, oc = AC.prototype.createDynamicsCompressor;
    AC.prototype.createDynamicsCompressor = function () {
      const ctx = this, c = oc.call(this);
      ctx.addEventListener('statechange', () => L.ev.push([now(), 'ctx.' + ctx.state]));
      L.ev.push([now(), `ctx.created sr=${ctx.sampleRate} base=${ctx.baseLatency}`]);
      const sp = ctx.createScriptProcessor(2048, 2, 1);
      sp.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * d[i];
        L.lvl.push([now(), +(10 * Math.log10(s / (d.length / 4) + 1e-12)).toFixed(1)]); };
      c.connect(sp); const z = ctx.createGain(); z.gain.value = 0; sp.connect(z); z.connect(ctx.destination);
      setInterval(() => L.clk.push([now(), +ctx.currentTime.toFixed(3), ctx.outputLatency ? +ctx.outputLatency.toFixed(3) : null]), 100);
      return c;
    };
    L.ev.push([now(), 'probe ready']);
  }, MODE);
  await device.shell('logcat -c');
  await page.evaluate(() => window.__probe.ev.push([0, 'tap']));
  await page.click('.tile[data-id="rain"] .tbtn');
  await sleep(3000);
  await page.evaluate(() => window.__probe.ev.push([0, 'tap fire']));
  await page.click('.tile[data-id="fire"] .tbtn');
  await sleep(4000);
  // screen off for 6 s, then on again, to check that sound keeps playing
  await page.evaluate(() => window.__probe.ev.push([Math.round(performance.now()), 'screen off (wall clock)']));
  await device.shell('input keyevent 223'); await sleep(6000); await device.shell('input keyevent 224'); await sleep(1500);
  const r = await page.evaluate(() => window.__probe);
  console.log(`===== MODE ${MODE}`);
  console.log('EVENTS', JSON.stringify(r.ev));
  // clock stalls: wall time advanced but audio clock didn't
  const st = []; for (let i = 1; i < r.clk.length; i++) { const dw = r.clk[i][0] - r.clk[i - 1][0], da = (r.clk[i][1] - r.clk[i - 1][1]) * 1000; if (Math.abs(dw - da) > 60) st.push([r.clk[i][0], dw, Math.round(da)]); }
  console.log('CLOCK', JSON.stringify(r.clk.filter((_, i) => i % 5 === 0)));
  console.log('CLOCK_JUMPS', JSON.stringify(st));
  console.log('LEVEL', r.lvl.map(x => x.join(':')).join(' '));
  const log = (await device.shell('logcat -d -v time')).toString().split('\n')
    .filter(l => /underrun|glitch|AudioTrack|AAudio|AudioFlinger|audio_hw|chromium.*[Aa]udio|cut|xrun|MediaFocus|AudioFocus|PlaybackService/i.test(l)).slice(0, 120);
  console.log('LOGCAT\n' + log.join('\n'));
  console.log('FLINGER\n' + (await device.shell('dumpsys media.audio_flinger')).toString().split('\n').filter(l => /Underrun|Track|removeTrack|^\s+\d+\s+(yes|no)\s/i.test(l) || /\s(yes|no)\s+\d+\s+\d+/.test(l)).slice(0, 60).join('\n'));
  await device.close();
})().catch(e => { console.error(e); process.exit(1); });
