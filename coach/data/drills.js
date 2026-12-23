/*
 * Coach — drill library
 * --------------------------------
 * Everything the site shows comes from this file. It is a plain script that
 * defines a global (window.COACH_DATA) so the site works when index.html is
 * opened straight from disk (file://) with no server.
 *
 * To add a sport:  add an entry to `sports` (id, name, emoji, aliases, categories, drills).
 * To add a drill:  push an object into that sport's `drills` array. Fields:
 *   id          unique string (e.g. "bb-mikan")
 *   name        drill name
 *   category    one of the sport's `categories`
 *   ages        [minAge, maxAge]  (use 99 for "and up")
 *   difficulty  "Beginner" | "Intermediate" | "Advanced"
 *   equipment   list of items shown on the card
 *   equip       "none" | "household" | "gear"   (drives the equipment filter)
 *   space       any of "indoor", "backyard", "driveway"
 *   minutes     typical time for the drill
 *   reps        reps / sets / time guidance
 *   steps       step-by-step instructions
 *   tips        coaching tips
 *   mistakes    common mistakes to watch for
 *   safety      safety note
 *   progress    how to make it harder
 *
 * Optional sport field: `notice` (a safety banner shown above that sport's drills).
 */
(function () {
  var AGE_GROUPS = [
    { id: "5-7",   label: "Ages 5–7",   min: 5,  max: 7 },
    { id: "8-10",  label: "Ages 8–10",  min: 8,  max: 10 },
    { id: "11-13", label: "Ages 11–13", min: 11, max: 13 },
    { id: "14-18", label: "Ages 14–18", min: 14, max: 18 },
    { id: "adult", label: "Adult (19+)", min: 19, max: 99 }
  ];

  /* ---------- Shared warm-ups and cool-downs (used by the practice builder) ---------- */
  var warmups = [
    {
      id: "wu-dynamic", name: "Dynamic Warm-Up Circuit", category: "Warm-Up", ages: [5, 99],
      difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["indoor", "backyard", "driveway"],
      minutes: 4, reps: "30 seconds each, 1 round",
      steps: ["Jumping jacks for 30 seconds.", "Arm circles forward then backward (15 each way).", "Leg swings front-to-back, 10 per leg (hold a wall or chair).", "Walking knee hugs, 10 total.", "High knees in place for 20 seconds.", "Butt kicks in place for 20 seconds."],
      tips: ["Start easy and build speed — this should raise your heart rate, not exhaust you."],
      mistakes: ["Static (long, held) stretching before practice instead of moving warm-ups."],
      safety: "Clear a space at least an arm's length around you.",
      progress: "Add lateral shuffles and skips for an extra 60 seconds."
    },
    {
      id: "wu-jog-skip", name: "Jog, Skip & Shuffle", category: "Warm-Up", ages: [5, 99],
      difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["backyard", "driveway"],
      minutes: 4, reps: "2 lengths of each movement",
      steps: ["Mark two spots 10–15 steps apart.", "Easy jog there and back.", "Skip there and back, swinging opposite arm and knee.", "Side shuffle there and back without crossing your feet.", "Backpedal there and back, staying on the balls of your feet."],
      tips: ["Stay tall, eyes up, and land softly."],
      mistakes: ["Clicking heels together on shuffles; leaning back on the backpedal."],
      safety: "Check the ground for holes, toys, or slippery spots first.",
      progress: "Add carioca (grapevine) and a 75% build-up sprint."
    },
    {
      id: "wu-animal", name: "Animal Walks", category: "Warm-Up", ages: [5, 10],
      difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["indoor", "backyard"],
      minutes: 4, reps: "2 lengths each",
      steps: ["Bear crawl (hands and feet, knees off floor) forward.", "Crab walk (belly up) forward.", "Frog jumps — squat low and hop forward.", "Inchworm — walk hands out to a plank, then walk feet up to hands."],
      tips: ["Keep it playful — call out animals and let kids pick the next one."],
      mistakes: ["Letting hips sag in bear crawl or crab walk."],
      safety: "Use a carpet, rug, or grass so wrists and knees are comfortable.",
      progress: "Race a sibling or parent, or go backward."
    }
  ];

  var cooldowns = [
    {
      id: "cd-stretch", name: "Cool-Down Stretch", category: "Cool-Down", ages: [5, 99],
      difficulty: "Beginner", equipment: ["Towel or mat (optional)"], equip: "household", space: ["indoor", "backyard"],
      minutes: 3, reps: "20–30 seconds per stretch",
      steps: ["Walk slowly for 30 seconds to bring your breathing down.", "Standing quad stretch, each leg (hold a wall).", "Seated hamstring reach toward toes.", "Cross-body shoulder stretch, each arm.", "Child's pose for 3 slow breaths."],
      tips: ["Breathe slowly — in through the nose, out through the mouth."],
      mistakes: ["Bouncing in stretches or pushing into pain."],
      safety: "Stretch to mild tension only — never sharp pain.",
      progress: "Hold each stretch a little longer and add a hip-flexor lunge stretch."
    },
    {
      id: "cd-breathe", name: "Breathe & Reflect", category: "Cool-Down", ages: [5, 99],
      difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["indoor", "backyard", "driveway"],
      minutes: 3, reps: "1 round",
      steps: ["Lie on your back, one hand on your belly.", "Breathe in for 4 counts, out for 6 counts, 5 times.", "Hug knees to chest and gently rock side to side.", "Name one thing that went well today and one thing to work on next time."],
      tips: ["Parents: ask the reflection question — it builds a growth mindset."],
      mistakes: ["Skipping the cool-down when practice runs long."],
      safety: "None — a calm finish helps recovery.",
      progress: "Keep a simple practice journal of the 'went well / work on' answers."
    }
  ];

  /* ---------- General athletic drills (shown for sports not in the library) ---------- */
  var general = {
    id: "general", name: "General Athletics", emoji: "⚡",
    categories: ["Agility", "Balance", "Core", "Conditioning"],
    drills: [
      {
        id: "gen-tape-ladder", name: "Tape Agility Ladder", category: "Agility", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Painter's tape or chalk"], equip: "household", space: ["indoor", "driveway"],
        minutes: 6, reps: "3 passes of each pattern",
        steps: ["Make a 'ladder' of 8–10 boxes about 15–18 inches apart with tape or chalk.", "Pattern 1: one foot in each box, quick steps.", "Pattern 2: two feet in each box (in-in).", "Pattern 3: lateral — step in-in, out-out moving sideways.", "Pattern 4: hopscotch — two feet in, one foot out each side."],
        tips: ["Stay on the balls of your feet and pump your arms.", "Accuracy first, speed second."],
        mistakes: ["Looking straight down the whole time; heavy, flat-footed steps."],
        safety: "Use tape on a non-slip surface; wear shoes or go barefoot, not socks on hard floors.",
        progress: "Time yourself, add a sprint out the end, or do patterns backwards."
      },
      {
        id: "gen-balance", name: "Single-Leg Balance Series", category: "Balance", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Pillow (optional)"], equip: "household", space: ["indoor"],
        minutes: 5, reps: "30 seconds per leg x 2",
        steps: ["Stand on one foot, other knee up at hip height.", "Hold 30 seconds, switch legs.", "Next round: close your eyes for 10–15 seconds.", "Next round: stand on a firm pillow or folded towel.", "Finish with 5 slow single-leg reaches to touch the floor in front of you."],
        tips: ["Pick a spot to stare at; squeeze your belly button in."],
        mistakes: ["Locking the standing knee; leaning the hip out to the side."],
        safety: "Stand near a wall or chair you can grab.",
        progress: "Toss and catch a tennis ball while balancing."
      },
      {
        id: "gen-core", name: "Core Circuit (Plank, Dead Bug, Side Plank)", category: "Core", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Towel or mat"], equip: "household", space: ["indoor", "backyard"],
        minutes: 6, reps: "2 rounds: 20–40 sec plank, 10 dead bugs/side, 15–30 sec side plank/side",
        steps: ["Front plank on forearms — straight line from head to heels.", "Dead bug: on back, arms up, knees at 90°. Lower opposite arm and leg slowly, return, switch.", "Side plank on forearm, hips lifted; repeat on the other side.", "Rest 30 seconds and repeat."],
        tips: ["Quality over time — stop the hold when form breaks."],
        mistakes: ["Hips sagging or piking in plank; low back arching in dead bug."],
        safety: "Younger kids (5–7) can do bear holds and dead bugs instead of long planks.",
        progress: "Add plank shoulder taps or side-plank leg lifts."
      },
      {
        id: "gen-jump-rope", name: "Jump Rope Basics", category: "Conditioning", ages: [6, 99],
        difficulty: "Beginner", equipment: ["Jump rope (or imaginary rope)"], equip: "household", space: ["driveway", "backyard"],
        minutes: 5, reps: "5 x 30 seconds on / 30 seconds off",
        steps: ["Rope should reach your armpits when you stand on the middle.", "Elbows close to your sides; turn the rope with your wrists.", "Small bounces on the balls of your feet.", "Do 30 seconds on, 30 seconds rest.", "No rope? Do the same motion without one."],
        tips: ["Jump just high enough to clear the rope — about an inch."],
        mistakes: ["Big arm circles; landing on heels; jumping too high."],
        safety: "Jump on a forgiving surface (driveway mat, grass, or wood floor), not concrete for long sets.",
        progress: "Alternate feet, side-to-side, then try double-unders (ages 11+)."
      },
      {
        id: "gen-bear-crawl", name: "Bear Crawl Patterns", category: "Conditioning", ages: [5, 99],
        difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["indoor", "backyard"],
        minutes: 4, reps: "4 lengths of 10–15 feet",
        steps: ["Hands under shoulders, knees under hips, knees 1 inch off the floor.", "Crawl forward moving opposite hand and foot together.", "Crawl backward to the start.", "Crawl sideways both directions."],
        tips: ["Keep your back flat like a table."],
        mistakes: ["Hips high in the air; rushing and losing control."],
        safety: "Use carpet or grass to protect hands.",
        progress: "Balance a small towel or plastic cup on your back without dropping it."
      },
      {
        id: "gen-wall-sit", name: "Wall Sit & Squat Practice", category: "Conditioning", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Wall", "Chair"], equip: "household", space: ["indoor"],
        minutes: 5, reps: "10 chair squats + 20–45 sec wall sit, x 2",
        steps: ["Stand in front of a chair, feet shoulder-width.", "Sit back until you lightly touch the chair, then stand. Do 10.", "Back against a wall, slide down until knees are near 90°.", "Hold 20–45 seconds."],
        tips: ["Knees track over your toes; weight in your heels and mid-foot."],
        mistakes: ["Knees caving inward; holding your breath."],
        safety: "Stop if you feel knee pain (muscle burn is normal).",
        progress: "Add single-leg chair squats or a longer hold."
      },
      {
        id: "gen-reaction", name: "Tennis Ball Reaction Catches", category: "Agility", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Tennis ball", "Wall"], equip: "household", space: ["indoor", "driveway"],
        minutes: 5, reps: "3 x 20 catches",
        steps: ["Stand 4–6 feet from a solid wall.", "Underhand toss the ball off the wall and catch it with two hands.", "Switch to right hand only, then left hand only.", "Partner version: partner stands behind you and tosses past you; react and catch."],
        tips: ["Watch the ball into your hands."],
        mistakes: ["Stiff hands — let the hands 'give' as you catch."],
        safety: "Use a wall with no windows nearby and get permission first.",
        progress: "Move closer to the wall, or use a bumpy reaction ball."
      },
      {
        id: "gen-skater", name: "Skater Hops", category: "Balance", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Tape (optional)"], equip: "none", space: ["indoor", "backyard"],
        minutes: 4, reps: "3 x 10 each side",
        steps: ["Stand on your right foot.", "Hop sideways to land on your left foot, like a speed skater.", "Stick the landing for 1 second, then hop back.", "Use two tape lines 2–3 feet apart as targets."],
        tips: ["Land softly with a bent knee, hips back."],
        mistakes: ["Knee caving in on landing; hopping before you're balanced."],
        safety: "Start with short distances; younger kids can step instead of hop.",
        progress: "Wider hops, faster tempo, or hold 3 seconds on each landing."
      }
    ]
  };

  /* ============================== SPORTS ============================== */
  var sports = [];

  /* ---------------------------- BASKETBALL ---------------------------- */
  sports.push({
    id: "basketball", name: "Basketball", emoji: "🏀",
    aliases: ["hoops", "bball", "b-ball"],
    categories: ["Ball Handling", "Shooting Form", "Footwork", "Finishing", "Passing", "Conditioning"],
    drills: [
      {
        id: "bb-pound", name: "Stationary Pound Dribbles", category: "Ball Handling", ages: [5, 12],
        difficulty: "Beginner", equipment: ["Basketball"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 5, reps: "30 seconds per drill, each hand",
        steps: ["Get in an athletic stance: feet shoulder-width, knees bent, chest up.", "Pound the ball hard at knee height with your right hand for 30 seconds.", "Switch to your left hand.", "Then dribble low (ankle height) fast for 30 seconds each hand.", "Finish with crossovers in front of you: right to left and back for 30 seconds."],
        tips: ["Use your fingertips and finger pads, not your palm.", "Push the ball down hard — a hard dribble is a controlled dribble."],
        mistakes: ["Standing straight up; slapping the ball; staring at the ball."],
        safety: "Indoors, use a basement or garage with nothing breakable nearby.",
        progress: "Count fingers a parent holds up while you dribble to train eyes-up."
      },
      {
        id: "bb-wraps", name: "Around-the-World Ball Wraps", category: "Ball Handling", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Basketball (or any ball)"], equip: "gear", space: ["indoor", "driveway"],
        minutes: 4, reps: "10 wraps each direction at each level",
        steps: ["Hold the ball with both hands at your waist.", "Pass it around your waist hand-to-hand 10 times, then reverse.", "Move up to around your head (10 each way).", "Move down to around your knees, both together (10 each way).", "Finish with figure-8s through your legs (10 each way)."],
        tips: ["Snap the ball quickly with your fingertips.", "Try to keep your eyes forward."],
        mistakes: ["Rushing until the ball drops; bending at the waist instead of the knees."],
        safety: "Great indoor drill — no bouncing needed.",
        progress: "Time 30 seconds and try to beat your number of wraps."
      },
      {
        id: "bb-tennis-catch", name: "Tennis Ball Dribble-and-Catch", category: "Ball Handling", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Basketball", "Tennis ball"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 5, reps: "3 x 30 seconds each hand",
        steps: ["Dribble the basketball with your right hand.", "Hold a tennis ball in your left hand.", "Toss the tennis ball a little above head height and catch it while you keep dribbling.", "Do 30 seconds, then switch hands.", "Wall version: toss the tennis ball off a wall and catch it while dribbling."],
        tips: ["Keep the dribble at waist height or lower while your eyes track the tennis ball — that's the point: dribbling without looking."],
        mistakes: ["Stopping the dribble to catch; tossing too high at first."],
        safety: "Keep the area clear — the tennis ball will roll.",
        progress: "Partner tosses the tennis ball to you from different angles; or bounce-pass the tennis ball back."
      },
      {
        id: "bb-two-ball", name: "Two-Ball Dribbling", category: "Ball Handling", ages: [10, 99],
        difficulty: "Advanced", equipment: ["2 basketballs (or 1 basketball + 1 smaller ball)"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 6, reps: "30 seconds per pattern",
        steps: ["Hold one ball in each hand, athletic stance.", "Pattern 1: dribble both at the same time (together).", "Pattern 2: alternate — one up while the other is down.", "Pattern 3: one high, one low.", "Pattern 4: side-to-side 'windshield wipers' with both balls."],
        tips: ["Your weaker hand sets the pace — that's where the improvement happens.", "Stay low and keep eyes up."],
        mistakes: ["Letting the weak-hand dribble drift away from your body."],
        safety: "Use an open garage or driveway — balls will escape at first.",
        progress: "Walk forward and backward while dribbling two balls; add a tennis ball toss with a partner (ages 14+)."
      },
      {
        id: "bb-bed-shot", name: "Lying-Down Form Shooting", category: "Shooting Form", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Basketball (or soft ball)", "Bed, couch, or carpet"], equip: "household", space: ["indoor"],
        minutes: 4, reps: "25 shots",
        steps: ["Lie on your back on the floor or a bed.", "Hold the ball above your face with your shooting hand under it and fingers spread; guide hand on the side.", "Elbow points up to the ceiling (not out to the side).", "Shoot the ball straight up 2–4 feet, snapping your wrist and finishing with your fingers pointing up ('reach into the cookie jar').", "Catch it and repeat."],
        tips: ["Watch for backspin — a straight, spinning ball means good release.", "The guide hand should not push the ball."],
        mistakes: ["Thumb of guide hand flicking the ball; elbow flaring out."],
        safety: "Use a soft ball for young kids so a missed catch doesn't hurt.",
        progress: "Shoot higher while keeping it straight; then try with eyes closed to feel the release."
      },
      {
        id: "bb-beef", name: "Close-Range Form Shooting (B.E.E.F.)", category: "Shooting Form", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Basketball", "Hoop"], equip: "gear", space: ["driveway"],
        minutes: 8, reps: "5 makes from 5 spots close to the rim",
        steps: ["Start 3–4 feet from the hoop, directly in front.", "One-hand shot: Balance (feet set), Eyes (on the rim), Elbow (under the ball), Follow-through (hold the finish).", "Make 5, then take one step back or move to a new spot.", "Then add your guide hand and keep the same form."],
        tips: ["Hold your follow-through until the ball hits the rim or net.", "Lower hoops (8–9 ft) are great for ages 8–10."],
        mistakes: ["Moving back too soon — stay close until form is automatic."],
        safety: "Make sure the hoop base is stable and the driveway is away from traffic.",
        progress: "Add a 'catch, dip, shoot' rhythm; finish with free throws."
      },
      {
        id: "bb-mikan", name: "Mikan Drill", category: "Finishing", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Basketball", "Hoop"], equip: "gear", space: ["driveway"],
        minutes: 5, reps: "3 x 30 seconds (count makes)",
        steps: ["Stand on the right side of the hoop, just in front of the backboard.", "Shoot a right-hand layup off the backboard.", "Catch the ball as it comes through the net without letting it hit the ground.", "Step across to the left side and shoot a left-hand layup.", "Keep alternating sides continuously."],
        tips: ["Keep the ball high — catch it above your head and shoot from there.", "Jump off the opposite foot from your shooting hand."],
        mistakes: ["Bringing the ball down to your waist; going too far under the rim."],
        safety: "Stay off wet driveways; check the hoop for a stable base.",
        progress: "Reverse Mikan (reverse layups), then 'power Mikan' jumping off two feet."
      },
      {
        id: "bb-triple-threat", name: "Triple Threat & Jab Step Footwork", category: "Footwork", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Ball optional", "Tape for a pivot spot"], equip: "none", space: ["indoor", "driveway"],
        minutes: 5, reps: "10 reps of each move",
        steps: ["Put a tape 'X' on the floor; that's your pivot foot spot.", "Triple threat stance: ball on your hip, knees bent, ready to shoot, pass, or dribble.", "Jab step: quick 6-inch step forward with your non-pivot foot, then back to triple threat.", "Jab and go: jab then take a long step past the imaginary defender.", "Jab and shot: jab, then bring the foot back and rise into a shot motion.", "Front pivot and reverse pivot 10 times each without lifting your pivot foot."],
        tips: ["Sell the jab with your head and shoulders, not just your foot."],
        mistakes: ["Dragging or lifting the pivot foot (a travel)."],
        safety: "Use shoes on non-slippery floors.",
        progress: "Add a dribble finish after 'jab and go', and do both pivot feet."
      },
      {
        id: "bb-def-slides", name: "Defensive Slides on a Tape Line", category: "Conditioning", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Tape or chalk"], equip: "household", space: ["indoor", "driveway"],
        minutes: 4, reps: "4–6 x 20 seconds",
        steps: ["Put down a 10–15 foot tape line.", "Get low: feet wider than shoulders, hands active.", "Slide along the line without crossing your feet or letting them click together.", "At the end, drop-step and slide back.", "Rest 20 seconds between sets."],
        tips: ["Push off the trail foot; stay at the same height the whole way."],
        mistakes: ["Bouncing up and down; crossing feet."],
        safety: "Wear shoes with grip — socks on wood floors slip.",
        progress: "Parent points left/right and you react; add a closeout sprint."
      },
      {
        id: "bb-wall-pass", name: "Wall Passing", category: "Passing", ages: [5, 13],
        difficulty: "Beginner", equipment: ["Basketball", "Wall", "Tape for a target"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 5, reps: "20 chest passes, 20 bounce passes, 10 each hand one-hand push",
        steps: ["Tape a square target about chest height on a solid wall.", "Stand 6–10 feet away.", "Chest pass: step toward the wall, push with both hands, thumbs finish pointing down.", "Bounce pass: aim for the ground about two-thirds of the way to the wall.", "One-hand push pass with each hand."],
        tips: ["Step into every pass and catch with 'ready hands' (thumbs together)."],
        mistakes: ["Passing flat-footed; thumbs pointing up on follow-through."],
        safety: "Use a brick or concrete wall, away from windows and siding you could damage.",
        progress: "Move farther back, speed up, and alternate passes without stopping."
      }
    ]
  });

  /* ----------------------------- BASEBALL ----------------------------- */
  var PITCH_SAFETY = "Youth pitchers: follow age-based pitch count and rest guidelines such as MLB/USA Baseball Pitch Smart, avoid pitching on multiple teams at once, take time off from throwing each year, and stop immediately for arm pain. Mechanics drills like this are low-intensity, but they still count as throwing — keep reps modest.";

  sports.push({
    id: "baseball", name: "Baseball", emoji: "⚾",
    aliases: ["tee ball", "t-ball", "tball", "little league"],
    notice: "Pitching safety: young arms are still developing. Follow age-based pitch count and rest guidelines such as MLB/USA Baseball Pitch Smart, avoid year-round pitching, don't pitch for multiple teams at once, and stop for any arm pain. Keep at-home pitching drills low-intensity and low-rep.",
    categories: ["Hitting", "Pitching Mechanics", "Fielding", "Throwing"],
    drills: [
      {
        id: "base-mirror", name: "Dry Swings in a Mirror", category: "Hitting", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Bat (or foam bat)", "Mirror or window reflection"], equip: "gear", space: ["backyard", "indoor"],
        minutes: 5, reps: "3 sets of 10 slow swings, then 10 at game speed",
        steps: ["Stand sideways to a mirror so you can see yourself as the pitcher would — or face it to check your stance.", "Stance: feet a bit wider than shoulders, knees soft, hands near the back shoulder.", "Load: shift weight slightly back, hands go back a few inches.", "Stride: small, soft step toward the pitcher.", "Swing: back hip turns, hands stay inside the ball, bat stays level through the zone.", "Finish balanced with your belt buckle facing the pitcher."],
        tips: ["Go slow first. Check head stays still and eyes stay level.", "Freeze at contact position and check: back heel up, front leg firm, palm up/palm down."],
        mistakes: ["Head pulling off; over-striding; dropping the back shoulder."],
        safety: "Swing only where you have clear space all around — indoors, only with a foam bat or in a large room with a parent's OK.",
        progress: "Call out 'inside/outside/high/low' and adjust your swing path."
      },
      {
        id: "base-tee", name: "Tee Work: Three Locations", category: "Hitting", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Batting tee", "Bat", "Wiffle balls or a net"], equip: "gear", space: ["backyard"],
        minutes: 10, reps: "3 rounds of 8–10 swings",
        steps: ["Set the tee at belt height, even with your front hip, and hit 10 line drives.", "Inside pitch: move the tee forward and closer to you; hit 10 to your pull side.", "Outside pitch: move the tee back toward the plate's middle and farther from you; hit 10 the other way.", "Aim for line drives back up the middle — not pop-ups or grounders."],
        tips: ["Pick a target in the net or yard for every swing.", "Look at a specific spot on the ball (the back inside half)."],
        mistakes: ["Swinging up at the ball; tee at the wrong height; rushing between swings."],
        safety: "Use wiffle or limited-flight balls in yards; check nobody is near the swing path or ball flight.",
        progress: "High-tee and low-tee rounds; 'two-tee drill' (second tee in front) to train a level path (ages 11+)."
      },
      {
        id: "base-soft-toss", name: "Soft Toss into a Net or Fence", category: "Hitting", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Bat", "Wiffle balls or tennis balls", "Net or fence", "Partner"], equip: "gear", space: ["backyard"],
        minutes: 8, reps: "3 x 10 swings",
        steps: ["Hitter faces the net in a normal stance.", "Tosser kneels at a 45° angle in front of the hitter, safely off to the side (behind a screen if you have one).", "Toss the ball underhand into the hitting zone, out in front of the front hip.", "Hitter drives the ball into the net.", "Tosser waits until the hitter resets before the next toss."],
        tips: ["Toss to the same spot every time so the hitter can work on rhythm."],
        mistakes: ["Tossing too hard or into the hitter; hitter lunging at the ball."],
        safety: "Tosser must be at an angle, never directly in front; use soft balls with young kids.",
        progress: "Mix high/low tosses and call the location late."
      },
      {
        id: "base-towel", name: "Towel Drill (Pitching)", category: "Pitching Mechanics", ages: [9, 99],
        difficulty: "Intermediate", equipment: ["Hand towel", "Partner or a chair as target"], equip: "household", space: ["indoor", "backyard"],
        minutes: 6, reps: "2–3 sets of 10",
        steps: ["Hold a hand towel by the end like a baseball grip (fingers on top, about 4–6 inches of towel hanging).", "Partner stands (or a chair sits) about one stride-length plus an arm's length in front of your landing spot.", "Go through your full pitching motion from the stretch.", "Try to snap the towel down and hit the partner's glove (held at knee height) or the chair seat.", "Finish with your back leg coming through and your chest over your front knee."],
        tips: ["Reaching the target comes from good extension and stride, not from bending over at the end."],
        mistakes: ["Throwing with just the arm; short stride; flying open early with the front shoulder."],
        safety: PITCH_SAFETY,
        progress: "Do it from the windup; film from the side to check stride direction."
      },
      {
        id: "base-balance-point", name: "Balance-Point Drill", category: "Pitching Mechanics", ages: [8, 99],
        difficulty: "Beginner", equipment: ["None (glove and ball optional)"], equip: "none", space: ["indoor", "backyard"],
        minutes: 5, reps: "10 holds of 3 seconds, then 10 slow motion pitches",
        steps: ["Stand sideways like you're on the mound.", "Lift your front knee to about belt height, hands together near your chest.", "Hold the balance point for 3 seconds — head over your back foot.", "Then slowly stride toward the target and break your hands.", "Finish the throwing motion slowly (no ball, or a soft toss)."],
        tips: ["Think 'tall and balanced' — no leaning back or toward home plate at the top."],
        mistakes: ["Swinging the leg instead of lifting it; rocking backward."],
        safety: PITCH_SAFETY,
        progress: "Close your eyes at the balance point; add a light toss to a parent at a short distance."
      },
      {
        id: "base-knee-throw", name: "One-Knee Throwing", category: "Throwing", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Glove", "Ball (or tennis ball)", "Partner"], equip: "gear", space: ["backyard"],
        minutes: 5, reps: "15–20 throws",
        steps: ["Partners kneel about 20–30 feet apart (closer for ages 5–7).", "Throwing-side knee is down; glove-side knee up, pointing at your partner.", "Point your glove at the target, then rotate your shoulders and throw.", "Finish with your throwing hand outside your opposite knee."],
        tips: ["Ball on top, fingers on top — 'show the ball to the outfield' as the arm goes back.", "Elbow at or a bit above shoulder height."],
        mistakes: ["Pushing the ball like a dart; elbow below the shoulder."],
        safety: "Use tennis balls or soft balls for kids still learning to catch.",
        progress: "Stand up and add a step-behind footwork; increase distance slowly."
      },
      {
        id: "base-wall-ball", name: "Wall Ball Grounders", category: "Fielding", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Glove", "Tennis ball or rubber ball", "Wall or pitchback"], equip: "gear", space: ["driveway", "backyard"],
        minutes: 8, reps: "3 x 15 grounders",
        steps: ["Stand 10–15 feet from a solid wall in a wide fielding stance.", "Throw the tennis ball against the bottom of the wall so it rolls back as a grounder.", "Field it out in front: glove down, butt down, eyes on the ball, two hands.", "Bring it to your belly, then come up and throw it again.", "Mix in grounders to your left and right; shuffle to get in front."],
        tips: ["Field the ball out in front of your face, with the glove open to the ball."],
        mistakes: ["Stabbing at the ball; legs straight; turning your head away."],
        safety: "Ask permission first and avoid windows and siding.",
        progress: "Backhand and forehand grounders; throw harder for quicker hops; bare-hand only to build soft hands."
      },
      {
        id: "base-soft-hands", name: "Soft Hands (Sock or Tennis Ball)", category: "Fielding", ages: [5, 10],
        difficulty: "Beginner", equipment: ["Rolled socks or tennis ball", "Partner"], equip: "household", space: ["indoor", "backyard"],
        minutes: 4, reps: "20 rolls",
        steps: ["Fielder kneels or gets in a low stance without a glove.", "Partner gently rolls a tennis ball or rolled-up socks to them.", "Fielder catches it with the bottom hand ('alligator mouth'), top hand closing on top.", "Pull hands to the belly button softly.", "Roll it back and repeat."],
        tips: ["Make it a game — 10 clean catches in a row."],
        mistakes: ["Slapping at the ball; keeping hands too close to the body."],
        safety: "Socks indoors keeps this totally safe.",
        progress: "Roll faster, to the sides, or add a short throw after the catch."
      },
      {
        id: "base-hip-sep", name: "Step-Behind Throwing Footwork", category: "Throwing", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Glove", "Ball", "Partner or net"], equip: "gear", space: ["backyard"],
        minutes: 6, reps: "15 throws",
        steps: ["Start square to your partner as if you just fielded a ball.", "Step your back foot behind your front foot, closing your hips sideways to the target.", "Stride with the front foot toward the target.", "Lead with the hips, then the shoulders follow, then the arm.", "Follow through and let the back leg come forward."],
        tips: ["Feet line up toward the target — that's where your throw goes."],
        mistakes: ["Stepping across the body; throwing before the hips turn."],
        safety: "Warm up with short throws first; increase distance gradually and stop for arm pain.",
        progress: "Add a crow-hop for outfield throws at longer distances."
      }
    ]
  });

  /* ----------------------------- SOFTBALL ----------------------------- */
  var SOFTBALL_PITCH_SAFETY = "Windmill pitching is still a repetitive throwing motion. Follow your league's pitching rules and rest guidance, build volume gradually, take regular days off, and stop for any shoulder, elbow, or back pain.";

  sports.push({
    id: "softball", name: "Softball", emoji: "🥎",
    aliases: ["fastpitch", "fast pitch", "slowpitch"],
    notice: "Pitching safety: windmill pitching is still a repetitive motion. Follow your league's pitching rules and rest guidance, build up gradually, take days off, and stop for any shoulder, elbow, or back pain.",
    categories: ["Hitting", "Pitching Mechanics", "Fielding", "Throwing"],
    drills: [
      {
        id: "sb-mirror", name: "Load & Stride Mirror Swings", category: "Hitting", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Bat (or foam bat)", "Mirror"], equip: "gear", space: ["backyard", "indoor"],
        minutes: 5, reps: "3 x 10 swings",
        steps: ["Set up facing a mirror in your stance: knuckles lined up, hands near the back shoulder.", "Load: shift weight into the back leg, hands move slightly back.", "Stride: soft, short step forward landing on the inside of the front foot.", "Swing: back hip fires, knob of the bat leads toward the ball, then the barrel comes through level.", "Finish: chest facing the pitcher, back foot on its toe."],
        tips: ["Freeze at the stride landing and check your hands are still back (that's 'separation')."],
        mistakes: ["Hands moving forward with the stride; head bobbing."],
        safety: "Clear swing space; foam bat or outdoors only.",
        progress: "Add a slap-hitting footwork set for lefty batters (ages 11+)."
      },
      {
        id: "sb-tee", name: "High-Low Tee Work", category: "Hitting", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Batting tee", "Bat", "Softballs or soft-training balls", "Net"], equip: "gear", space: ["backyard"],
        minutes: 10, reps: "3 rounds of 10",
        steps: ["Belt-high tee, middle of the plate: 10 line drives.", "Lower the tee to knee height: 10 swings, bending your knees (not dropping the bat head).", "Raise the tee to the top of the zone: 10 swings, staying on top of the ball.", "Pick a target in the net for each round."],
        tips: ["Adjust your legs for low pitches — stay athletic."],
        mistakes: ["Uppercutting; dropping the back shoulder on low pitches."],
        safety: "Make sure nobody is close to the swing or the net.",
        progress: "Inside/outside tee positions and 'call it' rounds."
      },
      {
        id: "sb-wrist-flip", name: "Windmill Wrist Flips", category: "Pitching Mechanics", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Softball or tennis ball", "Partner or wall"], equip: "household", space: ["backyard", "driveway"],
        minutes: 5, reps: "20 flips",
        steps: ["Stand facing your partner or a wall about 8–10 feet away.", "Hold the ball at your hip with the palm facing forward.", "Bring the arm back a little and 'flick' your wrist forward past your hip, releasing the ball.", "Your arm should brush the side of your leg (the 'brush').", "Finish with the elbow bent and hand up ('elbow up' finish)."],
        tips: ["The snap comes from a loose wrist — relax your hand."],
        mistakes: ["Stiff wrist; releasing too early so the ball goes high."],
        safety: SOFTBALL_PITCH_SAFETY,
        progress: "Move to the 'K' position drill and then full arm circles."
      },
      {
        id: "sb-k-drill", name: "K-Position Drill", category: "Pitching Mechanics", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Softball", "Partner or net"], equip: "gear", space: ["backyard"],
        minutes: 6, reps: "15 pitches",
        steps: ["Stand in your stride position (front foot forward, hips open), arm straight up above your head — your body makes a 'K' shape.", "From the top of the circle, bring your arm down the back half of the circle.", "Brush the hip and snap the wrist at release.", "Close your hips as you finish.", "Throw to a partner at a short distance."],
        tips: ["Keep the arm circle close to your body — like a wheel rolling past your ear and hip."],
        mistakes: ["Arm swinging out wide; hips staying open at release."],
        safety: SOFTBALL_PITCH_SAFETY,
        progress: "Add the stride from the pitching rubber, then full motion."
      },
      {
        id: "sb-wall-ball", name: "Wall Ball Fielding", category: "Fielding", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Glove", "Tennis ball", "Wall"], equip: "gear", space: ["driveway", "backyard"],
        minutes: 8, reps: "3 x 15",
        steps: ["Stand 10–15 feet from a wall.", "Throw the tennis ball low against the wall so it comes back on the ground.", "Get in front with a wide base, glove out in front, fingers down.", "Two hands to the belly, then throw again.", "Mix in short hops and balls to each side."],
        tips: ["Stay low through the catch — don't stand up early."],
        mistakes: ["Fielding between the feet instead of out in front."],
        safety: "Permission first; avoid windows.",
        progress: "Add a crow-hop or quick throw to a target after each field."
      },
      {
        id: "sb-drop-step", name: "Drop-Step Fly Balls", category: "Fielding", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Glove", "Tennis ball", "Partner"], equip: "gear", space: ["backyard"],
        minutes: 6, reps: "10 each direction",
        steps: ["Start in a ready stance facing your partner.", "Partner points left or right, then tosses the ball over that shoulder.", "Open up with a drop step on that side (the foot steps back, not across).", "Run to the spot, catch above your head with two hands if you can.", "Throw it back and reset."],
        tips: ["Run on the balls of your feet so your eyes don't bounce."],
        mistakes: ["Backpedaling for deep balls; stepping forward first."],
        safety: "Use tennis balls and a soft, open lawn.",
        progress: "Partner throws higher and farther; catch on the run."
      },
      {
        id: "sb-transfer", name: "Quick-Release Transfers", category: "Throwing", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Glove", "Ball"], equip: "gear", space: ["indoor", "backyard"],
        minutes: 4, reps: "3 x 20 seconds",
        steps: ["Hold the ball in your glove at chest height.", "Take it out with your throwing hand and find a four-seam grip, then put it back.", "Repeat as fast as you can for 20 seconds while keeping the grip correct.", "Partner version: short-distance quick throws back and forth."],
        tips: ["Meet the ball in the middle of your body — glove comes to the hand."],
        mistakes: ["Looking down at the ball every time; bad grips at speed."],
        safety: "No throwing indoors — just transfers.",
        progress: "Add footwork: transfer while doing a crow-hop or step-behind."
      },
      {
        id: "sb-short-hop", name: "Short-Hop Picks", category: "Fielding", ages: [11, 99],
        difficulty: "Advanced", equipment: ["Glove", "Tennis ball or softball", "Partner"], equip: "gear", space: ["backyard", "driveway"],
        minutes: 5, reps: "2 x 10 each side",
        steps: ["Kneel or sit facing your partner about 8–10 feet apart.", "Partner throws the ball to land just in front of your glove.", "Push the glove forward through the ball to pick it on the short hop.", "Do forehand, backhand, and straight on."],
        tips: ["Attack the hop — don't let the ball play you."],
        mistakes: ["Pulling the glove back; closing your eyes."],
        safety: "Use tennis balls until you're confident; wear eye protection if using real balls.",
        progress: "Stand in a fielding stance; partner throws harder."
      }
    ]
  });

  /* ------------------------------ SOCCER ------------------------------ */
  sports.push({
    id: "soccer", name: "Soccer", emoji: "⚽",
    aliases: ["futbol", "fútbol", "football (soccer)", "association football"],
    categories: ["Ball Control", "Dribbling", "Passing", "Shooting", "Agility"],
    drills: [
      {
        id: "soc-toe-taps", name: "Toe Taps (Tick-Tocks)", category: "Ball Control", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Soccer ball"], equip: "gear", space: ["indoor", "backyard", "driveway"],
        minutes: 4, reps: "4 x 30 seconds",
        steps: ["Ball in front of you, stand tall on the balls of your feet.", "Tap the top of the ball lightly with the sole of your right foot, then left foot.", "Keep alternating quickly, like running in place on top of the ball.", "Tick-tocks: pass the ball between the insides of your feet in a quick rhythm."],
        tips: ["Light touches — the ball should barely move."],
        mistakes: ["Stomping; leaning back."],
        safety: "Indoors, use a soft or futsal ball and clear away breakables.",
        progress: "Count touches in 30 seconds; do it while moving forward or in a circle."
      },
      {
        id: "soc-sole-rolls", name: "Sole Rolls & Pull-Backs", category: "Ball Control", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Soccer ball"], equip: "gear", space: ["indoor", "backyard", "driveway"],
        minutes: 5, reps: "10 each foot per move",
        steps: ["Roll the ball sideways across your body with the sole of your foot.", "Switch feet and roll it back.", "Pull-back: put your sole on top of the ball and drag it back toward you, then push it forward with your laces.", "V-move: pull back and push it out at an angle with the inside of the same foot."],
        tips: ["Keep the ball close — always within one step."],
        mistakes: ["Standing flat-footed; only using your strong foot."],
        safety: "Wear sneakers or go barefoot on carpet — not slippery socks.",
        progress: "Combine moves into a 4-move combo and do it faster."
      },
      {
        id: "soc-sock-slalom", name: "Sock-Cone Slalom Dribbling", category: "Dribbling", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Soccer ball", "6 socks, cups, or shoes as cones"], equip: "household", space: ["backyard", "driveway"],
        minutes: 6, reps: "6–8 runs",
        steps: ["Set 6 'cones' (rolled socks, plastic cups, or shoes) in a line, about 2–3 feet apart.", "Dribble in and out of the cones using the inside and outside of one foot.", "At the end, turn and come back using the other foot.", "Then do it using both feet."],
        tips: ["Small, frequent touches; look up between cones."],
        mistakes: ["Kicking the ball too far ahead; only using the strong foot."],
        safety: "Make sure the area is clear of tripping hazards.",
        progress: "Time your runs; space cones closer; add a finishing shot."
      },
      {
        id: "soc-turns", name: "Turns: Cruyff, Drag-Back & Inside Cut", category: "Dribbling", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Soccer ball", "2 markers (socks or shoes)"], equip: "household", space: ["backyard", "driveway"],
        minutes: 6, reps: "5 of each turn per foot",
        steps: ["Place two markers 10–15 yards apart.", "Dribble toward one marker and perform a turn before you reach it.", "Cruyff: fake a pass, then drag the ball behind your standing leg with the inside of your foot and go.", "Drag-back: sole on top, pull it back, spin, and go.", "Inside cut: chop the ball across your body with the inside of your foot.", "Accelerate out of each turn for 3 steps."],
        tips: ["Explode out of the turn — the burst is what beats a defender."],
        mistakes: ["Slowing down after the turn; losing the ball away from your body."],
        safety: "Wear grippy shoes on grass.",
        progress: "Parent acts as a defender and calls which turn to use."
      },
      {
        id: "soc-wall-pass", name: "Wall Passing (Inside of Foot)", category: "Passing", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Soccer ball", "Wall or rebounder"], equip: "gear", space: ["driveway", "backyard"],
        minutes: 6, reps: "3 x 20 passes (both feet)",
        steps: ["Stand 5–10 yards from a solid wall.", "Plant your non-kicking foot next to the ball, pointing at the wall.", "Lock your ankle, toes up, and strike the middle of the ball with the inside of your foot.", "Receive the rebound with the inside of the other foot, cushioning it.", "Alternate feet."],
        tips: ["Follow through toward the target with your passing foot."],
        mistakes: ["Toe-poking; floppy ankle; plant foot too far from the ball."],
        safety: "Use a wall without windows nearby and get permission.",
        progress: "One-touch passes, then two-touch with a turn in between."
      },
      {
        id: "soc-first-touch", name: "First-Touch Away from Pressure", category: "Passing", ages: [11, 99],
        difficulty: "Advanced", equipment: ["Soccer ball", "Wall", "2 socks as gates"], equip: "household", space: ["driveway", "backyard"],
        minutes: 6, reps: "20 reps",
        steps: ["Place two sock 'gates' at 45° behind you on each side.", "Pass firmly into the wall.", "Take your first touch across your body through one of the gates (open up your hips).", "Then pass back into the wall and alternate gates."],
        tips: ["Check your shoulder before the ball arrives — know where you're going."],
        mistakes: ["Stopping the ball dead; first touch going straight back to the wall."],
        safety: "Plenty of space behind you.",
        progress: "Parent calls 'left' or 'right' as the ball comes off the wall."
      },
      {
        id: "soc-juggling", name: "Juggling Ladder", category: "Ball Control", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Soccer ball"], equip: "gear", space: ["backyard", "driveway"],
        minutes: 6, reps: "Try to beat your record",
        steps: ["Start: drop the ball, let it bounce, kick it up with your laces, catch it. (Bounce juggling)", "Level 2: two touches with one bounce between.", "Level 3: alternate feet with no bounce.", "Level 4: thigh–foot–thigh–foot.", "Record your best number."],
        tips: ["Toes slightly up and ankle locked; small, soft kicks."],
        mistakes: ["Kicking with the toe; kicking too high."],
        safety: "Outdoors in an open space.",
        progress: "Weak foot only; add head touches (ages 11+, light and occasional)."
      },
      {
        id: "soc-shooting", name: "Laces Shooting at Targets", category: "Shooting", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Soccer ball", "Net, fence, or wall", "Tape or towels for targets"], equip: "gear", space: ["backyard"],
        minutes: 8, reps: "3 x 8 shots",
        steps: ["Hang towels or tape squares in the corners of a net or fence.", "Take a short angled approach (2–3 steps).", "Plant foot next to the ball, pointing at the target.", "Strike through the middle of the ball with your laces, toes pointed down.", "Land on your kicking foot as you follow through."],
        tips: ["Head and knee over the ball keeps shots low."],
        mistakes: ["Leaning back (ball goes over); toe-poking."],
        safety: "Make sure no one is behind or near the target.",
        progress: "Dribble in and shoot; use your weak foot; shoot first-time off a pass."
      },
      {
        id: "soc-ladder", name: "Tape Ladder Footwork", category: "Agility", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Painter's tape or chalk"], equip: "household", space: ["indoor", "driveway"],
        minutes: 5, reps: "2 passes of each pattern",
        steps: ["Tape or chalk a ladder with 8–10 boxes.", "One foot in each, then two feet in each.", "Lateral in-in-out-out.", "Icky shuffle: in-in-out, moving forward.", "Finish each pass with a 5-yard sprint."],
        tips: ["Quick, light feet; arms pumping."],
        mistakes: ["Heavy heel strikes; looking down the whole time."],
        safety: "Non-slip surface; good shoes.",
        progress: "Finish each pass with a ball touch or pass."
      }
    ]
  });

  /* ----------------------------- FOOTBALL ----------------------------- */
  sports.push({
    id: "football", name: "Football", emoji: "🏈",
    aliases: ["american football", "flag football", "tackle football", "gridiron"],
    categories: ["Throwing", "Catching", "Footwork", "Agility"],
    drills: [
      {
        id: "fb-knee-throw", name: "One-Knee Throwing", category: "Throwing", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Football (youth size for younger kids)", "Partner"], equip: "gear", space: ["backyard"],
        minutes: 5, reps: "15–20 throws",
        steps: ["Kneel on your throwing-side knee, facing your partner 8–15 yards away.", "Grip: fingers across the laces, a small gap between palm and ball.", "Bring the ball up to your ear with both hands.", "Rotate your shoulders and throw, finishing with your thumb pointing down and hand toward the opposite hip."],
        tips: ["Elbow at shoulder height; lead with the elbow."],
        mistakes: ["Sidearm 'pushing'; ball dropping below the shoulder."],
        safety: "Use the right ball size: smaller footballs for young kids make the grip and throw safer.",
        progress: "Standing throws with a step toward the target."
      },
      {
        id: "fb-target", name: "Pillow / Tire Target Throws", category: "Throwing", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Football", "Pillow, laundry basket, or hula hoop as a target"], equip: "household", space: ["backyard"],
        minutes: 8, reps: "3 rounds of 10",
        steps: ["Set a target (laundry basket, pillow on a chair, or hoop hung on a fence) at chest height 8–15 yards away.", "Start in a passing stance, ball at chest height.", "Take a 3-step drop: back step, crossover, plant.", "Step toward the target and throw.", "Score 1 point for hitting it, 3 for in the basket."],
        tips: ["Feet aim the ball — step at the target."],
        mistakes: ["Throwing off the back foot; looking at your feet on the drop."],
        safety: "Keep pets and people away from the target area.",
        progress: "Move the target farther back; throw on the run."
      },
      {
        id: "fb-hand-catch", name: "Tennis Ball Hands Drill", category: "Catching", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Tennis ball", "Wall or partner"], equip: "household", space: ["indoor", "driveway", "backyard"],
        minutes: 5, reps: "3 x 20 catches",
        steps: ["Above the chest: thumbs together, forming a diamond with your hands.", "Below the waist: pinkies together.", "Toss the tennis ball off the wall (or have a partner toss).", "Catch with your hands — not against your body — and 'look it in' until it's tucked away."],
        tips: ["Small ball = better focus. Catching tennis balls makes footballs feel easy."],
        mistakes: ["Catching with the body; turning your head away before the catch."],
        safety: "Wall: get permission and stay away from windows.",
        progress: "One-hand catches; partner throws from behind you so you react."
      },
      {
        id: "fb-over-shoulder", name: "Over-the-Shoulder Catches", category: "Catching", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Football", "Partner"], equip: "gear", space: ["backyard"],
        minutes: 6, reps: "8 each shoulder",
        steps: ["Receiver jogs straight away from the passer.", "Passer calls 'ball' and throws a soft lob over the receiver's shoulder.", "Receiver turns head, finds the ball, and catches with pinkies together, fingers up.", "Tuck the ball and jog back."],
        tips: ["Turn your head, not your shoulders — keep running in a straight line."],
        mistakes: ["Slowing down to wait for the ball; reaching too early."],
        safety: "Open yard only; watch for obstacles while running.",
        progress: "Full-speed fade routes; switch shoulders mid-route."
      },
      {
        id: "fb-stance-start", name: "Stance & Get-Off", category: "Footwork", ages: [8, 99],
        difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["backyard", "driveway"],
        minutes: 5, reps: "10 starts",
        steps: ["Two-point stance: feet staggered, weight on the front foot, slight bend.", "Partner says 'hut' (or claps).", "Explode forward for 5 yards with short, powerful steps.", "Then try from a three-point stance if you play line or running back."],
        tips: ["First step should be short and fast; stay low coming out."],
        mistakes: ["Standing straight up on the first step; false starts."],
        safety: "No contact or tackling at home — just the start.",
        progress: "Mix in random cadences ('hut… hut') to train focus."
      },
      {
        id: "fb-ladder", name: "Tape Ladder Quick Feet", category: "Footwork", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Tape or chalk"], equip: "household", space: ["indoor", "driveway"],
        minutes: 5, reps: "2 passes per pattern",
        steps: ["Make a tape ladder with 8–10 boxes.", "One foot in each box.", "Two feet in each box.", "Lateral shuffle (in-in-out-out).", "Finish with a 5-yard burst."],
        tips: ["Arms pump with your feet."],
        mistakes: ["Slow, heavy steps; looking down the whole time."],
        safety: "Use shoes on a non-slip surface.",
        progress: "Carry a football high and tight while you do it."
      },
      {
        id: "fb-l-drill", name: "L-Drill (3-Cone) with Socks", category: "Agility", ages: [11, 99],
        difficulty: "Advanced", equipment: ["3 markers (socks, shoes, cups)"], equip: "household", space: ["backyard"],
        minutes: 6, reps: "4–6 reps, full rest between",
        steps: ["Place 3 markers in an L shape, 5 yards apart.", "Sprint from marker 1 to marker 2, touch the ground, sprint back to 1.", "Sprint to 2, go around it to the inside of 3, circle 3.", "Come back around 2 and finish at 1."],
        tips: ["Stay low around corners; use short, choppy steps to change direction."],
        mistakes: ["Rounding turns too wide."],
        safety: "Grass or turf; rest fully between reps.",
        progress: "Time each rep and record your best."
      },
      {
        id: "fb-backpedal", name: "Backpedal & Break", category: "Agility", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["2 markers"], equip: "household", space: ["backyard"],
        minutes: 5, reps: "6–8 reps",
        steps: ["Start in a low defensive stance.", "Backpedal 5 yards with your shoulders over your toes.", "On a partner's point, plant and break forward or at 45°.", "Sprint 5 yards through the marker."],
        tips: ["Keep your weight forward when backpedaling — don't lean back."],
        mistakes: ["Standing up tall; false steps on the break."],
        safety: "Clear, even ground; backpedal on soft grass.",
        progress: "Add a ball catch at the end of the break."
      }
    ]
  });

  /* ------------------------------ TENNIS ------------------------------ */
  sports.push({
    id: "tennis", name: "Tennis", emoji: "🎾",
    aliases: ["lawn tennis"],
    categories: ["Racket Control", "Groundstrokes", "Serve", "Footwork"],
    drills: [
      {
        id: "ten-bounces", name: "Racket Ball Bounces", category: "Racket Control", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Racket", "Tennis ball"], equip: "gear", space: ["indoor", "driveway", "backyard"],
        minutes: 4, reps: "Try for 10, 20, then 50 in a row",
        steps: ["Hold the racket with a continental (handshake) grip.", "Bounce the ball up off the strings 1–2 feet high.", "Then bounce it down to the ground and up repeatedly.", "Alternate sides of the strings (flip the racket each time)."],
        tips: ["Soft hands — the racket gives a little as the ball lands."],
        mistakes: ["Gripping too tight; hitting too high."],
        safety: "Indoors: lower ceilings, low bounces only.",
        progress: "Walk while bouncing; edge bounces (ages 11+)."
      },
      {
        id: "ten-shadow", name: "Shadow Swings in a Mirror", category: "Groundstrokes", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Racket", "Mirror or window"], equip: "gear", space: ["indoor", "backyard"],
        minutes: 5, reps: "10 forehands + 10 backhands, slow then normal speed",
        steps: ["Ready position: feet shoulder-width, knees bent, racket in front.", "Unit turn: rotate shoulders and hips sideways as one piece.", "Swing low-to-high, contacting an imaginary ball in front of your front hip.", "Finish over the opposite shoulder.", "Recover to ready position."],
        tips: ["Turn first, then swing. Check your finish in the mirror."],
        mistakes: ["Arm-only swings; contact behind the body."],
        safety: "Make sure you have a racket's length of clear space all around.",
        progress: "Add a split step and side shuffle before each shadow swing."
      },
      {
        id: "ten-drop-feed", name: "Drop-Feed Forehands", category: "Groundstrokes", ages: [5, 13],
        difficulty: "Beginner", equipment: ["Racket", "Tennis balls", "Fence, wall, or open yard"], equip: "gear", space: ["backyard", "driveway"],
        minutes: 6, reps: "3 x 10",
        steps: ["Stand sideways with your racket back.", "Drop the ball out in front and to the side of your body.", "Let it bounce once and hit it on the way down at waist height.", "Swing low to high toward a fence or wall target."],
        tips: ["Drop the ball an arm-plus-racket length from your body."],
        mistakes: ["Dropping it too close; swinging before the bounce."],
        safety: "Hit away from windows and cars.",
        progress: "Backhand drop-feeds; parent tosses from the side."
      },
      {
        id: "ten-wall-rally", name: "Wall / Garage Door Rally", category: "Groundstrokes", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Racket", "Tennis ball", "Solid wall or backboard", "Tape for a 'net' line"], equip: "gear", space: ["driveway"],
        minutes: 8, reps: "3 rounds, count your best rally",
        steps: ["Tape a line on the wall about 3 feet high to act as the net.", "Stand 15–20 feet back.", "Hit forehands above the line and let the ball bounce once before hitting again.", "Then backhands only, then alternate."],
        tips: ["Recover to the middle after every hit; split step as the ball comes back."],
        mistakes: ["Hitting too hard so the ball comes back too fast to control."],
        safety: "Garage doors can dent — ask first, use a pressureless or low-compression ball, or use a brick wall.",
        progress: "Volleys at the wall from close range (ages 11+)."
      },
      {
        id: "ten-split-step", name: "Split-Step Reaction", category: "Footwork", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Partner", "Tennis ball (optional)"], equip: "household", space: ["indoor", "backyard"],
        minutes: 4, reps: "15 reactions",
        steps: ["Start in ready position.", "As your partner 'hits' (or claps), do a small hop and land on the balls of both feet, wider than shoulders.", "Partner points left or right.", "Push off and take 2–3 shuffle steps that way, shadow-swing, recover."],
        tips: ["Time the split step so you land as the ball would be struck."],
        mistakes: ["Big jumps; landing flat-footed."],
        safety: "Non-slip floor or grass.",
        progress: "Partner tosses a ball you have to catch after the split step."
      },
      {
        id: "ten-spider", name: "Spider Drill (Sock Markers)", category: "Footwork", ages: [11, 99],
        difficulty: "Advanced", equipment: ["5 socks or cups"], equip: "household", space: ["backyard", "driveway"],
        minutes: 5, reps: "3 reps, rest 60 sec",
        steps: ["Place one marker in the center and four in a fan shape around it, each about 10–12 feet away.", "From the center, run to the first marker, touch it, and return to the center.", "Repeat for each marker in order.", "Time the full set."],
        tips: ["Use shuffles and crossovers like on court; stay low when touching."],
        mistakes: ["Turning your back on the 'net'; standing up between markers."],
        safety: "Rest fully between reps; flat surface.",
        progress: "Carry your racket and shadow-swing at each marker."
      },
      {
        id: "ten-toss", name: "Service Toss Target", category: "Serve", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Tennis balls", "Racket or towel on the ground"], equip: "gear", space: ["backyard", "driveway"],
        minutes: 5, reps: "20 tosses",
        steps: ["Stand in your serve stance.", "Lay your racket on the ground in front of your front foot, slightly to the hitting side.", "Toss with a straight arm, releasing the ball around head height.", "Don't hit it — let it fall. It should land on the racket strings."],
        tips: ["Lift from the shoulder, not the wrist; hold your tossing arm up after release."],
        mistakes: ["Flicking the wrist; tossing behind your head."],
        safety: "Low-risk drill, any flat surface.",
        progress: "Add the trophy position and full service motion."
      },
      {
        id: "ten-towel-serve", name: "Towel Serve Motion", category: "Serve", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Hand towel"], equip: "household", space: ["indoor", "backyard"],
        minutes: 4, reps: "15 swings",
        steps: ["Hold a towel at one end like the racket handle.", "Go through your serve: toss arm up, trophy position, drop the towel behind your back.", "Swing up and through so the towel 'snaps' out in front, up high.", "A good snap means good racket-head speed and loose arm."],
        tips: ["Stay loose and let the arm whip up — the towel sound happens out in front."],
        mistakes: ["Muscling it; snap happening behind your head."],
        safety: "Clear space around you, including above.",
        progress: "Alternate towel serves with real serves to keep the feel."
      }
    ]
  });

  /* ---------------------------- VOLLEYBALL ---------------------------- */
  sports.push({
    id: "volleyball", name: "Volleyball", emoji: "🏐",
    aliases: ["beach volleyball", "vball"],
    categories: ["Passing", "Setting", "Serving", "Attacking", "Footwork"],
    drills: [
      {
        id: "vb-self-pass", name: "Self-Passing (Forearm Bumps)", category: "Passing", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Volleyball or beach ball"], equip: "gear", space: ["backyard", "indoor"],
        minutes: 5, reps: "Beat your record 3 times",
        steps: ["Make a platform: one hand on top of the other, thumbs together, arms straight.", "Toss the ball up and pass it off your forearms (not hands or wrists).", "Pass it straight up 2–4 feet and keep it going.", "Younger kids: catch after each pass."],
        tips: ["Legs do the work — bend and push up with your knees, don't swing your arms."],
        mistakes: ["Swinging arms high; contact on the hands."],
        safety: "Use a beach ball or soft volleyball for ages 5–7 and indoors.",
        progress: "Alternate a high pass and low pass; move around while passing."
      },
      {
        id: "vb-lying-set", name: "Lying-Down Setting", category: "Setting", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Volleyball or soft ball"], equip: "gear", space: ["indoor"],
        minutes: 4, reps: "30 sets",
        steps: ["Lie on your back on the floor.", "Hands above your forehead in a 'window' shape — thumbs and index fingers make a triangle.", "Set the ball straight up 1–2 feet using your fingertips.", "Catch it in the same shape and repeat."],
        tips: ["Ball should land in your fingers, not your palms."],
        mistakes: ["Slapping; ball spinning (that means uneven hands)."],
        safety: "Soft ball for young kids.",
        progress: "Set higher; continuous sets without catching."
      },
      {
        id: "vb-wall-set", name: "Wall Setting", category: "Setting", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Volleyball", "Wall", "Tape target"], equip: "gear", space: ["indoor", "driveway"],
        minutes: 5, reps: "3 x 25 sets",
        steps: ["Tape a target on the wall a few feet above your head.", "Stand 2–3 feet from the wall.", "Set the ball to the target continuously.", "Extend your arms and legs together on each set."],
        tips: ["Square your shoulders and hips to the target."],
        mistakes: ["Ball touching palms; only using arms (no legs)."],
        safety: "Choose a wall without pictures or windows.",
        progress: "Step farther back; alternate a set to yourself and a set to the wall."
      },
      {
        id: "vb-wall-pass", name: "Wall Forearm Passing", category: "Passing", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Volleyball", "Wall"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 5, reps: "3 x 20 passes",
        steps: ["Stand 6–8 feet from a wall in a low ready stance.", "Pass the ball to a spot about 8–10 feet high on the wall.", "Let it come back and pass again without catching.", "Keep your platform angled to the target."],
        tips: ["Move your feet to get your body behind the ball."],
        mistakes: ["Reaching instead of moving; bending elbows."],
        safety: "Clear space — balls will bounce wild at first.",
        progress: "Pass, then set, alternating."
      },
      {
        id: "vb-serve-target", name: "Serve to a Target", category: "Serving", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Volleyball", "Towel or laundry basket as target"], equip: "gear", space: ["backyard"],
        minutes: 6, reps: "3 rounds of 10",
        steps: ["Place a towel 15–30 feet away as the target (closer for younger players).", "Underhand serve (ages 8–10): hold the ball low, swing your arm like a pendulum, hit the ball out of your hand with the heel of your palm.", "Overhand float serve (11+): toss low and in front, hit the center with a firm, flat hand.", "Count how many land on or near the towel."],
        tips: ["A consistent toss is the secret to a consistent serve."],
        mistakes: ["Tossing too high or behind you."],
        safety: "Outdoors in an open space.",
        progress: "Move the target to different 'zones' and call them before you serve."
      },
      {
        id: "vb-arm-swing", name: "Arm Swing & Wall Downballs", category: "Attacking", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Volleyball", "Wall"], equip: "gear", space: ["driveway"],
        minutes: 6, reps: "3 x 10",
        steps: ["Stand 8–10 feet from a wall.", "Toss the ball above your hitting shoulder.", "Draw back like a bow-and-arrow: elbow high, hand by your ear.", "Snap your wrist over the top of the ball so it hits the ground, then the wall.", "Catch the rebound and repeat."],
        tips: ["Contact at the highest point you can reach, in front of your hitting shoulder."],
        mistakes: ["Dropped elbow; hitting with a flat hand and no wrist snap."],
        safety: "Warm up your shoulder first with arm circles.",
        progress: "Continuous wall spikes without catching."
      },
      {
        id: "vb-approach", name: "Approach Footwork on Tape Lines", category: "Footwork", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Tape or chalk"], equip: "household", space: ["indoor", "driveway"],
        minutes: 5, reps: "10 approaches",
        steps: ["Tape your footprints for a 3-step approach (right-handers: left–right–left; left-handers reverse).", "Step 1: small directional step.", "Step 2: big, fast step, arms swinging back.", "Step 3: close quickly, plant both feet, swing arms up, and jump straight up.", "Land softly on both feet."],
        tips: ["Get faster on each step: slow, faster, fastest."],
        mistakes: ["Broad jumping forward instead of up; arms not involved."],
        safety: "Low ceilings: do it without the jump. Land with bent knees.",
        progress: "4-step approach; add a self-toss and attack."
      },
      {
        id: "vb-ready-shuffle", name: "Ready-Position Shuffle Reaction", category: "Footwork", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Partner", "Rolled socks or soft ball"], equip: "household", space: ["indoor", "backyard"],
        minutes: 4, reps: "3 x 30 seconds",
        steps: ["Get in a low ready position: feet wide, knees bent, arms out in front.", "Partner points left, right, forward, or back.", "Shuffle 2–3 steps that way and return.", "Partner sometimes tosses rolled socks — catch with both hands in your platform position."],
        tips: ["Stay low the whole time — don't pop up."],
        mistakes: ["Crossing feet; standing straight up."],
        safety: "Clear the area of furniture.",
        progress: "Make the tosses less predictable."
      }
    ]
  });

  /* ------------------------------ HOCKEY ------------------------------ */
  sports.push({
    id: "hockey", name: "Hockey", emoji: "🏒",
    aliases: ["ice hockey", "roller hockey", "street hockey", "ball hockey"],
    categories: ["Stickhandling", "Shooting", "Passing", "Dryland Skating"],
    drills: [
      {
        id: "hk-stickhandle", name: "Wide & Narrow Stickhandling", category: "Stickhandling", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Hockey stick", "Golf ball, tennis ball, or ball-hockey ball"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 5, reps: "4 x 30 seconds",
        steps: ["Athletic stance, knees bent, top hand at the end of the stick.", "Narrow: quick side-to-side dribbles in front of you, ball moving only 6 inches.", "Wide: big side-to-side moves, as wide as your shoulders allow.", "Front-to-back: pull the ball toward you and push it out on your forehand side."],
        tips: ["Roll your top-hand wrist to cup the ball; keep the bottom hand loose."],
        mistakes: ["Standing straight; death grip with the bottom hand."],
        safety: "Indoors: use a smooth plastic surface or plywood in a basement, golf/ball only, no slap shots.",
        progress: "Do it with your eyes up, counting fingers held up by a parent."
      },
      {
        id: "hk-obstacle", name: "Obstacle Stickhandling Course", category: "Stickhandling", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Stick", "Ball or puck", "Shoes, cups, or water bottles as obstacles"], equip: "gear", space: ["driveway"],
        minutes: 6, reps: "6 runs",
        steps: ["Set 6 obstacles in a line or zig-zag on the driveway.", "Stickhandle around each one, keeping the ball close.", "Pull the ball around the outside with a toe drag where you can.", "Return using your backhand side."],
        tips: ["Head up between obstacles, quick peeks down."],
        mistakes: ["Pushing the ball too far ahead."],
        safety: "Stay well away from the street.",
        progress: "Narrow the gaps; add a shot at the end."
      },
      {
        id: "hk-toe-drag", name: "Toe Drags", category: "Stickhandling", ages: [11, 99],
        difficulty: "Advanced", equipment: ["Stick", "Ball or puck", "Shoe as a 'defender stick'"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 5, reps: "3 x 10 each direction",
        steps: ["Put a shoe in front of you as the defender.", "Carry the ball wide on your forehand.", "Turn the blade over so the toe cups the ball and pull it back across your body around the shoe.", "Finish by protecting the ball and moving forward."],
        tips: ["Roll your top wrist to flip the blade over the ball."],
        mistakes: ["Moving the ball too far from your body; slow drag."],
        safety: "Smooth surface; watch your feet.",
        progress: "Combine with a quick shot after the drag."
      },
      {
        id: "hk-floor-pass", name: "Floor Passing with a Parent", category: "Passing", ages: [5, 10],
        difficulty: "Beginner", equipment: ["Youth stick", "Soft ball or tennis ball", "Partner"], equip: "gear", space: ["indoor", "driveway"],
        minutes: 5, reps: "20 forehand passes, 10 backhand",
        steps: ["Partners stand 6–10 feet apart, sticks on the floor.", "Sweep the ball to your partner with your forehand — no slapping, just a smooth push.", "Receive by letting your stick 'give' back a little so the ball doesn't bounce off.", "Try a few backhand passes, then move farther apart."],
        tips: ["Point the stick blade at your partner when you finish the pass."],
        mistakes: ["Lifting the stick high on the backswing."],
        safety: "Soft ball only indoors; keep sticks below the waist.",
        progress: "Pass while walking side to side."
      },
      {
        id: "hk-wrist-shot", name: "Wrist Shot into a Net or Tarp", category: "Shooting", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Stick", "Pucks or balls", "Shooting pad or smooth board", "Net or tarp"], equip: "gear", space: ["driveway", "backyard"],
        minutes: 8, reps: "3 x 10 shots",
        steps: ["Puck starts at your back heel on the forehand side.", "Sweep it forward while shifting weight from back leg to front leg.", "Roll your wrists and snap the blade as it passes your front foot.", "Follow through pointing your stick at the target."],
        tips: ["Pick a corner every shot — 'aim small, miss small'."],
        mistakes: ["Lifting your head and losing the puck; no weight transfer."],
        safety: "Shoot into a backed net or tarp away from windows; no one stands near the target.",
        progress: "Snap shots, backhand shots, shots off a pass from a rebounder."
      },
      {
        id: "hk-wall-pass", name: "Passing Off a Rebounder or Wall", category: "Passing", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Stick", "Ball or puck", "Rebounder or wall with a board"], equip: "gear", space: ["driveway"],
        minutes: 6, reps: "3 x 20 passes",
        steps: ["Stand 10 feet from a rebounder or a kickboard against the wall.", "Forehand pass: sweep the puck, finish low pointing at the target.", "Receive: cushion the puck by letting the stick give back slightly.", "Alternate with backhand passes."],
        tips: ["Blade at a slight angle over the puck when receiving."],
        mistakes: ["Slapping at passes; stiff stick on receptions."],
        safety: "Don't pass hard into house siding or garage doors.",
        progress: "One-touch passes; pass while moving side to side."
      },
      {
        id: "hk-skater-bounds", name: "Lateral Skater Bounds", category: "Dryland Skating", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Tape or two markers"], equip: "household", space: ["backyard", "indoor"],
        minutes: 5, reps: "3 x 10 each side",
        steps: ["Stand on your right leg in a skating stance (knee bent, chest forward).", "Push off sideways to land on your left leg, mimicking a skating stride.", "Swing your arms side to side, like when skating.", "Hold each landing for 1 second."],
        tips: ["Full extension of the pushing leg, like a skating stride."],
        mistakes: ["Upright posture; landing with a stiff knee."],
        safety: "Soft surface; start with short bounds.",
        progress: "Wider bounds or continuous bounds without the hold."
      },
      {
        id: "hk-sock-slide", name: "Sock Slide Strides", category: "Dryland Skating", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Socks or a towel", "Smooth hard floor"], equip: "household", space: ["indoor"],
        minutes: 5, reps: "3 x 10 strides per leg",
        steps: ["Stand on a smooth floor; put a towel under one foot (or wear a sock on that foot).", "Bend into a skating stance on the standing leg.", "Push the towel foot out to the side and slightly back, fully extending, then pull it back in.", "Switch legs."],
        tips: ["Keep the standing knee bent the entire set."],
        mistakes: ["Standing up between pushes; knee caving in."],
        safety: "The standing foot should be in a shoe or barefoot so it doesn't slip.",
        progress: "Add a hold at full extension for 2 seconds."
      },
      {
        id: "hk-heads-up", name: "Heads-Up Stickhandling (Count the Fingers)", category: "Stickhandling", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Stick", "Ball", "Partner"], equip: "gear", space: ["driveway", "indoor"],
        minutes: 4, reps: "3 x 30 seconds",
        steps: ["Stickhandle side to side.", "Partner holds up fingers at random.", "Call out the number without stopping your stickhandling.", "Younger kids can call out colors on cards instead."],
        tips: ["Feel the ball through the stick; peek down only when needed."],
        mistakes: ["Stopping the hands when you look up."],
        safety: "Clear space; ball only, no pucks indoors.",
        progress: "Wide moves and toe drags while calling numbers."
      }
    ]
  });

  /* ------------------------------- GOLF ------------------------------- */
  sports.push({
    id: "golf", name: "Golf", emoji: "⛳",
    aliases: ["putting", "mini golf"],
    categories: ["Putting", "Chipping", "Full Swing", "Mobility"],
    drills: [
      {
        id: "golf-gate", name: "Putting Gate Drill", category: "Putting", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Putter", "Golf ball", "2 books, cans, or tees"], equip: "gear", space: ["indoor"],
        minutes: 6, reps: "3 x 10 putts",
        steps: ["On carpet, set two books just wider than your putter head (about an inch each side).", "Place the ball between them.", "Putt toward a target (a cup on its side or a coin) without touching the books.", "Keep your eyes over the ball and rock your shoulders like a pendulum."],
        tips: ["Keep your head still until the ball is gone."],
        mistakes: ["Flicking the wrists; decelerating through the ball."],
        safety: "Indoor-friendly: putting only.",
        progress: "Narrow the gate; move the target farther away."
      },
      {
        id: "golf-ladder", name: "Distance Ladder Putting", category: "Putting", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Putter", "Golf balls", "Tape"], equip: "gear", space: ["indoor"],
        minutes: 6, reps: "3 rounds",
        steps: ["Tape lines on the carpet at 3, 6, 9, and 12 feet.", "Putt one ball to stop just past each line, in order.", "If a ball goes short or too far past the next line, restart.", "Then go back down the ladder."],
        tips: ["Same rhythm every putt — change the size of the backstroke, not the speed."],
        mistakes: ["Hitting at the ball; jabbing short putts."],
        safety: "Indoor-friendly.",
        progress: "Do it with your eyes closed after setting up."
      },
      {
        id: "golf-mirror", name: "Mirror Setup & Posture", category: "Full Swing", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Club (or broom handle)", "Mirror"], equip: "household", space: ["indoor"],
        minutes: 4, reps: "10 setups",
        steps: ["Face a mirror, feet about shoulder-width.", "Grip: hands together, V's pointing toward your back shoulder.", "Bend from the hips, back straight, knees slightly flexed, arms hanging naturally.", "Turn sideways to the mirror and check: spine straight, weight in the middle of your feet.", "Step away and repeat."],
        tips: ["Take a photo of your best setup to compare."],
        mistakes: ["Rounded back; standing too close or too far from the ball."],
        safety: "No swinging indoors — setups only.",
        progress: "Add slow half-backswings with a broom handle in a large room."
      },
      {
        id: "golf-basket", name: "Chip into a Laundry Basket", category: "Chipping", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Wedge", "Foam or plastic practice balls", "Laundry basket"], equip: "gear", space: ["backyard"],
        minutes: 8, reps: "3 rounds of 10",
        steps: ["Set a laundry basket or bucket 10–20 feet away.", "Narrow stance, ball slightly back of center, weight a bit forward.", "Make a small pendulum stroke with firm wrists.", "Land the ball in the basket (or near it).", "Change distances each round."],
        tips: ["Let the loft of the club lift the ball — don't scoop."],
        mistakes: ["Wrists flipping at impact; weight falling back."],
        safety: "Use foam or plastic balls in the yard; clear the swing area.",
        progress: "Move the basket farther or partially behind a 'bunker' (a pillow)."
      },
      {
        id: "golf-toss-target", name: "Underhand Toss Distance Game", category: "Chipping", ages: [5, 10],
        difficulty: "Beginner", equipment: ["Tennis balls or socks", "3 towels or hoops as targets"], equip: "household", space: ["indoor", "backyard"],
        minutes: 5, reps: "3 rounds of 9 tosses",
        steps: ["Lay three towels at short, medium, and long distances (about 5, 10, and 15 feet).", "Stand sideways like a golfer, holding a ball in your trail hand.", "Swing your arm back and through low like a pendulum and toss the ball underhand so it lands and rolls onto a towel.", "Call the target before each toss: 'short', 'medium', or 'long'.", "Score 1 point for each ball that stops on the right towel."],
        tips: ["This builds 'feel' for distance — a bigger arm swing sends the ball farther, just like a chip."],
        mistakes: ["Flicking the wrist instead of swinging the arm smoothly."],
        safety: "Use soft balls or socks indoors.",
        progress: "Switch to a real chip with foam balls and a junior wedge."
      },
      {
        id: "golf-towel", name: "Towel-Under-Arms Connection Drill", category: "Full Swing", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Club", "Hand towel"], equip: "gear", space: ["backyard"],
        minutes: 5, reps: "15 half-swings",
        steps: ["Tuck a small towel across your chest under both armpits.", "Make half-swings (hip-high to hip-high) without letting the towel drop.", "This keeps the arms and body turning together.", "Hit foam balls if available."],
        tips: ["Turn your chest; let the arms go along for the ride."],
        mistakes: ["Arms swinging away from the body; swaying side to side."],
        safety: "Make sure nobody is within club distance.",
        progress: "Three-quarter swings while keeping the towel."
      },
      {
        id: "golf-feet-together", name: "Feet-Together Balance Swings", category: "Full Swing", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Club", "Foam balls (optional)"], equip: "gear", space: ["backyard"],
        minutes: 5, reps: "15 swings",
        steps: ["Set up with feet touching.", "Make smooth three-quarter swings.", "Hold your finish for 3 seconds — if you lose balance, slow down.", "Hit foam balls if available."],
        tips: ["Rhythm over power: a smooth '1-and-2' tempo."],
        mistakes: ["Swinging too hard and stepping out."],
        safety: "Outdoors with clear space.",
        progress: "Close your eyes on practice swings."
      },
      {
        id: "golf-pause", name: "Pause-at-the-Top Swings", category: "Full Swing", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Club"], equip: "gear", space: ["backyard"],
        minutes: 5, reps: "10 swings",
        steps: ["Make a full backswing.", "Pause at the top for 2 seconds.", "Start the downswing by shifting your weight to your front foot.", "Swing through to a balanced finish."],
        tips: ["Lower body starts the downswing, not the hands."],
        mistakes: ["Throwing the club from the top."],
        safety: "Open space only.",
        progress: "Do it with foam balls; film down the line."
      },
      {
        id: "golf-rotation", name: "Club-Across-Shoulders Rotation", category: "Mobility", ages: [11, 99],
        difficulty: "Beginner", equipment: ["Club or broom handle"], equip: "household", space: ["indoor", "backyard"],
        minutes: 4, reps: "2 x 10 turns each way",
        steps: ["Hold a club across your shoulders behind your neck.", "Get into golf posture.", "Rotate back so the club end points at the ball spot.", "Rotate through to face the target.", "Keep your head steady."],
        tips: ["Feel the stretch in your back and hips — smooth, not forced."],
        mistakes: ["Swaying instead of turning."],
        safety: "Go only as far as comfortable.",
        progress: "Add a hold at each end for 2 seconds."
      }
    ]
  });

  /* -------------------------- TRACK & RUNNING ------------------------- */
  sports.push({
    id: "track", name: "Track & Running", emoji: "🏃",
    aliases: ["running", "track", "track and field", "sprinting", "sprint", "jogging", "running/track"],
    categories: ["Sprint Mechanics", "Plyometrics", "Agility", "Running Form"],
    drills: [
      {
        id: "tr-a-march", name: "A-March & A-Skip", category: "Sprint Mechanics", ages: [5, 99],
        difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["backyard", "driveway"],
        minutes: 5, reps: "3 x 15 yards of each",
        steps: ["A-March: walk tall, lifting one knee to hip height with your toes pulled up.", "Arms swing opposite to legs, elbows at about 90°.", "Push the foot down under your hip.", "A-Skip: same motion with a skip rhythm."],
        tips: ["'Knee up, toe up, heel up' — and stay tall."],
        mistakes: ["Leaning back; floppy foot."],
        safety: "Flat, even ground.",
        progress: "B-skips (extend the leg out before pulling down) for ages 11+."
      },
      {
        id: "tr-arm-swing", name: "Seated Arm Swings", category: "Running Form", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Floor or mat"], equip: "none", space: ["indoor"],
        minutes: 3, reps: "3 x 20 seconds",
        steps: ["Sit on the floor with legs straight out in front.", "Elbows at 90°, hands relaxed.", "Swing your arms from 'hip pocket to chin'.", "Speed up until your hips start bouncing — that shows how arms drive the legs."],
        tips: ["Relax your shoulders and hands — no clenched fists."],
        mistakes: ["Arms crossing your body."],
        safety: "None.",
        progress: "Do it standing in front of a mirror."
      },
      {
        id: "tr-wall-drill", name: "Wall Drill (Acceleration Posture)", category: "Sprint Mechanics", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Wall"], equip: "household", space: ["indoor", "driveway"],
        minutes: 5, reps: "3 x 5 switches per leg",
        steps: ["Put your hands on a wall at shoulder height and lean in at about 45°, body straight.", "Lift one knee to hip height, toe up.", "On 'switch', quickly drive that foot down and bring the other knee up.", "Do singles, then doubles, then triples."],
        tips: ["Straight line from head to heel; push 'down and back' into the ground."],
        mistakes: ["Bending at the hips; heel touching on the down step."],
        safety: "Non-slip floor.",
        progress: "Continuous switches for 5 seconds."
      },
      {
        id: "tr-pogo", name: "Pogo Hops (Ankle Stiffness)", category: "Plyometrics", ages: [8, 99],
        difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["driveway", "backyard"],
        minutes: 3, reps: "3 x 15 hops",
        steps: ["Stand tall with feet hip-width apart.", "Hop quickly using mostly your ankles, knees only slightly bent.", "Land on the balls of your feet and bounce right back up.", "Think 'springy, quiet feet'."],
        tips: ["Minimal ground contact time."],
        mistakes: ["Big knee bends; landing on heels."],
        safety: "Grass or a forgiving surface; keep volume low and stop if shins hurt.",
        progress: "Forward-backward and side-to-side pogos; single-leg (ages 14+)."
      },
      {
        id: "tr-falling-start", name: "Falling Starts", category: "Sprint Mechanics", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["None"], equip: "none", space: ["backyard"],
        minutes: 6, reps: "6 x 10–15 yards, walk back recovery",
        steps: ["Stand tall with feet together.", "Lean forward from the ankles, body straight.", "When you are about to fall, drive one knee forward and sprint 10–15 yards.", "Walk back and rest fully."],
        tips: ["First steps are short and powerful; stay low then rise up gradually."],
        mistakes: ["Popping straight up; reaching with the feet."],
        safety: "Full recovery between sprints; grass or flat path.",
        progress: "Three-point starts and partner-cued reaction starts."
      },
      {
        id: "tr-ladder", name: "Tape Ladder Fast Feet", category: "Agility", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Tape or chalk"], equip: "household", space: ["indoor", "driveway"],
        minutes: 5, reps: "3 passes per pattern",
        steps: ["Mark a ladder of 8–10 boxes.", "One-foot-in runs.", "Two-feet-in runs.", "Lateral in-in-out-out.", "Sprint 5 yards after each pass."],
        tips: ["Arms match the feet."],
        mistakes: ["Heavy feet; looking down."],
        safety: "Non-slip surface.",
        progress: "Time it; add hops."
      },
      {
        id: "tr-high-knees", name: "High Knees & Butt Kicks", category: "Running Form", ages: [5, 99],
        difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["indoor", "backyard", "driveway"],
        minutes: 4, reps: "4 x 15 yards (or 20 sec in place)",
        steps: ["High knees: quickly drive knees to hip height while moving forward slowly.", "Butt kicks: quick heel-to-butt kicks with heels under your hips.", "Keep arms pumping the whole time."],
        tips: ["Quick and light — think 'hot ground'."],
        mistakes: ["Leaning back; slow rhythm."],
        safety: "Clear path.",
        progress: "Speed up for the last 5 yards."
      },
      {
        id: "tr-strides", name: "Relaxed Strides", category: "Running Form", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["None"], equip: "none", space: ["backyard"],
        minutes: 6, reps: "4–6 x 50–80 yards, walk back",
        steps: ["Start with an easy jog.", "Gradually build to about 80–90% of top speed over 50–80 yards.", "Hold good form: tall, relaxed shoulders, quick feet.", "Gradually slow down, then walk back."],
        tips: ["Smooth, not strained. Smile — it relaxes your face and shoulders."],
        mistakes: ["Straining; over-striding with heel strikes."],
        safety: "Do after a warm-up; flat ground; full walk-back recovery.",
        progress: "Add 1–2 more strides each week."
      }
    ]
  });

  /* ------------------------ SWIMMING (DRYLAND) ------------------------ */
  sports.push({
    id: "swimming", name: "Swimming (Dryland)", emoji: "🏊",
    aliases: ["swim", "swimming", "dryland", "swim team"],
    categories: ["Streamline", "Stroke Mechanics", "Core", "Mobility", "Breathing"],
    drills: [
      {
        id: "sw-streamline", name: "Wall Streamline Hold", category: "Streamline", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Wall"], equip: "household", space: ["indoor"],
        minutes: 4, reps: "3 x 20–30 seconds",
        steps: ["Stand with your back, head, and heels against a wall.", "Raise your arms overhead: one hand on top of the other, thumb wrapped.", "Squeeze your ears with your arms and press your arms toward the wall.", "Hold tall, stomach tight, ribs down."],
        tips: ["'Make yourself as skinny and long as a pencil.'"],
        mistakes: ["Arching the lower back; hands apart."],
        safety: "Should feel like a stretch, not pain.",
        progress: "Rise onto your toes while holding the streamline."
      },
      {
        id: "sw-superman", name: "Superman Holds & Flutter", category: "Core", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Towel or mat"], equip: "household", space: ["indoor"],
        minutes: 4, reps: "3 x 15–20 seconds",
        steps: ["Lie face down, arms stretched overhead in streamline.", "Lift arms, chest, and legs slightly off the floor.", "Hold, then add small, fast flutter kicks from the hips.", "Lower and rest."],
        tips: ["Kick from the hips with straight-ish legs and pointed toes."],
        mistakes: ["Bending knees a lot; straining the neck up."],
        safety: "Keep your gaze down to protect your neck.",
        progress: "Alternate arm 'strokes' while holding."
      },
      {
        id: "sw-bubbles", name: "Bowl Bubbles (Breath Control)", category: "Breathing", ages: [5, 10],
        difficulty: "Beginner", equipment: ["Bowl of water", "Towel"], equip: "household", space: ["indoor"],
        minutes: 3, reps: "10 breaths",
        steps: ["Fill a bowl with lukewarm water and set it on a table with a towel underneath.", "Take a breath in through your mouth.", "Put your mouth and nose in the water and blow bubbles out slowly through your nose and mouth for 3–5 seconds.", "Lift your face, breathe in, repeat.", "Practice turning your head to the side to breathe, like freestyle."],
        tips: ["Humming while blowing bubbles keeps the exhale steady."],
        mistakes: ["Holding your breath underwater instead of exhaling."],
        safety: "Always with an adult present. This drill is not a substitute for supervised swim lessons.",
        progress: "Count longer exhales; side-breath with a 'one-two-three-breathe' rhythm."
      },
      {
        id: "sw-flutter-back", name: "Flutter Kicks on Back", category: "Core", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Mat or towel"], equip: "household", space: ["indoor"],
        minutes: 4, reps: "3 x 20–30 seconds",
        steps: ["Lie on your back, hands under your hips or arms in streamline.", "Press your lower back into the floor.", "Lift legs a few inches and kick in small, fast flutters.", "Rest 20 seconds between sets."],
        tips: ["Small, quick kicks — toes pointed."],
        mistakes: ["Lower back lifting off the floor."],
        safety: "If your back arches, raise legs higher or bend knees slightly.",
        progress: "Hold streamline arms off the floor while kicking."
      },
      {
        id: "sw-dead-bug", name: "Dead Bug", category: "Core", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Mat or towel"], equip: "household", space: ["indoor"],
        minutes: 4, reps: "2 x 10 per side",
        steps: ["Lie on your back, arms pointing to the ceiling, knees bent at 90° above hips.", "Slowly lower your right arm overhead and left leg toward the floor.", "Return and switch sides.", "Keep your lower back flat."],
        tips: ["Breathe out as you extend."],
        mistakes: ["Moving too fast; back arching."],
        safety: "Low risk core exercise.",
        progress: "Hold a light object (water bottle) in your hands."
      },
      {
        id: "sw-towel-catch", name: "Towel Freestyle Catch Drill", category: "Stroke Mechanics", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Towel", "Door handle or sturdy post"], equip: "household", space: ["indoor"],
        minutes: 5, reps: "3 x 10 strokes per arm",
        steps: ["Loop a towel around a sturdy door handle (close the door) or post and hold one end in each hand.", "Bend forward at the hips so your torso is almost parallel to the floor, like swimming.", "Pull one arm at a time: high elbow 'catch', then press back past your hip.", "Return the arm forward and repeat, alternating."],
        tips: ["Keep the elbow higher than the hand at the start of the pull ('early vertical forearm')."],
        mistakes: ["Dropping the elbow; pulling with a straight arm."],
        safety: "Make sure the anchor is secure and the door is closed and latched. Resistance bands are a good upgrade.",
        progress: "Use a light resistance band for more resistance."
      },
      {
        id: "sw-pass-through", name: "Towel Shoulder Pass-Throughs", category: "Mobility", ages: [11, 99],
        difficulty: "Beginner", equipment: ["Long towel"], equip: "household", space: ["indoor"],
        minutes: 3, reps: "2 x 10",
        steps: ["Hold a towel with a wide grip in front of your hips.", "With straight arms, slowly lift it overhead and behind you as far as comfortable.", "Return to the front.", "Narrow your grip slightly as you loosen up."],
        tips: ["Move slowly and keep your ribs down."],
        mistakes: ["Forcing the range; bending elbows."],
        safety: "Never force — stay pain-free.",
        progress: "Narrow grip gradually."
      },
      {
        id: "sw-squat-jump", name: "Squat Jump to Streamline (Starts)", category: "Streamline", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["None"], equip: "none", space: ["backyard", "indoor"],
        minutes: 4, reps: "3 x 6",
        steps: ["Start in a squat with arms back.", "Swing your arms forward and jump straight up.", "In the air, snap into a tight streamline.", "Land softly with bent knees and reset."],
        tips: ["Arms snap into streamline fast — like your racing start."],
        mistakes: ["Loose streamline in the air; landing stiff-legged."],
        safety: "Check ceiling height; land on a soft surface.",
        progress: "Broad jumps to streamline outside."
      },
      {
        id: "sw-ankle", name: "Ankle Point & Flex Mobility", category: "Mobility", ages: [5, 99],
        difficulty: "Beginner", equipment: ["None"], equip: "none", space: ["indoor"],
        minutes: 3, reps: "2 x 15",
        steps: ["Sit with legs straight out.", "Point your toes as far as comfortable (like a ballet dancer), hold 2 seconds.", "Pull your toes back toward you, hold 2 seconds.", "Then make 10 slow ankle circles each direction."],
        tips: ["Flexible ankles make a stronger flutter kick."],
        mistakes: ["Rushing; bending the knees."],
        safety: "Gentle only.",
        progress: "Sit on your heels on a pillow for a gentle top-of-foot stretch (ages 11+)."
      }
    ]
  });

  /* ----------------------------- LACROSSE ----------------------------- */
  sports.push({
    id: "lacrosse", name: "Lacrosse", emoji: "🥍",
    aliases: ["lax", "box lacrosse"],
    categories: ["Stick Skills", "Ground Balls", "Dodging", "Shooting"],
    drills: [
      {
        id: "lax-cradle", name: "Cradling on the Move", category: "Stick Skills", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Lacrosse stick", "Ball"], equip: "gear", space: ["backyard", "driveway"],
        minutes: 5, reps: "4 lengths per hand",
        steps: ["Hold the stick with your top hand near the head and bottom hand at the end.", "Cradle by rolling your top wrist so the head moves in a small arc near your ear.", "Walk, then jog, keeping the ball in the pocket.", "Switch hands and repeat."],
        tips: ["Top hand does the work; bottom hand is relaxed."],
        mistakes: ["Big wild cradles; holding the stick away from the body."],
        safety: "Clear yard; youth-length stick for younger kids.",
        progress: "Add changes of direction and switching hands while moving."
      },
      {
        id: "lax-toss-catch", name: "Self-Toss & Catch", category: "Stick Skills", ages: [5, 10],
        difficulty: "Beginner", equipment: ["Lacrosse stick", "Soft or tennis ball"], equip: "gear", space: ["backyard", "indoor"],
        minutes: 4, reps: "20 catches per hand",
        steps: ["Hold the stick upright in front of you.", "Gently toss the ball up 1–2 feet with your free hand.", "Catch it in the pocket by 'giving' with the stick (soft hands).", "Switch hands."],
        tips: ["Watch the ball all the way into the stick."],
        mistakes: ["Stabbing at the ball."],
        safety: "Soft ball indoors.",
        progress: "Toss higher; catch with the off hand."
      },
      {
        id: "lax-wall-ball", name: "Wall Ball Routine", category: "Stick Skills", ages: [8, 99],
        difficulty: "Intermediate", equipment: ["Lacrosse stick", "Ball", "Solid wall"], equip: "gear", space: ["driveway", "backyard"],
        minutes: 10, reps: "20 reps per set",
        steps: ["Stand 8–12 feet from a solid wall.", "Right-hand overhand throw and catch x20.", "Left-hand overhand x20.", "Catch right, throw left (switch hands) x20.", "Quick sticks: catch and release immediately without cradling x20 each hand."],
        tips: ["Hands away from the body when throwing; snap the top hand forward and pull the bottom hand down."],
        mistakes: ["Only practicing with your strong hand."],
        safety: "Use a brick or concrete wall away from windows. Some players use eye protection.",
        progress: "Step closer for quick-stick speed; add one-handed and behind-the-back reps (14+)."
      },
      {
        id: "lax-ground-balls", name: "Ground Ball Scoops", category: "Ground Balls", ages: [5, 99],
        difficulty: "Beginner", equipment: ["Lacrosse stick", "Ball"], equip: "gear", space: ["backyard"],
        minutes: 5, reps: "15 scoops",
        steps: ["Roll the ball out in front of you.", "Run to it, get low with knees bent.", "Hands low, stick nearly flat to the ground, scoop through the ball.", "Bring the stick up to your ear ('ear to ear') and run through 5 more steps."],
        tips: ["'Low and through' — don't stop at the ball."],
        mistakes: ["Bending at the waist; slapping at the ball."],
        safety: "Grass; watch for obstacles while running.",
        progress: "Scoop while running away from a parent 'chasing' you."
      },
      {
        id: "lax-split-dodge", name: "Split Dodge Footwork", category: "Dodging", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Lacrosse stick", "Ball", "Sock or cone as defender"], equip: "gear", space: ["backyard"],
        minutes: 6, reps: "8 each direction",
        steps: ["Carry the ball in your right hand toward a sock 'defender'.", "Plant your right foot about 2 steps before the sock.", "Switch the stick to your left hand across your face and drive off your left side.", "Protect the stick and accelerate past."],
        tips: ["Sell the first direction with your shoulders before splitting."],
        mistakes: ["Dodging too close to the defender; dropping the stick head."],
        safety: "Open space; grass.",
        progress: "Add a shot after the dodge."
      },
      {
        id: "lax-shooting", name: "Shooting at Corners", category: "Shooting", ages: [11, 99],
        difficulty: "Intermediate", equipment: ["Lacrosse stick", "Balls", "Goal, net, or tarp with targets"], equip: "gear", space: ["backyard"],
        minutes: 8, reps: "3 x 10 shots",
        steps: ["Hang targets (towels or tape) in the four corners of a goal or net.", "Start 8–12 yards away.", "Step toward the target, rotate your hips and shoulders, and throw through the shot.", "Aim for a different corner each shot."],
        tips: ["Hands back, step, rotate — power comes from your hips."],
        mistakes: ["All arm; shooting at the middle."],
        safety: "Never shoot at people; make sure the area behind the net is clear.",
        progress: "Shoot on the run; off-hand shots."
      },
      {
        id: "lax-off-hand", name: "Off-Hand Cradle & Protect", category: "Stick Skills", ages: [8, 99],
        difficulty: "Beginner", equipment: ["Lacrosse stick", "Ball"], equip: "gear", space: ["backyard", "driveway", "indoor"],
        minutes: 4, reps: "3 x 30 seconds",
        steps: ["Cradle in your weaker hand.", "Turn your body so your shoulder protects the stick from an imaginary defender.", "Shuffle side to side while cradling.", "Switch to the strong hand for one set."],
        tips: ["Stick head near your ear, 'in the box'."],
        mistakes: ["Stick out away from your body."],
        safety: "Indoors: no throwing, just cradling.",
        progress: "Parent pokes at the stick with a pool noodle while you protect it."
      },
      {
        id: "lax-fast-feet", name: "Sock Cone Change of Direction", category: "Dodging", ages: [8, 99],
        difficulty: "Beginner", equipment: ["4 socks or cones", "Stick (optional)"], equip: "household", space: ["backyard"],
        minutes: 5, reps: "6 reps",
        steps: ["Set 4 markers in a zig-zag, 5 yards apart.", "Sprint to each marker and plant hard to change direction.", "Keep your stick protected on the side away from the cone.", "Switch hands at each cut."],
        tips: ["Plant on the outside foot and push off."],
        mistakes: ["Rounding cuts; stick crossing in front of the body loosely."],
        safety: "Grass; rest between reps.",
        progress: "Do it with a ball in the stick and add a shot at the end."
      }
    ]
  });

  window.COACH_DATA = {
    ageGroups: AGE_GROUPS,
    sports: sports,
    general: general,
    warmups: warmups,
    cooldowns: cooldowns
  };
})();
