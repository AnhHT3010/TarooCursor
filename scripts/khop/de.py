"""Lời dặn Codex vẽ mảnh rời cho nhân vật có khớp: de.py <thư mục ra>. Mỗi con hai tấm (dau, than), cộng một tấm đồ dùng chung."""
import os, sys
RA = sys.argv[1]
CON = {
 'meo-mun': ('black kitten with cream face and belly and orange inner ears', 'the pear-shaped black torso with the cream belly patch', 'short black furry arm ending in a round paw', 'short black leg ending in a big rounded paw-foot', 'the long black tail drawn as a perfectly STRAIGHT vertical tube, root at the top, rounded tip at the bottom, even thickness'),
 'tho': ('white rabbit with long upright ears with pink insides', 'the white pear-shaped torso with the pale cream belly patch, wearing the muted violet #9a5bbd scarf wrapped around the very top (scarf knot and its two short tails included)', 'short white furry arm ending in a round paw', 'short white leg ending in a big long rabbit foot', 'the small round fluffy white bunny tail (a cotton ball)'),
 'hamster': ('orange hamster inside its round cream space helmet with orange stripe, round orange ear cap and clear visor (helmet always on, hamster ears inside)', 'the cream space-suit torso with orange neck ring at the very top, chest panel with two round buttons, and belt with orange buckle', 'short cream space-suit sleeve with an orange cuff and the bare orange paw', 'short cream space-suit leg with an orange side stripe ending in a cream boot', 'a small round cream air-tank backpack with an orange stripe, side view'),
 'vit': ('yellow duckling with orange bill and a feather tuft on top', 'the plump yellow duck torso with the cream belly patch and the small feathered tail attached at its LEFT side', 'short yellow wing used as an arm, with three soft feather fingers at the lower end', 'short thin orange duck leg ending in a big orange webbed foot', 'three small yellow feathers in a fan'),
 'mo-vit': ('teal platypus detective with orange bill and checked beige deerstalker hat (hat always on)', 'the plump teal torso with cream belly, wearing the short beige detective cape with its round gold clasp at the very top', 'short teal furry arm ending in a small round hand, with NO magnifying glass', 'short teal leg ending in a big orange webbed foot', 'the flat brown cross-hatched beaver-like tail drawn STRAIGHT vertical, narrow root at the top, wide rounded end at the bottom'),
 'capybara': ('cute kawaii capybara whose head is one smooth rounded blob (wide at the bottom, no cheek bulges, no fur tufts), with a flat darker-brown oval muzzle patch lying on the face that never sticks out like a snout, a small T-shaped nose with a line down to a tiny upside-down-Y mouth, sleepy dash eyes behind small thin round gold glasses, two very small round ears, and a small yuzu with a leaf resting on top of its head (always there)', 'the navy suit jacket torso with white collar, red tie, gold pin on the chest and gold button, plus the navy trouser hips at the bottom', 'short navy suit sleeve with a white cuff and the small brown paw', 'short navy trouser leg ending in a shiny black shoe', 'a small brown leather briefcase with a gold clasp, side view'),
}
STYLE = """STYLE: exactly the reference image: flat cartoon, uniform thick dark-brown #46200f outline of the same width everywhere, flat colours sampled from the reference, no gradients, no texture, no shadow on the ground, no text, no labels, no grid lines, no frames.
BACKGROUND: one flat pure magenta #ff00ff everywhere, including between and inside parts. No magenta or pink tint on the parts. Leave at least 40 px of empty magenta around every part and never let two parts touch."""
def dau(c, d):
    return f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as dau.png in the current directory.
The attached image is the reference character: a {d[0]}.
Draw SIX separate copies of ITS HEAD ONLY, in a 3-column x 2-row grid of equal cells, for a cut-out animation puppet.
The head includes everything attached to it (ears, hair tuft, hat, helmet, glasses, fruit if the reference has them) and is cut off cleanly at the bottom by its own rounded chin/cheek outline: a complete closed shape. NO neck, NO body, NO scarf, NO shoulders.
All six heads are IDENTICAL in size, angle (same three-quarter view facing right as the reference), outline, ears and accessories, and sit at the same position inside their cell. ONLY the eyes, eyebrows and mouth change:
row 1: (1) the exact calm face of the reference with open eyes; (2) both eyes gently closed as simple downward-curved lines, tiny relaxed smile; (3) joyful: eyes closed as happy upward arches, big open smile.
row 2: (4) surprised: very wide round eyes with small pupils, raised eyebrows, small open round mouth; (5) determined effort: open eyes, lowered angled eyebrows, firm confident mouth; (6) dizzy: spiral eyes, wobbly mouth.
It must look like the same drawing by the same artist as the reference.
{RIENG_MAT.get(c, '')}
{STYLE}
Generate it once, check it, and only regenerate if a head is cut by the border, heads differ in size, or a body is visible. Do not write scripts to draw it."""
def than(c, d):
    return f"""Use your image generation tool to create one image, square 1024x1024, and save it as than.png in the current directory.
The attached image is the reference character: a {d[0]}.
Draw its SEPARATED BODY PARTS for a cut-out animation puppet, one part per cell of a 2x2 grid of equal cells, each part centred in its cell and complete (also draw the areas that were hidden behind other parts), each a closed shape with its own outline all around:
top-left: {d[1]}. NO head, NO arms, NO legs{'' if c == 'vit' else ', NO tail'}. The place where the arms and head were must be drawn clean and complete. Same three-quarter view facing right as the reference.
top-right: ONE ARM: {d[2]}, hanging perfectly STRAIGHT DOWN (vertical, not bent), rounded shoulder end at the top, hand at the bottom, thumb side toward the right.
bottom-left: ONE LEG: {d[3]}, perfectly STRAIGHT vertical leg with a rounded hip end at the top, foot at the bottom flat on the ground and pointing to the RIGHT, side view. The leg above the foot is about as tall as the foot is long.
bottom-right: {d[4]}.
SCALE: every part is drawn at the same scale relative to the others as in the reference: about 1.25 times the reference scale. The arm is about 60 percent as long as the torso is tall.
{STYLE}
Generate it once, check it, and only regenerate if a part is missing, bent, touching another, or carries extra body parts. Do not write scripts to draw it."""
DO = f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as do.png in the current directory.
The attached image shows the drawing STYLE to match (do not draw this character).
Draw SIX small cartoon props, one per cell of a 3-column x 2-row grid of equal cells, each centred and complete, for tiny animal characters to hold with two paws:
row 1: (1) a cute compact camera seen from slightly behind, warm red body, cream band, round lens; (2) a carrot with green leaves, lying horizontally, tip to the right; (3) a party popper cone pointing up-right, yellow with teal stripes, no confetti.
row 2: (4) a small low computer keyboard seen in three-quarter view from the front, cream with rounded keys, wider than tall; (5) a golden magnifying glass held upright with brown handle at the bottom, light blue lens; (6) a small red heart.
{STYLE}
Generate it once and check it. Do not write scripts to draw it."""
DO2 = f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as do2.png in the current directory.
The attached image shows the drawing STYLE to match (do not draw this character).
Draw SIX small cartoon props, one per cell of a 3-column x 2-row grid of equal cells, each centred and complete, for tiny animal characters:
row 1: (1) a small moon-landing flag: thin vertical pole standing upright, pole at the LEFT, orange flag cloth waving to the right at the top with one cream star on it; (2) a jet flame pointing straight DOWN: wide rounded top, pointed bottom, orange outside and pale yellow inside, vertical, symmetric; (3) a rubber stamp standing upright, side view: round brown wooden handle knob on top, short neck, wide flat red rubber base at the bottom.
row 2: (4) an elegant fountain pen, navy blue barrel with gold bands, drawn vertical with the gold nib pointing straight DOWN; (5) a cute grey toy mouse lying horizontally, pink ears, long string tail to the left, nose to the right; (6) a glowing yellow light bulb upright, grey screw base at the bottom.
{STYLE}
Generate it once and check it. Do not write scripts to draw it."""
# Các góc nhìn khác, để nhân vật quay người thật chứ không lật gương. Góc chếch 3/4 đã có ở tờ dau và than.
LUNG = {
 'meo-mun': ('all black fur, NO tail drawn', 'all black fur, NO tail drawn'),
 'tho': ('white fur, the violet scarf band around the neck with its knot and two tails hanging on the back, and the round fluffy tail in the lower middle', 'white fur, the violet scarf band, scarf tails and the round fluffy tail visible at the back side'),
 'hamster': ('cream space suit, orange neck ring, belt, and the round cream air-tank backpack with orange stripe in the middle of the back', 'cream space suit, orange neck ring, belt, and the air-tank backpack on the back side'),
 'vit': ('all yellow feathers with the small pointed feather tail in the lower middle', 'yellow feathers with the small feather tail at the back side'),
 'mo-vit': ('teal fur under the short beige detective cape seen from behind, NO tail drawn', 'teal fur under the short beige cape, NO tail drawn'),
 'capybara': ('plain navy suit jacket back with a centre vent and white collar edge at the top, navy trouser hips at the bottom', 'navy suit jacket seen from behind at an angle, navy trouser hips at the bottom'),
}
CHUNG = "Two images are attached: the first is the complete reference character, the second is the official part sheet already drawn for it (three-quarter view facing right). The new parts must look like the same artist drew them on the same day: same proportions, same scale, same outline width, same colours, same details."
RIENG_MAT = {'capybara': '''EXTRA for this character: in the calm face the eyes are short flat sleepy dashes with a hint of dark pupil below, exactly as in the reference; surprised = small round white eyes with dark dots inside the lenses; determined = the same small dark eyes, half lidded, under low angled brows; dizzy = small spirals inside the lenses. Glasses, muzzle patch, nose and head outline stay identical in all six. Any open mouth sits on the muzzle patch under the nose and is filled with solid coral #ec706a, never with the background colour.'''}
RIENG_QUANH = {'capybara': '''VERY IMPORTANT ABOUT THE HEAD: it is the same smooth rounded blob from every angle, same height and nearly the same width, NEVER a horse, donkey or bear snout. In the side profile the front of the face is a gentle, short, rounded bump only: the muzzle patch wraps around that front edge and sticks out by less than one tenth of the head width; one small eye behind one round gold lens with the temple arm going back to the ear. Smooth outline, no shaggy fur, no tufts. In the THREE-QUARTER BACK view only a sliver of the muzzle patch and the edge of one gold lens show at the far right. In the EXACT BACK view: plain tan blob, two small ears, yuzu, nothing else. An open mouth is filled with solid coral #ec706a, never with the background colour.''', 'hamster': '''VERY IMPORTANT ABOUT THE HELMET: it is a rigid SPHERE, so in ALL SIX drawings its outer silhouette is the same perfect CIRCLE with the same diameter (as wide as it is tall, never an oval, never flattened), and the hamster head inside stays big and round. In the side profile the clear visor covers only the front (right) half, with the round orange ear cap in the middle of the circle and the solid cream shell covering the back (left) half. In the THREE-QUARTER BACK view the solid cream shell covers almost everything, with the orange stripe running over it, the ear cap toward the right, and only a thin crescent of the visor visible at the far right edge. In the EXACT BACK view we see ONLY the solid opaque cream helmet shell with the orange stripe running vertically down its middle from top to bottom, a small round cream vent with an orange dot low in the centre, and the two orange ear caps at the left and right edges: NO visor, NO opening, NO glass, NO hamster fur visible.'''}
def truoc(c, d):
    return f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as truoc.png in the current directory.
{CHUNG}
The character is a {d[0]}.
Draw SIX separate copies of ITS HEAD ONLY seen EXACTLY FROM THE FRONT (facing the viewer, perfectly symmetrical left and right, looking straight at the viewer), in a 3-column x 2-row grid of equal cells. Same head height as in the part sheet.
Include everything attached to the head (ears, tuft, hat, helmet, glasses, fruit). Complete closed shape at the bottom. NO neck, NO body, NO scarf.
All six are IDENTICAL in size, outline, ears and accessories and sit at the same position inside their cell. ONLY eyes, eyebrows and mouth change, same expressions and same order as the part sheet:
row 1: (1) calm open eyes; (2) eyes gently closed as downward curves, tiny smile; (3) joyful: happy upward-arch closed eyes, big open smile.
row 2: (4) surprised: wide round eyes, small pupils, small open mouth; (5) determined: open eyes, lowered angled eyebrows, firm mouth; (6) dizzy: spiral eyes, wobbly mouth.
{RIENG_MAT.get(c, '')}
{STYLE}
Generate it once, check it, regenerate only if a head is cut by the border, not front-facing, or heads differ in size. Do not write scripts to draw it."""
def quanh(c, d):
    return f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as quanh.png in the current directory.
{CHUNG}
The character is a {d[0]}.
Draw SIX separate copies of ITS HEAD ONLY for a turnaround, in a 3-column x 2-row grid of equal cells, all the same head height as in the part sheet, each centred in its cell:
row 1, all three in EXACT SIDE PROFILE FACING RIGHT (only one eye visible, nose/bill/muzzle pointing right), identical except the expression: (1) calm open eye; (2) eye gently closed; (3) joyful upward-arch eye with open smiling mouth.
row 2: (4) the same side profile facing right with determined lowered eyebrow; (5) THREE-QUARTER BACK view: head turned away from the viewer toward the upper right, we see mostly the back of the head and a small bit of the right cheek/muzzle edge, no eyes; (6) EXACT BACK view, perfectly symmetrical, no face at all.
Include everything attached to the head (ears, tuft, hat, helmet, glasses, fruit) as they would look from each angle. {RIENG_QUANH.get(c, '')} Complete closed shape at the bottom. NO neck, NO body, NO scarf.
{STYLE}
Generate it once, check it, regenerate only if a head is cut by the border or an angle is wrong. Do not write scripts to draw it."""
def nguoi(c, d):
    n, ne = LUNG[c]
    return f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as nguoi.png in the current directory.
{CHUNG}
The character is a {d[0]}.
Draw SIX separate body parts for a turnaround of a cut-out puppet, in a 3-column x 2-row grid of equal cells, each centred in its cell, complete closed shapes, same scale as each other and same torso height in all four torsos:
row 1: (1) TORSO ONLY seen exactly FROM THE FRONT, symmetrical; (2) TORSO ONLY in exact SIDE PROFILE facing right (belly toward the right); (3) TORSO ONLY in THREE-QUARTER BACK view facing away to the upper right: {ne}.
row 2: (4) TORSO ONLY exactly FROM BEHIND, symmetrical: {n}; (5) ONE LEG seen from the FRONT: {d[3]}, straight vertical, rounded hip end at the top, foot at the bottom with toes pointing TOWARD THE VIEWER; (6) the same LEG seen from BEHIND, heel toward the viewer.
Torsos have NO head, NO arms, NO legs; the places where they attach are drawn clean and complete. The torso is {d[1]} in the part sheet: keep all clothing details consistent. Both legs have the same height as the leg in the part sheet relative to the torso.
{STYLE}
Generate it once, check it, regenerate only if a part is missing, touching another, or carries extra body parts. Do not write scripts to draw it."""
def do_n(ten, ds):
    return f"""Use your image generation tool to create one image, landscape 1536x1024, and save it as {ten}.png in the current directory.
The attached image shows the drawing STYLE to match (do not draw this character).
Draw SIX small cartoon props, one per cell of a 3-column x 2-row grid of equal cells, each centred and complete, for tiny animal characters:
row 1: (1) {ds[0]}; (2) {ds[1]}; (3) {ds[2]}.
row 2: (4) {ds[3]}; (5) {ds[4]}; (6) {ds[5]}.
{STYLE}
Generate it once and check it. Do not write scripts to draw it."""
DO3 = do_n('do3', ['a low toy wagon body in exact side view, shaped like a hollow carrot-orange tub with a green leafy rim at the LEFT end, wide and shallow, WITHOUT wheels and WITHOUT handle', 'one round toy wagon wheel seen exactly from the side, cream with orange hub and four spokes', 'a small open notebook with a brown leather cover and a few scribbled lines, seen from slightly above', 'a cute vintage typewriter in teal with cream keys and a sheet of paper sticking out of the top, front three-quarter view', 'a hamster running wheel seen exactly from the side: a big thin orange ring with cream inner rungs, EMPTY magenta inside the ring, no stand', 'a round ball of orange-red yarn with a few thread lines and no loose thread'])
DO4 = do_n('do4', ['a red and white swimming ring seen from the side slightly above, wide flat ellipse, the hole in the middle shown as magenta', 'a dark brown leather executive office chair in side view facing right, with armrest and five-star base with small casters', 'a cream egg with tiny orange speckles standing upright', 'a small spaceship control console with slanted panel, big orange, yellow and teal buttons and one lever, side three-quarter view', 'a white tea cup on a saucer with two small curls of steam, handle to the right', 'a cream paper document sheet standing upright with a few grey lines and a red round seal at the bottom right'])
DO5 = do_n('do5', ['an open beige checked umbrella with a curved brown handle, seen from the side, upright', 'a small red toy drum with cream top and golden zigzag cords, front view slightly from above', 'a soft lilac-free pale blue pillow lying flat, side view slightly from above', 'an open small parachute canopy orange and cream striped with four strings meeting at one point at the bottom', 'a round straw bird nest, wide and shallow, side view slightly from above, empty', 'an open brown cardboard box in front view slightly from above, flaps folded outward, empty'])
DO6 = do_n('do6', ['a cute vintage teal typewriter in EXACT SIDE PROFILE: the operator sits on the LEFT, so the stepped cream keys slope down toward the LEFT edge, the roller with its round knob and an upright sheet of paper (seen edge-on, thin and slightly curled) are at the RIGHT, no keys facing the viewer', 'a tiny retro desktop computer in EXACT SIDE PROFILE: a chunky cream keyboard wedge with a row of raised keycaps along its top on the LEFT, and a boxy cream CRT monitor on a foot at the RIGHT whose screen faces LEFT toward the keyboard (only a thin glowing teal bulge of the screen is visible on its left edge), one single connected object', 'a small spaceship control console in EXACT SIDE PROFILE: a dark brown wedge whose sloped cream panel faces LEFT toward the operator, with orange, yellow and teal buttons sticking out of the slope as small bumps and one lever with a red ball near the top', 'a small wooden side desk in EXACT SIDE PROFILE with two legs, and on top of it an open dark laptop in side profile: thin keyboard base on the LEFT, hinge and upright slightly tilted screen at the RIGHT (seen edge-on, thin), one single connected object, taller than wide', 'a small open pocket notebook seen FROM BEHIND, as when a person facing us holds it up and writes in it: we see ONLY the two brown leather outer covers with the spine in the middle, and thin cream page edges peeking out along the top, NO writing, NO pages facing us', 'an open light grey laptop in EXACT SIDE PROFILE standing on the ground: thick rounded keyboard base with small keycap bumps on the LEFT, hinge and upright slightly tilted screen at the RIGHT, seen edge-on'])
os.makedirs(RA, exist_ok=True)
for c, d in CON.items():
    for t, f in (('dau', dau), ('than', than), ('truoc', truoc), ('quanh', quanh), ('nguoi', nguoi)): open(f'{RA}/{c}-{t}.md', 'w').write(f(c, d))
for t, n in (('do', DO), ('do2', DO2), ('do3', DO3), ('do4', DO4), ('do5', DO5), ('do6', DO6)): open(f'{RA}/chung-{t}.md', 'w').write(n)
