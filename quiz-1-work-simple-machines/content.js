/* Teaching sequence and question-by-question coaching for the Grade 8 review. */
window.QContent = {
  lessons: [
    {
      title: 'When does a force do work?', topic: 'Work', kind: 'work',
      preset: { mode: 'push', force: 12 },
      idea: 'A force transfers energy when an object moves along or against that force. Only the part of the force parallel to the displacement counts.',
      formula: 'W = F<sub>parallel</sub> × d',
      prompt: 'Run the cart and turn on Readings. Pause twice. How does the work done by the push change as the cart travels farther?',
      hints: ['Trace the force arrow and the path of the cart with two fingers. Which way does each point?', 'Switch to the carry trial. The support force points up while the load travels horizontally. How much of that support force points forward?'],
      example: 'A 12 N horizontal pull moves a cart 6 m in the same direction. Work = 12 N × 6 m = 72 N·m = 72 J. One newton-meter of work is one joule.'
    },
    {
      title: 'Where does the energy go?', topic: 'Energy', kind: 'lift',
      preset: { mass: 3, time: 4 },
      idea: 'An upward pull can raise an object and speed it up. Gaining height increases gravitational potential energy. Gaining speed increases kinetic energy.',
      formula: 'ΔPE = mgΔh    ·    KE = ½mv²',
      prompt: 'Follow the load from rest until it reaches the top. What two observations show that two forms of energy have increased?',
      hints: ['Use the floor as a fixed height reference. Then compare the load’s speed near the start and near the end.', 'An accelerating lift needs an upward force greater than the load’s weight. Part of the input work increases the load’s speed.'],
      example: 'A 3 kg mass gaining 3 m of height gains 3 × 9.8 × 3 = 88.2 J of gravitational potential energy. If it also speeds up, the lifter supplies additional energy.'
    },
    {
      title: 'How quickly is work done?', topic: 'Power', kind: 'lift',
      preset: { mass: 3, time: 4 },
      idea: 'Average power measures energy transferred per second. One watt equals one joule per second. Compare both the amount of work and the elapsed time.',
      formula: 'P<sub>avg</sub> = W ÷ Δt',
      prompt: 'Run the same mass with two different lift times. Which run demands more average power? Check whether its final speed also changes.',
      hints: ['For each run, read the work when the load reaches the top. Divide it by that run’s lift time.', 'The load starts from rest in each run. Finishing the same rise sooner requires greater acceleration, so the faster run also ends with more kinetic energy.'],
      example: 'Two motors each do 84 J of work. One takes 7 s, so its average power is 12 W. The other takes 3 s, so its average power is 28 W.'
    },
    {
      title: 'Trade force for distance', topic: 'Mechanical advantage', kind: 'ramp',
      preset: { length: 3.6 },
      idea: 'An ideal ramp lets a smaller force act over a longer path. For the same load and vertical rise, the input work equals the useful output work.',
      formula: 'MA = F<sub>out</sub> ÷ F<sub>in</sub><br>IMA<sub>ramp</sub> = length ÷ rise',
      prompt: 'Lengthen the ramp and raise the same cart to the same platform. Predict what happens to the required pull and the distance pulled.',
      hints: ['Measure the input path along the ramp and the output rise vertically. The ratio compares those two distances.', 'In this steady-speed model, the useful output force is the weight lifted. Compare that weight with the pull parallel to the ramp.'],
      example: 'A 3.6 m ramp rises 1.2 m. Its ideal mechanical advantage is 3. A 58.8 N load needs a steady pull of 19.6 N on this frictionless ramp.'
    },
    {
      title: 'Read a lever from its middle', topic: 'Levers', kind: 'lever',
      preset: { layout: 'pivot' },
      idea: 'Mark the fulcrum, input effort, and load. The middle part gives the class. First class has fulcrum in the middle, second has load, and third has effort.',
      formula: 'At balance, input torque = output torque',
      prompt: 'Try the three middle-part layouts. Trace the swing at each end. Which layout can make the load travel farther than the effort point?',
      hints: ['The fulcrum is the pivot. The input acts where you apply force. The output acts where the tool pushes or pulls the load.', 'Points farther from the pivot sweep longer arcs for the same turn. A longer effort arm also creates more torque for the same perpendicular force.'],
      example: 'On a seesaw, a 30 N force acts 0.60 m from the fulcrum. Its torque is 18 N·m. A perpendicular 60 N force on the opposite side, 0.30 m away, balances it.'
    },
    {
      title: 'Track the effort and the load', topic: 'Lever diagrams', kind: 'lever',
      preset: { layout: 'pry' },
      idea: 'A tool diagram can show forces and distances at the same time. First identify what the hand moves and what the tool moves. Then track each point’s travel.',
      formula: 'F<sub>in</sub> × d<sub>in</sub> = F<sub>out</sub> × d<sub>out</sub>',
      prompt: 'Use the pry bar to raise the lid. Which point travels farther during the same turn? Which point exerts the larger force?',
      hints: ['Trace the handle tip from its starting position to its ending position. Repeat for the contact point at the lid.', 'A force arrow indicates a push or pull. A distance measurement compares two positions and uses length units.'],
      example: 'Suppose the hand travels 15 cm while a lid rises 3 cm. In an ideal model, the load can receive five times the hand force over one-fifth the distance.'
    },
    {
      title: 'Follow a pulley rope', topic: 'Pulleys', kind: 'pulley',
      preset: { rig: 'fixed' },
      idea: 'A fixed pulley can redirect your effort. A moving pulley can share the load across several rope segments. Assume a light rope and frictionless pulley wheels.',
      formula: 'Ideal MA = number of supporting rope segments',
      prompt: 'Switch between the fixed and moving pulley. How much rope must you pull to raise the load the same distance in each setup?',
      hints: ['Count the rope segments that actually lift the moving block. Ignore segments that only change the pulling direction.', 'Each supporting segment shortens as the block rises. The pulled end must supply their total change in length.'],
      example: 'Two vertical rope segments support a 60 N load equally. Each has 30 N of tension. Raising the load 0.20 m requires pulling 0.40 m of rope.'
    },
    {
      title: 'Turn a wheel and axle', topic: 'Wheel and axle', kind: 'wheel',
      idea: 'A wheel and its axle turn together. A hand at the outer rim travels farther per turn than a rope wound around the smaller axle.',
      formula: 'Ideal MA = wheel radius ÷ axle radius',
      prompt: 'Increase the wheel radius while keeping the load fixed. What happens to the hand force needed to turn it?',
      hints: ['Both circles make the same number of turns. Trace the distance traveled around each circumference.', 'A larger radius gives the same tangential hand force more torque. Less force is needed to balance the same load torque.'],
      example: 'A hand wheel of radius 16 cm turns an axle of radius 4 cm. On this ideal winch, 10 N of tangential hand force can balance a 40 N hanging load.'
    },
    {
      title: 'Drive a wedge between two surfaces', topic: 'Wedges', kind: 'wedge',
      idea: 'A wedge moves forward while its inclined faces push material apart. A longer wedge of the same thickness spreads that separation over more input travel.',
      prompt: 'Compare a short wedge and a long wedge of equal thickness. For the same forward travel, which one separates the blocks more?',
      hints: ['Watch the wedge tip and one block. What is the angle between the direction it is driven and the direction each block moves?', 'For a fixed thickness, a longer face has a gentler incline. Predict how the force needed for a given separating load changes.'],
      example: 'A doorstop advances beneath a door. Its thin end fits under first, and a progressively thicker section presses upward as you push it farther in.'
    },
    {
      title: 'Unwrap a screw thread', topic: 'Screws', kind: 'screw',
      idea: 'A screw wraps an inclined plane around a cylinder. With a single thread, one complete turn advances the screw by one pitch, the space between adjacent threads.',
      formula: 'Advance = number of turns × pitch',
      prompt: 'Compare two thread pitches. Which one takes more turns to lift the same distance? Predict how the required force changes.',
      hints: ['The handle travels one circumference for each complete turn. Count how far the load moves along the screw in that time.', 'With the same handle radius, a smaller pitch gives a longer input path per unit of lift. That increases ideal mechanical advantage.'],
      example: 'A single-start screw with a pitch of 3 mm advances 12 mm in four turns. A pitch of 2 mm requires six turns for the same advance.'
    },
    {
      title: 'Connect simple machines', topic: 'Compound machines', kind: 'compound',
      idea: 'A compound machine combines two or more simple machines. Follow the input at the first part, the motion passed between parts, and the useful output at the end.',
      prompt: 'Trace how a push on the crank reaches the load. Where does the system rotate? Where does the rope move in a straight line?',
      hints: ['Look for parts that move together around one axis and for rope segments that help hold up the load.', 'Change the crank length. Trace one complete chain from the new input motion to the output force at the load.'],
      example: 'On scissors, the handles and blades pivot as levers. The sharpened blade edges act as wedges where they press the material apart.'
    },
    {
      title: 'Account for friction', topic: 'Efficiency', kind: 'friction',
      idea: 'Efficiency compares useful output work with input work. When surfaces slide, friction can transfer some input energy to thermal energy in the surroundings.',
      formula: 'Efficiency = (useful output work ÷ input work) × 100%',
      prompt: 'Raise the same sled to the same height twice. Increase friction for the second run. Which energy quantities change?',
      hints: ['The sled moves at a steady speed. Its gain in gravitational potential energy depends on its mass and rise.', 'Follow each unit of input energy. It can help lift the sled or be transferred to thermal energy as the sled slides.'],
      example: 'If 90 J goes into a machine and 72 J lifts the load, its efficiency is (72 ÷ 90) × 100% = 80%. The other 18 J was transferred elsewhere.'
    }
  ],

  practice: [
    {
      n: 1, title: 'Identify the unit of work', topic: 'Work units', kind: 'work',
      preset: { mode: 'push', force: 12 },
      idea: 'Read a measurement as a quantity and its unit. Force, energy, and power describe different things, even when they appear in one experiment.',
      prompt: 'Watch a cart travel across the track. Which reading measures energy transferred over the trip?',
      hints: ['Separate the size of the push from the distance moved. Think about the unit each measurement uses.', 'Combine the units that remain when you multiply the force in newtons by the distance in meters. Which choice names that combined unit?'],
      example: 'A meter measures length. A square meter measures area because area is length × width. Use the same unit-tracking idea for force × distance.'
    },
    {
      n: 2, title: 'Look for two energy changes', topic: 'Energy transfer', kind: 'lift',
      preset: { mass: 3, time: 4 },
      idea: 'Track changes in two features of an object’s motion relative to the floor. A single action can change either feature or both.',
      prompt: 'Compare the load at the start and halfway through the animation. What can you observe about its height and its speed?',
      hints: ['Kinetic energy depends on speed. Gravitational potential energy depends on height when mass and local gravity stay the same.', 'For each action on the worksheet, picture the object starting at rest. Which ordinary action could make it gain both speed and height?'],
      example: 'A toy car coasts up a slope and slows down. Its height increases while its speed decreases. Sketch two arrows showing those separate changes.'
    },
    {
      n: 3, title: 'Choose the chair data for work', topic: 'Work calculation', kind: 'work',
      preset: { mode: 'push', force: 12 },
      idea: 'Start by identifying the object and the direction it travels. Use the force along that path to calculate the work done by the push.',
      prompt: 'Circle the two rows of the chair table needed for work. Then write the operation and keep the units beside each value.',
      hints: ['Which row measures the push on the chair? Which row measures how far the chair travels?', 'When the push and motion line up, multiply the force by the distance. Check that your final unit describes work.'],
      example: 'A 9 N pull moves a supply bin 3 m in the same direction. Write 9 N × 3 m = 27 J. Would a stopwatch be needed to find that work?'
    },
    {
      n: 4, title: 'Use the chair data to find power', topic: 'Power calculation', kind: 'lift',
      preset: { mass: 3, time: 4 },
      idea: 'Average power tells how much work a machine or person does per second. First find the work for the entire trip, then use the duration of that trip.',
      prompt: 'Use your work from question 3. Which table entry will turn the total work into a rate per second?',
      hints: ['For a three-second event, “per second” would mean sharing the total work across three seconds. Apply that reasoning to the chair.', 'Write work in joules above a fraction bar and elapsed time in seconds below it. Check the unit of the quotient.'],
      example: 'A motor does 96 J of work in 8 s. Dividing 96 J by 8 s gives 12 J each second, or 12 W.'
    },
    {
      n: 5, title: 'Find the middle part of a lever', topic: 'Lever classes', kind: 'lever',
      preset: { layout: 'effort' },
      idea: 'How a tool is used determines its lever class. Sketch where it pivots, where someone applies effort, and where it moves a load.',
      prompt: 'Touch the pivot, effort, and load points on the model. Recreate this ordering with your fingers, then picture using each tool on the sheet.',
      hints: ['Mark each worksheet tool with P for pivot, E for effort, and L for load. List the three letters in order along the tool.', 'For a third-class lever, check where the effort acts relative to the fulcrum and load. Compare each sketch with the model.'],
      example: 'A model arm turns about a pin at the elbow. A string pulls on the forearm, and a bead rests in the hand. Mark the three points on a sketch before comparing their order.'
    },
    {
      n: 6, title: 'Build a force comparison', topic: 'Mechanical advantage', kind: 'pulley',
      preset: { rig: 'moving' },
      idea: 'Mechanical advantage describes how many times as large one force is as another. Identify who acts on the machine and what the machine acts on.',
      prompt: 'Turn on Readings. Compare the load marked in newtons with the pull force. How many times as large is one force as the other?',
      hints: ['A ratio comparing two forces should have no units left over. Examine the units of the worksheet choices.', 'The numerator is the force the machine delivers. What corresponding measurement would describe what the operator supplies?'],
      example: 'A 12 cm image represents a 4 cm object. The ratio 12 cm ÷ 4 cm = 3 tells how many times larger the image is. Use the same comparison idea for a machine.'
    },
    {
      n: 7, title: 'Test what a machine can change', topic: 'Force and distance', kind: 'ramp',
      preset: { length: 3.6 },
      idea: 'Compare two ways of raising the same load to the same shelf. Keep track of hand force, distance traveled, and energy delivered to the load.',
      prompt: 'Try a short ramp and a long ramp. Which measurements change? Which measurement depends only on the load and the shelf height?',
      hints: ['For each ramp, record both the pull and how far the cart moves along the incline.', 'Multiply those two values for each trial. Use your comparison to decide which claim in the worksheet cannot describe an ideal machine.'],
      example: 'One route for a tool takes a 6 N push through 4 m. A second takes an 8 N push through 3 m. Calculate each product before comparing the routes.'
    },
    {
      n: 8, title: 'Connect force to displacement', topic: 'Conditions for work', kind: 'work',
      preset: { mode: 'hold' },
      idea: 'Choose a particular force on a particular object. Follow that object during the time interval to decide whether the force transfers energy by doing work.',
      prompt: 'Compare Hold with Push. In both cases a force acts. What happens to the object’s position in each trial?',
      hints: ['Point to the start and end positions. Is there a distance you can measure between them?', 'If the object moves, trace its path. How much of the applied force points along that path? Consider the Carry trial as a third possibility.'],
      example: 'A person compresses a spring, then keeps it compressed. Draw the person’s force during both intervals. Mark the intervals when the hand changes position.'
    },
    {
      n: 9, title: 'Follow the useful energy', topic: 'Machine efficiency', kind: 'friction',
      preset: { mu: 0.25 },
      idea: 'A machine may require more energy than it delivers to the intended task. Trace where the remaining energy goes as the surfaces move.',
      prompt: 'Run two friction settings to the same height. Which trial directs a greater fraction of its input energy to raising the sled?',
      hints: ['Keep the useful job the same in both trials. Compare the input energy each trial needs to finish.', 'Think about the energy that warms sliding parts. Which change on the worksheet would affect that transfer?'],
      example: 'Two motors each receive 80 J. One delivers 56 J to its load and the other delivers 64 J. Which uses a greater share of the energy for the intended task?'
    },
    {
      n: 10, title: 'Read the hammer diagram', topic: 'Output distance', kind: 'lever',
      preset: { layout: 'pry' },
      idea: 'The place where the hand acts is the input. The place where the tool moves another object is the output. A diagram can label either a force or a distance.',
      prompt: 'Watch the lid move in the pry-bar model. Now find the moving load in the worksheet illustration. Where did it start, and where did it end?',
      hints: ['Trace the path of the load with a fingertip. Set aside marks describing the motion of the hand.', 'A force arrow shows the direction of a push or pull. Look for a length mark that spans the load’s change in position.'],
      example: 'A pedal goes down 7 cm and raises a latch 2 cm. Sketch separate travel markers for the pedal and latch. Which marker would you inspect to describe the latch’s motion?'
    },
    {
      n: 11, title: 'Measure an inclined plane', topic: 'Ideal mechanical advantage', kind: 'ramp',
      preset: { length: 3.6 },
      idea: 'For an ideal machine, distances can predict the force advantage. Identify the route where the input acts and the motion that accomplishes the task.',
      prompt: 'Point to the path the cart follows. Then point to the direction in which height is gained. Which two measurements describe those motions?',
      hints: ['Imagine laying a tape measure along the route of the input movement. Where would its two ends go?', 'Now imagine using a plumb line from the platform to the floor. Which pair of worksheet measurements matches the two paths?'],
      example: 'An ideal pulley raises a bag 0.4 m when you pull 0.8 m of rope. The distance ratio is 0.8 ÷ 0.4 = 2. Decide which movements play similar roles on a ramp.'
    },
    {
      n: 12, title: 'Study the shape of a wedge', topic: 'Wedges', kind: 'wedge',
      idea: 'A wedge is driven into or under material. Watch the relation between its changing thickness and the direction in which its contacting surfaces press.',
      prompt: 'Watch the wedge enter the gap. Trace one face of its profile. Which shape feature allows forward movement to separate the blocks?',
      hints: ['Compare the shape near the leading tip with the shape farther back.', 'Picture pushing a flat-sided rectangular block into the same gap. Which feature of the wedge’s profile would be missing?'],
      example: 'Sketch a thin shim beneath a table leg. Slide your pencil along the shim’s top face and mark the successive heights your pencil reaches.'
    },
    {
      n: 13, title: 'Build your six-machine table', topic: 'Examples and tasks', kind: 'lever',
      kinds: ['lever', 'ramp', 'wheel', 'pulley', 'wedge', 'screw'],
      idea: 'Each row needs a specific object and something a person can do with it. Think about where you have seen its moving parts at school, at home, or outdoors.',
      prompt: 'Inspect each machine. For each worksheet row, name an object you know, then begin its task with an action verb.',
      hints: ['Try imagining a toolbox, a playground, or a kitchen. Match a moving or contacting part of an object to the machine in the model.', 'Read the task column by itself. Could a classmate tell what you are trying to lift, move, fasten, or separate?'],
      example: '“Stapler” names an object. “Fasten three loose pages” describes a task. To decide where a tool belongs in the table, inspect how its working parts move.'
    },
    {
      n: 14, title: 'Explain how each machine helps', topic: 'Explaining a mechanism', kind: 'pulley',
      kinds: ['lever', 'ramp', 'wheel', 'pulley', 'wedge', 'screw'],
      idea: 'Build on your own examples from question 13. For each one, connect what the user does to what happens at the load.',
      prompt: 'Choose a row from your table. Point to the input and output in its model. Which force, distance, or direction is useful for that task?',
      hints: ['Say what the hand does, what moves as a result, and how that helps with the task. Include a detail specific to your example.', 'If you say “less force,” describe what travels farther. If a force changes direction, name the input and output directions.'],
      example: 'In a hydraulic chair, pressing a small piston through a long stroke raises a wider piston a little. This gives the chair a larger upward force. Trace the input and output of your own tool in the same way.'
    },
    {
      n: 15, title: 'Trace parts working together', topic: 'Simple and compound', kind: 'compound',
      idea: 'A tool can have many pieces. Look at what the pieces actually do as they transfer force and motion from the operator to the load.',
      prompt: 'Trace the chain from crank to load. Identify the kinds of simple-machine actions you see along the way.',
      hints: ['Sketch each mechanism you recognize and use arrows to connect its output to the next part.', 'Compare using one of those mechanisms alone with using the full assembly. Use your observations to write a definition of each term.'],
      example: 'A painted lever has paint, a beam, and a pivot pin. Counting materials alone tells little. Sketch what rotates and what gets moved to decide how the tool works.'
    },
    {
      n: 16, title: 'Plan a real job with two machines', topic: 'Applying machines', kind: 'ramp',
      kinds: ['ramp', 'lever', 'wheel', 'pulley', 'wedge', 'screw'],
      idea: 'Choose a job with a clear starting and ending point. Divide the job into two actions and decide what kind of machine could make each action easier.',
      prompt: 'Picture a heavy stage prop stored on the floor. It needs to be moved and secured for a play. What separate difficulties might the crew face?',
      hints: ['For your own situation, name the object being moved or changed. Explain what the first machine would let a person do.', 'Give the second machine its own role. Explain how its motion or force helps finish the job.'],
      example: 'A custodian wants to move a bulky cabinet through a doorway with a raised threshold. Sketch the two challenges: getting the cabinet across the room and getting it over the step. Which tool could help with each?'
    },
    {
      n: 17, title: 'Explain when a force does work', topic: 'Work and motion', kind: 'work',
      preset: { mode: 'carry' },
      idea: 'A complete explanation names the force, describes the object’s displacement, and looks at how their directions line up.',
      prompt: 'Compare all three trials. Sketch the force and displacement arrows for each. When does the highlighted force transfer energy?',
      hints: ['Look at the factors in the work calculation. What happens if you change one factor while keeping the other fixed?', 'Invent a different everyday example. Describe what the force acts on, whether that object moves, and the direction it moves relative to the force.'],
      example: 'Draw two identical carts traveling the same distance. Pull one forward and pull the other at an angle. Circle the part of each pull that points along the track.'
    }
  ]
};
