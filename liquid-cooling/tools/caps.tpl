<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; }
    .cap { position: absolute; left: 48px; width: 840px; top: 1060px; height: 180px; display: flex; align-items: flex-end; justify-content: center; text-align: center; overflow: visible; }
    .ci {
      display: inline-block; max-width: 820px; padding: 10px 26px 14px; border-radius: 18px; background: rgba(4, 10, 18, 0.55);
      font-family: "Inter", sans-serif; font-weight: 900; font-size: 64px; line-height: 1.08; color: #ffffff; letter-spacing: -0.01em;
      text-shadow: 0 3px 14px rgba(0, 0, 0, 0.8);
    }
    .w { display: inline-block; margin: 0 0.13em; }
  </style>
  <div id="root" data-composition-id="captions" data-start="0" data-duration="20" data-width="1080" data-height="1920">
%DIVS%
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const fit = (el) => {
        try {
          const r = window.__hyperframes.fitTextFontSize(el.textContent, { fontFamily: "Inter", fontWeight: 900, maxWidth: 760, baseFontSize: 64, minFontSize: 42, step: 2 });
          if (r && r.fontSize) el.style.fontSize = r.fontSize + "px";
        } catch (e) {}
      };
      function grp(i, s, e, starts) {
        const inner = document.getElementById("cap" + i + "i");
        fit(inner);
        tl.fromTo(inner, { opacity: 0, y: 24, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.16, ease: "back.out(2)" }, s);
        starts.forEach((ws, j) => {
          const w = "#c" + i + "w" + j;
          tl.fromTo(w, { color: "#ffffff", scale: 1 }, { color: "#5fd4ff", scale: 1.08, duration: 0.1, ease: "power2.out" }, ws);
          const next = j + 1 < starts.length ? starts[j + 1] : e - 0.12;
          tl.to(w, { color: "#ffffff", scale: 1, duration: 0.1, ease: "power2.in" }, Math.max(ws + 0.1, next));
        });
        tl.to(inner, { opacity: 0, duration: 0.1, ease: "power2.in" }, e - 0.1);
      }
%JS%
      tl.set({}, {}, 20);
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
