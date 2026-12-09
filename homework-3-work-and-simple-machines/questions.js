"use strict";
window.worksheet = {
  wordBank: ["decrease", "direction", "efficiency", "greater", "increase", "less", "mechanical advantage"],
  codes: [
    ["L","lever"], ["WH","wheel and axle"], ["I","inclined plane"],
    ["WE","wedge"], ["S","screw"], ["P","pulley"]
  ],
  wordDirection:"Complete each sentence with a term from the word bank. You may use a term more than once or leave it unused.",
  codeDirection:"Write the code for the simple machine each item uses or represents.",
  lesson2: [
    { stem:"Some machines ___ the size of the input force, whereas others ___ it.", key:["increase","decrease"], title:"Increase and decrease", why:"Either order is correct. A lever can give the load more force when your hand is farther from the fulcrum than the load. Switch the positions, and the load gets less force but moves farther.", scene:"Comparing two levers" },
    { stem:"The ratio of the output force exerted to the input force applied is a machine’s ___.", key:["mechanical advantage"], title:"Mechanical advantage", why:"Divide the output force the machine exerts on the load by the input force you apply. The two forces use the same units, so mechanical advantage has no unit.", scene:"Input and output forces" },
    { stem:"If the mechanical advantage is more than 1, it means that the machine’s output force is ___ than the input force.", key:["greater"], title:"Greater", why:"A mechanical advantage above 1 means the machine multiplies your force. If you apply 20 N and the machine delivers 60 N, its mechanical advantage is 60 ÷ 20 = 3.", scene:"Comparing force sizes" },
    { stem:"If the number is under 1, it means that the output force is ___ than the input force.", key:["less"], title:"Less", why:"If 30 N of input produces 10 N of output, the mechanical advantage is 10 ÷ 30 = ⅓. The smaller output force can act over a longer distance.", scene:"Force and distance" },
    { stem:"If the number is exactly 1, it means that only the ___ of the input force has been changed.", key:["direction"], title:"Direction", why:"An ideal fixed pulley is the worksheet’s example. A downward pull on the rope lifts the load upward with the same size force. Output force ÷ input force equals 1.", scene:"A fixed pulley" },
    { stem:"When a hockey stick is used to move a puck, the input force is ___ than the output force.", key:["greater"], title:"Greater", why:"In the worksheet’s lever model, the upper hand is the pivot. The lower hand applies force between the pivot and the puck. The blade travels farther and faster, while the output force is smaller.", scene:"A hockey stick moving a puck" }
  ],
  lesson3: [
    { stem:"flagpole", key:"P", why:"Look at the wheel at the top of the pole. The rope passes over it. Pulling down on one side raises the flag on the other." },
    { stem:"wedge that splits wood", key:"WE", why:"The thin edge enters the wood first. As the wedge moves down, its two sloping faces push the pieces of wood apart." },
    { stem:"roller skates", key:"WH", why:"Each skate wheel turns around an axle attached to the skate. The wheels roll along the ground as the skate moves forward." },
    { stem:"crowbar", key:"L", why:"The bar pivots where it rests on its support, the fulcrum. Pushing the long handle down lifts the load at the short end." },
    { stem:"jar lid", key:"S", why:"The threads spiral around the neck of the jar. Turning the lid makes it travel a short distance up or down along those threads." },
    { stem:"nail", key:"WE", why:"The pointed tip acts as a wedge. As the nail is driven forward, its sloping tip pushes the wood fibers apart." },
    { stem:"sailboat mast", key:"P", why:"The pulley is at the top of the mast. The rope that raises the sail runs over its wheel. Pulling one side down lifts the sail on the other." },
    { stem:"truck-loading ramp", key:"I", why:"The sloped surface connects the ground to the truck bed. It spreads the lift over a longer distance, reducing the force needed to raise the load." },
    { stem:"seesaw", key:"L", why:"The board turns around a support called the fulcrum. When one end moves down, the other end rises." },
    { stem:"doorknob", key:"WH", why:"The broad knob acts as the wheel, and the narrow spindle acts as the axle. Turning the knob turns the spindle and retracts the latch." },
    { stem:"drill bit", key:"S", why:"The worksheet classifies the bit by the spiral that wraps around its shaft, like a screw thread. Its tip cuts the hole, and the spiral grooves carry chips out." },
    { stem:"nutcracker", key:"L", why:"The hinge is the fulcrum. The nut sits between the hinge and your hand. Squeezing the long handles makes the jaws exert a larger force on the shell." },
    { stem:"wheelchair ramp", key:"I", why:"The wheelchair reaches the entrance by traveling up a sloping surface. A gentler slope spreads the same rise over a longer distance." },
    { stem:"narrow bow of a ship", key:"WE", why:"Seen from above, the bow has two sloping sides that meet at the front. As the ship moves forward, those sides push water apart." },
    { stem:"Define simple machine.", title:"A simple machine is a machine that does work using only one movement.", why:"Think of pressing down once on a lever. That single motion turns the lever about its fulcrum and raises the load." }
  ]
};
