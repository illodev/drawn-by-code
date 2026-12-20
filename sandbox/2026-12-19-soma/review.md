# SOMA · Review

[Brief](brief.md) · [Automatic checks](review/auto.md) · [Engine sheet](review/sheet.jpg) · [Final film](review/film.jpg)

## Shape and tissue

Comparing the front, back and isolated vascular view exposed seams in the aortic outlets and abrupt coronary endings. The preparation step joins the outlets and the surface field supports finer, seeded curves. The new small branches are illustrative.

## Section

The original clipping plane left a shell. The updated pass counts crossings through closed muscle surfaces and shades the section. Small openings near papillary insertions were closed first. Open valve leaflets and some thin structures remain surfaces. Deep cuts can show small gaps, and components can overlap during separation.

## Motion and timing

The [five-second template](../../styles/soma/template.js) passed its review without warnings. The film review found two nearly uniform frames at 0.00 and 0.17 seconds during the opening fade. We kept both. The review reported no repeated-seek or flash warnings. The short approach to the valve dissolves to a separately rendered moving vessel. The beat is a timed deformation. Valve dynamics and blood flow have no physiological calibration.

## Delivery checks

The finished movie decoded to 600 frames at 24 fps, with 25 seconds of stereo AAC at 48 kHz. Measured integrated loudness was −17.1 LUFS and true peak was −1.7 dBTP. The geometry rebuild matched the packaged heart.js byte for byte in the build environment. The viewer was tested in Chrome at desktop and mobile viewport widths, including 320 pixels. With WebGL disabled it offered six fixed views.

## Site integration

The mobile preview exposed a WebGL viewport that kept its initial dimensions when the vessel received a canvas from the viewer. Setting the viewport after sizing the canvas restored the full image. The [browser checks](../../tests/labs.mjs) exercise both SOMA shots, the retina, shared views, keyboard navigation back from the film and non-WebGL fallbacks.
