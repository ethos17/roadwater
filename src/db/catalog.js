// The whole catalog. Edit here and restart; seed.js syncs it to the database.

const categories = [
  { slug: 'synths', name: 'Synths' },
  { slug: 'drum-machines', name: 'Drum Machines' },
  { slug: 'pedals', name: 'Pedals' },
  { slug: 'mixers', name: 'Mixers & Audio' },
  { slug: 'extras', name: 'Extras' },
];

const products = [
  // Synths
  {
    category: 'synths', slug: 'hydroplane-61', name: 'Hydroplane 61', kind: 'Polyphonic synthesizer',
    price: 1899, stock: 6,
    description: 'Eight voices, two oscillators each, and a chorus that makes everything lose traction a little. The filter is smooth until about two o\'clock, then it isn\'t. This is the big one, so measure your desk first.',
    specs: [['Keys', '61, semi-weighted, aftertouch'], ['Voices', '8'], ['Filter', '24 dB low-pass per voice'], ['Outputs', 'Stereo 1/4", headphones'], ['Weight', '22 lb']],
  },
  {
    category: 'synths', slug: 'drizzle', name: 'Drizzle', kind: 'Monophonic synthesizer',
    price: 349, stock: 18,
    description: 'One oscillator, one filter, one envelope, 25 keys. There is no menu and no screen. If you are buying your first synth, buy this one, learn what every knob does, and you will understand most of the others on this page.',
    specs: [['Keys', '25, mini'], ['Voices', '1'], ['Waveforms', 'Saw, square, triangle'], ['Power', 'USB-C or 4 AA'], ['Weight', '3 lb']],
  },
  {
    category: 'synths', slug: 'black-ice', name: 'Black Ice', kind: 'Wavetable synthesizer',
    price: 1249, stock: 9, featured: true,
    description: 'Cold, glassy, and harder to control than it looks. 64 wavetables with room for 64 of your own. The screen shows the wave as it moves, which is useful and also a good way to lose an hour.',
    specs: [['Keys', '49, synth action'], ['Voices', '16'], ['Wavetables', '64 factory, 64 user'], ['Outputs', 'Stereo 1/4", USB audio'], ['Weight', '14 lb']],
  },
  {
    category: 'synths', slug: 'low-shoulder', name: 'Low Shoulder', kind: 'Bass synthesizer',
    price: 599, stock: 12,
    description: 'A bass synth that stays in its lane. Two oscillators plus a sub, and a drive knob that works best somewhere past halfway. The 37 keys only go down from where you think middle C is.',
    specs: [['Keys', '37, full size'], ['Voices', '1, or 2 in duo mode'], ['Oscillators', '2 plus sub'], ['Outputs', 'Mono 1/4"'], ['Weight', '9 lb']],
  },
  {
    category: 'synths', slug: 'fog-line', name: 'Fog Line', kind: 'String machine',
    price: 799, stock: 7,
    description: 'Strings, choir, organ, and one long chorus circuit to blur them together. Every key sounds at once if you want it to. Good for the part of the set where nobody should be able to tell when the chord changed.',
    specs: [['Keys', '49, full size'], ['Voices', 'Fully polyphonic'], ['Sections', 'Strings, choir, organ'], ['Outputs', 'Stereo 1/4"'], ['Weight', '13 lb']],
  },
  {
    category: 'synths', slug: 'detour', name: 'Detour', kind: 'Semi-modular synthesizer',
    price: 689, stock: 10, featured: true,
    description: 'Works without a single cable plugged in. Plug one in and the signal goes somewhere else. There are 32 patch points, and eight cables come in the box so you can get lost right away.',
    specs: [['Patch points', '32'], ['Voices', '1'], ['Oscillators', '2 analog'], ['In the box', '8 patch cables'], ['Weight', '4 lb']],
  },
  {
    category: 'synths', slug: 'rumble-strip', name: 'Rumble Strip', kind: 'Sub bass module',
    price: 279, stock: 15,
    description: 'A desktop box that makes one very low note extremely well. Run any keyboard or sequencer into it over MIDI. You will want real speakers for this, because laptop ones will not know it is on.',
    specs: [['Range', '20 Hz to 200 Hz'], ['Voices', '1'], ['Control', 'MIDI, CV and gate'], ['Outputs', 'Mono 1/4"'], ['Weight', '2 lb']],
  },

  // Drum machines
  {
    category: 'drum-machines', slug: 'pothole-8', name: 'Pothole-8', kind: 'Analog drum machine',
    price: 429, stock: 14,
    description: 'Eight analog voices and sixteen steps. The kick is deep enough to damage a rim. Every sound has its own level and decay knob, so you can fix the mix without stopping the pattern.',
    specs: [['Voices', '8 analog'], ['Steps', '16, chain up to 64'], ['Outputs', 'Main plus 8 individual'], ['Sync', 'MIDI, clock in and out'], ['Weight', '5 lb']],
  },
  {
    category: 'drum-machines', slug: 'crosswalk', name: 'Crosswalk', kind: 'Step sequencer',
    price: 389, stock: 11,
    description: 'No sounds of its own. It tells everything else when to go. Four tracks of sixteen big white steps, each track with its own length, so your patterns can drift apart and meet again later.',
    specs: [['Tracks', '4'], ['Steps', '16 per track, independent length'], ['Outputs', '4 CV and gate pairs, MIDI'], ['Memory', '128 patterns'], ['Weight', '3 lb']],
  },
  {
    category: 'drum-machines', slug: 'jackhammer', name: 'Jackhammer', kind: 'Pad sampler',
    price: 549, stock: 8, featured: true,
    description: 'Sixteen pads you can actually hit. Record from the line input, chop it across the pads, and start before 7 a.m. if your neighbors are the kind who can take it.',
    specs: [['Pads', '16, velocity sensitive'], ['Sample time', '20 minutes, stereo'], ['Storage', 'SD card'], ['Inputs', 'Stereo 1/4", built-in mic'], ['Weight', '4 lb']],
  },
  {
    category: 'drum-machines', slug: 'hailstorm', name: 'Hailstorm', kind: 'Pocket percussion synth',
    price: 159, stock: 22,
    description: 'Metallic, scattered, and small enough for a jacket pocket. Turn Density up and it stops being a hi-hat and starts being weather. Runs about ten hours on two AAs.',
    specs: [['Voices', '4 digital'], ['Steps', '16'], ['Power', '2 AA'], ['Outputs', '1/8" stereo'], ['Weight', '7 oz']],
  },

  // Pedals
  {
    category: 'pedals', slug: 'gutter', name: 'Gutter', kind: 'Fuzz pedal',
    price: 119, stock: 25, featured: true,
    description: 'Where the good tone ends up. Thick, splatty fuzz that cleans up when you roll the guitar volume back, or doesn\'t when you leave it alone. Works on synths too, and we\'d start there.',
    specs: [['Controls', 'Level, Sludge, Tone'], ['Bypass', 'True bypass'], ['Power', '9 V, 8 mA'], ['Circuit', 'Silicon']],
  },
  {
    category: 'pedals', slug: 'storm-drain', name: 'Storm Drain', kind: 'Reverb pedal',
    price: 189, stock: 17,
    description: 'The sound of something falling a long way down. Three sizes: pipe, tunnel, and reservoir. Hold the footswitch and whatever you just played keeps going until you let go.',
    specs: [['Modes', 'Pipe, Tunnel, Reservoir'], ['Controls', 'Depth, Decay, Mix'], ['Outputs', 'Stereo'], ['Power', '9 V, 120 mA']],
  },
  {
    category: 'pedals', slug: 'u-turn', name: 'U-Turn', kind: 'Reverse delay pedal',
    price: 179, stock: 13, featured: true,
    description: 'Plays back what you just did, backwards. Up to one second of it. Turn Mix all the way up and you will hear only the reversed signal, which makes simple parts sound planned.',
    specs: [['Delay time', '80 ms to 1 s'], ['Controls', 'Time, Repeats, Mix'], ['Tap tempo', 'Yes'], ['Power', '9 V, 90 mA']],
  },
  {
    category: 'pedals', slug: 'oil-slick', name: 'Oil Slick', kind: 'Phaser pedal',
    price: 139, stock: 19,
    description: 'A four-stage phaser that puts a rainbow on top of something dirty. Slow settings move under chords without drawing attention. Fast settings draw attention.',
    specs: [['Stages', '4'], ['Controls', 'Speed, Width, Swirl'], ['Bypass', 'True bypass'], ['Power', '9 V, 12 mA']],
  },
  {
    category: 'pedals', slug: 'speed-bump', name: 'Speed Bump', kind: 'Compressor pedal',
    price: 129, stock: 16,
    description: 'Slows down the loud parts. Gentle enough to leave on for the whole set, and the blend knob keeps your original attack in there so it never feels like playing into a pillow.',
    specs: [['Controls', 'Squash, Blend, Level'], ['Bypass', 'True bypass'], ['Power', '9 V, 10 mA'], ['Type', 'Optical']],
  },
  {
    category: 'pedals', slug: 'wiper', name: 'Wiper', kind: 'Tremolo pedal',
    price: 125, stock: 20,
    description: 'Back and forth, back and forth. Goes from a slow intermittent pulse to full downpour. There is a tap switch, so it can keep time better than the ones on your car.',
    specs: [['Waveforms', 'Sine, square'], ['Controls', 'Rate, Depth, Shape'], ['Tap tempo', 'Yes'], ['Power', '9 V, 15 mA']],
  },
  {
    category: 'pedals', slug: 'jaywalker', name: 'Jaywalker', kind: 'Looper pedal',
    price: 219, stock: 9,
    description: 'Start recording wherever you feel like it. Two switches, so stopping the loop doesn\'t need a tap dance, and five minutes of stereo time. Undo is there for when you come in on the wrong beat.',
    specs: [['Loop time', '5 minutes, stereo'], ['Switches', '2, record and stop'], ['Memory', '10 saved loops'], ['Power', '9 V, 150 mA']],
  },

  // Mixers & audio
  {
    category: 'mixers', slug: 'cloverleaf-12', name: 'Cloverleaf 12', kind: '12-channel mixer',
    price: 899, stock: 5,
    description: 'Twelve channels in, and several ways back out. Three-band EQ and two sends on every strip, and long faders that feel good to ride. From above the routing makes sense. From inside it, follow the signs.',
    specs: [['Channels', '12'], ['EQ', '3-band with sweepable mid'], ['Sends', '2 per channel'], ['Outputs', 'XLR and 1/4" main'], ['Weight', '17 lb']],
  },
  {
    category: 'mixers', slug: 'merge-4', name: 'Merge 4', kind: 'Compact mixer',
    price: 149, stock: 21,
    description: 'Four stereo inputs become one stereo output, and everybody lets each other in. Made for a table with a few synths and one pair of speakers.',
    specs: [['Channels', '4 stereo'], ['Outputs', 'Stereo 1/4", headphones'], ['Power', 'USB-C'], ['Weight', '1.5 lb']],
  },
  {
    category: 'mixers', slug: 'on-ramp', name: 'On-Ramp', kind: 'USB audio interface',
    price: 169, stock: 24,
    description: 'Gets sound into your computer and back out again. Two inputs that take a mic, a guitar, or a synth, plus a headphone knob big enough to find without looking.',
    specs: [['Inputs', '2 combo XLR and 1/4"'], ['Outputs', '2 balanced 1/4", headphones'], ['Resolution', '24-bit, 96 kHz'], ['Connection', 'USB-C, bus powered']],
  },
  {
    category: 'mixers', slug: 'tollbooth', name: 'Tollbooth', kind: 'Direct box',
    price: 89, stock: 30,
    description: 'Everything passes through here on the way to the PA. Turns an unbalanced synth output into something a 100-foot cable run can\'t ruin. Steel case, no batteries, nothing to update.',
    specs: [['Type', 'Passive'], ['Input', '1/4" with thru'], ['Output', 'XLR, balanced'], ['Switches', 'Ground lift, -15 dB pad']],
  },

  // Extras
  {
    category: 'extras', slug: 'curbside', name: 'Curbside', kind: 'Studio monitors, pair',
    price: 329, stock: 10,
    description: 'A pair of five-inch monitors that tell you the truth about your mix. The truth is usually that there is too much reverb. Sold as a pair because one is not stereo.',
    specs: [['Woofer', '5"'], ['Tweeter', '1" soft dome'], ['Power', '50 W each'], ['Inputs', 'XLR, 1/4", RCA']],
  },
  {
    category: 'extras', slug: 'quiet-zone', name: 'Quiet Zone', kind: 'Closed-back headphones',
    price: 159, stock: 26, featured: true,
    description: 'For working after everyone else has gone to bed. Closed back, replaceable pads, and a cable that unplugs at the cup instead of breaking there.',
    specs: [['Type', 'Closed back, over ear'], ['Impedance', '38 ohms'], ['Cable', '10 ft, detachable'], ['Weight', '9 oz']],
  },
  {
    category: 'extras', slug: 'barricade', name: 'Barricade', kind: 'Keyboard stand',
    price: 79, stock: 28,
    description: 'An X-stand that does not wobble, striped so nobody trips over it on a dark stage. Holds up to 130 pounds, which is every synth we sell stacked on top of each other, though please don\'t.',
    specs: [['Capacity', '130 lb'], ['Height', '26" to 38"'], ['Folded', '37" long'], ['Weight', '11 lb']],
  },
  {
    category: 'extras', slug: 'jumper-cables', name: 'Jumper Cables', kind: 'Patch cables, 6-pack',
    price: 24, stock: 60,
    description: 'Six patch cables in six colors, two feet each. You will need more than six. Everyone does.',
    specs: [['Connector', '1/8" mono'], ['Length', '2 ft'], ['Quantity', '6']],
  },
];

module.exports = { categories, products };
