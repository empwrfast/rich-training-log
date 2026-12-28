// The program, demos and challenges. Part 2 runs the app.

const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LR=["lb","reps"],LS=["lb","sec"],MW=["min","watts"],SW=["sec","watts"];
const MODES=["Not on VOLTRA","Weight Training","Eccentric","Chains","Isokinetic","Damper","Isometric"];
const arms=(sh)=>({t:"Arms",sup:"One set of each, short rest, then go again. 3 rounds",ex:[
 {id:"bi",n:"Biceps Curl",rx:"3 x 10 to 15",sets:3,alts:["Rope Hammer Curl","Incline DB Curl","VOLTRA Single Arm Curl"]},
 {id:"tri",n:"Triceps Pressdown",rx:"3 x 10 to 15",sets:3,alts:["Rope Overhead Extension","VOLTRA Single Arm Extension"]},
 {id:"sh",n:sh,rx:"3 x 12 to 15",sets:3,alts:["Lateral Raise","Rear Delt Fly","Cable Y Raise"]}]});
const MAIN="Work up to a heavy set of 4 to 6, then back off or rep out",QUIET="3 to 4 x 12 to 15, light, 4 reps left in the tank. Breathe out on the way up, never hold your breath";
/* Run Prep: Dr Alex Natera's run specific isometrics. Doses are from his in season week, spread over three days, and move up with the Run Back stage. t = seconds or reps a set, p = effort out of 10 */
const CUE={ankle:"Smith bar locked on the pins, ball of the foot under it, knee straight, ankle at 90",knee:"Bar locked lower, one leg, knee bent about 45, whole foot down",hip:"On your back, heel on a box, hips just off the floor, push up into something that won't move"};
const PUSH=(id,j,t,p,g,long)=>({id,j,n:j[0].toUpperCase()+j.slice(1)+" Iso Push"+(long?", Long":""),sets:t.length,t,p,g,rx:"Each leg: "+t.map((x,i)=>x+" s at "+p[i]*10+"%").join(", ")+". "+CUE[j],q:"20 s at 4 out of 10, each leg. Keep breathing",alts:[]});
const HOLDS=()=>[{id:"ra",n:"Ankle Iso Hold",f:LS,sets:3,t:[10,10,10],g:30,rx:"Each leg: 2 x 10 s, a bit heavier each round. "+CUE.ankle.replace("locked on the pins","off the pins"),q:"2 x 10 s each leg, bodyweight",alts:["Smith Calf Iso Hold"]},{id:"rh",n:"Hip Iso Hold, Long",f:LS,sets:3,t:[20,15,10],g:60,rx:"Each leg: 2 x 20 s, 2 x 15 s, 2 x 10 s, a bit heavier each round. On your back, heel up on a box, leg nearly straight, hips up and still",q:"2 x 15 s each leg, bodyweight",alts:["Long Lever Hamstring Hold"]}];
const RP={mon:s=>s<1?[PUSH("ra","ankle",[40,35],[5,6],15,1),PUSH("rk","knee",[40,35],[5,6],15,1),PUSH("rh","hip",[40,30],[5,6],60,1)]:[PUSH("ra","ankle",[40,35,30],[5,6,7],15,1),PUSH("rk","knee",[40,35,30],[5,6,7],15,1),PUSH("rh","hip",[40,30,20],[5,6,7],60,1)],
 thu:s=>s<1?HOLDS():s<2?[PUSH("ra","ankle",[5,4,3],[8,8.5,9],30),PUSH("rk","knee",[5,4,3],[8,8.5,9],30),PUSH("rh","hip",[5,4,3],[8,8.5,9],60)]:[PUSH("ra","ankle",[5,4,3],[8,8.5,9],30),{id:"ras",n:"Ankle Iso Switch",f:LR,sets:3,t:[6,5,4],g:30,rx:"6, then 5, then 4 switches, a bit heavier each round. Strike down fast into the same spot and stick it. The ankle doesn't give",q:"3 slow switches, bodyweight",alts:["Smith Iso Switch"]},PUSH("rh","hip",[5,4,3],[8,8.5,9],30),{id:"rhs",n:"Hip Iso Switch",f:LR,sets:3,t:[4,3,2],g:60,rx:"4, then 3, then 2 switches, a bit heavier each round. Hips stay up and level while the legs trade",q:"3 slow switches, bodyweight",alts:[]}],
 sun:s=>s<1?[]:s<2?HOLDS():["ankle","knee"].map((j,i)=>({id:i?"rk":"ra",n:j[0].toUpperCase()+j.slice(1)+" Iso Push, Rapid",f:["","reps"],sets:3,t:[3,2,1],g:30,rx:"Each leg: 3, then 2, then 1 push. Hit it as fast and hard as you can for 1 s, then let go. "+CUE[j],q:"Leave these out on a light day",b:1,alts:[]}))};
const RPS={mon:"Ankle, knee, hip on both legs, then go again. Smooth and steady, breathe the whole time. Nothing here is a max",thu:"One set of each on both legs, rest, repeat. Fresh legs, before the heavy lift",sun:"One set of each on both legs, rest, repeat. First thing, while you're fresh"};
const prep=k=>({t:"Run Prep",first:1,core:1,sup:RPS[k],get ex(){return RP[k](cfg.stage||0)}});
const D={
sun:{d:"Sun",n:"Leg Day",s:"Squat or lunge pattern first",b:[
 {t:"Isos And Pulses",opt:1,sup:"First, while you're fresh",ex:[{id:"os",f:LS,n:"Pendulum Squat Pulses",rx:"3 x 5 to 10 s, about 40 to 50% load. Sit at the bottom and pulse 2 to 3 inches, fast",q:"Leave these out on a light day",b:1,sets:3,alts:["Smith Calf Iso Hold","Smith Iso Switch","Belt Squat Pulses","Leg Curl Pulses"]}]},
 {t:"Main Lift",sup:"Warm up on the first lift. Then one set of each back to back, rest, and repeat until every box is ticked",ex:[
  {id:"m",main:1,b:1,n:"Pendulum Squat",rx:MAIN,q:QUIET,sets:4,alts:["Hack Squat","Belt Squat","Split Squat","Leg Extension"]},
  {id:"s1",n:"Seated DB Shoulder Press",rx:"3 x 10 to 12",sets:3,alts:["Standing Kettlebell Press","Half Kneeling Cable Press","Lateral Raise","Machine Shoulder Press"]},
  {id:"ab",b:1,n:"Seated Cable Oblique Crunch",rx:"3 x 10 to 12 each side",q:"Test it light, one set. Any pull, swap it",sets:3,alts:["3/4 Sidelying Breathing","Low Oblique Sit","Skip Abs"]}]},
 {t:"Accessory Legs",sup:"One set of each back to back, rest, repeat. 3 rounds",ex:[
  {id:"l2",b:1,n:"Glute Ham Raise",rx:"3 x 8 to 12",q:"Start with a lying or seated leg curl, 3 x 12 to 15",sets:3,alts:["Seated Leg Curl","Lying Leg Curl","Pit Shark Hinge","Single Leg Deadlift"]},
  {id:"bk",n:"Chest Supported Row",rx:"3 x 10 to 12",sets:3,alts:["One Arm Lat Pulldown","Triceps Pressdown"]}]},
 {t:"Second Hamstring",opt:1,sup:"One set of each back to back, rest, repeat. 3 rounds",ex:[
  {id:"l3",b:1,n:"Lateral Stance DB Hinge, Foot On Bench",rx:"3 x 8 to 10 each side",q:"Light. This one stretches the inner thigh, so stop at the first pull",note:"Note which hand held the dumbbell. The usual rule: opposite hand to the working leg leans you toward IR, same side hand leans you toward ER.",sets:3,alts:["Seated Leg Curl","Kickstand Deadlift","Roller Hamstring Hold"]},
  {id:"s2",n:"Lateral Raise",rx:"3 x 12 to 15",sets:3,alts:["Rear Delt Fly","Cable Y Raise"]}]},
 {t:"6 12 24 Finisher",opt:1,sup:"Straight through all three, 10 s between moves. Rest 2 min, then go again. 2 rounds",ex:[
  {id:"f6",g:10,b:1,n:"Hack Squat, 4 s Down",rx:"2 rounds of 6, heavy",q:"Leave this out on a light day",sets:2,alts:["Belt Squat, 4 s Down","Seated Leg Curl, 4 s Down"]},
  {id:"f12",g:10,n:"Leg Extension",rx:"2 rounds of 12, medium",sets:2,alts:["45 Degree Back Extension"]},
  {id:"f24",g:120,n:"Leg Extension, Light",rx:"2 rounds of 24, light",sets:2,alts:["Lying Leg Curl, Light"]}]},
 arms("Rear Delt Fly"),
 prep("sun")]},
mon:{d:"Mon",n:"Upper Body",s:"6 12 24 chest, then back",b:[
 {t:"Chest 6 12 24",core:1,sup:"Warm up on the incline first. Straight through all three, 10 s between moves. Rest 2 min, then go again until every box is ticked",ex:[
  {id:"c6",g:10,b:1,n:"Incline Barbell Bench",rx:"3 x 6",q:"3 x 12, light. Breathe out on the way up, never hold your breath",sets:3,alts:["Incline DB Press","Incline Machine Press","VOLTRA Incline SA Press"]},
  {id:"c12",g:10,n:"Flat DB Press",rx:"3 x 12",sets:3,alts:["Machine Chest Press","Incline DB Press","Push Up"]},
  {id:"c24",g:120,n:"Cable Fly",rx:"3 x 24",sets:3,alts:["Pec Deck","Low To High Fly","DB Fly"]}]},
 {t:"Back 6 12 24",core:1,sup:"Straight through all three, 10 s between moves. Rest 2 min, then go again until every box is ticked",ex:[
  {id:"r6",g:10,b:1,n:"Chest Supported Row",rx:"3 x 6",q:"3 x 12, light. Breathe out on the way up, never hold your breath",sets:3,alts:["Bench Supported One Arm Row","Machine Row"]},
  {id:"r12",g:10,n:"Seated Cable Row",rx:"3 x 12",sets:3,alts:["Machine Row","Lat Pulldown","High Oblique Sit One Arm Lat Pulldown"]},
  {id:"r24",g:120,n:"Straight Arm Pulldown",rx:"3 x 24",sets:3,alts:["Cable Face Pull","Lat Pulldown, Light","Seated Cable Row, Light"]}]},
 {t:"Pump Chaser",sup:"Burnout. Light, no rest between the two, 45 s between rounds. 2 rounds",ex:[
  {id:"p1",g:1,f:["","reps"],n:"Push Up",rx:"2 x max reps",q:"2 easy sets, stop well short of failure",sets:2,alts:["Machine Chest Press, Light","Cable Fly, Light"]},
  {id:"p2",g:45,n:"Cable Face Pull",rx:"2 x 20 to 25",sets:2,alts:["Band Pull Apart","Rear Delt Fly","Seated Cable Row, Light"]}]},
 arms("Rear Delt Fly"),
 prep("mon")]},
tue:{d:"Tue",n:"Long Ride",s:"Easy Zone 2",ride:"tue",b:[]},
wed:{d:"Wed",n:"Off Or Light",s:"Pick one, or nothing",b:[
 {t:"Hip Mobility",opt:1,ex:[
  {id:"h1",f:["","reps"],n:"90/90 Hamstring Hip Lift",rx:"10 each",sets:1,alts:[]},
  {id:"h2",f:["","breaths"],n:"Hooklying Hamstring Bridge, Opposite Arm Reach",rx:"5 breaths each side",sets:1,alts:[]},
  {id:"h3",f:["","sec"],n:"3/4 Sidelying Breathing",rx:"3 x 60 s, right side",sets:3,alts:["Low Oblique Sit","Adductor Rolling"]}]},
 arms("Lateral Raise")]},
thu:{d:"Thu",n:"Total Body",s:"Heavy hinge first",b:[
 {t:"Main Lift",sup:"Warm up on the first lift. Then one set of each back to back, rest, and repeat until every box is ticked",ex:[
  {id:"m",main:1,b:1,n:"Kickstand Deadlift",rx:MAIN,q:"Swap for a leg curl, 3 to 4 x 12 to 15. Heavy hinging braces the hardest of anything here",sets:4,alts:["Seated Leg Curl","Cable RDL","Pit Shark Hinge","Trap Bar Deadlift"]},
  {id:"sp",main:1,b:1,n:"Feet On Wall Seated Shoulder Press",rx:MAIN,q:QUIET,sets:4,alts:["Machine Shoulder Press","Half Kneeling Cable Press"]}]},
 {t:"Dips And Row",sup:"One set of each back to back, rest, repeat. 3 rounds",ex:[
  {id:"dp",b:1,n:"One Arm Dip",rx:"3 x 8 to 12 each side",q:"Swap for a pressdown or machine dip",sets:3,alts:["Machine Dip","Triceps Pressdown","Push Up"]},
  {id:"vr",n:"Seated V Sit One Arm Cable Row",rx:"3 x 12 each side",note:"Knee bent on the pulling side, other leg long.",sets:3,alts:["Bench Supported One Arm Row"]}]},
 {t:"Fast Legs",opt:1,ex:[{id:"fq",n:"Leg Extension, Fast Up",rx:"3 x 12 to 15, light and quick",sets:3,alts:["Goblet Squat, Fast Up","Belt Squat, Fast Up","VOLTRA Belt Squat, Damper"]}]},
 arms("Lateral Raise"),
 prep("thu")]},
fri:{d:"Fri",n:"Recovery Spin",s:"Very easy, legs just turning",ride:"fri",b:[]},
sat:{d:"Sat",n:"Power Intervals",s:"Short, hard, seated",ride:"sat",b:[]}};
const K=Object.keys(D);
const PLYO=[["Calf Overcoming Iso, Pad On One Shoulder","Sub max hold",1],["Reach And Roll With Rotational Step","Med ball rolling",1],["MB Upper Body Roll","Med ball rolling",1],["Wide Stance Lateral Reach And Roll","Med ball rolling",2],["Handstand Iso","Sub max hold",2],["Tap To Wide Stance Squat","Tap drop",3],["Tap To Split Squat Drop","Tap drop",3],["1 Leg Squat Hop, Assisted If Needed","Medium tier",4],["Tap To Split Squat Switch","Deep tier",5],["Lateral Bound","Deep tier",5]];
const ST=[
["Long Pushes And Holds",["Monday: long, easy pushes at the ankle, knee and hip. 40 s at half effort, then 35 s at 60%","Thursday: ankle and hip holds, 10 to 20 s","Hamstring hold on the roller, knees bent","Easy bike, walking, hip mobility"]],
["Hard Pushes",["Monday: the long pushes go to 3 rounds, up to 70%","Thursday: short, hard pushes. 5 s at 80%, 4 s at 85%, 3 s at 90%","Sunday: the holds move here, a bit heavier","Bike power intervals: 8 s hard, 52 s easy"]],
["Switches And Small Bounces",["Thursday: hard pushes, then switches at the ankle and hip","Sunday: rapid pushes, 1 s, as fast as you can","Low pogos in place","Heavy sled march: 2 x 15 m, 1 min rest"]],
["Catches And First Jogs",["Iso catch: 3 to 5 sets of 6 to 8, light, 1 to 2 s","Sled bounds: 2 x 15 m, 1 min rest","Assisted 1 leg squat hops","Walk and jog on the treadmill"]],
["Deep Tier And Strides",["Resisted sprints, 15 m: 3 heavier, 2 lighter, 1 lightest, 90 s between sets","Split squat switches and lateral bounds","Steady runs, then relaxed strides"]],
["Sprint And Cut",["Mach drills, dribbles and wicket runs, 40 to 50 m","Flying 20s with a 30 m build in: 5 reps, a bit faster each one, 90 s rest","Change of direction, planned then reactive","Back to competing"]]];
const HOW=[["Why it works","When you sprint, your leg is a stiff spring. The foot is down for about a tenth of a second, so the joint barely moves. These train you to be strong and stiff in that exact position."],["Three joints","Ankle, knee and hip, each in the shape your leg makes when your foot is under you."],["Hold","You keep a weight still. Builds the base."],["Push","You push into something that won't move, so you pick how hard. Long and easy for tendons and recovery. Short and hard for strength. One second and fast for speed."],["Switch","You trade legs and stick it. Closest to a real step."],["Order","Isos first, then speed, then lifting. Long and easy after a hard day, short and fast when you're fresh."]];
const ESD=[[60,30,8,52,10],[75,35,8,52,12],[90,40,10,50,8],[60,30,10,50,10]];
const RF=[["time","Time","min"],["dist","Distance","km"],["avgw","Avg watts",""],["maxw","Max watts",""],["spd","Avg speed","km/h"],["cal","Calories",""],["rpm","Cadence","rpm"],["hr","Avg heart rate","bpm"],["reps","Reps that hit target",""]];
const HOLD="Smith bar on your upper traps, ball of the foot straight under it, on a small ledge. Lift the other foot into a high knee. Working knee straight, ankle near neutral, heel locked in place. Keep breathing.",SW2="Same setup as the hold. Strike the free foot down fast into the same spot, whip the other leg up to high knee, then stick it dead still. Don't let the ankle give when you land.";
const VID={
"Smith Calf Iso Hold":["_O3dM6zijKA","Dr Alex Natera","0:23",HOLD],"Ankle Iso Hold":["_O3dM6zijKA","Dr Alex Natera","0:23",HOLD],
"Smith Iso Switch":["7J-BgFYw-xI","Dr Alex Natera","0:23",SW2],
"Calf Overcoming Iso, Pad On One Shoulder":["OwzsWbzXy8k","Dr Alex Natera","0:16","This is his ankle iso push: same shape, but you drive into something that won't move."],
"Pendulum Squat Pulses":["WAGwHmr6EKs","Chronic Gains","short","Pulses on a squat, so you can see the size and speed. Not Cal Dietz himself."],
"Pendulum Squat":["RE9k04SVWOo","Julian Execution","short"],"Standing Kettlebell Press":["DtK8S2ASLFU","All Day Fit","short"],
"Glute Ham Raise":["KcytWSUoWvE","Ben Prentiss's gym, one of his athletes","0:24","The floor version with a pause."],
"Kickstand Deadlift":["ZhcIKspnPEc","David Grey","0:24","He does half reps. Watch the hip, then use your own range."],
"Single Leg Deadlift":["kti0TJXoVxA","Athletes Authority","1:04"],"Lying Leg Curl":["BIaJDs3X5Gs","Athletes Authority","0:48","Up with two legs, down with one."],
"Roller Hamstring Hold":["Brbt5AHTEkw","David Grey","0:40","Foam roller bridge. Hold the top instead of repping it."],"Long Lever Hamstring Hold":["9XxeTFInCm0","Athletes Authority","1:05"],
"Incline Barbell Bench":["pynWpuXv4tY","Donskov Strength and Conditioning","0:18"],"Incline DB Press":["td-UqYOXg0w","Donskov Strength and Conditioning","0:13"],
"Bench Supported One Arm Row":["l-pmo03XbaU","Donskov Strength and Conditioning","0:12"],"Chest Supported Row":["wXTKMGROsbk","You","your library"],
"Half Kneeling One Arm Pulldown":["XfEfRwLW8cY","You","your library"],"Incline DB Curl":["doAOxWsxw9M","You","your library"],"Split Squat":["lwDMPMmwalo","You","your library"]};
const yt=i=>"https://www.youtube.com/watch?v="+i;
const STV=[1,1,1];
const CH=[["Echo Bike, 1/2 Mile","t","Under 1:00"],["Echo Bike, 1 Mile","t","Under 2:30"],["Echo Bike, 2 Miles","t","Under 3:30"],["Versa Climber, 100 Ft","t","Under 0:45"],["Versa Climber, 150 Ft","t","Under 1:15"],["Versa Climber, 200 Ft","t","Under 1:45"],["Row 350 M","t","Under 1:30"],["Row 500 M","t","Under 2:03"],["Hang From The Bar","h","45 s"],["Push Ups","r","15 men, 5 women"],["Pull Ups","r","5 men, 3 women"],["Inverted Rows","r","10 men, 5 women"]];
const MET=[
["The Punisher","t","23:00",["4 rounds for time","1 mile bike","20 deadlifts with 2 kettlebells (140/100 lb total)","20 push ups","20 kettlebell goblet squats (50/35 lb)","400 m run","Drop the load if you need to"]],
[".50 Cal","cal","",["0 to 1 min: 15 bench press at bodyweight. Miss it and you're done","1 to 2 min: 20 front squats at bodyweight. Miss it and you're done","At 2:30: 60 seconds on the Echo Bike, max calories","Score is your bike calories"]],
["Suffer On Saturday","t","",["4 rounds","25 cal assault bike","10 burpees","1 min rest","Score is total time"]],
["Suffer On Saturdays, Pick 3","t","",["Cardio, pick 1: 500 m row, 1 mile assault bike, 300 m ski erg or 400 m run","Upper, pick 1: 20 push ups, 15 DB push press or 5 strict ring pull ups","Lower, pick 1: 15 KB swings, 15 goblet squats or 20 walking lunges","Your note has no rounds on it. Set them before you start, same picks for everyone"]],
["Bike And Burpee Interval Death","t","16:00",["6 rounds for time","25 cal bike (or 600 m run, or 25 cal row)","5 burpees","1 min rest between rounds, mandatory"]],
["Row, Cindy, Row","t","11:01.9",["1000 m row to start (or 2 mile bike, or 800 m run)","8 rounds: 2 strict pull ups, 6 push ups, 18 total walking lunges","500 m row to finish (or 1 mile bike, or 400 m run)"]],
["Run And Push Up, 25s","t","7:23.79",["3 rounds for time","400 m run","25 push ups"]],
["Run And Push Up, 20s","t","6:24",["3 rounds for time","400 m run","20 push ups"]],
["Row And Burpee, 4 Rounds","t","",["4 rounds for time","400 m row","8 total burpees over the rower"]],
["Row And Burpee, 3 Rounds","t","",["3 rounds for time","500 m row","10 total burpees over the rower"]],
["10 Min AMRAP: Row And Push Up","rd","",["As many rounds as you can in 10 min","500 m row","20 push ups","Rest 3 to 5 min before the next AMRAP"]],
["10 Min AMRAP: Bike And Deadlift","rd","",["As many rounds as you can in 10 min","1 mile bike","20 deadlifts with 2 kettlebells (140/100 lb total)","Rest 3 to 5 min before the next AMRAP"]],
["10 Min AMRAP: Run And Goblet Squat","rd","",["As many rounds as you can in 10 min","400 m run","20 kettlebell goblet squats (50/35 lb)"]],
["Explosive Repeat","cal","",["Assault bike: 10 s on, 60 s off, 8 rounds","Rest 8 min","Rower: 10 s on, 60 s off, 8 rounds","Score is total calories on both"]],
["Assault Bike, 10 Min","cal","195 cal",["10 min straight, total calories"]],
["Assault Bike, 2 x 5 Min","cal","196 cal",["Two 5 min efforts, total calories","No rest time on the screenshot, so agree on one"]],
["Assault Bike, 2 x 6 Min","cal","",["Two 6 min efforts, total calories","No rest time on the screenshot, so agree on one"]],
["Assault Bike, 7 Min Plus 5 Min","cal","228 cal",["7 min, then 5 min, total calories","No rest time on the screenshot, so agree on one"]]];
const KU={cal:"Most calories wins",rd:"Most rounds wins",t:"Fastest time wins",h:"Longest time wins",r:"Most reps wins",lb:"Heaviest wins",w:"Most watts wins"};
const COACH=[
["Ben Prentiss","Level 5 under Charles Poliquin. His hockey summer runs in four phases: structural balance, then hypertrophy (more sets and reps, less rest), then four weeks of strength, then power with plyos. One strength day: 4 rounds of heavy sumo deadlift x 4, walking lunge x 10, sled drag 50 yards, then 3 min off.","https://www.boston.com/sports/boston-bruins/2012/07/22/nhlers-training-for-eventual-start-of-season/"],
["Anthony Donskov","Three kinds of days. Gain: max loads. Go: lighter and fast, and that's where his pulses live (30 to 60%, under 10 s or 5 to 8 reps). Grow: lighter loads held for time. His first 2 to 3 weeks of summer are slow lowering and holds of about 30 s.","https://www.anthonydonskov.com/blog/oscillatory-training"],
["Lachlan Wilmot, Athletes Authority","Big lifts first, co-contraction work after as accessories. Isos, slow lowering and the rest go in and out by phase. He won't put them all in one program.","https://simplifaster.com/articles/plyometrics-co-contractions-lachlan-wilmot/"],
["Dr Alex Natera","Hold, then push, then switch, then catch. Earn each one before the next.","https://www.just-fly-sports.com/modern-speed-training-alex-natera/"]];
const RN={tue:"Long Ride",fri:"Recovery Spin",sat:"Power Intervals"};
/* moving demos: side view joints, near leg 1, far leg 2 */
const P0={H:[100,90],S:[100,48],N:[103,31],K1:[101,121],A1:[98,150],T1:[110,154],K2:[99,121],A2:[96,150],T2:[108,154],E:[101,71],D:[104,93]};
const mk=(o,b=P0)=>({...b,...o});
const DISC=(p,r=15)=>f=>`<circle cx="${f[p][0]}" cy="${f[p][1]}" r="${r}" fill="none" stroke="#EB5345" stroke-width="5"/><circle cx="${f[p][0]}" cy="${f[p][1]}" r="3.5" fill="#EB5345"/>`;
const KB=f=>`<circle cx="${f.D[0]+1}" cy="${f.D[1]+9}" r="8.5" fill="#EB5345"/><path d="M${f.D[0]-5} ${f.D[1]+3}q5-9 11 0" fill="none" stroke="#EB5345" stroke-width="3.5"/>`;
const DB=f=>`<path d="M${f.D[0]-9} ${f.D[1]}h18" stroke="#EB5345" stroke-width="4"/><path d="M${f.D[0]-9} ${f.D[1]-6}v12M${f.D[0]+9} ${f.D[1]-6}v12" stroke="#EB5345" stroke-width="6"/>`;
const CAB=(x,y)=>f=>`<path d="M${x} ${y}L${f.D[0]} ${f.D[1]}" stroke="#EB5345" stroke-width="2.5"/><circle cx="${f.D[0]}" cy="${f.D[1]}" r="4" fill="#EB5345"/>`;
const PAD=d=>`<path d="${d}" fill="none" stroke="var(--fp)" stroke-width="9" stroke-linecap="round"/>`;
const BLK='<path d="M84 143h36v13H84z" fill="var(--fp)"/>',RACK='<path d="M94-8V156" stroke="var(--fp)" stroke-width="4"/>',PIN='<path d="M78 21h32" stroke="var(--fp)" stroke-width="6"/>';
const UP='<path class="pushy" d="M140 78V34M128 46l12-13 12 13" fill="none" stroke="#EB5345" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
const bar=f=>DISC("B",14)(f);
/* iso shapes: ankle, knee, hip. a = two feet down, b = near leg works, c = far leg works */
const lift=(s,h)=>({H:[100,78+h],S:[101+s,36+h],N:[106+s,19+h],E:[114+s,46+h],D:[100+s,33+h],B:[95+s,32+h]});
const AN={a:mk({...lift(0,0),K1:[101,108],A1:[97,133],T1:[109,140],K2:[100,108],A2:[96,133],T2:[108,140]}),b:mk({...lift(0,0),K1:[101,108],A1:[97,133],T1:[109,140],K2:[127,86],A2:[118,112],T2:[130,115]}),c:mk({...lift(0,0),K2:[101,108],A2:[97,133],T2:[109,140],K1:[127,86],A1:[118,112],T1:[130,115]})};
const KN={a:mk({...lift(2,20),H:[92,100],K1:[116,122],A1:[102,150],T1:[115,154],K2:[115,122],A2:[101,150],T2:[114,154]}),b:mk({...lift(2,20),H:[92,100],K1:[116,122],A1:[102,150],T1:[115,154],K2:[120,92],A2:[116,120],T2:[128,123]}),c:mk({...lift(2,20),H:[92,100],K2:[116,122],A2:[102,150],T2:[115,154],K1:[120,92],A1:[116,120],T1:[128,123]})};
const hp={S:[52,108],N:[38,100],H:[93,110],E:[66,120],D:[88,103],B:[94,96]};
const HI={a:mk({...hp,K1:[124,112],A1:[126,148],T1:[138,153],K2:[123,112],A2:[125,148],T2:[137,153]}),b:mk({...hp,K1:[124,112],A1:[126,148],T1:[138,153],K2:[104,78],A2:[128,88],T2:[136,80]}),c:mk({...hp,K2:[124,112],A2:[126,148],T2:[138,153],K1:[104,78],A1:[128,88],T1:[136,80]})};
const SET={ankle:[AN,BLK+RACK],knee:[KN,RACK],hip:[HI,PAD("M34 122H66")+PAD("M50 126V152")]};
const isoF=(j,k)=>{const[p,g]=SET[j];return k=="hold"?{bg:g,top:bar,s:[[p.a,900,0,"Set up"],[p.b,3400,900,"Hold. Dead still"]]}:k=="push"?{bg:g+(j=="hip"?'<path d="M112 84h-36" stroke="var(--fp)" stroke-width="6"/>':j=="knee"?'<path d="M80 39h34" stroke="var(--fp)" stroke-width="6"/>':PIN),top:bar,fx:UP,s:[[p.a,800,0,"Bar against the pins"],[p.b,900,700,"One leg"],[p.b,2600,0,"Push, max effort"]]}:{bg:g,top:bar,s:[[p.b,1500,170,"Stick it"],[p.c,1500,170,"Switch and stick it"]]}};
const bench0=PAD("M58 84L104 128")+PAD("M104 128H132")+PAD("M104 132V154");
const inc={S:[70,86],N:[59,72],H:[103,120],K1:[134,120],A1:[134,150],T1:[147,154],K2:[132,120],A2:[131,150],T2:[144,154]};
const pro={S:[122,82],N:[137,74],H:[84,92],K1:[90,122],A1:[82,150],T1:[95,154],K2:[80,122],A2:[70,150],T2:[82,154]};
const br={S:[46,146],N:[30,146],K1:[118,112],A1:[134,136],T1:[142,126],K2:[117,112],A2:[133,136],T2:[141,126],E:[62,152],D:[80,153]},ROL='<circle cx="135" cy="148" r="8" fill="var(--fp)"/>';
const pndl={T1:[128,138],A1:[116,145],T2:[127,138],A2:[115,145]},pt=mk({...pndl,H:[90,92],S:[74,54],N:[72,37],K1:[110,113],K2:[109,113],E:[80,76],D:[96,72]}),pb=mk({...pndl,H:[74,126],S:[56,90],N:[53,73],K1:[111,106],K2:[110,106],E:[62,112],D:[78,108]}),pb2=mk({...pndl,H:[77,118],S:[60,81],N:[57,64],K1:[112,107],K2:[111,107],E:[66,103],D:[82,99]});
const back=f=>`<path d="M${f.S[0]-10} ${f.S[1]-6}L${f.H[0]-12} ${f.H[1]+2}" stroke="#EB5345" stroke-width="7" stroke-linecap="round"/><path d="M${f.S[0]-10} ${f.S[1]-2}L24 6" stroke="#EB5345" stroke-width="3"/>`,PL='<path d="M104 152l34-13" stroke="var(--fp)" stroke-width="7" stroke-linecap="round"/><circle cx="24" cy="6" r="5" fill="var(--fp)"/>';
const hk={H:[95,106],S:[95,64],N:[98,47],K1:[122,110],A1:[120,150],T1:[133,154],K2:[92,148],A2:[62,150],T2:[54,154]};
const sit={H:[72,140],S:[68,98],N:[70,81],K1:[100,112],A1:[116,148],T1:[128,150],K2:[108,146],A2:[146,148],T2:[150,136]};
const lx={H:[80,112],S:[72,70],N:[74,53],E:[70,92],D:[84,108],K1:[118,112],K2:[117,112]};
const hp1=(o)=>mk({A1:[104,150],T1:[117,154],A2:[84,146],T2:[94,154],...o});
const two=(a,b,l1,l2,x={})=>({s:[[a,700,x.up||900,l1],[b,x.hold||500,x.dn||1300,l2]],...x});
const FIG={
"Smith Calf Iso Hold":isoF("ankle","hold"),"Smith Iso Switch":isoF("ankle","switch"),"Calf Overcoming Iso, Pad On One Shoulder":isoF("ankle","push"),
"Pendulum Squat":two(pt,pb,"Drive up","Sink all the way",{bg:PL,top:back}),"Pendulum Squat Pulses":{bg:PL,top:back,s:[[pt,500,0,"Set up"],[pb,250,900,"Sit at the bottom"],...Array.from({length:6},()=>[[pb2,0,170,"Pulse 2 to 3 inches, fast"],[pb,0,170,"Pulse 2 to 3 inches, fast"]]).flat()]},
"Standing Kettlebell Press":two(mk({E:[111,68],D:[108,46]}),mk({E:[106,24],D:[103,-2]}),"Rack it","Press, finish by the ear",{top:KB,up:1300,dn:900}),
"Glute Ham Raise":two(mk({H:[92,90],S:[92,50],N:[94,33],K1:[92,128],A1:[60,126],T1:[52,134],K2:[91,128],A2:[59,126],T2:[51,134],E:[102,70],D:[106,56]}),mk({H:[128,115],S:[166,100],N:[182,94],K1:[92,128],A1:[60,126],T1:[52,134],K2:[91,128],A2:[59,126],T2:[51,134],E:[164,120],D:[176,108]}),"Pull back up","Lower slow, hips long",{bg:PAD("M84 138H104")+PAD("M94 142V154")+PAD("M56 116V136"),dn:2200}),
"Kickstand Deadlift":two(hp1({H:[98,90],S:[98,48],N:[101,31],K1:[104,121],K2:[92,120],E:[100,71],D:[104,94]}),hp1({H:[78,96],S:[118,76],N:[134,70],K1:[100,121],K2:[80,122],E:[118,98],D:[116,120]}),"Stand tall","Hips back, back foot just balances",{top:DB,dn:1700}),
"Lying Leg Curl":two(mk({S:[46,100],N:[30,97],H:[90,102],K1:[124,104],A1:[157,106],T1:[162,118],K2:[123,104],A2:[156,106],T2:[161,118],E:[44,118],D:[58,128]}),mk({S:[46,100],N:[30,97],H:[90,102],K1:[124,104],A1:[118,72],T1:[107,68],K2:[123,104],A2:[117,72],T2:[106,68],E:[44,118],D:[58,128]}),"Lower slow","Curl, hips stay down",{bg:PAD("M34 112H122")+PAD("M50 116V154")+PAD("M112 116V154"),top:DISC("A1",7),dn:900,up:1600}),
"Roller Hamstring Hold":{bg:ROL,s:[[mk({...br,H:[84,148]}),700,0,"Heels on the roller"],[mk({...br,H:[84,126]}),3400,900,"Hips up. Hold"]]},
"Long Lever Hamstring Hold":{bg:'<circle cx="164" cy="148" r="8" fill="var(--fp)"/>',s:[[mk({...br,H:[84,148],K1:[122,142],A1:[161,137],T1:[166,125],K2:[121,142],A2:[160,137],T2:[165,125]}),700,0,"Legs nearly straight"],[mk({...br,H:[84,130],K1:[122,128],A1:[161,137],T1:[166,125],K2:[121,128],A2:[160,137],T2:[165,125]}),3400,900,"Hips up. Hold"]]},
"Incline Barbell Bench":two(mk({...inc,E:[82,64],D:[90,42]}),mk({...inc,E:[86,106],D:[86,82]}),"Press up","Lower to the upper chest",{bg:bench0,top:DISC("D",14)}),"Incline DB Press":two(mk({...inc,E:[82,64],D:[90,42]}),mk({...inc,E:[84,108],D:[86,86]}),"Press up","Lower beside the chest",{bg:bench0,top:DB}),
"Incline DB Curl":two(mk({...inc,E:[72,112],D:[74,137]}),mk({...inc,E:[74,110],D:[92,92]}),"Let it hang long","Curl, elbow stays back",{bg:bench0,top:DB,dn:900,up:1600}),
"Bench Supported One Arm Row":two(mk({...pro,E:[122,106],D:[122,130]}),mk({...pro,E:[98,72],D:[102,96]}),"Reach long","Pull the elbow to the hip",{bg:PAD("M128 118H166")+PAD("M147 122V154"),top:DB,dn:900,up:1400}),
"Chest Supported Row":two(mk({...pro,E:[122,106],D:[122,130]}),mk({...pro,E:[98,72],D:[102,96]}),"Reach long","Row, chest stays on the pad",{bg:PAD("M94 106L130 98")+PAD("M112 106V154"),top:DB,dn:900,up:1400}),
"Half Kneeling One Arm Pulldown":two(mk({...hk,E:[107,42],D:[116,18]}),mk({...hk,E:[88,88],D:[104,70]}),"Reach up","Pull the elbow to your ribs",{top:CAB(136,-12),dn:900,up:1400}),
"Seated V Sit One Arm Cable Row":two(mk({...sit,E:[92,108],D:[116,112]}),mk({...sit,E:[50,120],D:[74,122]}),"Reach long","Row on the bent knee side",{top:CAB(196,112),dn:900,up:1400}),
"Leg Extension":two(mk({...lx,A1:[116,148],T1:[128,151],A2:[115,148],T2:[127,151]}),mk({...lx,A1:[154,106],T1:[159,95],A2:[153,106],T2:[158,95]}),"Lower slow","Kick to straight",{bg:PAD("M58 66L66 118")+PAD("M66 122H112")+PAD("M84 126V154"),top:DISC("A1",7),dn:800,up:1400}),
"Triceps Pressdown":two(mk({E:[104,72],D:[121,58]}),mk({E:[104,72],D:[110,96]}),"Elbows pinned","Press to straight",{top:CAB(128,-12),dn:800,up:1200}),
"Biceps Curl":two(mk({E:[100,72],D:[104,96]}),mk({E:[102,71],D:[119,55]}),"Lower slow","Curl, elbow stays put",{top:DB,dn:800,up:1500}),
"Split Squat":two(mk({H:[92,84],S:[93,42],N:[96,25],K1:[116,113],A1:[122,150],T1:[135,154],K2:[80,117],A2:[58,146],T2:[68,154],E:[94,65],D:[96,88]}),mk({H:[92,114],S:[94,72],N:[97,55],K1:[126,114],A1:[122,150],T1:[135,154],K2:[80,146],A2:[52,142],T2:[62,154],E:[95,95],D:[97,118]}),"Drive up","Straight down",{top:DB})};
for(const[a,b]of[["Ankle Iso Hold","Smith Calf Iso Hold"],["Leg Extension, Light","Leg Extension"],["Leg Extension, Fast Up","Leg Extension"],["Lying Leg Curl, Light","Lying Leg Curl"]])FIG[a]=FIG[b];
for(const j of["ankle","knee","hip"]){for(const k of["hold","push","switch"])FIG[k+":"+j]=isoF(j,k);const J=j[0].toUpperCase()+j.slice(1);for(const x of["",", Long",", Rapid"])FIG[J+" Iso Push"+x]=FIG["push:"+j];FIG[J+" Iso Switch"]=FIG["switch:"+j]}FIG["Hip Iso Hold, Long"]=FIG["hold:hip"];
for(const x of["Ankle Iso Push","Ankle Iso Push, Long","Ankle Iso Push, Rapid"])VID[x]=["OwzsWbzXy8k","Dr Alex Natera","0:16"];VID["Ankle Iso Switch"]=VID["Smith Iso Switch"];
const figBox=n=>`<div class="figw"><svg class="figs" data-fig="${esc(n)}" viewBox="0 -18 200 182" role="img" aria-label="${esc(n)}, moving demo"></svg><p class="figl"></p></div>`;
let fr=0,f0=0,fn="";
const still=matchMedia("(prefers-reduced-motion:reduce)");
function frame(now){const v=document.querySelector(".figs");if(!v){fr=0;return}
 const F=FIG[v.dataset.fig];if(!F){fr=0;return}if(fn!==v.dataset.fig||!f0){fn=v.dataset.fig;f0=now}
 const s=F.s,tot=s.reduce((a,x)=>a+x[1]+x[2],0);let t=still.matches?s[0][1]+s[0][2]+s[1][2]+50:(now-f0)%tot,i=0;
 /* step i: move from the step before over x[2], then stay for x[1] */
 while(t>=s[i][1]+s[i][2]){t-=s[i][1]+s[i][2];i++}
 const a=s[(i+s.length-1)%s.length][0],b=s[i][0],m=s[i][2]?Math.min(1,t/s[i][2]):1,e=m*m*(3-2*m),f={};for(const k in b)f[k]=[0,1].map(q=>(a[k]||b[k])[q]+(b[k][q]-(a[k]||b[k])[q])*e);
 const L=(...p)=>"M"+p.map(k=>f[k].map(x=>x.toFixed(1)).join(" ")).join("L");
 v.innerHTML=`<path d="M8 157H192" stroke="var(--fp)" stroke-width="3"/>${F.bg||""}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${L("H","K2","A2","T2")}" stroke="var(--ff)" stroke-width="10"/><path d="${L("S","H")}" stroke="var(--fn)" stroke-width="15"/><path d="${L("H","K1","A1","T1")}" stroke="var(--fn)" stroke-width="11"/><path d="${L("S","E","D")}" stroke="var(--fa)" stroke-width="8"/></g><circle cx="${f.N[0].toFixed(1)}" cy="${f.N[1].toFixed(1)}" r="10.5" fill="var(--fn)"/>${F.top?F.top(f):""}${F.fx&&s[i][3].startsWith("Push")?F.fx:""}`;
 const l=v.nextElementSibling;if(l.textContent!=s[i][3])l.textContent=s[i][3];
 fr=still.matches?0:requestAnimationFrame(frame)}
function figGo(){f0=0;cancelAnimationFrame(fr);fr=requestAnimationFrame(frame)}
