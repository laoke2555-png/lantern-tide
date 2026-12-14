// Lantern Tide — the lake's fish, baits, gear and fishing spots.
// Every species is drawn from its shape + palette in scene.js, so a fish
// looks like itself in the water, on the line and in the catch log.

export const RARITY = [
  { name: 'Common',   color: '#b8c7c2', stars: 1 },
  { name: 'Uncommon', color: '#7fd08a', stars: 2 },
  { name: 'Rare',     color: '#5fb6e8', stars: 3 },
  { name: 'Epic',     color: '#c792ea', stars: 4 },
  { name: 'Legendary',color: '#ffc94d', stars: 5 },
];

// spots: 0 Willow Dock (dawn), 1 Reed Shallows (midday), 2 Lantern Pier (dusk)
// hours: [from, to] in game-clock hours when the bite is best.
export const SPECIES = [
  { id:'minnow',  name:'Silver Minnow',  rarity:0, spots:[0,1,2], hours:[6,20], kg:[0.05,0.3],  value:3,
    shape:'slim', body:'#cfe3e6', belly:'#f4fbfb', fin:'#9fc3c9', mark:'stripe', markColor:'#7fa8b3',
    blurb:'Quick as a coin dropped in the shallows.' },
  { id:'perch',   name:'Amber Perch',    rarity:0, spots:[0,1],   hours:[6,14], kg:[0.3,1.1],   value:8,
    shape:'deep', body:'#e8a34c', belly:'#f7ddae', fin:'#c46a2d', mark:'bars', markColor:'#8a4a1f',
    blurb:'Stripes like late light through the reeds.' },
  { id:'bluegill',name:'Bluegill',       rarity:0, spots:[1,2],   hours:[9,19], kg:[0.2,0.8],   value:7,
    shape:'round', body:'#5f8f7b', belly:'#e8d98a', fin:'#3d6b57', mark:'cheek', markColor:'#2e4a8a',
    blurb:'A round little sun with a blue ear.' },
  { id:'trout',   name:'Speckled Trout', rarity:1, spots:[0,1],   hours:[6,11], kg:[0.6,2.4],   value:18,
    shape:'slim', body:'#7d9b76', belly:'#f2e3c8', fin:'#5c7a55', mark:'speckle', markColor:'#e86a5a',
    blurb:'Dawn fish. It reads the current like print.' },
  { id:'catfish', name:'Whisker Catfish',rarity:1, spots:[0,2],   hours:[15,20],kg:[1.2,5.5],   value:24,
    shape:'broad', body:'#5a6472', belly:'#c9ccd2', fin:'#454e5a', mark:'whiskers', markColor:'#2e343c',
    blurb:'All whiskers and patience. Mostly whiskers.' },
  { id:'pike',    name:'Reed Pike',      rarity:2, spots:[1],     hours:[8,16], kg:[1.5,6.0],   value:42,
    shape:'long', body:'#4e7a4a', belly:'#dfe6c8', fin:'#3a5c38', mark:'spots', markColor:'#e8e4b0',
    blurb:'A green torpedo that lives in the reed beds.' },
  { id:'koi',     name:'Ember Koi',      rarity:2, spots:[0,2],   hours:[6,9],  kg:[0.8,3.2],   value:55,
    shape:'deep', body:'#f6f0e2', belly:'#fffaf0', fin:'#e8d9b8', mark:'patches', markColor:'#e85a3c',
    blurb:'Someone\'s escaped garden treasure, gone wild and proud.' },
  { id:'eel',     name:'Moon Eel',       rarity:3, spots:[2],     hours:[17,20],kg:[0.9,3.8],   value:85,
    shape:'eel', body:'#3a4a7a', belly:'#a8c4e8', fin:'#2c3860', mark:'glow', markColor:'#9fe8ff',
    blurb:'It only surfaces when the lanterns are lit.' },
  { id:'sturgeon',name:'Old Sturgeon',   rarity:3, spots:[0,1],   hours:[10,18],kg:[4.0,14.0],  value:120,
    shape:'broad', body:'#6b7a6e', belly:'#d8dcc8', fin:'#525e54', mark:'plates', markColor:'#3e4a40',
    blurb:'Older than the dock. Fights like it remembers every hook.' },
  { id:'golden',  name:'Golden Lanternfish', rarity:4, spots:[2], hours:[18,20],kg:[0.5,1.6],  value:300,
    shape:'round', body:'#ffc94d', belly:'#ffe9a8', fin:'#f09a2d', mark:'glow', markColor:'#fff3c4',
    blurb:'The lake keeps one lit candle. This is it.' },
];

export const BAITS = [
  { id:'worm',   name:'Garden Worm',  price:0,  luck:0,    bite:1.0,  desc:'Free. Honest. Smells like rain.' },
  { id:'shrimp', name:'River Shrimp', price:8,  luck:0.6,  bite:1.25, desc:'Perch and trout lose their manners.' },
  { id:'grub',   name:'Glow Grub',    price:20, luck:1.3,  bite:1.15, desc:'Dusk fish follow the light up.' },
  { id:'lure',   name:'Golden Lure',  price:60, luck:2.2,  bite:0.95, desc:'For the fish that have seen everything.' },
];

export const RODS = [
  { name:'Bamboo Rod',  price:0,   reel:1.0,  desc:'Grandfather\'s. Bends like a promise.' },
  { name:'Willow Rod',  price:90,  reel:1.3,  desc:'Reels 30% faster, casts farther.' },
  { name:'Carbon Rod',  price:240, reel:1.65, desc:'Feather-light. Fish feel it last.' },
];

export const LINES = [
  { name:'Cotton Line', price:0,   strength:1.0,  desc:'Snaps if you bully it.' },
  { name:'Braided Line',price:70,  strength:1.45, desc:'Forgives a heavy hand.' },
  { name:'Silksteel Line',price:200,strength:2.0, desc:'Nearly unbreakable. Nearly.' },
];

export const SPOTS = [
  { name:'Willow Dock',   tag:'dawn water, trout & koi',
    sky:['#2e4a6b','#e8906a','#f7c98a'], sun:'#ffd9a0', sunPos:[0.78,0.30],
    hills:'#3d5a52', farHills:'#5a7a6e', water:['#2e6b7a','#173f4d'], reed:'#4a7a52' },
  { name:'Reed Shallows', tag:'midday, pike in the reeds',
    sky:['#3a7ab8','#7ab8d8','#c8e8e0'], sun:'#fff3c4', sunPos:[0.62,0.16],
    hills:'#4a7a58', farHills:'#7aa888', water:['#2e8a8a','#155263'], reed:'#5a9a5e' },
  { name:'Lantern Pier',  tag:'dusk, eel & the golden one',
    sky:['#1c2148','#6b3a6e','#e87a5a'], sun:'#ffb37a', sunPos:[0.24,0.34],
    hills:'#2c2c4a', farHills:'#45456e', water:['#2c3a6e','#141c3d'], reed:'#33415e' },
];

export const DAY_GOAL = 300;      // coins to earn before dusk
export const DAY_START = 6;       // 06:00
export const DAY_END = 20;        // 20:00
export const DAY_SECONDS = 360;   // a full day in six real minutes
