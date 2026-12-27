//! Shinobi Hollow in Susuki: a small village to walk through, from noon to night.
//!   cargo run --release --example hollow                        walk: WASD, Q/E turn, T/G tilt
//!   cargo run --release --example hollow -- --bench --day 0.78  pictures; --scene reel is the camera tour
use std::f32::consts::TAU;
use susuki::app::{self, Args, Keys, Play, Setup};
use susuki::assets::Assets;
use susuki::collide::World;
use susuki::effects::Effects;
use susuki::scene::{facing, screen_to_world, vnoise, Dither, Light, Meadow, Motion, Object, Pattern, Pusher, Rng, Scene, Stream, Wind};
use susuki::tiles::{Tile, TileMap, TileSheet};

const PACKS: [&str; 2] = ["assets", "examples/hollow/assets"];
const W: [f32; 2] = [1500.0, 1360.0];
const YARD: [f32; 2] = [750.0, 400.0];
const STREAM: Stream = Stream { y: 905.0, swing: 20.0, swing_len: 760.0, half: 30.0 };
const BODY: [f32; 2] = [0.0, 30.0];

fn meadow() -> Meadow {
    Meadow { yard: YARD, yard_r: 104.0, swing: 0.0, swing_len: 900.0, half: 19.0, stream: Some(STREAM) }
}

struct Walker { object: usize, route: Vec<[f32; 2]>, at: f32, speed: f32, wait: f32 }
struct Hollow {
    world: World, pos: [f32; 2], face: [f32; 2], walking: bool, body: usize, looks: [usize; 2], folk: Vec<Walker>,
    lamps: Vec<Light>, hold: Option<f32>, clock: f32, reel: bool, bridge: [f32; 2],
    /// The probe: a scripted player at the real controls. Next stop, seconds waited there, and what it saw.
    probe: bool, stop: usize, rest: f32, log: Vec<(f32, [f32; 2])>, stuck: f32, walked: f32, deepest: f32, view: [f32; 2],
}
/// Where the probe goes: under the torii, over the bridge, to the west teahouse, the forge, and the keep.
const STOPS: [([f32; 2], f32, bool); 8] = [([752.0, 1080.0], 0.0, false), ([752.0, 905.0], 1.0, false), ([752.0, 654.0], 0.4, false), ([500.0, 654.0], 0.9, true), ([752.0, 654.0], 0.0, true), ([866.0, 640.0], 1.3, false), ([752.0, 640.0], 0.0, false), ([752.0, 428.0], 99.0, false)];
const PROBE: f32 = 30.0;

fn dist(a: [f32; 2], b: [f32; 2]) -> f32 { ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2)).sqrt() }
/// A place on a route walked there and back, and the way it faces.
fn along(route: &[[f32; 2]], s: f32) -> ([f32; 2], [f32; 2]) {
    let total: f32 = route.windows(2).map(|p| dist(p[0], p[1])).sum();
    let r = s.rem_euclid(total * 2.0);
    let (mut left, sign) = if r <= total { (r, 1.0) } else { (2.0 * total - r, -1.0) };
    for p in route.windows(2) {
        let d = dist(p[0], p[1]);
        if left <= d { let t = left / d; let u = [(p[1][0] - p[0][0]) / d, (p[1][1] - p[0][1]) / d]; return ([p[0][0] + u[0] * d * t, p[0][1] + u[1] * d * t], [u[0] * sign, u[1] * sign]); }
        left -= d;
    }
    (route[route.len() - 1], [0.0, 1.0])
}

impl Hollow {
    /// The probe turns the camera as a player would with Q and E.
    fn angle(&self) -> f32 {
        let keys = [(0.0, 0.0), (3.0, 0.0), (8.0, 0.5), (12.0, 0.0), (17.0, -0.35), (21.0, 0.0), (25.0, 0.0), (30.0, 0.42)];
        let n = keys.iter().position(|k: &(f32, f32)| k.0 > self.clock).unwrap_or(keys.len() - 1).max(1);
        let (a, b) = (keys[n - 1], keys[n]);
        let f = ((self.clock - a.0) / (b.0 - a.0)).clamp(0.0, 1.0);
        a.1 + (b.1 - a.1) * f * f * (3.0 - 2.0 * f)
    }
    /// The bridge's deck under a point: its arch is the one drawn in art/objects.js.
    fn deck(&self, p: [f32; 2]) -> f32 {
        let d = (p[1] - self.bridge[1]) / 60.0;
        if (p[0] - self.bridge[0]).abs() < 20.0 && d.abs() < 1.0 { (17.0 * (1.0 - d * d)).max(0.0) + 1.0 } else { 0.0 }
    }
    fn show(&mut self, scene: &mut Scene, dt: f32) {
        self.clock += dt;
        scene.day = Some(self.hold.unwrap_or_else(|| if self.probe { 0.56 + 0.29 * (self.clock / 25.0).clamp(0.0, 1.0) } else if self.reel { 0.60 + 0.29 * (self.clock / 20.0).clamp(0.0, 1.0) } else { (0.45 + self.clock / 150.0).rem_euclid(1.0) }));
        scene.day_secs = 0.0;
        let dark = scene.sky().map_or(1.0, |s| s.dark);
        scene.pushers.clear();
        for n in 0..self.folk.len() {
            let f = &mut self.folk[n];
            f.at += f.speed * dt;
            let (p, d) = along(&f.route, f.at);
            let o = f.object;
            let alt = self.deck(p);
            scene.objects[o].pos = p; scene.objects[o].turn = facing(d); scene.objects[o].alt = alt;
            scene.objects[o].def = self.looks[1];
            scene.pushers.push(Pusher { pos: p, radius: 16.0, strength: 0.8 });
        }
        let alt = self.deck(self.pos);
        let b = &mut scene.objects[self.body];
        b.def = self.looks[self.walking as usize]; b.pos = self.pos; b.turn = facing(self.face); b.alt = alt;
        scene.pushers.insert(0, Pusher { pos: self.pos, radius: 24.0, strength: 1.1 });
        let boost = if dark > 0.05 { (0.92 / dark.max(0.35)).min(2.2) } else { 0.0 };
        // only sixteen lights shine at once: the engine takes those nearest the camera
        scene.lights = self.lamps.iter().enumerate().map(|(n, l)| Light { strength: l.strength * boost, radius: l.radius * (1.0 + 0.02 * (self.clock * 6.0 + n as f32 * 2.3).sin()), ..*l }).collect();
        scene.regrid();
    }
}

impl Play for Hollow {
    fn update(&mut self, scene: &mut Scene, _a: &Assets, keys: &Keys, cam: f32, dt: f32) {
        let long = keys.mv[0].hypot(keys.mv[1]);
        self.walking = long > 0.1;
        if self.walking {
            let d = screen_to_world([keys.mv[0] / long, keys.mv[1] / long], cam);
            let step = if keys.sprint { 130.0 } else { 78.0 } * long.min(1.0) * dt;
            let was = self.pos;
            self.pos = self.world.move_circle(self.pos, [d[0] * step, d[1] * step], 6.0, BODY).pos;
            // the stream is crossed on the bridge
            if STREAM.off(self.pos) < 4.0 && (self.pos[0] - self.bridge[0]).abs() > 15.0 { self.pos = was; }
            self.pos = [self.pos[0].clamp(110.0, W[0] - 110.0), self.pos[1].clamp(110.0, W[1] - 110.0)];
            self.face = d;
        }
        self.show(scene, dt);
    }
    fn auto(&mut self, scene: &mut Scene, a: &Assets, _c: f32, dt: f32) {
        if self.probe {
            let cam = self.angle();
            let mut keys = Keys::default();
            let (to, wait, run) = STOPS[self.stop];
            let d = dist(to, self.pos);
            if d > 3.0 {
                let w = [(to[0] - self.pos[0]) / d, (to[1] - self.pos[1]) / d];
                let (s, c) = cam.sin_cos();
                keys.mv = [w[0] * c - w[1] * s, w[0] * s + w[1] * c];
                keys.sprint = run;
            } else if self.rest < wait { self.rest += dt; } else if self.stop + 1 < STOPS.len() { self.log.push((self.clock, self.pos)); self.stop += 1; self.rest = 0.0; }
            let was = self.pos;
            self.update(scene, a, &keys, cam, dt);
            let went = dist(was, self.pos);
            self.walked += went;
            if d > 3.0 && went < 0.2 { self.stuck += dt; }
            self.deepest = self.deepest.max(dist(self.world.push_out(self.pos, 6.0, BODY), self.pos));
            let k = 1.0 - (-3.5 * dt).exp();
            for q in 0..2 { self.view[q] += (self.pos[q] - [0.0, 34.0][q] - self.view[q]) * k; }
            return;
        }
        self.show(scene, dt);
    }
    fn done(&self) -> bool { if self.probe { return self.clock >= PROBE; } self.reel && self.clock >= 24.0 }
    fn report(&self, _cut: bool) -> bool {
        if !self.probe { return true; }
        for (t, p) in &self.log { println!("probe: {t:.1} s, reached {:.0}, {:.0}", p[0], p[1]); }
        let end = dist(self.pos, STOPS[STOPS.len() - 1].0) < 4.0;
        println!("probe: walked {:.0} px in {:.1} s, blocked for {:.2} s, deepest inside a wall {:.3} px, reached the keep: {end}", self.walked, self.clock, self.stuck, self.deepest);
        end && self.stuck < 0.5 && self.deepest < 0.05
    }
    fn focus(&self) -> [f32; 2] { self.pos }
    fn camera(&self) -> Option<([f32; 2], f32)> {
        if self.probe { return Some((self.view, self.angle())); }
        if !self.reel { return None; }
        let t = (self.clock / 24.0).clamp(0.0, 1.0);
        let e = t * t * (3.0 - 2.0 * t);
        Some(([750.0 + 40.0 * (e * TAU).sin(), 1000.0 - 560.0 * e], 0.62 * (e * TAU).sin()))
    }
}

/// Packed earth, flagstones and their ragged edges: three variants of each, drawn here.
fn sheet() -> TileSheet {
    let (t, n) = (16usize, 9usize);
    let mut px = vec![0u8; t * n * t * 4];
    let mut r = Rng(77);
    for k in 0..n { for y in 0..t { for x in 0..t {
        let (l, i) = (r.f(), (y * t * n + k * t + x) * 4);
        let c: Option<[f32; 3]> = if k < 3 { // earth, as the meadow paints its path
            Some(if l > 0.95 { [178.0, 150.0, 110.0] } else if l < 0.08 { [126.0, 98.0, 68.0] } else { [152.0, 122.0, 84.0] })
        } else if k < 6 { // the lane's edge: grass above, earth below
            let e = 5.0 + 2.6 * ((x as f32 + k as f32 * 5.0) * 0.9).sin();
            if (y as f32) < e { None } else if (y as f32) < e + 2.0 { Some([116.0, 92.0, 60.0]) } else { Some([152.0, 122.0, 84.0]) }
        } else { // flagstones
            let row = y / 8; let xx = (x + row * 5 + k * 3) % 16;
            if y % 8 == 0 || xx == 0 || xx == 9 { Some([92.0, 84.0, 78.0]) } else { let s = 0.92 + ((k * 7 + row * 3 + xx / 9) % 4) as f32 * 0.05 + l * 0.04; Some([156.0 * s, 150.0 * s, 142.0 * s]) }
        };
        if let Some(c) = c { for q in 0..3 { px[i + q] = c[q] as u8; } px[i + 3] = 255; }
    } } }
    TileSheet::from_rgba(px, (t * n) as u32, t as u32, 16).unwrap()
}

fn make(args: &Args, assets: &Assets) -> Result<Setup, String> {
    let id = |n: &str| assets.def(n).ok_or_else(|| format!("no object {n}"));
    let thing = |n: &str, paint: usize, x: f32, y: f32, turn: f32| -> Result<Object, String> { Ok(Object { def: id(n)?, paint, pos: [x, y], turn, motion: Motion::Still, ..Object::default() }) };
    let m = meadow();
    let mut rng = Rng(2027);
    let cx = 750.0;
    let bridge = [cx, STREAM.y + STREAM.swing * (cx * TAU / STREAM.swing_len).sin()];
    let mut o: Vec<Object> = Vec::new();
    let mut lamps: Vec<Light> = Vec::new();
    let mut keep: Vec<([f32; 2], f32)> = vec![([cx, 330.0], 92.0), (bridge, 50.0)]; // where nothing grows
    let warm = [1.3, 1.0, 0.62];
    let red = [1.4, 0.74, 0.46];
    o.push(thing("hollow-hall", 0, cx, 320.0, 0.0)?);
    lamps.push(Light { pos: [cx, 385.0], radius: 165.0, colour: warm, strength: 0.9 });
    // houses: name, paint, x, y, turn, light radius
    let houses = [
        ("hollow-tea", 0, 646.0, 566.0, 0.0, 135.0), ("hollow-smithy", 0, 862.0, 566.0, 0.0, 135.0),
        ("hollow-minka", 0, 630.0, 800.0, 0.0, 115.0), ("hollow-kura", 0, 858.0, 796.0, 0.0, 95.0),
        ("hollow-minka", 1, 482.0, 580.0, 0.12, 115.0), ("hollow-minka", 0, 1024.0, 580.0, -0.12, 115.0),
        ("hollow-tea", 1, 474.0, 800.0, 0.1, 125.0), ("hollow-minka", 1, 1010.0, 800.0, -0.1, 115.0),
        ("hollow-tower", 0, 580.0, 400.0, 0.0, 105.0), ("hollow-tower", 0, 920.0, 400.0, 0.0, 105.0),
        ("hollow-minka", 0, 974.0, 1236.0, -0.1, 115.0),
    ];
    for (n, p, x, y, t, r) in houses {
        o.push(thing(n, p, x, y, t)?);
        keep.push(([x, y + 4.0], if n == "hollow-tower" { 28.0 } else { 58.0 }));
        lamps.push(Light { pos: [x, y + 40.0], radius: r, colour: if n == "hollow-smithy" { [1.5, 0.72, 0.36] } else { warm }, strength: 0.85 });
    }
    for (n, p, x, y, t) in [("hollow-stall", 0, 690.0, 470.0, 0.0), ("hollow-stall", 1, 820.0, 470.0, 0.0), ("hollow-goods", 0, 934.0, 606.0, 0.2), ("hollow-goods", 0, 916.0, 826.0, -0.2), ("hollow-goods", 0, 548.0, 826.0, 0.15)] {
        o.push(thing(n, p, x, y, t)?); keep.push(([x, y], 28.0));
    }
    o.push(thing("hollow-bridge", 0, bridge[0], bridge[1], 0.0)?);
    o.push(Object { def: assets.sized(id("torii")?, 2.0), ..thing("torii", 0, cx, 1050.0, 0.0)? });
    for (x, y) in [(722.0, 622.0), (778.0, 622.0), (722.0, 800.0), (778.0, 800.0), (716.0, 1000.0), (784.0, 1000.0), (566.0, 650.0), (934.0, 660.0)] {
        o.push(thing("hollow-chochin", 0, x, y, 0.0)?); keep.push(([x, y], 9.0));
        lamps.push(Light { pos: [x, y + 6.0], radius: 98.0, colour: red, strength: 0.95 });
    }
    for x in [700.0, 800.0] { o.push(Object { def: assets.sized(id("lantern")?, 1.5), ..thing("lantern", 0, x, 1062.0, 0.0)? }); lamps.push(Light { pos: [x, 1070.0], radius: 110.0, colour: warm, strength: 0.9 }); keep.push(([x, 1062.0], 12.0)); }
    for (k, x) in [660.0, 840.0].into_iter().enumerate() { o.push(Object { def: assets.sized(id("banner")?, 1.5), ..thing("banner", k % 2, x, 402.0, 0.0)? }); }
    // the paddies south of the stream
    for (x, y, p) in [(476.0, 1040.0, 0), (592.0, 1040.0, 0), (476.0, 1124.0, 1), (592.0, 1124.0, 0), (916.0, 1040.0, 0), (1032.0, 1040.0, 1)] {
        o.push(thing("hollow-paddy", p, x, y, 0.0)?); keep.push(([x - 26.0, y], 42.0)); keep.push(([x + 26.0, y], 42.0));
    }
    let free = |at: [f32; 2], r: f32, keep: &Vec<([f32; 2], f32)>| m.off_path(at) > r && STREAM.off(at) > r * 0.7 && !(at[1] > 636.0 - r && at[1] < 676.0 + r && at[0] > 390.0 - r && at[0] < 1110.0 + r) && !keep.iter().any(|k| dist(k.0, at) < k.1 + r);
    // cherry trees where they frame the village
    let mut trees: Vec<[f32; 2]> = Vec::new();
    for (n, (x, y)) in [(640.0, 300.0), (862.0, 292.0), (556.0, 480.0), (946.0, 482.0), (384.0, 720.0), (1112.0, 740.0), (552.0, 770.0), (936.0, 762.0), (668.0, 985.0), (838.0, 990.0), (380.0, 520.0), (1130.0, 540.0), (1110.0, 850.0), (390.0, 860.0), (690.0, 1190.0), (826.0, 1200.0)].into_iter().enumerate() {
        o.push(Object { sway: Some(0.12), ..thing("hollow-sakura", (n % 3 == 1) as usize, x, y, rng.f() * TAU)? }); trees.push([x, y]); keep.push(([x, y], 8.0));
    }
    for _ in 0..26 { let at = [330.0 + rng.f() * 170.0, 230.0 + rng.f() * 190.0]; if free(at, 16.0, &keep) { o.push(Object { sway: Some(0.25), ..thing("hollow-bamboo", 0, at[0], at[1], rng.f() * TAU)? }); keep.push((at, 14.0)); } }
    // the wood round the valley
    let (pine, maple, rock, grass, pampas) = (id("pine")?, id("maple")?, id("rock")?, id("grass")?, id("pampas")?);
    let mut n = 0;
    // a tall tree close in front of a house or a paddy would hide it
    let shown: Vec<[f32; 2]> = keep.iter().filter(|k| k.1 >= 42.0).map(|k| k.0).collect();
    let hides = |at: [f32; 2]| shown.iter().any(|h| (at[0] - h[0]).abs() < 78.0 && at[1] > h[1] - 20.0 && at[1] < h[1] + 185.0);
    for _ in 0..6000 {
        let at = [20.0 + rng.f() * (W[0] - 40.0), 20.0 + rng.f() * (W[1] - 40.0)];
        let edge = at[0].min(W[0] - at[0]).min(at[1]).min(W[1] - at[1]);
        let dense = if edge < 230.0 { 27.0 } else { 78.0 };
        if n > 520 || (edge > 280.0 && rng.f() > 0.05) || !free(at, 22.0, &keep) || hides(at) || trees.iter().any(|t| dist(*t, at) < dense) { continue; }
        trees.push(at); n += 1;
        let (d, p) = if rng.f() < 0.86 { (pine, rng.below(2)) } else { (maple, rng.below(3)) };
        o.push(Object { def: assets.sized(d, 1.7 + rng.f() * 0.6), paint: p % assets.defs[d].paints.len(), pos: at, turn: rng.f() * TAU, sway: Some(0.08), motion: Motion::Still, ..Object::default() });
    }
    for _ in 0..70 { let at = [rng.f() * W[0], rng.f() * W[1]]; if free(at, 12.0, &keep) || (STREAM.off(at).abs() < 6.0 && dist(at, bridge) > 70.0) { o.push(Object { def: assets.sized(rock, 0.9 + rng.f()), paint: rng.below(2), pos: at, turn: rng.f() * TAU, motion: Motion::Still, ..Object::default() }); keep.push((at, 9.0)); } }
    for _ in 0..90 { let at = [rng.f() * W[0], STREAM.y - 62.0 + rng.f() * 124.0]; if free(at, 7.0, &keep) { o.push(Object { def: assets.sized(pampas, 1.0 + rng.f() * 0.4), paint: rng.below(3), pos: at, turn: rng.f() * TAU, sway: Some(0.6), motion: Motion::Still, ..Object::default() }); } }
    for j in 0..(W[1] / 9.0) as usize { for i in 0..(W[0] / 9.0) as usize {
        let at = [(i as f32 + rng.f()) * 9.0, (j as f32 + rng.f()) * 9.0];
        let (luck, turn, size) = (rng.f(), rng.f() * TAU, rng.f());
        let drift = vnoise([at[0] + 70.0, at[1] + 31.0], 95.0);
        let inside = at[0] > 390.0 && at[0] < 1110.0 && at[1] > 420.0 && at[1] < 860.0;
        if luck > ((drift - 0.42) * 3.2).clamp(0.05, 0.8) * if inside { 0.42 } else { 0.8 } || !free(at, 5.0, &keep) { continue; }
        o.push(Object { def: assets.sized(grass, if inside { 1.0 } else { 1.0 + size * 0.4 }), paint: if drift > 0.68 { 2 } else { 0 }, pos: at, turn, motion: Motion::Still, ..Object::default() });
    } }
    let first = o.len();
    let looks = [id("villager-idle")?, id("villager-run")?];
    let routes: Vec<(Vec<[f32; 2]>, f32)> = vec![
        (vec![[744.0, 420.0], [744.0, 656.0], [742.0, 1100.0]], 30.0), (vec![[758.0, 1090.0], [758.0, 560.0]], 34.0), (vec![[410.0, 650.0], [1090.0, 650.0]], 32.0), (vec![[1070.0, 662.0], [430.0, 662.0]], 27.0),
        (vec![[688.0, 502.0], [816.0, 502.0]], 22.0), (vec![[748.0, 646.0], [600.0, 650.0]], 25.0), (vec![[880.0, 654.0], [752.0, 660.0], [752.0, 440.0]], 33.0), (vec![[534.0, 990.0], [534.0, 1170.0]], 18.0), (vec![[974.0, 995.0], [974.0, 1088.0]], 18.0),
    ];
    let mut folk = Vec::new();
    for (n, (route, speed)) in routes.into_iter().enumerate() {
        folk.push(Walker { object: o.len(), at: 60.0 + n as f32 * 97.0, route, speed, wait: 0.0 });
        o.push(Object { def: looks[1], paint: n % 6, motion: Motion::Free, phase: n as f32 * 0.17, speed: 0.55, ..Object::default() });
    }
    let body = o.len();
    let reel = args.scene.as_deref() == Some("reel");
    let probe = args.scene.as_deref() == Some("probe");
    let pos = if probe { [752.0, 1190.0] } else { [752.0, 600.0] };
    o.push(Object { def: looks[0], paint: 1, pos, motion: Motion::Free, ..Object::default() });

    let mut scene = Scene::new(o, W, None, Effects::new(&assets.sprites));
    scene.share_scenery = true;
    scene.wind = Wind { dir: [1.0, 0.3], strength: 0.35, gust_len: 340.0, gust_speed: 90.0 };
    scene.meadow = Some(m);
    scene.dither = Dither { pattern: Pattern::Fine, steps: 6.0 };
    let mut map = TileMap::covering(sheet(), W);
    for x in 25..69 { for y in 40..42 { map.set(x, y, Tile::new(1 + rng.below(3) as u16)); }
        if !(46..48).contains(&x) { map.set(x, 39, Tile::new(4 + (x % 3) as u16)); map.set(x, 42, Tile::new(4 + (x % 3) as u16).turned(2)); } }
    for y in 24..39 { for x in 46..48 { map.set(x, y, Tile::new(7 + rng.below(3) as u16)); } }
    scene.tiles = Some(map);
    scene.focus = pos;
    let mut world = World::from_scene(assets, &scene, 1.0);
    world.colliders.retain(|c| c.tag < first);
    let mut play = Hollow { world, pos, face: [0.0, 1.0], walking: false, body, looks, folk, lamps, hold: args.day, clock: 0.0, reel, bridge, probe, stop: 0, rest: 0.0, log: Vec::new(), stuck: 0.0, walked: 0.0, deepest: 0.0, view: [pos[0], pos[1] - 34.0] };
    let _ = play.folk.iter().map(|f| f.wait).sum::<f32>();
    play.show(&mut scene, 0.0);
    Ok(Setup { play: Some(Box::new(play)), keep_in: true, scale: 2.0, tilt: 36.0, ..Setup::new(scene) })
}

#[cfg(not(target_arch = "wasm32"))]
fn main() { app::main_with(&PACKS, "Shinobi Hollow", app::OPTIONS, &|_| false, &make); }
#[cfg(target_arch = "wasm32")]
fn main() { app::web_with(&PACKS, "Shinobi Hollow", include_bytes!("hollow.pack"), &make); }
