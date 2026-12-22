//sheduler
let time = 0;
const timers = [];
const coroutines = [];

export function setTimeout(fn, delay) {
    if (delay < 0) delay = 0;
    const timer = { fn: fn, t: time + delay, i: 0, active: true };
    timers.push(timer);
    return { stop: () => { timer.active = false; } };
}

export function setInterval(fn, interval) {
    if (interval < 1) interval = 1;
    const timer = { fn: fn, t: time + interval, i: interval, active: true };
    timers.push(timer);
    return { stop: () => { timer.active = false; } };
}

export function sleep(t) {
    if (t < 0) t = 0;
    return { t: t };
}

export function until(fn) {
    return { fn: fn };
}

export function run(gen) {
    coroutines.push({ gen: gen, wait: time, cond: null });
}

export function step() {
    time++;

    for (let i = timers.length - 1; i >= 0; i--) {
        const timer = timers[i];
        if (!timer.active) { timers.splice(i, 1); continue; }
        if (time < timer.t) continue;
        try { timer.fn(); } catch (e) { api.log("Timer error"); }
        if (!timer.active || timer.i === 0) timers.splice(i, 1);
        else timer.t = time + timer.i;
    }

    for (let i = coroutines.length - 1; i >= 0; i--) {
        const c = coroutines[i];
        if (c.wait > time) continue;
        if (c.cond && !c.cond()) continue;
        let r;
        try { r = c.gen.next(); } catch (e) { api.log("Coroutine error"); coroutines.splice(i, 1); continue; }
        if (r.done) { coroutines.splice(i, 1); continue; }
        const v = r.value;
        if (!v) { c.wait = time; c.cond = null; }
        else if ("t" in v) { c.wait = time + v.t; c.cond = null; }
        else { c.wait = time; c.cond = v.fn; }
    }
}

export function __coroutineCount() { return coroutines.length }
export function __time() { return time }
