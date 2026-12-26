export interface GuideTip {
  heading: string;
  body: string;
}

export interface GuideSection {
  id: string;
  title: string;
  icon: string;
  intro: string;
  tips: GuideTip[];
}

export const guideSections: GuideSection[] = [
  {
    id: "turnout",
    title: "Fell Pony Turnout & Presentation",
    icon: "✦",
    intro:
      "Fell ponies are a native breed and must be shown as naturally as possible. Over-trimming or over-grooming is penalised — the judge expects to see a clean, healthy pony in traditional breed presentation.",
    tips: [
      {
        heading: "Mane",
        body: "Leave the mane long and free-flowing — never pulled or hogged. Brush out thoroughly the night before and the morning of the show. For ridden classes a tidy plait or braid at the forelock is acceptable but the rest should remain natural. Remove any tangles or bedding carefully with fingers and conditioner rather than a hard brush.",
      },
      {
        heading: "Tail",
        body: "The tail should be full, long and natural. Never bang or pull a fell pony's tail. Wash 24–48 hours before the show, brush out gently, and protect overnight with a tail bandage and bag. On show day remove the bandage, brush out once more and leave it to settle naturally.",
      },
      {
        heading: "Coat",
        body: "Aim for a clean, healthy natural shine. A thorough groom the day before, followed by a stable rug to keep the coat flat overnight, is usually enough. Avoid heavy show sheen sprays — native judges notice artificial gloss. A tiny amount of coat shine on the quarters for ridden classes is acceptable.",
      },
      {
        heading: "Feather",
        body: "Fell ponies have fine, silky feather on the lower legs — this should be clean and brushed out. Wash the feather the day before, dry thoroughly (damp feather mats), and brush with a clean dandy brush on the morning. Never clip feather off a fell for a breed or in-hand class.",
      },
      {
        heading: "Feet",
        body: "Feet should be well trimmed and balanced. For in-hand and most ridden breed classes, going unshod is traditional and acceptable. If shod, the shoes must fit correctly with no risen clinches. Oil or paint the hooves for the ring — plain black hoof oil looks smart. Avoid products that leave a greasy residue on the ground.",
      },
      {
        heading: "Tack",
        body: "Use traditional, well-fitted tack that suits the breed. For ridden: a plain snaffle or Pelham, a dark saddle on a dark pony. Avoid over-decorated nosebands or coloured numnah visible below the saddle flap. For in-hand: a plain white or brown leather show halter or slip; a simple lead rein. All leather should be clean and well-conditioned.",
      },
      {
        heading: "Handler & Rider turnout",
        body: "Handlers should wear a collar and tie or smart stock, tweed jacket, jodhpurs and boots. Hair neatly tied back. Riders: a properly fitted riding hat, show jacket, shirt and tie or stock, light-coloured jodhpurs, short or long boots. Spurs are optional but must be worn correctly if used. Gloves give a smarter picture.",
      },
    ],
  },
  {
    id: "ringcraft",
    title: "Ringcraft",
    icon: "◈",
    intro:
      "How you move around the ring is as important as the pony you bring in. Good ringcraft keeps you in the judge's eye at the right moments and out of it when you don't want to be noticed.",
    tips: [
      {
        heading: "Use the whole arena",
        body: "Always ride or lead into the corners and use the full ring. A pony that cuts corners loses a length of trot the judge wanted to see. Track up properly and maintain a consistent rhythm all the way around.",
      },
      {
        heading: "Keep your spacing",
        body: "Aim for at least one full horse-length between yourself and the pony in front. Too close and your pony looks cramped; too far back and you look like you aren't paying attention. If you're being pushed too close, hold a circle and re-join the ride with space.",
      },
      {
        heading: "Know where the judge is",
        body: "Without staring, always know where the judge is standing. Position yourself so your pony is showing its best side as you pass. If the judge is in the centre, make sure your pony is moving well as you come down the long side in front of them.",
      },
      {
        heading: "Standing in the line",
        body: "Stand your pony up square and alert, head up, ears forward. In-hand: stand slightly to the side and in front of the pony's head so the judge can see the full picture. Don't stand directly in front blocking the view of the head and neck. Keep the lead rein loose but controlled.",
      },
      {
        heading: "The individual show",
        body: "Know your pattern before you go in and ride it accurately. Walk and trot away from the judge, then canter back past them on the correct rein. Keep transitions clean, go large, and make every pace count. A short, sharp, well-executed show is better than a long, wandering one.",
      },
      {
        heading: "When things go wrong",
        body: "If your pony breaks in a canter, quietly re-establish trot and carry on — don't fight for a big correction in the middle of the ring. If you pick up the wrong canter lead, come back smoothly and try again. Stay calm; if you look relaxed, the judge is more forgiving.",
      },
      {
        heading: "Reading the ring",
        body: "Watch what the steward and judge do between competitors. If the judge is writing notes when you trot past, they've already seen what they needed — stay consistent. If the judge looks up as you approach, that's your moment to give the very best picture you can.",
      },
    ],
  },
  {
    id: "training",
    title: "Training for the Ring",
    icon: "⬡",
    intro:
      "The ring is not the place to train your pony — that happens at home. Build these habits into your regular schooling and the show ring becomes a familiar routine, not a stressful event.",
    tips: [
      {
        heading: "Standing square",
        body: "Practise standing square every single day — at the gate, after a schooling session, at the mounting block. Ask for a square halt, reward immediately, and walk away. Do it for 30 seconds at a time before building up. A pony that stands square calmly in the line wins marks before the individual show has even started.",
      },
      {
        heading: "In-hand trot-up",
        body: "The in-hand trot-up is a straight, forward, active trot from and back to the judge. Practise running alongside your pony in a straight line, keeping the lead rein just loose enough that the pony trots freely. Aim for the pony's head to be carried naturally, not pulled in or strung out. Practise both directions.",
      },
      {
        heading: "Canter transitions",
        body: "For ridden classes, clean canter transitions on both reins on demand are essential. Practise asking from trot in the corner so the pony is already bent slightly on the correct rein. Reward prompt, balanced transitions even if the canter itself isn't perfect yet. Gradually reduce the preparation needed.",
      },
      {
        heading: "Riding in company",
        body: "Ponies that have only ever schooled alone are often unsettled in a busy ring. Arrange hacks and schooling sessions with other horses, attend local clinics, and if possible hire a field with other ponies to practise trotting in a group. The goal is a pony that settles into a rhythm regardless of what is going on around them.",
      },
      {
        heading: "Simulated individual shows",
        body: "Set up cones or markers at home to represent a judge's position and practice your full individual show repeatedly. Film yourself so you can see what the judge sees. Time your show — most judges prefer two minutes or less. Practise until the whole thing is automatic so nerves don't affect your pattern.",
      },
      {
        heading: "Loading and travelling",
        body: "A pony that loads quickly and travels quietly arrives at the show relaxed. Make loading a non-event by practising it at home when there is no pressure. Walk the pony in and out of the trailer regularly, offer a haynet, and always finish on a positive note. A stressed journey undoes a week of preparation.",
      },
    ],
  },
  {
    id: "showday",
    title: "Show Day",
    icon: "◇",
    intro:
      "Show days are long and can go wrong in unexpected ways. Preparation the day before and a calm, organised morning are what separate a good result from a stressful day.",
    tips: [
      {
        heading: "The night before",
        body: "Groom thoroughly, wash the tail and feather, apply tail bandage. Check the tack — stitching, girth straps, bit rings. Pack the lorry or trailer: haynet, water, buckets, feed, spare headcollar, grooming kit, show kit, your own bag. Lay out your show clothes. Check the schedule and ring number once more and set your alarm for at least an hour before you need to leave.",
      },
      {
        heading: "Arrive with time",
        body: "Aim to arrive with enough time to unbox, let the pony look around and settle, and still have 20–30 minutes of walking-in before your class. Rushing a pony straight from the lorry into the ring is one of the most common reasons for an unsettled performance. Find the ring, find the steward, check the running order.",
      },
      {
        heading: "Warming up",
        body: "Walk on a long rein first, then trot both reins, then ask for a couple of quiet canter transitions. The warm-up is about settling the pony in its body and mind, not schooling. Stop before the pony gets tired or hot. Spend the last few minutes walking quietly so the pony enters the ring calm and forward.",
      },
      {
        heading: "In the collecting ring",
        body: "Stay alert in the collecting ring — it can be busy. Keep your spacing, watch for ponies that are fresh or unsettled, and keep your pony walking forward. Avoid standing still for long periods as ponies tighten up. Listen for the steward calling your number.",
      },
      {
        heading: "After the class",
        body: "Win or lose, walk the pony down before putting it away. Offer water, check the legs, and if it's a hot day sponge the saddle patch and loins. Thank the steward. Make notes on your phone about what went well and what to work on — while it's fresh, not a week later.",
      },
      {
        heading: "Show day kit checklist",
        body: "Bridle + spare irons/leathers, saddle, girth + spare, show halter and lead rein, grooming kit (body brush, mane comb, hoof pick, hoof oil, brush), spare headcollar and rope, haynet, two water buckets, feed if a long day, first aid kit for pony and rider, schedule and entry numbers, your show clothes, phone charged.",
      },
    ],
  },
];
