export interface ShowingRoutine {
  id: string;
  title: string;
  category: string;
  summary: string;
  steps: string[];
  judgeLooksFor: string[];
}

export const showingRoutines: ShowingRoutine[] = [
  {
    id: "mountain-moorland-ridden",
    title: "Mountain & Moorland Ridden",
    category: "Mountain & Moorland",
    summary:
      "The classic native ridden class for fell ponies. Ponies are shown in a group then give a short individual show, judged as a true riding pony of its breed.",
    steps: [
      "Walk and trot round the ring together as a group, keeping a clear gap to the pony in front.",
      "Pick up canter on the correct leg when the steward asks; show free forward movement on both reins.",
      "Come back to walk and line up as directed by the steward.",
      "Give your individual show: walk, working trot, canter on both reins, and a halt with rein-back if appropriate.",
      "Return to the line, then prepare for the judge to ride or assess conformation if the class calls for it.",
      "Final walk round and trot up before the final placing.",
    ],
    judgeLooksFor: [
      "True breed type and presence as a fell pony",
      "Free, ground-covering paces with natural rhythm",
      "Good manners, obedience and willingness",
      "A balanced, accurate individual show",
    ],
  },
  {
    id: "lead-rein",
    title: "Lead Rein",
    category: "Lead Rein",
    summary:
      "A first ridden class for the youngest riders. The pony is led throughout and judged on manners, safety and suitability as much as quality.",
    steps: [
      "Walk and trot round the ring on the lead rein, keeping the pony calm and balanced.",
      "Line up quietly when asked by the steward.",
      "Individual show: a simple walk and trot on both reins, finishing with a square halt and a smile.",
      "Stand still for the judge to look at the pony and rider.",
      "Return to the line and wait for the final placing.",
    ],
    judgeLooksFor: [
      "Impeccable, safe manners",
      "A happy, confident young rider",
      "A tidy, well-presented pony and turnout",
      "Calm, even paces on the lead",
    ],
  },
  {
    id: "first-ridden",
    title: "First Ridden",
    category: "Open",
    summary:
      "The step up from lead rein — the rider is now off the lead but the class is still aimed at producing safe, confident small riders on genuine ponies.",
    steps: [
      "Walk, trot and (if asked) canter round the ring as a group, off the lead.",
      "Line up as directed by the steward.",
      "Individual show: walk, trot and canter on both reins with a clear halt.",
      "Keep the show simple, accurate and within the rider's ability.",
      "Return to the line for the final placing.",
    ],
    judgeLooksFor: [
      "A safe, capable partnership",
      "Genuine, willing pony manners",
      "Correct, unhurried paces",
      "Accuracy and confidence in the show",
    ],
  },
  {
    id: "working-hunter",
    title: "Working Hunter Pony",
    category: "Working Hunter",
    summary:
      "A two-phase class: a course of rustic fences followed by a conformation and ride phase. Rewards a bold, careful jumper that is also a quality riding pony.",
    steps: [
      "Walk the course before the class and plan your lines and approaches.",
      "Jump the course in a steady, even rhythm, aiming for smooth, balanced turns.",
      "Aim for clear, careful jumping rather than speed.",
      "After jumping, present the pony for the conformation and ride phase as directed.",
      "Give a short flat show if requested, then trot up in hand for the judge.",
    ],
    judgeLooksFor: [
      "A safe, careful and bold jump",
      "Rhythm and balance between fences",
      "Good hunting type and conformation",
      "Manners and rideability on the flat",
    ],
  },
  {
    id: "in-hand",
    title: "In-Hand / Showing In Hand",
    category: "In Hand",
    summary:
      "The pony is shown from the ground without a rider, judged purely on type, conformation, movement and presence.",
    steps: [
      "Walk round the ring in hand as a group, showing the pony off to its best.",
      "Stand the pony up correctly for the judge — four-square, head up and alert.",
      "Individual show: walk away from the judge in a straight line, then trot back past them.",
      "Trot up showing active, straight movement so the judge can assess the paces.",
      "Return to the line and stand the pony up again for the final assessment.",
    ],
    judgeLooksFor: [
      "Correct breed type and conformation",
      "Straight, true and active movement",
      "Presence and a good outline when stood up",
      "Polished handling and presentation",
    ],
  },
  {
    id: "ridden-hack-show",
    title: "Ridden Show Pony / Hack",
    category: "Hack",
    summary:
      "An elegant ridden class emphasising quality, manners and a smooth, refined way of going for the more polished ridden pony.",
    steps: [
      "Walk, trot and canter as a group on both reins, showing a soft, consistent contact.",
      "Line up quietly when asked.",
      "Individual show: flowing walk, trot and canter with accurate transitions and a balanced halt.",
      "Show smooth changes of rein and obedient, quiet aids.",
      "Return to the line for conformation assessment and the final placing.",
    ],
    judgeLooksFor: [
      "Elegance, quality and presence",
      "Smooth, accurate transitions",
      "Light, consistent contact and manners",
      "An overall picture of a pleasurable ride",
    ],
  },
];
