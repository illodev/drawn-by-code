// Hands in the cel manner. Global: Hands. Needs Cel.
//
// A hand here is never built from a formula: it is traced on a reference of that grip seen
// from the camera's side (skill «hands»), point by point, in the reference's own pixels, and
// then placed on the character at her size. The references (the user's frames of 1990s TV
// anime and the studies of grips they sent) are kept out of the repo.
//
// The manner, measured on the anime frames:
// - A hand is one skin: the paint is one flat tone with no seams, and the ink is the contour
//   plus the few lines an animator draws inside it: the lines between the fingers, a tick at
//   a knuckle, the edge where the back of the hand turns into its side, the bone at the wrist.
// - Fingers are long and slim and taper to a small round tip (0.12–0.18 of their length
//   wide); the middle finger is longer than the back of the hand.
// - A fingertip is a soft round, never a point and never a blunt stub. A nail is drawn
//   wherever the back of a fingertip shows: a tongue that fills the fingertip and reaches
//   its end (0.7 of the finger's width, about one and a half times as long as wide, a thin
//   rim of finger round it), in a paler paint, with a fine line. A small oval set back from
//   the tip reads as a sticker.
// - The whole hand is about 3 W long (W: the width of the character's near eye), the face's
//   height from chin to hairline; the wrist is two thirds of the knuckles' width.
// - In a medium shot the skin is flat, as the face is; one hard-edged shade tone appears
//   only in a close-up of the hand itself.
const Hands = (() => {
    // --- holding a flat thing by its edge, seen from in front --------------------------------
    // Reference: a study of hands holding books, the hand on the right of the lower book.
    // What it shows: the hand as for a handshake, holding the thing by its lower corner. The
    // thumb is up and hidden behind the thing; the index (on top, lifted) and the middle
    // finger lie across the thing's front with their backs to us; the ring and little fingers
    // are folded under the thing's bottom edge, the little finger in front of the ring
    // finger's tip, their pads against the palm; below them the heel of the hand goes down
    // to the wrist; the forearm leaves towards the lower right.
    // Handedness: the palm faces the thing's edge (screen-left) and the hand points at us and
    // up, so a left hand has its thumb up (N × F) and its index on top: this is a LEFT hand
    // seen from in front of its owner. Flip it for a right hand.
    // Units: the reference's pixels; the hand is 128 from the wrist to the middle fingertip.
    const EDGE_HOLD = {
        at: [483, 648], // the middle of the wrist
        long: 128,
        // The thing is part of the tracing. Its corner on the hand's side is behind the ring
        // finger's first phalanx: its side edge goes up from there under the roots of the
        // middle finger and the index, its bottom edge runs away over the fold of the last
        // two fingers (the middle fingertip straddles it). Put the thing lower or further out
        // and those two fingers lie on its face while the heel of the hand shows under it as
        // a lump that belongs to nothing.
        corner: [463.5, 594],
        fills: [
            // the forearm, the back of the hand and its side, up to under the fingers' roots
            [[572.3, 689.5, 1], [519, 652.5], [514, 651], [509, 649], [504, 646.5], [500, 643.5], [498.5, 641], [497.5, 636.5], [496, 632], [494.5, 629], [494, 624], [494.5, 617],
                [494.5, 610], [494, 603], [495.5, 597], [496.5, 592], [496, 588.5], [493.5, 586], [491.5, 585.5, 1], [489, 585], [480, 583], [474, 581.5, 1], [466, 587, 1], [459, 598, 1],
                [454.8, 610, 1], [454.6, 616.2, 1], [455.2, 619.8], [455.9, 622.9], [457.2, 626.1], [458.8, 628.9], [460.9, 631.7], [463.4, 634.2], [465.6, 636.4], [467.2, 637.9], [467.9, 640.4], [468.2, 644.8], [468.5, 649], [470.5, 652], [474, 655.5], [478, 658.5], [482, 661],
                [485, 662.5], [489, 664], [492, 666], [496, 670.5], [500, 675], [505, 680], [510, 685], [514, 689], [555.8, 724.7, 1]],
            // the little finger, folded: along the ring finger to its joint, down the folded part
            // to its tip, and back up its inner side, which runs on as the fold where its pad
            // meets the palm (one smooth line: a corner there reads as a hook)
            [[494, 603, 1], [484, 601.2], [480.9, 602], [477.2, 603.4], [474.1, 603.8], [469.7, 602.9], [465.3, 601.7], [461.6, 600.9], [458.8, 600.4], [457, 600.9], [455, 602.6], [452.8, 604.9],
                [450.6, 607.6], [449.2, 610], [448.5, 612.6], [448.5, 615.4], [449, 617.6], [450, 619], [451.3, 619.6], [452.6, 619.2], [453.5, 617.8], [454.1, 615.6], [455.2, 613.6], [457, 612],
                [459.4, 611.2], [462, 611.2], [465, 611.9], [468, 613], [471, 614.4], [473.2, 615.8, 1], [494.5, 614, 1]],
            // the ring finger
            [[495.5, 597, 1], [492, 595.5], [490, 594], [485, 594.5], [479, 594], [472, 592.5], [466, 590.5], [461, 589], [456, 589.5], [452, 592], [449, 596], [446, 601], [444, 606],
                [442.8, 611], [442.3, 615], [443.1, 617.9], [445.2, 619], [447.6, 618.1], [448.8, 616.6, 1], [448.5, 615.4], [448.5, 612.6], [449.2, 610], [450.6, 607.6], [452.8, 604.9], [455, 602.6], [457, 600.9], [458.8, 600.4], [461.6, 600.9],
                [465.3, 601.7], [469.7, 602.9], [474.1, 603.8], [477.2, 603.4], [480.9, 602], [484, 601.2], [494, 603, 1]],
            // the middle finger
            [[496, 588.5, 1], [493.5, 586], [489, 585], [480, 583], [470, 580.5], [463, 579], [459, 578.5], [453, 583], [447, 588], [441, 593], [437, 596.8], [434.6, 599.8], [433.8, 602.3],
                [434.7, 604.1], [436.9, 604.7], [440, 603.7], [444, 601.2], [447.5, 598, 1], [449, 596], [452, 592], [456, 589.5], [461, 589], [466, 590.5], [472, 592.5], [479, 594], [485, 594.5], [490, 594],
                [492, 595.5], [495.5, 597, 1], [496.5, 592, 1]],
            // the index, lifted off the middle finger
            [[491.5, 585.5, 1], [490.5, 584], [490, 580.5], [488, 577.5], [484, 574.5], [480, 570], [477, 565], [474.5, 560.5], [471, 558.5], [465, 558], [460, 557], [455, 555.8],
                [450, 556.7], [445, 557.7], [442.3, 558.6], [440.5, 560], [439.7, 561.6], [440.5, 563.2], [442.3, 564.6], [445, 565.5], [448.5, 566.1], [452, 566], [457, 565.5], [460, 567], [464, 569], [468, 570.5],
                [470.5, 571.5, 1], [472, 576], [474, 581.5, 1], [480, 583], [489, 585, 1]],
        ],
        lines: [
            // the forearm's upper side, the hand's back, round the middle knuckle, along the
            // middle finger to its tip and back to where the ring finger crosses it
            { p: [[572.3, 689.5], [519, 652.5], [514, 651], [509, 649], [504, 646.5], [500, 643.5], [498.5, 641], [497.5, 636.5], [496, 632], [494.5, 629], [494, 624], [494.5, 617],
                [494.5, 610], [494, 603], [495.5, 597], [496.5, 592], [496, 588.5], [493.5, 586], [489, 585], [480, 583], [470, 580.5], [463, 579], [459, 578.5], [453, 583], [447, 588],
                [441, 593], [437, 596.8], [434.6, 599.8], [433.8, 602.3], [434.7, 604.1], [436.9, 604.7], [440, 603.7], [444, 601.2], [447.5, 598]], taper: [0, 0.04] },
            // the index: out of the knuckle, round its tip and back under to the middle finger
            { p: [[490.5, 584], [490, 580.5], [488, 577.5], [484, 574.5], [480, 570], [477, 565], [474.5, 560.5], [471, 558.5], [465, 558], [460, 557], [455, 555.8], [450, 556.7],
                [445, 557.7], [442.3, 558.6], [440.5, 560], [439.7, 561.6], [440.5, 563.2], [442.3, 564.6], [445, 565.5], [448.5, 566.1], [452, 566], [457, 565.5], [460, 567], [464, 569], [468, 570.5], [470.5, 571.5, 1],
                [472, 576], [474, 581.5]], taper: [0.04, 0.04] },
            // between the middle and ring fingers, then the ring finger's outside to its tip
            { p: [[492, 595.5], [490, 594], [485, 594.5], [479, 594], [472, 592.5], [466, 590.5], [461, 589], [456, 589.5], [452, 592], [449, 596], [446, 601], [444, 606], [442.8, 611],
                [442.3, 615], [443.1, 617.9], [445.2, 619], [447.6, 618.1], [448.8, 616.6]], taper: [0.12, 0.04] },
            // between the ring and little fingers, down the little finger's folded part, round
            // its tip and up its inner side into the fold where its pad meets the palm
            { p: [[484, 601.2], [480.9, 602], [477.2, 603.4], [474.1, 603.8], [469.7, 602.9], [465.3, 601.7], [461.6, 600.9], [458.8, 600.4], [457, 600.9], [455, 602.6], [452.8, 604.9],
                [450.6, 607.6], [449.2, 610], [448.5, 612.6], [448.5, 615.4], [449, 617.6], [450, 619], [451.3, 619.6], [452.6, 619.2], [453.5, 617.8], [454.1, 615.6], [455.2, 613.6], [457, 612],
                [459.4, 611.2], [462, 611.2], [465, 611.9], [468, 613], [471, 614.4], [473.2, 615.8]], taper: [0.14, 0.3] },
            // the side of the hand down to the wrist, and the forearm's under side
            { p: [[454.6, 616.2], [455.2, 619.8], [455.9, 622.9], [457.2, 626.1], [458.8, 628.9], [460.9, 631.7], [463.4, 634.2], [465.6, 636.4], [467.2, 637.9], [467.9, 640.4], [468.2, 644.8], [468.5, 649], [470.5, 652], [474, 655.5], [478, 658.5], [482, 661],
                [485, 662.5], [489, 664], [492, 666], [496, 670.5], [500, 675], [505, 680], [510, 685], [514, 689], [555.8, 724.7]], taper: [0.04, 0] },
            // the little finger's knuckle, a crease on the middle one, the edge where the back
            // of the hand turns into its side (broken), the fold under the little finger, the bone
            // at the wrist
            { p: [[482, 604.5], [486, 605], [488, 607], [489, 611], [490, 614.5]], fine: true },
            { p: [[485, 592], [489.5, 591]], fine: true },
            { p: [[470, 618.5], [470, 623], [469.3, 626.5]], fine: true },
            { p: [[469, 631], [468.5, 636], [467.5, 639.5]], fine: true },
            { p: [[471, 616], [475, 621], [477, 623.5]], fine: true },
            { p: [[499.5, 645], [499.5, 649], [498, 652], [497, 653.5]], fine: true },
        ],
        // The nails, as the anime frames draw them: a tongue on the back of the fingertip that
        // reaches its end, with a rim of finger round it. They are seen as each finger is: the
        // fingers curl round the thing, so the backs of their tips turn away from us from the
        // index (almost facing us, a little from above) to the little finger (side on). A nail
        // is as wide as the back we see of it and lies against the side the back is turned to
        // (the outside of the curl: up for the index, up-left for the middle finger, left for
        // the last two), where the finger's own contour is its edge; the pad shows as the
        // rim on the other side. Four nails facing the camera on curled fingers read as
        // stickers.
        // end: the nail's far end, d: the way the fingertip points, long × wide (as seen),
        // in: the paint shape (fills[n]) of its finger, which cuts it.
        nails: [
            { end: [440.9, 560.7], d: [-0.97, 0.22], long: 8.6, wide: 5.2, in: 4 },
            { end: [434.7, 601.5], d: [-0.72, 0.69], long: 8.2, wide: 4.6, in: 3 },
            { end: [443.3, 617], d: [-0.12, 0.99], long: 6.2, wide: 3, in: 2 },
            { end: [449.6, 618], d: [0.1, 1], long: 4.6, wide: 2.4, in: 1 },
        ],
    };

    // --- pointing along a row, seen from the thumb's side ---------------------------------------
    // Reference: the user's sheet of hand poses, the second hand of its top row (a wagging
    // index), traced under a 16× grid (engine/reference.mjs grid).
    // What it shows: the hand palm down, pointing to screen-left, seen from the thumb's side
    // and a little from in front. The index is out at its full length, bowed up at the tip as
    // a finger is when it presses on something; its nail is on its upper side, seen almost
    // edge-on. Behind its root the other three fingers are folded: the first phalanx of each
    // goes down from its knuckle (a tick each on the back of the hand) with a line between
    // them, and their tips are tucked under. The thumb lies under the fist, pointing the way
    // the index does, its back and nail to us. The back of the hand rises to the wrist; under
    // the wrist is the heel of the thumb. The forearm leaves to the right (the reference stops
    // at the wrist: the forearm here goes on along its axis, widening as a boy's does, far
    // enough to leave the frame of a shot the hand comes into from its side).
    // Handedness: palm down (N = −y), fingers to screen-left (F = −x): the thumb is on F × N
    // = towards us for a RIGHT hand. Flip it for a left hand pointing right.
    // Manner: the index and the thumb are slimmer than the study's and end in a small round;
    // the study's boxy planes are kept only as the two lines between the folded fingers, the
    // fold under them and one shade tone (a close-up of the hand has it).
    // Units: the reference's pixels; 97 from the middle of the wrist to the index's tip.
    const POINT = {
        at: [190.8, 46.5], // the middle of the wrist
        long: 97,
        tip: [94.4, 58.2], // the index's end, and where its pad touches (the lower side of the tip)
        pad: [97.2, 61.6],
        fills: [
            // the back of the hand, the fist and the forearm
            [[139.5, 55.2, 1], [145, 54.3], [150, 53.5], [155, 52.7], [160, 51.9], [165, 50.9], [168.2, 49.8], [171, 48.2], [173.3, 46.3], [175.4, 44.7], [178, 43.6], [182, 42.5], [186, 41.4], [189.5, 40.1],
                [197, 37.6], [218.3, 32.3], [257, 21.8], [310.3, 8], [466, -31, 1], [472, -1, 1], [315.1, 29.6], [261, 40.2], [221.8, 47.6], [197, 52.4], [193, 53.1], [190.4, 54.8], [188.6, 57.6], [187, 60.6], [185, 63.2],
                [182.4, 65], [179.4, 66], [176.6, 67.4], [175.6, 70], [173.8, 73.4], [170.5, 76.8], [166.5, 80.3], [163.4, 83], [160.5, 84.5], [156, 85.2], [151, 85.6], [147, 85.2], [144, 83.6],
                [142.9, 81.5], [142.3, 77], [141.5, 72], [140.6, 68, 1]],
            // the thumb, under the fist
            [[142.8, 82.4, 1], [140.2, 84.5], [137, 86.6], [133.2, 88.2], [130, 89.3], [128, 90.3], [127.1, 91.8], [127.5, 93.6], [129.2, 95], [132, 95.8], [135.5, 95.6], [139, 94.6], [142.6, 92.6], [145.6, 89.8],
                [148.2, 86.9], [150.5, 85.6, 1], [150, 82, 1], [145, 80.5, 1]],
            // the index
            [[139.5, 55.2, 1], [137, 57], [134, 58.3], [130, 59.2], [125, 59.8], [120, 60.5], [116, 60.7], [112.5, 60.3], [110, 59.7], [106, 59], [103, 57.8], [100, 55.9], [98, 54.5], [96.6, 53.9], [95.3, 54.4],
                [94.5, 55.8], [94.3, 57.6], [94.9, 59.5], [96.4, 61.3], [98.6, 62.9], [101.5, 64.5], [104.5, 65.9], [108, 67.1], [113, 68], [118, 68.6], [123, 68.8], [128, 68.8], [133, 68.7], [137, 68.4], [140.6, 68, 1]],
        ],
        lines: [
            // the forearm's upper side and the back of the hand, to the index's knuckle
            { p: [[466, -31], [310.3, 8], [257, 21.8], [218.3, 32.3], [197, 37.6], [189.5, 40.1], [186, 41.4], [182, 42.5], [178, 43.6], [175.4, 44.7], [173.3, 46.3], [171, 48.2], [168.2, 49.8], [165, 50.9], [160, 51.9],
                [155, 52.7], [150, 53.5], [145, 54.3], [139.5, 55.2], [137, 57]], taper: [0, 0.03] },
            // the index: out of the knuckle, round its tip and back along its under side to the web
            { p: [[138, 56.2], [134, 58.3], [130, 59.2], [125, 59.8], [120, 60.5], [116, 60.7], [112.5, 60.3], [110, 59.7], [106, 59], [103, 57.8], [100, 55.9], [98, 54.5], [96.6, 53.9], [95.3, 54.4], [94.5, 55.8],
                [94.3, 57.6], [94.9, 59.5], [96.4, 61.3], [98.6, 62.9], [101.5, 64.5], [104.5, 65.9], [108, 67.1], [113, 68], [118, 68.6], [123, 68.8], [128, 68.8], [133, 68.7], [137, 68.4], [140.6, 68]], taper: [0.05, 0.03] },
            // the front of the fist, down to where the thumb comes out
            { p: [[140.6, 68], [141.5, 72], [142.3, 77], [142.8, 80.6], [142.8, 82.4]], taper: [0.05, 0.1] },
            // the thumb: its upper side, round its tip, its under side back to the fist
            { p: [[143.6, 81.6], [140.2, 84.5], [137, 86.6], [133.2, 88.2], [130, 89.3], [128, 90.3], [127.1, 91.8], [127.5, 93.6], [129.2, 95], [132, 95.8], [135.5, 95.6], [139, 94.6], [142.6, 92.6], [145.6, 89.8],
                [148.2, 86.9], [150.5, 85.6]], taper: [0.08, 0.05] },
            // under the folded fingers, up the hand's far side to the heel of the thumb, the wrist
            // and the forearm's under side
            { p: [[149.6, 85.7], [156, 85.2], [160.5, 84.5], [163.4, 83], [166.5, 80.3], [170.5, 76.8], [173.8, 73.4], [175.6, 70], [176.6, 67.4], [179.4, 66], [182.4, 65], [185, 63.2], [187, 60.6],
                [188.6, 57.6], [190.4, 54.8], [193, 53.1], [197, 52.4], [221.8, 47.6], [261, 40.2], [315.1, 29.6], [472, -1]], taper: [0.04, 0] },
            // between the folded fingers (middle | ring, ring | little): down from the knuckles
            // and on along the fold of each
            { p: [[149.6, 60.4], [148.6, 66], [147.5, 71.5], [147, 75], [147.6, 77], [149.6, 78.6], [153, 80], [157.5, 81.6]], taper: [0.25, 0.3] },
            { p: [[159.6, 61.4], [157, 65], [154.6, 68.8], [153.8, 71], [154.3, 72.8], [156, 74.8], [158.6, 77.8], [160.6, 80.2]], taper: [0.25, 0.3] },
            // a tick at each knuckle, the crease across the index's knuckle, its two joints, the
            // fold of its web, a tendon on the back of the hand, the wrist
            { p: [[144.2, 59.9], [145.2, 58.3], [146, 57]], fine: true },
            { p: [[151, 58.4], [152.8, 57], [154.4, 56.1]], fine: true },
            { p: [[165, 60.5], [166.6, 59.5], [168.2, 58.7]], fine: true },
            { p: [[139.9, 57.2], [140.5, 60], [140.6, 63.4]], fine: true },
            { p: [[127.2, 60.1], [127.7, 61.7], [127.5, 63.2]], fine: true },
            { p: [[111.3, 60.6], [111.8, 62], [111.6, 63.3]], fine: true },
            { p: [[134.8, 63.8], [137.4, 65], [139.8, 66.6]], fine: true },
            { p: [[172.4, 52.4], [174.5, 51.5], [176.6, 50.8]], fine: true },
            { p: [[187.6, 44.6], [189.2, 46.8], [189.6, 49.4]], fine: true },
        ],
        // the nails: the index's on its upper side, seen almost edge-on, against the finger's
        // own contour; the thumb's facing us
        nails: [
            { end: [95.5, 55.2], d: [-0.86, -0.51], long: 7.4, wide: 3.1, in: 2 },
            { end: [127.9, 92.4], d: [-0.95, 0.3], long: 6.6, wide: 4.6, in: 1 },
        ],
        // the one shade tone (light from above): under the index, the folded fingertips and
        // the hand's far side with the heel of the thumb and the forearm's under side, under
        // the thumb. in: the paint shape that cuts each.
        shades: [
            { p: [[95.4, 61.4], [99, 62.2], [104, 63.8], [110, 65], [118, 65.7], [128, 65.7], [137, 65.2], [141, 64.6], [142, 70], [128, 71], [112, 70.5], [100, 68], [94, 64]], in: 2 },
            { p: [[142.2, 79.4], [147.6, 77.4], [149.6, 78.6], [153, 80], [157.5, 81.6], [161.5, 83.2], [160.6, 80.2], [158.6, 77.8], [156, 74.8], [154.3, 72.8], [153.8, 71], [154.6, 68.8], [157, 65], [159.6, 61.4], [166, 60.8],
                [172, 62.4], [178, 59.6], [184, 55.8], [190, 51.6], [197, 49], [222, 43], [261, 34.7], [316, 23], [472, -10], [480, 10], [320, 42], [200, 70], [165, 92], [140, 88]], in: 0 },
            { p: [[126.5, 93], [130, 93.5], [135, 93.2], [139.5, 91.4], [143.5, 88.4], [147, 85.4], [152, 86], [146, 95], [134, 98], [126, 96.5]], in: 1 },
        ],
    };

    /**
     * Where a traced hand goes. T: to [x, y] (where its wrist lands), k (units per traced
     * pixel: the hand's length in the drawing over H.long), turn (radians), flip (the other
     * hand). Returns the function that carries a spec across.
     */
    function carry(H, T) {
        const c = Math.cos(T.turn ?? 0), s = Math.sin(T.turn ?? 0), k = T.k ?? 1, f = T.flip ? -1 : 1;
        return (spec) => spec.map((p) => {
            const x = (p[0] - H.at[0]) * k * f, y = (p[1] - H.at[1]) * k;
            return [T.to[0] + x * c - y * s, T.to[1] + x * s + y * c, p[2]];
        });
    }

    /**
     * A nail in the tracing's units: a tongue from its round base to its end at the fingertip,
     * its sides almost parallel, a little narrower towards the end.
     */
    function tongue(n) {
        const l = Math.hypot(n.d[0], n.d[1]) || 1, dx = n.d[0] / l, dy = n.d[1] / l, L = n.long, h = n.wide / 2;
        // (u: from the base to the end, v: across)
        return [[0, 0], [0.05, -0.56], [0.2, -0.93], [0.5, -1], [0.78, -0.9], [0.93, -0.56], [1, 0], [0.93, 0.56], [0.78, 0.9], [0.5, 1], [0.2, 0.93], [0.05, 0.56]]
            .map(([u, v]) => [n.end[0] - dx * L * (1 - u) - dy * h * v, n.end[1] - dy * L * (1 - u) + dx * h * v]);
    }

    /**
     * Draws a traced hand: the paint as one skin, the nails on it, then the ink.
     * o: fill, nail (the two paints), shade (the one shade tone, for a close-up), ink, seed, shadow { dx, dy, color, alpha, on } (the
     * fingers' hard shadow on what they hold, laid first; on: the spec it is kept inside).
     */
    function draw(g, H, T, o = {}) {
        const m = carry(H, T);
        if (o.shadow) {
            const lay = () => {
                g.save();
                g.globalAlpha = o.shadow.alpha ?? 0.25;
                g.fillStyle = o.shadow.color;
                g.beginPath();
                for (const sh of H.fills.slice(1)) {
                    const pts = Cel.path(Cel.move(m(sh), o.shadow.dx, o.shadow.dy), true);
                    g.moveTo(pts[0][0], pts[0][1]);
                    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
                    g.closePath();
                }
                g.fill('nonzero'); // one flat shadow: the fingers' shadows must not add up where they overlap
                g.restore();
            };
            if (o.shadow.on) Cel.within(g, o.shadow.on, lay);
            else lay();
        }
        H.fills.forEach((sh) => Cel.fill(g, m(sh), o.fill));
        // a close-up's one shade tone, each patch cut by the paint shape it lies on
        if (o.shade) (H.shades ?? []).forEach((sh) => Cel.within(g, m(H.fills[sh.in]), () => Cel.fill(g, m(sh.p), o.shade)));
        // the nails go under the ink: where a nail lies against its finger's side, the
        // finger's contour is the nail's edge
        (H.nails ?? []).forEach((n, i) => {
            const nail = () => Cel.piece(g, { shape: m(tongue(n)), fill: o.nail, seed: (o.seed ?? 'hd') + 'n' + i, line: { w: Cel.FINE * 0.8 } });
            if (n.in != null) Cel.within(g, m(H.fills[n.in]), nail);
            else nail();
        });
        H.lines.forEach((l, i) => Cel.line(g, m(l.p), {
            w: l.fine ? Cel.FINE * 0.85 : Cel.LINE, color: o.ink, seed: (o.seed ?? 'hd') + i,
            taper: l.taper ?? (l.fine ? [0.3, 0.35] : [0.06, 0.06]), tip: l.fine ? 0.2 : 0.45,
        }));
    }

    return { EDGE_HOLD, POINT, carry, draw };
})();
