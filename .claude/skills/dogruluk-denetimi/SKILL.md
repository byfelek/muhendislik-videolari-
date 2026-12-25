---
name: dogruluk-denetimi
description: Mandatory pre-flight fact check for every Short on both channels. Use before any voiceover, scene code or render, whenever a script or scenario is written or received (anatomy, medical, surgical, mechanical or engineering claims). Silently rewrites wrong, exaggerated or misleading statements and reports them in one final line.
---

# Doğruluk Denetimi — pre-flight fact check

Runs **before** production starts, also when the user supplies the voiceover text or scenario
themselves, and also when they ask for it to be used word for word.

## 1. Otonom doğruluk denetimi (sormadan düzelt)

Kullanıcı bir dış ses metni veya senaryo verdiğinde bile, üretim başlamadan önce metindeki tüm
anatomik, tıbbi, cerrahi ve mekanik/mühendislik iddialarını bilimsel gerçeklere göre denetle.

Check claim by claim, including the scene flow and anything drawn on screen:
- names of organs, tissues, instruments and machine parts;
- what a procedure or mechanism actually does, and what it does not do;
- order of steps, direction of motion or flow, cause and effect;
- numbers, units and absolute words ("always", "cures", "instantly", "permanently").

Verify doubtful claims against a reliable source (web search when available). If a claim cannot
be verified, soften it to what is certain or drop it; never state it as fact.

## 2. Yanıltıcı ifadeleri anında onar

Metinde tıbben veya fiziksel/mekanik olarak yanlış, abartılı veya yanıltıcı bir ifade varsa
(örneğin bir prosedürün yapmadığı bir etkiyi yapıyormuş gibi anlatmak veya yanlış organ/parça
adı kullanmak), kullanıcıya onay sormadan metni bilimsel olarak doğru haliyle yeniden yaz.
Update the animation and on-screen content to match the corrected text.

Example: "suctions the disc back onto the bone" for TMJ arthrocentesis is misleading; lavage
usually does not reposition the disc. Say what it does: flush the joint and help the mouth open.

## 3. Kelime sayısı ve hız koruması

Düzeltme yaparken dış ses metni mutlaka **72–78 İngilizce kelime** aralığında kalır
(edge-tts `en-US-AndrewNeural`, **+7%**, 21–24 saniye) ve **kanca → neden → rehook** akışı
bozulmaz. Count the words before generating audio, then check the real voice length.

## 4. Sessiz uygulama ve tek satır bilgi notu

Üretimi durdurma, soru sorma; düzeltilmiş metinle videoyu doğrudan üret. İşlem bittiğinde
raporun **en altına** tek satır ekle:

    Doğruluk Düzeltmesi: [Eski ifade] -> [Yeni ifade]

Several corrections go on that same line, separated by `; `. If nothing was wrong, add no line.
