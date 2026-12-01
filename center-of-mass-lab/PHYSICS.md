# Mechanics used by the lab

`physics.js` contains the simulation. Rendering and answer feedback are separate.
There is no rule that assigns an angle based on whether an answer is correct.

## Beam and upright plate

For a uniform bar, its own weight acts at its midpoint. Point loads are attached
to the bar. The moment of inertia includes the bar's central moment and all
parallel-axis terms. Rotation obeys

\[
I\ddot\theta=-g\sum_i m_i(x_i-x_p)\cos\theta.
\]

For an upright composite plate whose support is at \((x_p,y_p)\), the center of
mass relative to the support is \((d_x,d_y)\). Its equation is

\[
I\ddot\theta=-Mg(d_x\cos\theta-d_y\sin\theta),\qquad
I=I_{zz,\mathrm{COM}}+M(d_x^2+d_y^2).
\]

The support is an ideal frictionless hinge. An upright plate at its exact
balance point has zero initial torque but is top-heavy: a perturbation can make
it fall. The simulation starts exactly upright unless a perturbation is supplied.

Both equations use fourth-order Runge–Kutta with timesteps no larger than
1/240 simulation second. The engine has no artificial damping or answer lock.
The interface can pause once the angle is large enough to see the result. That
pause is a display stop; it is not a modeled collision.

## Horizontal plate in three dimensions

Uniform-density, nonoverlapping rectangles are combined by area-weighted
centroids. The full inertia tensor about the support includes the product of
inertia. The engine integrates Euler's rigid-body equation in body coordinates,

\[
I\dot{\boldsymbol\omega}+\boldsymbol\omega\times(I\boldsymbol\omega)
 =\boldsymbol\tau,\qquad
\boldsymbol\tau=\mathbf r_{\mathrm{COM}}\times M\mathbf g.
\]

A unit quaternion maps body coordinates into world coordinates. The support is
an ideal ball joint with no applied torque. The engine models tipping around a
fixed point; it does not model detachment, sliding, air drag, or contact with a
table. A plate balanced exactly at its planar center of mass has zero torque.

## Two-body orbits

Both bodies accelerate under the same inverse-square gravitational interaction.
The initial velocities produce a circular relative orbit, and the net momentum
is zero in the displayed barycentric frame. Velocity Verlet integrates the
positions and velocities with timesteps no larger than 1/1200 initial orbital
period. Neither body is held fixed.

Problems 6 and 7 use model masses and grid distances. The displayed coordinate frame puts the larger body at x = 0 at the initial instant. It stays inertial as both bodies orbit, so the barycenter keeps the same grid coordinates. A single distance scale applies to body radii, grid squares and motion.

Real-system presets are isolated circular two-body approximations, not
predicted ephemerides. Their initial separations are representative mean values.
The Earth–Moon preset omits solar perturbations, and the Sun–Earth preset omits
other planets. Body marker sizes can be enlarged for readability while the
orbital position geometry remains to scale.

## Verification

Run `node physics.test.mjs`. Checks include uniform-lamina mass and inertia,
both worksheet beam answers, tipping directions, upright instability,
three-dimensional torque and energy, and orbital energy, closure, and
barycenter conservation for both worksheet and astronomical systems.
