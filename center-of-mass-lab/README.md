# Center of Mass Lab

A full-screen classroom lab matching the accompanying two-page worksheet.

Choose a problem, calculate a prediction, and test it. Move the support by touch or mouse in the grid view, use the sliders, or type a number (fractions such as `7/2` are accepted). Problem 3 derives the horizontal center of mass from the balance of an upright U-shaped plate. Its three pieces are the left tower, the full base and the right tower. Reset returns a trial support to the symbolic balance diagram. Students mark the derivation complete after writing it. The other problems use that derived result rather than displaying a ready-made formula.

For the last two problems, Test switches to a 3D view of the horizontal plate. Drag with a mouse, pen or one finger to orbit the camera; use two fingers to pinch the scene scale. Front, side, overhead and perspective presets, Reset view, and a plate-opacity slider are available. The stationary square-pyramid fulcrum and the moving plate share one perspective camera. Plate faces are translucent and sorted with fulcrum faces by depth. In top view, dragging places the support instead of rotating the camera. Touch inputs use Pointer Events, capture and cancellation; the canvas does not scroll during a gesture. Orbits have pause and speed controls.

Progress saves on this device. Save / share creates a link containing the current answers and results, plus a downloadable JSON backup. Open backup restores a downloaded file. Nothing is sent to a server by the app.

## Worksheet sequence

| Problem | Model | Requested answer |
| --- | --- | --- |
| 1 | 12 m beam, 6 kg bar, 12 kg load at x=0, pivot x=4 | Unknown mass at x=10 |
| 2 | 16 m beam, 8 kg bar, 16 kg load at x=16, pivot x=10 | Unknown mass at x=2 |
| 3 | U plate with a left tower, full base and right tower | Derive x_c from lever balance |
| 4 | Uniform plate divided into three rectangles | x coordinate |
| 5 | Unequal U shape with three rectangles | x coordinate |
| 6 | Planet and moon on a grid (8:1 masses, 18 units apart) | Barycenter inside the planet |
| 7 | Star and planet on a grid (5:1 masses, 24 units apart) | Barycenter inside the star |
| 8–9 | Uniform horizontal grid plates | x and y coordinates |

In the two worksheet orbits, each grid square is one unit. Body radii are drawn to scale and the larger body starts at the origin. Students can tap a grid line or type their prediction. When they test it, the view zooms out to fit both paths. The predicted marker and true barycenter remain at fixed worksheet coordinates as the bodies move.

Earth–Moon and Sun–Earth are extra explorations using NASA masses and mean distances. They are isolated, initially circular two-body approximations, not current ephemerides. Body sizes are enlarged, while orbital paths share a physical distance scale. A separate inset magnifies the primary body's small barycentric orbit.

## Physics

The app calculates torque and inertia, then integrates Newtonian rigid-body motion. Orbital forces use inverse-square gravity and velocity Verlet. See [PHYSICS.md](PHYSICS.md) for equations and idealizations. Supports are ideal fixed pivots: slipping, detachment and ground collisions are not simulated. Failed tipping tests stop at 65 degrees. Upright exact balance is unstable to disturbances. The horizontal 3D plate is an ideal thin lamina on a spherical pivot.

No build or third-party runtime dependencies. Serve this directory using any static HTTP server. Run checks with `node physics.test.mjs`, `node camera.test.mjs`, and `node worksheet.test.mjs`.

## Sources

- [NASA: Barycenters](https://spaceplace.nasa.gov/barycenter/en/)
- [NASA: Moon fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html)
- [NASA: Earth fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html)
- [NASA: Sun fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)
- [OpenStax: Conditions for Static Equilibrium](https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium)
