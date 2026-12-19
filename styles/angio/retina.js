// Study profile with the same scene API as the generic detector. See bacud.js for attribution.
globalThis.RetinaStudy = function(env,seed=8) {
  const detector=Angio.fluorescein({
    photometry:Photometry,exposure:BacudExposure,
    disc:[530,225],field:[354,290,358],
    fades:new Set(['sup','upperInner','innerA']),
    macula:[320,242],
    // Local light patches relative to the disc centre.
    patches:[
      [-9,-3,38,33,-12],[-7,-31,17,10,-16],[-13,14,18,14,-13],
      [-32,-31,10,7,23],[-42,-9,6,19,23],[-29,24,12,15,51],
      [-51,14,6,14,-22],[0,39,23,11,15],[29,-18,8,18,20],
      [43,15,15,14,-13],[28,32,8,7,16],[59,-14,18,38,-6],
      [1,-41,18,8,8],[-32,-11,11,16,-3],[-15,-6,9,10,5],
      [10,4,10,9,-4],[12,21,11,11,5],[-6,18,7,9,-6]
    ]
  });
  return Angio.make(env).scene('retina',RetinaBacud,{detector,seed,spacing:7.8,rounds:48});
};
