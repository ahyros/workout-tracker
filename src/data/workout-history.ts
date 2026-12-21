export type WorkoutId = 'A' | 'B';

export type ExercisePreset = {
  name: string;
  load: string;
  rest: string;
  results: string;
};

export const workoutPresets: Record<WorkoutId, ExercisePreset[]> = {
  A: [
    { name: 'Goblet squat', load: '24 kg', rest: '120 s', results: '10 10 10 10' },
    { name: 'Romanian deadlift', load: '15 kg × 2', rest: '120 s', results: '11 10 10' },
    { name: 'Bulgarian split squat', load: '10 kg × 2', rest: '120 s', results: '8/8 8/8 8/8' },
    { name: 'Seated row', load: '45 j', rest: '90 s', results: '12 12 10' },
    { name: 'Chest press', load: '45 j', rest: '90 s', results: '12 12 8' },
    { name: 'Pallof press', load: '15 j', rest: '60 s', results: '10/10 10/10 10/10' },
    { name: 'Plank', load: 'bodyweight', rest: '60 s', results: '1 1' },
    { name: 'Seated calf raise', load: '30 j', rest: '90 s', results: '10 10 10' },
  ],
  B: [
    { name: 'Dumbbell deadlift', load: '17.5 kg × 2', rest: '120 s', results: '12 12 12' },
    { name: 'Step-up', load: '12.5 kg × 2', rest: '90 s', results: '7/7 7/7 7/7' },
    { name: 'Overhead shoulder press', load: '7 kg × 2', rest: '90 s', results: '12 12 12' },
    { name: 'Leg curl', load: '50 j', rest: '90 s', results: '10 9 8' },
    { name: 'Lat pulldown', load: '45 j', rest: '90 s', results: '12 12 8' },
    { name: 'Dead bug', load: 'bodyweight', rest: '60 s', results: '1 1' },
    { name: 'Seated calf raise', load: '22.5 j', rest: '90 s', results: '15 15 15' },
  ],
};

const originalLog = `18.06.26
Goblet sa 16kg 120s 8 8 8 8 ok, ez
Rd 5kgx2 120s 8 10 10 , ok ale technika
Bul ssq 6kgx2 60s 10/10 10/10  10/10
Ch pr 35kg 90s 10 10 10 ok ltt
S row 30 90s 10 12 12
Pallof prs 12,5 60s 10 10/10 dnf váha ok
Side plank 60s/60s

25.06.26
Dumbebl dl 6kgx2 90s 12 12 12 pridat vahu vyrazne a rest na 120s
Step up 51cm 90s 10/10 12/12 15/15 ostat na tych 15
Leg curl 30 90s 12 12 12 posledne opakovania ltt
Lat pulld 30 90s 12 12 12 pridat vahu
Ovh prs 5kgx2 90s 12 12 12 ltt
Dead bug x 60s

15.07.26
Goblet 12kg 120s 8 8 8 8 ok
Rd 10kgx2kg 120s 10 10 10 - fajn vaha, posledna seria naročná
Bssq 6kgx2 120s 10/10 10/10 10/10 ok ťažké pridat vahu ubrat opakovania
Chp 35j 90s 10 10 10 ok
Srow 30j 90s 12 12 12 ok pridat 5j
Pallof 12,5j 60s 10/10 10/10
Plank

19.07.26
Dumbbell dl 7,5kgx2 90s 12 12 12 pridat vahu a čas, bolo to teraz uplne ez
Stepups 51cm 10kg 90s 15/15 15/15 10/10 toto urobit tak ze pridam vahu a znížim opakovania (asi nejak 8kgx2)
Ovh sh prs 5kgx2 90s 12 12  12
Leg curl 30j 90s 12 12 12 ok lepšie ako minule
Lat pulld 35j 90s 12 12 12 ok pridat
Dead bug 60s/60s 60 60
Upright row tyč only 120s 15 15 15

21.07.2026
Goblet 20kg 120s 8 8 8 8 ok
Rd 10kgx2 120s 10 10 10 robil som ako posledný cvik, ltt
Bssq 7,5kgx2 120s 8/8 8/8 8/8 ok zlepšiť techniku
Chp 35j 90s 10 10 10 ok pridat
Srow 35j 90s 12 12 12 ok pridat
Palof 12.5j 60s 10/10 10/10
Plank

06.08.2026
Goblet 20kg 120s 8 8 8 8 ok
Rd 10kgx2 120s 10 12 12 ok
Bssq 7,5kgx2 120s 8/8 8/8 8/8 ok
Chp 40j 90s 10 10 10 ok citit zvysenie vahy
Srow 40j 90s 12 12 9 ok tazke
Palof 12,5j 60s
Plank

09.08.2026
Dumbbell dl  12kgx2 120s 12 12 12 ok
Stepup 7,5x2 90s 10 15 vacsiu vahu toto je nekonecny cvik, tento cvik treba uplne zreformovat
Ovh sh prs 7,5x2 90s 12 11 8
Leg curl 35j 90s 12 12 12 ok pridat
Lat pulld 40j 90s 12 12 10 ok
Seated calf rs 15j 90s 12 12 12 ok
Dead bug 60s/60s 1 1 este som dal 30s a potom som odumrel

12.08.2026
Goblet 20kg 120s 8 8 8 8 ok, este raz a potom zvysit
Rdl 15kgx2 120s 8 8 8 ok zvysovat reps
Bssq 7,5kgx2 120s 8/8 8/8 8/8
Chp 40j 90s 10 10 10
Srow 40j 90s 12 12 9
Pallof 12,5j 60s 10/10 10/10 10/10
Plank 12,5j 60s/60s 1 1
Seat calf 15j 90s

21.08.2026
Dumbbel dl 12,5kgx2 120s 12 12 12 pridat na 15kg, opakovania do 10, potom 12
Stepup 10kgx2 90s 16 16  16
Ovh sh prs 7,5kgx2 90s 12 12 11
Leg curl 40j 90s 12 12 10
Lat pulld 40j 90s 12 12 12
Seated calf 20j 90s 10 10 10
Dead bug nestihol som

26.08.2026
Včera som mal očkovanie. Celkovo sa citim slabší, takže cvičenie bude ligthovejšie.
Takže pri dalšom brať do ulvahy predchádzajúce
Goblet sq 20kg 120s 8 8 8 8
Rdl 15kgx2 120s 8 5
Bbsq 7,5kgx2
Chp 40j 90s 12 8 5
Srow 40j 90s 12 12 12
Pollof
Plank

01.09.2026
Dumbbell dl 15kgx2 120s 10 10 10 forma v zrkadle vyzerala ok
Stepup 10kgx2 90s 16/16 16/16 16/16 ok
Ovh sh prs 7,5x2 90s 12 12 12 ltt
Leg curl 40j 90s 12 12 12
Lat pulld 40j 90s 12 12 8 dosledok zvysenia vahy ma dumbbel dl
Deadbug 60s/60s 1 1

07.09.2026
Goblet sq 20kg 120s 8 10 10 10 ok
Rdl 15kgx2 120s 10 10 8 ok
Bssq 7,5kgx2 120s 8/8 8/8 8/8
Chp 40j 90s 12 12 10 ok
Srow 40j 90s 12 12 12
Pallof 12,5j 60s 12/12 12/12 12/12
Plank 60s/60s

11.09.2026
Dumbbell dl 15kgx2 120s 10 12 12
Stepup 10kgx2 90s 16 16 16
Ovhshprs 7,5x2 90s 12 12 9 - tu zistenie ze som mal cely cas zlu formu, treba drzat rucky blizsie ku vaham, tj 90 stupnov inak
Leg curl 40j 90s 12 12 12 ltt
Lat pulld 40j 90s 12 12 12 okk
Deadbug 60s/60s skip

22.09.2026
Goblet sq 20kg 120s 10 10 10 10
Rdl 15kgx2 120s 10 10 10 ok spokojnost
Bssq 7,5kgx2 120s 8/8 8/8 8/6 skusil som na boso a citim vyraznu asymetriu, pri drepe na pravé koleno som ho vedel zaťažiť ovela viac
Chp 40j 90s 10 10 10 dal som si záležať na forme podla webu, bolo to náročnejšie
Srow 40j 90s 12 12 12 ltt
Pallof 12,5j 60s 10/10 10/10
Plank 60s/60s 1 1

14.10.2026
Return to flight po troch týždňoch, takže dam menej opakovaní či sérií, váhy nechám rovnaké
Goblet sq 20kg 120s 8 8 8 8
Rdl 15kgx2 120s 8 8 8
Bssq 6kgx2 90s 8/8 5/5 8/8
Srow 40j 90s 10 10 10
Chp 40j 90s 10 10 10
Pallof 12,5j 60s x
Plank 60s 1 1

03.11.2026
RTF - znížená obtiažnosť
Dumbbel dl - 12,5kgx2 90s 12 12 12 - nabudúce už 15kg 10 opakovaní
Stepup 10kgx2 90s 12 12 12 - nabudúce už 16 opakovaní
Ovhshprs 5kgx2 90s 12 12 12 - nabudúce pridať váhu
Leg curl 40j 90s 12 12 12
Lat pulld 40j 90s 12 12 12
Dead bug 60s/60s 1 1

06.11.2026
Goblet sq 20kg 120s 10 10 10 8
Rdl 15kgx2 120s 10 8 8
Bssq 7,5kgx2 90s 8/8 8/8 8/8
Srow 45j 90s 10 10 10 ltt
Chp 40j 90s 12 12 10 zvysil som opakovania na 12 takze super narocne
Pallof 12,5j 60s x
Plank 60s 1 1

08.11.2026
Dumbbell dl 15kgx2 120s 10 10 10
Stepup 10kgx2 90s 16 16 16 nabuduce +vaha -opakovania
Ovhshprs 7kgx2 90s 12 12 10 ok
Leg curl 40j 90s 12 12 12 nabuduce +vaha
Lat pulld 45j 90s 10 10 7
Dead bug 60s/60s 1 1

10.11.2026
Goblet sq 20kg 120s 10 10 10 10
Rdl 15kgx2 120s 10 10 10
Bssq 7,5kgx2 90s 8/8 8/8 8/8
Srow 45j 90s 12 12 9 ok
Chp 40j 90s 12 12 12
Pallof 12,5j 60s 10/10 10/10 10/10
Plank 60s/60s 1 1

15.11.2026
Dumbbell dl 15kgx2 120s 12 12 12
Stepup 12,5kgx2 90s 10 10 10 pridat reps
Ovhshprs 7kgx2 90s 12 12 10
Leg curl 45j 90s 10 10 10
Lat pulld 45j 90s 10 10 8
Dead bug 60s/60s 1 1
Calf rs mach 20j 90s 12 12 12
Pozn.: 13teho som boulderoval, strašne mi to unavilo všelijaký obskurné svaly. Hlavne pulld trpel

17.11.2026
Goblet sq 20kg 120s 12 12 12 12
Rdl 15kgx2 120s 10 10 10
Bssq 7,5kgx2 90s 8/8 8/8 8/8
Srow 45j 90s 12 12 10
Chp 40j 90s 12 12 12
Pallof 15j 60s 10/10 10/10 10/10
Plank 60s/60s 1 1

25.11.2026
Dumbbell dl 15kgx2 120s 12 12 12 hrozne ez zrazu, pridat vahu
Stepup 12,5kgx2 90s 12 12 12
Ovhshprs 7kgx2 90s 12 12 11
Leg curl 45j 90s 10 10 10
Lat pulld 45j 90s x
Dead bug 60s/60s 1 1
Calf rs mach 25j 90s 12 12 12 kludne pridat vahu

28.11.2026
Goblet sq 24kg 120s 8 8 8 8
Rdl 15kgx2 120s 10 10 10
Bssq 7,5kgx2 90s 8/8 8/8 8/8 +vaha +resttime
Srow 45j 90s 12 12 11
Chp 45j 90s 10 10 8
Pallof 15j 60s 10/10 10/10 10/10
Plank 60s/60s 1 1
Calf rs mach 30j 90s 10 10 10

01.12.2026
Dumbbell dl 17,5kgx2 120s 10 10 10
Stepup 12,5kgx2 90s 12 14 14 (ale na nizsej lavicke)
Ovhshprs 7kgx2 90s 12 12 12
Leg curl 45j 90s
Lat pulld 45j 90s 12 10 8
Dead bug 60s/60s x
Calf rs mach 30j 90s 10 10 10

04.12.2026
Goblet sq 24kg 120s 10 10 10 10
Rdl 15kgx2 120s 11 10 10
Bssq 10kgx2 120s 8/8 8/8 8/8
Srow 45j 90s 12 12 10
Chp 45j 90s 12 12 8
Pallof 15j 60s x
Plank 60s/60s 1 1

08.12.2026
Dumbbell dl 17,5kgx2 120s 12 12 12
Stepup 12,5kgx2 90s 7/7 7/7 7/7 pridat vahu, kludne 20
Ovhshprs 7kgx2 90s 12 12 12
Leg curl 50j 90s 10 9 8
Lat pulld 45j 90s 12 12 8
Dead bug 60s/60s 1 1
Calf rs mach 35j 90s 10 10 10 skusil som rozne vahy, pri vysokych uz nemam plny range of motion, skusim lahsich 22,5 a viac opakovani`;

export type HistoricalLog = {
  id: string;
  date: string;
  details: string;
};

export const historicalLogs: HistoricalLog[] = originalLog
  .split(/(?=^\d{2}\.\d{2}\.\d{2,4}\s*$)/m)
  .map((entry, index) => {
    const [date, ...lines] = entry.trim().split('\n');
    return {
      id: `imported-${index}`,
      date,
      details: lines.join('\n').trim(),
    };
  })
  .filter((entry) => /^\d{2}\.\d{2}\.\d{2,4}$/.test(entry.date));
