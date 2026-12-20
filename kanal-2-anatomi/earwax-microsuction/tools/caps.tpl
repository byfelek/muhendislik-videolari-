<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; }
    .cap { position: absolute; left: 40px; width: 860px; top: 1290px; height: 170px; display: flex; align-items: center; justify-content: center; text-align: center; overflow: visible; }
    .ci { display: inline-block; max-width: 840px; padding: 12px 24px 14px; border-radius: 16px; background: rgba(0, 0, 0, 0.55);
      font-family: "Inter", "Montserrat", "Arial Black", sans-serif; font-weight: 900; font-size: 70px; line-height: 1.1; color: #ffffff; letter-spacing: -0.01em;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6); }
    .w { display: inline-block; margin: 0 0.12em; }
  </style>
  <div id="root" data-composition-id="captions" data-start="0" data-duration="22" data-width="1080" data-height="1920">
%DIVS%
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const fit = (el) => {
        try {
          const r = window.__hyperframes.fitTextFontSize(el.textContent, { fontFamily: "Inter", fontWeight: 900, maxWidth: 780, baseFontSize: 70, minFontSize: 44, step: 2 });
          if (r && r.fontSize) el.style.fontSize = r.fontSize + "px";
        } catch (e) {}
      };
      function grp(i, s, e, starts) {
        const inner = document.getElementById("cap" + i + "i");
        fit(inner);
        tl.fromTo(inner, { opacity: 0, y: 20, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.14, ease: "power2.out" }, s);
        starts.forEach((ws, j) => {
          const w = "#c" + i + "w" + j;
          tl.fromTo(w, { color: "#ffffff", scale: 1 }, { color: "#38BDF8", scale: 1.08, duration: 0.08, ease: "power2.out" }, ws);
          const next = j + 1 < starts.length ? starts[j + 1] : e - 0.12;
          tl.to(w, { color: "#ffffff", scale: 1, duration: 0.08, ease: "power2.in" }, Math.max(ws + 0.08, next));
        });
        tl.to(inner, { opacity: 0, duration: 0.1, ease: "power2.in" }, e - 0.1);
      }
%JS%
      tl.set({}, {}, 22);
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
