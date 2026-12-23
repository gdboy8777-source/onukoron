"""Builds scenes.json and cuts.json (with average shot length per chapter).
Scene list = written by hand from the 1 fps contact sheets (start second, set, characters, note);
each start is snapped to the nearest detected cut within 1 s. usage: python3 build_scenes.py <cuts_analysis.json> <outdir>
"""
import json, sys, bisect
ana = json.load(open(sys.argv[1])); out = sys.argv[2]
cuts = ana['cuts']; ct = [c['timeS'] for c in cuts]
DUR = 706.5
# On-screen chapter cards (white caption, lower left) = chapter starts (seconds)
CH = [(0, 'Cold open: the remote (Nigeria), then the macaroni (US)'), (61, 'Two worlds (map, "African Mom vs American Mom")'), (110, 'The sleepover'), (174, 'Shopping'),
      (201, 'Sick days'), (277, 'Accidents'), (325, 'School'), (344, 'Report cards'), (387, 'Visitors'), (432, 'The door'),
      (479, 'The boyfriend'), (516, 'Leaving home'), (570, 'The phone call'), (596, 'Motherhood')]
E, M, A, MN, D, AU, GM = 'emma', 'mom_us', 'ada', 'mom_ng', 'dad_ng', 'aunt_ng', 'grandma_ng'
S = [  # (start, set, [characters], note)
 # Manager correction: the first two 30 s contact sheets had been read in the wrong order.
 (0, 'living_ng', [MN], 'mom_ng close'), (1.617, 'hallway_ng', [A], 'Ada leaps over the goat'), (3.417, 'living_ng_corridor', [A], 'Ada peeks in'),
 (4.25, 'living_ng', [MN, A], 'remote handover, 11 cm insert'), (19.533, 'endcard_subscribe', [], 'Moralisa Subscribed insert'), (20.967, 'living_ng', [MN, A], ''),
 (30.45, 'street_us', [], 'slanted wipe in from the left scene; two houses, push-in on house 24'), (31.8, 'kitchen_us', [M], 'mom puts down mac and cheese'), (36.433, 'emma_bedroom', [E], 'headphones, laptop, planet poster'),
 (38.533, 'kitchen_us', [M], 'mom calls'), (41.967, 'kitchen_us', [], 'clock insert, day to dusk to night'), (45.367, 'kitchen_us', [M], 'mom carries plate'),
 (47.767, 'kitchen_us', [], 'plate insert'), (49.7, 'emma_bedroom', [E, M], 'mom at door with plate'), (58.867, 'living_ng', [A], 'Ada birthday cake'),
 (59.95, 'kitchen_us', [E], 'Emma birthday cake, balloons'), (61, 'map_atlantic', [], 'animated map, pins, plane'), (64, 'kitchen_us', [M, E], 'broccoli dinner'), (65, 'kitchen_ng', [MN, A], 'jollof and plantain'),
 (67, 'title_graphic', [MN, M], '"African Mom" / "American Mom" cards over kitchens'), (70, 'kitchen_us', [M, E], ''), (75, 'kitchen_us', [M], 'mom close-ups'),
 (79, 'globe_map', [], 'globe Ohio to Lagos, zoom to Nigeria'), (81, 'living_ng', [MN, A], 'wide'), (85, 'insert_fan', [], 'ceiling fan'), (86, 'insert_bird', [], 'weaver bird'),
 (87, 'curtain_peek', [AU], 'neighbour peeks through curtains'), (89, 'living_ng', [MN], 'angry close'), (90, 'living_ng_corridor', [A], ''), (94, 'living_ng', [MN, A], 'scolding, arrow overlay text'),
 (109, 'emma_bedroom', [E], 'packing sleepover bag'), (112, 'kitchen_us', [M, E], ''), (116, 'street_us', [M, E], 'walk to neighbour, bag'), (122, 'street_us', [], 'wide, dotted path, mailboxes'),
 (124, 'living_ng', [MN, A], 'electricity bill'), (127, 'insert_bill', [], 'bill on wooden desk, naira amount'), (129, 'living_ng', [MN, A], ''), (135, 'kitchen_ng', [A], 'chores: dishes'),
 (138, 'living_ng', [A, MN], 'chores: sweeping; calendar flip insert at 141'), (144, 'living_ng', [MN, A], ''), (150, 'living_ng', [MN, A], ''), (163, 'kitchen_ng', [D], 'dad close'),
 (165, 'hallway_ng', [A], 'Ada dances down hallway'), (170, 'living_ng', [MN, A, D], 'dad points'), (174, 'supermarket_us', [M, E], 'Shopping title, cereal box'), (186, 'bus_ng', [MN, A], 'BRT bus, ice cream cart, billboard'),
 (198, 'kitchen_ng', [A], 'dissolve in; mixing batter'), (201, 'emma_bedroom', [E, M], 'Sick days title'), (210, 'emma_bedroom', [M, E], 'mom on phone'), (216, 'ada_bedroom', [MN, A], 'Ada sick, mom_ng angry'),
 (233, 'living_ng', [A], 'phone: Moralisa 33% watched'), (235, 'insert_paper_phone', [], 'maths paper 42, phone 100% watched'), (237, 'ada_bedroom', [A], 'weather on phone, rain'),
 (241, 'kitchen_ng', [], 'Nigerian Pepper Soup title graphic, steam'), (247, 'ada_bedroom', [MN, A], 'soup in bed'), (256, 'ada_bedroom_night', [MN, A], 'hand fan; 11 PM, 2 AM, 5 AM labels'), (269, 'kitchen_ng', [MN, A], 'pounded yam'),
 (276, 'insert_floor', [], 'plate falls on wooden floor'), (277, 'kitchen_us', [M, E], 'Accidents title'), (282, 'insert_floor', [], 'broken plate shards'), (283, 'kitchen_us', [M, E], ''), (295, 'insert_floor', [], 'plate falling'),
 (296, 'kitchen_ng', [MN, A], ''), (300, 'kitchen_ng', [MN, A], 'goat'), (307, 'living_ng', [A], ''), (309, 'curtain_peek', [AU], ''), (312, 'silhouette_curtain', [MN, A], 'shadow theatre behind curtain'),
 (315, 'hallway_ng', [A], 'Ada walks, door latch insert'), (317, 'ada_bedroom', [A, MN], 'Ada crying'), (325, 'street_us', [M, E], 'School title, school bus'), (336, 'school_street_ng', [MN, A], 'Primary School sign'),
 (344, 'kitchen_us', [M, E], 'Report cards title, grade C'), (357, 'living_ng', [MN, A], 'Ada shows 97'), (369, 'infographic_grid', [M, MN], '97 vs 3 dot grid'), (374, 'insert_paper_desk', [], 'paper, magnifier, +1 cards, comment'),
 (380, 'living_ng', [A], ''), (382, 'insert_paper_desk', [], 'hands fold paper'), (384, 'insert_trash', [], 'paper into bin, blurred background'), (387, 'kitchen_us', [M, E, 'neighbour_us'], 'Visitors title, table'),
 (398, 'living_ng', [MN], ''), (400, 'kitchen_ng', [A], 'chores'), (402, 'living_ng', [A], 'mopping'), (404, 'living_ng', [AU, A, MN], 'aunt visits'), (425, 'insert_money', [AU, A], 'N1000 note'), (428, 'living_ng', [AU, A, MN], ''),
 (431, 'emma_bedroom', [E], 'The door title, overlay dark door'), (437, 'emma_hall_door', [M], ''), (443, 'emma_bedroom', [E], 'cookie'), (448, 'emma_hall_door', [M], ''), (451, 'kitchen_us', [M, E], ''),
 (455, 'street_us', [M, 'neighbour_us'], 'bride neighbour'), (458, 'hallway_ng_door', [A, MN], 'door with hinges'), (468, 'insert_hinge', [], 'screwdriver on hinge'), (470, 'hallway_ng_door', [D, A], 'dad lifts door'),
 (474, 'hallway_ng_door', [A], 'goat'), (479, 'hall_us', [M], 'The boyfriend title'), (480, 'hall_us', [M, E, 'boyfriend_us'], ''), (487, 'insert_photo', [], 'polaroid, album'), (493, 'insert_phone', [], 'Ada calling'),
 (496, 'study_boy', ['boyfriend_ng_father'], 'phone call, bookshelf'), (497, 'living_ng', [MN], 'security check checklist'), (510, 'living_ng', [A, MN], ''), (514, 'study_boy', [], 'framed photo'),
 (516, 'emma_bedroom', [E], 'Leaving home title, suitcase'), (521, 'ada_bedroom', [A], 'suitcase'), (522, 'car_us', [M, E], 'car window'), (529, 'ada_bedroom', [MN, A], 'packing yams'), (542, 'living_ng', [D], 'newspaper'),
 (546, 'yam_market', [A], ''), (551, 'kitchen_ng', [MN], 'bowl'), (554, 'insert_sweater', [], 'sweaters, I love you heart'), (557, 'living_ng_night', [MN], 'night: phone, clock 11:55'), (562, 'living_ng', [MN], 'remote, 11 cm'),
 (570, 'insert_phone', [], 'The phone call title, Mom calling'), (573, 'kitchen_us', [M], 'socks joke'), (581, 'living_ng', [MN], ''), (584, 'ada_bedroom', [A], 'adult Ada on phone'), (590, 'insert_sweater', [], 'sweater packing'),
 (593, 'street_us_snow', [A], 'snow, house 24/26'), (596, 'kitchen_us', [M, E], 'Motherhood title'), (598, 'living_ng', [A], ''), (600, 'kitchen_us', [E, M], 'adult Emma with child'),
 (603, 'kitchen_us_memory', [M], 'desaturated vignette'), (606.8, 'living_ng', [A], 'adult Ada, normal grade'), (610, 'living_ng_memory', [MN, A], 'desaturated'), (615, 'kitchen_us', [E, M], 'stick figure drawing'), (622, 'kitchen_us_memory', [E, M], ''),
 (630, 'kitchen_us', [E, M], ''), (631, 'living_ng', [A, GM], 'Zina 97, handbag, grandma'), (641.4, 'bedroom_dim', [GM], 'handbag; grey room, character keeps her colours'), (647, 'insert_paper_desk', [], '97 paper'), (648.4, 'living_ng_memory', [MN, A], '97 paper, desaturated'), (651.4, 'living_ng', [A, GM], 'close-ups'),
 (660, 'living_ng', [GM, A], 'hug'), (664, 'kitchen_us', [M, E], 'drawing'), (666, 'ada_bedroom_night', [MN], 'flashback fan'), (672, 'living_ng', [GM], ''), (678, 'insert_bird', [], 'bird'),
 (680, 'living_ng', [GM, A], 'remote'), (690, 'insert_photo', [], 'Me & Mum / Me & Mom polaroids, phone chat'), (697, 'endcard', [A], '"What video should we make next?"; More from Moralisa'), (DUR, None, [], '')]
def snap(t):
    i = bisect.bisect_left(ct, t); c = [ct[j] for j in (i - 1, i) if 0 <= j < len(ct)]
    b = min(c, key=lambda x: abs(x - t)); return round(b, 3) if abs(b - t) <= 1.0 else float(t)
starts = [0.0] + [snap(s[0]) for s in S[1:-1]] + [DUR]
chap_t = [c[0] for c in CH]
def chap(t):
    i = bisect.bisect_right(chap_t, t + 0.5) - 1; return CH[max(i, 0)][1]
scenes = []
for k, s in enumerate(S[:-1]):
    a, b = starts[k], starts[k + 1]
    n = sum(1 for t in ct if a - 0.001 < t <= b + 0.001) - (1 if k < len(S) - 2 else 0)
    scenes.append(dict(id=k + 1, startS=a, endS=round(b, 3), startFrame=int(round(a * 60)), endFrame=int(round(b * 60)), set=s[1], characters=s[2], chapter=chap(a), note=s[3], cutsInside=max(n, 0)))
json.dump(dict(fps=60, widthPx=1920, heightPx=1080, durationS=DUR, chapters=[dict(startS=c[0], title=c[1]) for c in CH], scenes=scenes), open(out + '/scenes.json', 'w'), indent=1)
# cuts with scene ids, same-scene flag and chapters
def scene_of(t):
    for sc in scenes:
        if sc['startS'] <= t < sc['endS']: return sc['id']
    return scenes[-1]['id']
cl = []
for c in cuts:
    before, after = scene_of(c['timeS'] - 1 / 60), scene_of(c['timeS'] + 1 / 60)
    cl.append(dict(c, sceneBefore=before, sceneAfter=after, sameScene=before == after, chapter=chap(c['timeS'])))
# shot lengths: gaps between consecutive cuts
edges = [0.0] + [c['timeS'] for c in cuts] + [DUR]
per = {}
for i in range(len(edges) - 1):
    ch = chap(edges[i] + 0.01); per.setdefault(ch, []).append(edges[i + 1] - edges[i])
stats = []
for c in CH:
    L = per.get(c[1], [])
    if L: stats.append(dict(chapter=c[1], startS=c[0], shots=len(L), avgShotLengthS=round(sum(L) / len(L), 2), medianShotLengthS=round(sorted(L)[len(L) // 2], 2), avgShotLengthFrames=round(60 * sum(L) / len(L), 1)))
allL = [edges[i + 1] - edges[i] for i in range(len(edges) - 1)]
same = sum(1 for c in cl if c['sameScene'])
summary = dict(totalCuts=len(cl), totalShots=len(allL), avgShotLengthS=round(sum(allL) / len(allL), 2), medianShotLengthS=round(sorted(allL)[len(allL) // 2], 2), shortestS=round(min(allL), 2), longestS=round(max(allL), 2),
               cutsInsideSameScene=same, cutsBetweenScenes=len(cl) - same, perChapter=stats)
json.dump(dict(fps=60, summary=summary, cuts=cl), open(out + '/cuts.json', 'w'), indent=1)
print(json.dumps(summary, indent=1)); print(len(scenes), 'scenes')
