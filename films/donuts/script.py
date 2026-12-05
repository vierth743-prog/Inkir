# "Homemade Glazed Donuts" — narration, one clip per line (voice: ElevenLabs CwhRBWXzGAHq8TQ4Fs17, English).
# scene keys drive the picture; gap = silence after the line (s).
S = []
def L(scene, text, gap=.5, k=None, sub=None): S.append(dict(scene=scene, text=text, sub=sub or text, gap=gap, k=k))

L('hook', "Soft, fluffy, golden donuts, with a glaze that cracks when you bite in.", .4)
L('hook', "You can make them at home, with ingredients you probably already have.", .4)
L('hook', "Here's exactly how, step by step.", 1.0, 'title')

L('ingr', "For the dough, you need: three quarters of a cup of warm milk,", .2, 'milk', sub="For the dough: ¾ cup (180 ml) warm milk,")
L('ingr', "one packet of yeast, that's two and a quarter teaspoons,", .2, 'yeast', sub="1 packet of yeast (2¼ tsp / 7 g),")
L('ingr', "a quarter cup of sugar, two eggs, six tablespoons of soft butter,", .2, 'sugar', sub="¼ cup (50 g) sugar, 2 eggs, 6 tbsp (85 g) soft butter,")
L('ingr', "a teaspoon of vanilla, half a teaspoon of salt, and about three cups of all-purpose flour.", .6, 'flour', sub="1 tsp vanilla, ½ tsp salt and about 3 cups (375 g) all-purpose flour.")
L('ingr', "For the glaze: two cups of powdered sugar, a quarter cup of milk, and a little vanilla.", .6, 'glaze', sub="Glaze: 2 cups (240 g) powdered sugar, ¼ cup (60 ml) milk, 1 tsp vanilla.")
L('ingr', "And for frying, a neutral oil, like vegetable or canola, and a thermometer.", 1.0, 'oil')

L('s1', "Step one. Wake up the yeast.", .5, 'head')
L('s1', "Warm the milk until it feels like a warm bath, about one hundred and ten degrees Fahrenheit.", .3, 'temp', sub="Warm the milk to about 110 °F (43 °C), like a warm bath.")
L('s1', "Too hot, and the yeast dies. Too cold, and it sleeps.", .4, 'warn')
L('s1', "Stir in the yeast and a pinch of sugar, then wait five to ten minutes, until it's foamy.", 1.0, 'foam', sub="Stir in the yeast and a pinch of sugar. Wait 5–10 minutes, until foamy.")

L('s2', "Step two. Mix the dough.", .5, 'head')
L('s2', "Add the sugar, the eggs, the soft butter and the vanilla, and stir them together.", .4, 'wet')
L('s2', "Now add the flour and salt a little at a time.", .3, 'flour')
L('s2', "Stop when the dough pulls away from the sides of the bowl. It should feel soft, and a little sticky.", 1.0, 'ball')

L('s3', "Step three. Knead.", .5, 'head')
L('s3', "Push the dough away with the heel of your hand, fold it back, turn it, and repeat.", .3, 'knead')
L('s3', "After five to eight minutes, it turns smooth and springy.", .3, 'smooth', sub="After 5–8 minutes it turns smooth and springy.")
L('s3', "Press it with a finger. If it slowly bounces back, it's ready.", 1.0, 'poke')

L('s4', "Step four. Let it rise.", .5, 'head')
L('s4', "Put the dough in a greased bowl, cover it, and leave it somewhere warm.", .3, 'cover')
L('s4', "In one to one and a half hours, it doubles in size.", 1.0, 'double', sub="In 1 to 1½ hours, it doubles in size.")

L('s5', "Step five. Roll and cut.", .5, 'head')
L('s5', "Punch the air out, then roll the dough to about half an inch thick.", .3, 'roll', sub="Punch the air out, then roll it to about ½ inch (1.3 cm) thick.")
L('s5', "Cut three-inch circles, then cut a one-inch hole in the middle of each.", .3, 'cut', sub="Cut 3-inch (7.5 cm) circles, with a 1-inch (2.5 cm) hole in each.")
L('s5', "Keep the little holes. They fry into donut holes.", 1.0, 'holes')

L('s6', "Step six. The second rise.", .5, 'head')
L('s6', "Set the donuts on floured parchment, cover them loosely, and wait thirty to forty-five minutes.", .3, 'tray', sub="Set them on floured parchment, cover loosely, and wait 30–45 minutes.")
L('s6', "They're ready when they look puffy and light.", 1.0, 'puffy')

L('s7', "Step seven. Fry.", .5, 'head')
L('s7', "Heat about two inches of oil to three hundred and fifty degrees Fahrenheit.", .3, 'heat', sub="Heat about 2 inches (5 cm) of oil to 350 °F (175 °C).")
L('s7', "Use the thermometer, and keep checking it. The temperature is the whole secret.", .4, 'therm')
L('s7', "Lower in two or three donuts at a time. Don't crowd the pot.", .3, 'lower')
L('s7', "Fry about one minute per side, until golden brown, then flip.", .3, 'flip', sub="Fry about 1 minute per side, until golden brown, then flip.")
L('s7', "Lift them out and let them drain on a wire rack.", .4, 'rack')
L('s7', "Safety first: never leave hot oil alone, and never put water on an oil fire. Cover the pot with a lid instead.", 1.0, 'safety')

L('s8', "Step eight. Glaze.", .5, 'head')
L('s8', "Whisk the powdered sugar, milk and vanilla until smooth and runny.", .3, 'whisk')
L('s8', "Dip each donut while it's still warm, flip it, and set it back on the rack.", .3, 'dip')
L('s8', "In about ten minutes, the glaze sets into a thin, shiny shell.", 1.0, 'set', sub="In about 10 minutes the glaze sets into a thin, shiny shell.")

L('tips', "A few quick fixes.", .4, 'head')
L('tips', "Greasy donuts? The oil was too cool.", .4, 'greasy')
L('tips', "Dark outside, raw inside? The oil was too hot.", .4, 'raw')
L('tips', "Dense and heavy? Give them more time to rise.", 1.0, 'dense')

L('end', "That's it. About twelve donuts, and a kitchen that smells amazing.", .4, 'stack', sub="That's it: about 12 donuts, and a kitchen that smells amazing.")
L('end', "They're best on the day you make them. Enjoy them warm!", 1.6, 'bye')

for i, s in enumerate(S): s['id'] = f"l{i:02d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S), 'words')
