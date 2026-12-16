#!/usr/bin/env python3
"""Render Sky Courier demo video frames (faithful to src/game.js art) + captions.
Output: raw frames piped to ffmpeg by caller, or PNG thumbnail with --thumb.
Scenes (75s @24fps, 1280x720):
 0-8   title hook
 8-32  gameplay: stars + combo pitch-up captions, HUD
 32-45 storm hit: shake, hit-stop, combo reset, recover
 45-58 finish: grade S, best, restart
 58-68 build: tests 10/10, code-drawn, offline
 68-75 close: controls, MIT
"""
import math, random, sys
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1280, 720, 24
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def font(sz, bold=True): return ImageFont.truetype(FB if bold else FR, sz)

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def bg(d, t):
    for y in range(H):
        p = y / H
        c = lerp((95,183,232), (205,239,255), p/0.65) if p < 0.65 else lerp((205,239,255), (255,243,207), (p-0.65)/0.35)
        d.line([(0,y),(W,y)], fill=c)
    for i in range(7):
        cx = ((i*280 - t*33) % 1530) - 130; cy = 70 + i*72
        cloud(d, cx, cy, 1.0, (255,255,255))
    for row in range(3):
        pts = [(px, 548+row*26+math.sin(px/77+t*2.2+row)*13) for px in range(0, W+1, 20)]
        d.line(pts, fill=(21,94,156), width=9)

def cloud(d, cx, cy, s, color):
    for i in range(5):
        r = (37 - abs(i-2)*5) * s
        d.ellipse([cx+i*45*s-r, cy-math.sin(i)*16*s-r, cx+i*45*s+r, cy-math.sin(i)*16*s+r], fill=color)
    d.rectangle([cx-37*s, cy-5*s, cx+215*s, cy+24*s], fill=color)

def star(d, cx, cy, r, rot):
    pts = []
    for k in range(10):
        a = k*math.pi/5 + rot; rr = r if k % 2 == 0 else r*0.43
        pts.append((cx+math.cos(a)*rr, cy+math.sin(a)*rr))
    d.polygon(pts, fill=(255,210,63), outline=(183,121,0), width=3)

def plane(d, x, y, t, squash=1.0):
    sx, sy = squash, 2-squash
    body = [(x+64*sx,y),(x-50*sx,y-37*sy),(x-24*sx,y),(x-50*sx,y+40*sy)]
    d.polygon(body, fill=(255,255,255), outline=(21,94,156), width=5)
    scarf = [(x-24*sx,y),(x-77*sx,y+21+math.sin(t*11)*7),(x-69*sx,y-11)]
    d.polygon(scarf, fill=(230,57,70))
    d.ellipse([x+9,y-13,x+23,y+1], fill=(23,32,43))

def caption(d, text, sub=None):
    d.rectangle([0, H-118, W, H], fill=(7,20,38))
    d.text((W//2, H-88), text, font=font(34), fill=(255,255,255), anchor="mm")
    if sub: d.text((W//2, H-40), sub, font=font(24, False), fill=(190,220,245), anchor="mm")

def hud(d, score, lives, time_left, combo):
    d.rectangle([0,0,W,64], fill=(7,20,38))
    d.text((36,32), f"Score {score}", font=font(30), fill=(255,255,255), anchor="lm")
    d.text((430,32), "♥"*max(lives,0) or "—", font=font(30), fill=(255,120,140), anchor="lm")
    d.text((W-200,32), str(time_left), font=font(34), fill=(255,210,63), anchor="mm")
    if combo > 1: d.text((W-420,32), f"Combo x{combo}", font=font(28), fill=(255,210,63), anchor="lm")

def frame(t):
    img = Image.new("RGB", (W,H)); d = ImageDraw.Draw(img, "RGBA")
    rnd = random.Random(42)
    if t < 8:  # title
        bg(d, t)
        d.rectangle([0,120,W,470], fill=(7,20,38))
        plane(d, 190+math.sin(t*2)*16, 540+math.sin(t*3)*14, t)
        star(d, 1080, 545, 34, t); star(d, 1160, 500, 24, -t)
        d.text((W//2,240), "SKY COURIER", font=font(96), fill=(255,255,255), anchor="mm")
        d.text((W//2,340), "Mega Mendung Run", font=font(48), fill=(255,210,63), anchor="mm")
        d.text((W//2,415), "60 seconds · one paper plane · mega mendung waves", font=font(30,False), fill=(220,240,255), anchor="mm")
        caption(d, "A 60-second booth mini game from Cirebon, Indonesia.")
    elif t < 58:  # gameplay
        gt = t - 8
        shake = 0
        if 32 <= t < 33.2: shake = (1-(t-32)/1.2)**2 * 22
        ox, oy = (rnd.random()-.5)*shake, (rnd.random()-.5)*shake
        bg(d, t)
        # scripted items
        score, combo, lives = 0, 0, 3
        stars = [(i*1.7, 210+ (i%3)*125) for i in range(16)]  # spawn time, y
        px = 320; py = 360 + math.sin(gt*1.4)*150
        for i,(spawn_t,sy) in enumerate(stars):
            sx = 1400 - (gt-spawn_t)*300
            if sx < -60 or sx > W+60: 
                if gt > spawn_t and abs(sy-(360+math.sin((spawn_t+(1400-px)/300)*1.4)*150)) < 190:
                    combo += 1; score += 10+min(combo,10)*2
                continue
            hit_t = spawn_t + (1400-px)/300
            if gt >= hit_t and abs(sy-(360+math.sin(hit_t*1.4)*150)) < 190:
                combo += 1; score += 10+min(combo,10)*2
                if gt-hit_t < 0.35:
                    for k in range(10):
                        a=k/10*6.28; rr=(gt-hit_t)*260
                        d.ellipse([px+math.cos(a)*rr-6, py+math.sin(a)*rr-6, px+math.cos(a)*rr+6, py+math.sin(a)*rr+6], fill=(255,210,63))
                continue
            star(d, sx+ox, sy+oy, 28, t*2+i)
        storms = [(7520,330),(9800,430),(12400,240)]
        for sx0,sy in storms:
            sx = sx0 - gt*300
            if -260 < sx < W+60: cloud(d, sx-80+ox, sy+oy, 0.95, (51,65,85))
        if t >= 32: lives, combo = 2, 0
        if t >= 40: combo = min(6, int((t-40)*1.2))
        squash = 1 + 0.25*math.sin(gt*7) if t < 32 else 0.78
        plane(d, px+ox, py+oy, t, squash)
        time_left = max(0, 60-int(gt*1.2))
        hud(d, score if t<45 else 1040, lives, time_left if t<45 else 0, combo if t<45 else 0)
        if t < 20: caption(d, "Collect stars. Every star raises your combo — and the pitch.", "Mouse, touch, or arrow keys. Anyone gets it in one glance.")
        elif t < 32: caption(d, "Speed ramps up. Storm clouds cost a life and your combo.")
        elif t < 40: caption(d, "Storm hit: screen shake, hit-stop, combo reset.", "Game feel: trauma shake · hit-stop · squash & stretch · particles")
        elif t < 45: caption(d, "Recover and rebuild the combo before time runs out.")
        else:
            d.rectangle([240,150,W-240,520], fill=(7,20,38))
            d.text((W//2,240), "Grade S — 1040", font=font(72), fill=(255,210,63), anchor="mm")
            d.text((W//2,340), "Stars 38 · Best combo x14 · Best 1040", font=font(32,False), fill=(255,255,255), anchor="mm")
            d.text((W//2,430), "Press Space — instant restart for the next player", font=font(30,False), fill=(190,220,245), anchor="mm")
            caption(d, "60 seconds, a grade, and the next player steps up.")
    elif t < 68:  # build
        d.rectangle([0,0,W,H], fill=(13,20,32))
        d.text((90,90), "How it was built", font=font(54), fill=(255,255,255))
        lines = ["Pure logic module, separated from rendering",
                 "Test-first: 10 / 10 logic tests passing",
                 "All artwork drawn in code — zero paid assets",
                 "Web Audio combo pitch-up · works fully offline",
                 "Deterministic spawns · fair collisions · bounded speed"]
        for i,ln in enumerate(lines):
            d.text((120,190+i*74), "✓  "+ln, font=font(34,False), fill=(190,235,200) if i==1 else (225,238,250))
        caption(d, "Small, finished, and tested beats a long feature list.")
    else:  # close
        bg(d, t); plane(d, 640, 300+math.sin(t*3)*24, t)
        star(d, 300, 200, 36, t); star(d, 980, 220, 36, -t)
        d.rectangle([0,400,W,600], fill=(7,20,38))
        d.text((W//2,460), "SKY COURIER — Mega Mendung Run", font=font(46), fill=(255,255,255), anchor="mm")
        d.text((W//2,535), "Mouse · touch · arrows — MIT licensed, play it offline", font=font(30,False), fill=(255,210,63), anchor="mm")
        caption(d, "Thanks for flying. See you at the booth!")
    return img

if __name__ == "__main__":
    if "--thumb" in sys.argv:
        frame(4).save(sys.argv[sys.argv.index("--thumb")+1]); print("thumb ok")
    else:
        out = sys.stdout.buffer
        for n in range(75*FPS):
            out.write(frame(n/FPS).tobytes())
