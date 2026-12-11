<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; }
    .cap { position: absolute; left: 120px; width: 768px; top: 1046px; height: 196px; display: flex; align-items: center; justify-content: center; text-align: center; }
    .ci {
      display: inline-block; max-width: 768px;
      font-family: "Inter", sans-serif; font-weight: 900; font-size: 84px; line-height: 1.05; color: #ffffff; letter-spacing: -0.01em;
      -webkit-text-stroke: 3px rgba(0, 0, 0, 0.85); paint-order: stroke fill;
      text-shadow: 0 4px 0 rgba(0, 0, 0, 0.75), 0 6px 22px rgba(0, 0, 0, 0.9);
    }
    .w { display: inline-block; margin: 0 0.08em; }
  </style>
  <div id="root" data-composition-id="captions" data-start="0" data-duration="%DUR%" data-width="1080" data-height="1920">
%DIVS%
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const ON = { color: "#38BDF8", scale: 1.1, textShadow: "0 0 18px rgba(56,189,248,0.95), 0 0 42px rgba(56,189,248,0.6), 0 4px 0 rgba(0,0,0,0.75)" };
      const OFF = { color: "#ffffff", scale: 1, textShadow: "0 0 0px rgba(56,189,248,0), 0 0 0px rgba(56,189,248,0), 0 4px 0 rgba(0,0,0,0.75)" };
      const fit = (el) => {
        try {
          const r = window.__hyperframes.fitTextFontSize(el.textContent, { fontFamily: "Inter", fontWeight: 900, maxWidth: 700, baseFontSize: 84, minFontSize: 56, step: 2 });
          if (r && r.fontSize) el.style.fontSize = r.fontSize + "px";
        } catch (e) {}
      };
      function grp(i, s, e, starts) {
        const inner = document.getElementById("cap" + i + "i");
        fit(inner);
        tl.fromTo(inner, { opacity: 0, y: 26, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.14, ease: "back.out(2.2)" }, s);
        starts.forEach((ws, j) => {
          const w = "#c" + i + "w" + j;
          tl.fromTo(w, OFF, Object.assign({ duration: 0.08, ease: "power2.out" }, ON), ws);
          const next = j + 1 < starts.length ? starts[j + 1] : e - 0.1;
          tl.to(w, Object.assign({ duration: 0.08, ease: "power2.in" }, OFF), Math.max(ws + 0.08, next - 0.02));
        });
        tl.to(inner, { opacity: 0, duration: 0.06, ease: "power2.in" }, e - 0.06);
      }
%JS%
      tl.set({}, {}, %DUR%);
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
