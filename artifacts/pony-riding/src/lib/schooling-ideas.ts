export interface SchoolingIdea {
  id: string;
  title: string;
  focus: string;
  goals: string;
  exercises: string[];
}

export const schoolingIdeas: SchoolingIdea[] = [
  {
    id: "rhythm-relaxation",
    title: "Rhythm & Relaxation",
    focus: "Flatwork",
    goals:
      "Establish a steady, even rhythm in all three paces with a calm, swinging pony that is soft through the back.",
    exercises: [
      "Warm up in walk on a long rein for at least five minutes",
      "Ride large 20m circles in trot, counting the rhythm out loud",
      "Trot–walk–trot transitions every half circle to keep the pony listening",
      "Introduce canter on a 20m circle on both reins",
      "Finish with stretchy trot, allowing the pony to take the contact down and forward",
    ],
  },
  {
    id: "transitions-sharpness",
    title: "Transitions & Sharpness",
    focus: "Flatwork",
    goals:
      "Improve responsiveness to the aids so up and down transitions are prompt, balanced and uphill.",
    exercises: [
      "Walk–halt–walk transitions, aiming for a square, immediate halt",
      "Trot–walk transitions at every marker around the arena",
      "Walk–trot transitions every three or four strides",
      "Direct trot–halt transitions for the more established pony",
      "Canter–trot transitions on a circle, keeping the trot active",
    ],
  },
  {
    id: "suppleness-bending",
    title: "Suppleness & Bending",
    focus: "Suppleness",
    goals:
      "Make the pony equally supple on both reins and more even in the contact through bending work.",
    exercises: [
      "Serpentines of three loops in walk, then trot",
      "Spiral in and out on a circle, keeping the bend",
      "Leg-yield from the three-quarter line to the track in walk",
      "Shallow loops down the long side to introduce changes of bend",
      "Ride 10m circles in each corner of the arena",
    ],
  },
  {
    id: "pole-work",
    title: "Pole Work Foundations",
    focus: "Pole Work",
    goals:
      "Build strength, cadence and confidence using ground poles, encouraging the pony to lift through the back and step under.",
    exercises: [
      "Walk over a single pole, keeping a straight approach",
      "Trot a line of three to four evenly spaced poles",
      "Ride poles on a curve to encourage even bend",
      "Add a raised pole at one end for more lift",
      "Finish over a small grid of trot poles into a single cross-pole (if ready)",
    ],
  },
  {
    id: "first-jumping",
    title: "First Jumping Sessions",
    focus: "Jumping",
    goals:
      "Introduce or confirm confident, careful jumping over small fences in a steady rhythm.",
    exercises: [
      "Trot poles into a small cross-pole",
      "Jump a single upright from trot, then canter",
      "Ride a two-fence related distance, counting strides",
      "Practise turning to a fence off both reins",
      "Put together a small course of three to four fences",
    ],
  },
  {
    id: "hacking-confidence",
    title: "Hacking & Bravery",
    focus: "Hacking",
    goals:
      "Build a bold, sensible pony that hacks calmly past traffic, water and obstacles on the fell and bridleways.",
    exercises: [
      "Walk past a chosen 'spooky' object until relaxed",
      "Walk and trot transitions out on the bridleway",
      "Introduce small natural obstacles such as logs or ditches",
      "Practise standing still to open and close a gate",
      "Ride out in company, then alone, to build independence",
    ],
  },
  {
    id: "show-prep",
    title: "Show Ring Preparation",
    focus: "Showing",
    goals:
      "Rehearse the elements of a ridden show so the pony is calm and obedient in the ring.",
    exercises: [
      "Practise a square halt and immobility for several seconds",
      "Ride an individual show pattern: walk, trot and canter on both reins",
      "Work on a calm canter strike-off from walk or trot",
      "Trot up in hand on a straight line",
      "Rehearse standing in a line-up next to other ponies",
    ],
  },
  {
    id: "strength-fitness",
    title: "Strength & Fitness",
    focus: "Fitness",
    goals:
      "Gradually build the pony's topline and stamina with varied, low-impact work.",
    exercises: [
      "Hill work in walk, straight up and down gentle slopes",
      "Long, active walk sessions to build base fitness",
      "Rising trot in light seat over varied ground",
      "Frequent transitions to engage the hindquarters",
      "Stretchy walk and trot to cool down and lengthen the frame",
    ],
  },
  {
    id: "young-horse-acceptance",
    title: "Accepting the Rider & Aids",
    focus: "Young Horse",
    goals:
      "Build a young pony's confidence under saddle, establishing calmness, forward thinking and a basic acceptance of leg, seat and rein.",
    exercises: [
      "Mount and stand quietly for one to two minutes before moving off",
      "Walk a large, relaxed circle on each rein with minimal rein contact",
      "Introduce leg pressure — ask for forward, reward immediately",
      "Halt from a soft squeeze of the reins, pat and stand still for several seconds",
      "Finish with a long-rein walk on the outside track, ending on a positive note",
    ],
  },
  {
    id: "young-horse-contact",
    title: "Finding the Contact",
    focus: "Young Horse",
    goals:
      "Encourage a young horse to seek a soft, consistent contact by going forward into the hand rather than evading it.",
    exercises: [
      "Warm up in long-rein walk, allowing the neck to stretch out and down",
      "Pick up a gentle contact and follow the head movement in walk",
      "Trot large — allow the pony to find its own balance, resist fixing the reins",
      "Ride 20m circles, softening the inside rein briefly to encourage bend",
      "Reward any moment of softness or stretching into the contact with a loose rein",
    ],
  },
  {
    id: "young-horse-canter",
    title: "First Canter Work",
    focus: "Young Horse",
    goals:
      "Introduce or confirm a balanced, forward canter depart on both reins, keeping the pony calm and straight.",
    exercises: [
      "Establish a forward, bouncy trot on a 20m circle before asking",
      "Ask for canter in the corner off the outside leg — allow with the inside hand",
      "Canter just a few strides, then bring back to trot quietly with seat and leg",
      "Repeat on the stiffer rein, being patient with the strike-off",
      "Canter down the long side once the circle feels established",
    ],
  },
  {
    id: "young-horse-hacking-intro",
    title: "First Hacks & New Experiences",
    focus: "Young Horse",
    goals:
      "Introduce a young pony to the world outside the arena — building trust, calmness and a positive association with new environments.",
    exercises: [
      "Begin in the yard — walk past the wheelbarrow, hosepipe and other objects",
      "Hack out in company with a calm, experienced pony alongside",
      "Walk through a puddle or small stream, allowing the pony time to look",
      "Stand still near a road and let a car or tractor pass at a distance",
      "Return home on a loose rein to associate hacking with relaxation",
    ],
  },
  {
    id: "lateral-work-intro",
    title: "Introduction to Lateral Work",
    focus: "Lateral Work",
    goals:
      "Begin the building blocks of lateral work — turn on the forehand, leg-yield and early shoulder-fore — to improve suppleness and acceptance of the leg.",
    exercises: [
      "Turn on the forehand from halt: one step at a time, praising each step",
      "Leg-yield from the centre line to the track in walk on both reins",
      "Ride shoulder-fore in walk down the long side, keeping the rhythm",
      "Leg-yield in trot from the three-quarter line, keeping the hindquarters active",
      "Finish with a stretchy circle to reward and release",
    ],
  },
  {
    id: "collection-engagement",
    title: "Collection & Engagement",
    focus: "Progression",
    goals:
      "Begin developing a more collected, uphill way of going by engaging the hindquarters and lightening the forehand.",
    exercises: [
      "Transitions within the pace — working to medium and back in trot",
      "Ride a 10m circle in trot, feeling for more activity behind",
      "Walk–canter–walk transitions to build engagement and uphill balance",
      "Ride shallow leg-yield away from then back to the track in collected trot",
      "Finish with a few strides of medium trot across the diagonal as a reward",
    ],
  },
  {
    id: "counter-canter",
    title: "Counter Canter & Simple Changes",
    focus: "Progression",
    goals:
      "Develop balance and straightness through counter canter, progressing towards simple changes through walk.",
    exercises: [
      "Establish a good quality true canter before introducing counter canter",
      "Shallow loop on the long side, returning to the track in counter canter",
      "Ride the full short side in counter canter, keeping the horse straight",
      "Simple change through three to four steps of walk on the centre line",
      "Ride a figure of eight with a simple change at X — aim for smoothness over speed",
    ],
  },
  {
    id: "jumping-grids",
    title: "Grids & Related Distances",
    focus: "Jumping",
    goals:
      "Improve the horse's technique, athleticism and rideability over fences using grids and measured related distances.",
    exercises: [
      "Trot into a placing pole to a small cross-pole — work on the approach rhythm",
      "Build a bounce grid of two to three small fences, keeping the horse straight",
      "One non-jumping stride to an upright: count the stride in the air",
      "Ride a two-stride double, adjusting the canter to add or leave out a stride",
      "Finish with one confident, flowing round over a small course of four fences",
    ],
  },
  {
    id: "rider-position",
    title: "Rider Position & Independence",
    focus: "Rider",
    goals:
      "Help the rider develop a balanced, independent seat so the aids are clear and the horse can work freely underneath them.",
    exercises: [
      "Ride a full lap in walk with arms folded to check balance and security",
      "Rising trot without stirrups for one to two minutes — focus on following the motion",
      "Two-point position in canter for half a circle, keeping the upper body still",
      "Transitions without using the reins — seat and leg only for walk–trot",
      "Ride a test movement (e.g. 20m circle) and then self-assess: rhythm, bend, balance",
    ],
  },
];
