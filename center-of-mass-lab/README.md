# Center of Mass Lab

A full-screen classroom lab matching the accompanying two-page worksheet.

Choose a problem, calculate a prediction, and test it. Move the support by touch or mouse in the grid view, use the sliders, or type a number (fractions such as `7/2` are accepted). Show method explains the setup. Show centers reveals the geometric center of mass. For the last two problems, Test switches to a 3D view of the horizontal plate. Orbits have pause and speed controls.

Progress saves on this device. Save / share creates a link containing the current answers and results, plus a downloadable JSON backup. Open backup restores a downloaded file. Nothing is sent to a server by the app.

## Worksheet sequence

| Problem | Model | Requested answer |
| --- | --- | --- |
| 1 | 12 m beam, 6 kg bar, 12 kg load at x=0, pivot x=4 | Unknown mass at x=10 |
| 2 | 16 m beam, 8 kg bar, 16 kg load at x=16, pivot x=10 | Unknown mass at x=2 |
| 3 | L plate divided into three rectangles | Derive x_c from lever balance |
| 4–5 | Uniform grid plates | x coordinate |
| 6–7 | Fictional two-body systems | Barycenter from the larger body |
| 8–9 | Uniform horizontal grid plates | x and y coordinates |

Earth–Moon and Sun–Earth are extra explorations using NASA masses and mean distances. They are isolated, initially circular two-body approximations, not current ephemerides. Body sizes are enlarged, while orbital paths share a physical distance scale. A separate inset magnifies the primary body's small barycentric orbit.

## Physics

The app calculates torque and inertia, then integrates Newtonian rigid-body motion. Orbital forces use inverse-square gravity and velocity Verlet. See [PHYSICS.md](PHYSICS.md) for equations and idealizations. Supports are ideal fixed pivots: slipping, detachment and ground collisions are not simulated. Failed tipping tests stop at 65 degrees. Upright exact balance is unstable to disturbances. The horizontal 3D plate is an ideal thin lamina on a spherical pivot.

No build or third-party runtime dependencies. Serve this directory using any static HTTP server. Run physics checks with `node physics.test.mjs`.

## Sources

- [NASA: Barycenters](https://spaceplace.nasa.gov/barycenter/en/)
- [NASA: Moon fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html)
- [NASA: Earth fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html)
- [NASA: Sun fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)
- [OpenStax: Conditions for Static Equilibrium](https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium)
