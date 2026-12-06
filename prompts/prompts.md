# البرومبتات اللي ولّدت الخلية

**النسخة الحالية في الموقع:** صور ChatGPT (حيوانية ونباتية بنفس الإطار)، كبّرناها ×2 على الجهاز بنموذج EDSR (`tools/upscale.py`)، والحركة بالكود بدل الفيديو.

## برومبتات ChatGPT

صور «مقرّب» الخمس عشرة (`docs/media/zoom/01–15`) طلعت من برومت واحد في محادثة وحدة: يحط الأسلوب وقائمة الصور، وبعدها نكتب «التالي» لكل صورة. النقاط اللي على كل صورة في `Z` داخل `docs/index.html`.


نفس وصف الخلية تحت، مع: «Create a landscape image (wide, 4:3)» في أوله. والنباتية طلبناها تعديل في نفس المحادثة مع «Keep the exact same camera angle, framing, size and position of the cell».

---

## النسخة الأولى (Seedream وSeedance من ElevenLabs)

النماذج: Seedream 5.5 للصور (4:3، دقة 3K)، وSeedance 2.5 للفيديو (10 ثواني، 1080p، بدون صوت). كلها من ElevenLabs.

## الصورة 1: خلية حيوانية مقطوعة (طلبنا نسختين واخترنا الأولى)

```
Hyperrealistic museum-quality 3D cutaway model of ONE single eukaryotic animal cell, photographed on a pure black background, three-quarter view from slightly above. The cell is a large soft rounded sphere filling about 80 percent of the frame, centered, fully inside the frame with black space on every side. A quarter wedge of the cell has been sliced away toward the camera, so we look deep inside the cell through the clean cut surfaces.

Outer plasma membrane: a thin glossy translucent peach-pink skin; at the cut edge its double lipid layer is visible as a fine two-line rim.
Cytoplasm: clear pale aqua jelly with a faint web of fine white cytoskeleton filaments.
Nucleus: a large violet-purple sphere slightly left of center, itself cut open, showing a dark magenta nucleolus inside and grainy purple chromatin; its double nuclear envelope dotted with small round nuclear pores.
Rough endoplasmic reticulum: folded stacked deep-blue ribbon membranes wrapping one side of the nucleus, studded with tiny dark navy ribosome beads.
Smooth endoplasmic reticulum: a tangle of smooth light-cyan tubes next to the rough ER.
Golgi apparatus: a stack of 5 curved flattened golden-yellow sacs to the right of the nucleus, with small yellow vesicles budding from its edges.
Mitochondria: 6 to 8 bean-shaped orange-red organelles scattered in the cytoplasm, two of them cut lengthwise showing the folded inner membrane cristae.
Lysosomes: several small glossy emerald-green spheres.
Centrioles: one pair of short ribbed tan cylinders at right angles to each other near the nucleus.
Free ribosomes: tiny dark dots in the cytoplasm. A few small clear transport vesicles near the membrane.

Each organelle has its own distinct clean color so they are easy to tell apart. Scientifically accurate textbook anatomy, premium educational scientific render, soft studio lighting from above with gentle rim light, glossy wet surfaces, subtle depth of field, crisp macro detail. No text, no labels, no arrows, no hands, no second cell, nothing else in the frame.
```

## الصورة 2: الخلية النباتية — تعديل على الصورة 1 (مو صورة جديدة)

التعديل يخلي الخلية في نفس المكان من الإطار، فخط المقارنة يقسم خليتين فوق بعض بالضبط.

```
Edit this exact image into a PLANT cell. Keep the same camera angle, framing, black background, lighting, render style and the same overall bowl-shaped cutaway in the same place in the frame.

Change:
1. Around the outside of the pink plasma membrane add a thick rigid cell wall: a firm pale green-beige cellulose layer with a fibrous woven texture, visible as a thick slab at the cut edge, giving the cell slightly more boxy, firm corners.
2. Fill the middle of the cell with one very large central vacuole: a big clear glassy sac of watery sap with a thin shiny membrane, taking about 40 percent of the inside, pushing the purple nucleus toward the side.
3. Replace the green lysosome balls with 6 to 8 bright green lens-shaped chloroplasts, two of them cut open to show stacked green thylakoid discs (grana).
4. Remove the tan centriole pair.

Keep: the purple nucleus with its nucleolus, the blue rough ER with ribosome dots, the light-cyan smooth ER, the golden Golgi stack, the orange mitochondria with cristae, the aqua cytoplasm. Same scientific museum-model look, each organelle its own distinct color. No text, no labels, nothing added outside the cell.
```

## الفيديو: الصورة 1 بداية ونهاية، فيلف بدون قطع

```
Locked-off static camera, no camera movement, no zoom. The cutaway animal cell model comes gently alive: the clear cytoplasm slowly streams and shimmers; the orange mitochondria drift a few pixels and softly pulse; tiny yellow vesicles bud off the edge of the golden Golgi stack and glide slowly toward the outer membrane; small green lysosomes bob gently; dark ribosome dots shimmer along the blue rough endoplasmic reticulum; the pink outer membrane breathes very slightly. Everything stays in place, the same layout from start to end, the purple nucleus stays still. Calm, slow, smooth, loopable motion. Maintain exact appearance from the reference image, consistent shapes and colors throughout, no deformation, no drift of the whole cell, no new objects, no text, studio lighting stays constant, black background.
```

الكاميرا ثابتة عن قصد: النقاط اللي نضغط عليها تبقى فوق عضياتها طول الفيديو.
قسنا انزياح الفيديو عن الصورة بـ OpenCV: أقل من بكسل واحد، وآخر لقطة تطابق أول لقطة.
