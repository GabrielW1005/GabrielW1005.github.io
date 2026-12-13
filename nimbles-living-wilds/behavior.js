// Short, plain-language explanations for the current decision. The inspector
// can display these for wildlife too. Values in imported saves are never HTML.
const notes = {
  roaming: 'Looking around for food, water and nearby animals.',
  resting: 'Staying still saves energy.',
  flying: 'A fledged bird can look for food from the air.',
  flocking: 'Flying in formation with nearby birds of the same species.',
  herding: 'Staying close to others while leaving room to move.',
  schooling: 'Swimming with other fish in the same pond.',
  'taking cover': 'A refuge shields prey from diving birds.',
  sheltering: 'Shelter reduces exposure to heat, cold and storms.',
  exploring: 'Following your directions. Thirst or danger can interrupt the trip.',
  rallying: 'Heading to your flag after meeting urgent needs.',
  gathered: 'Waiting near your flag. Clear it to let the colony roam.',
  drinking: 'Taking water from the pond until hydrated.',
  'seeking water': 'Heading for a pond that still has water.',
  foraging: 'Looking for an edible plant or fungus to restore energy.',
  eating: 'A meal refills energy and takes time to finish.',
  climbing: 'Climbing for fruit.',
  hunting: 'Closing in on prey it can catch and eat.',
  'hunting soil invertebrates': 'Searching for small animals in the soil under a plant.',
  'eating soil invertebrates': 'This meal uses one animal from the soil.',
  pollinating: 'A flower visit helps nearby fruit grow back faster.',
  pupating: 'Using stored energy while the adult body develops.',
  courting: 'A male is displaying to a potential mate.',
  considering: 'Health, food and the male’s display affect mate choice.',
  'seeking mate': 'Heading toward a nearby female ready to breed.',
  rejected: 'Courtship ended. Both partners need a short rest.',
  expecting: 'An offspring is developing. The parent still needs food and water.',
  budding: 'One parent is producing an offspring from its own genes.',
  nurturing: 'Recovering after a birth costs food energy.',
  fleeing: 'Moving away from danger, even briefly after losing sight of it.',
  burrowing: 'Hiding underground reduces damage but prevents feeding.',
  leaping: 'Springing forward costs both food and water.',
  dashing: 'A burst of speed uses stored energy.',
  flashing: 'A glowtoad’s flash briefly startles a nearby hunter.',
  repelled: 'A defensive action has driven this hunter away.',
  startled: 'A nearby alarm call makes this hunter retreat.',
  waiting: 'A snake conserves energy until prey comes close.',
  lunging: 'A snake makes a short burst toward nearby prey.',
  stalking: 'Approaching slowly before pouncing.',
  pouncing: 'Leaping to close the gap to prey.',
  chasing: 'Trying to intercept prey before it escapes.',
  gliding: 'A gloamhound glides to close in on prey.',
  flanking: 'A pack mate moves to the side to cut off an escape route.',
  patrolling: 'Searching the area for suitable prey.',
  lurking: 'Waiting near water where crocodiles swim quickly.',
  'returning to water': 'Heading back to the shoreline to hunt.',
  circling: 'Scanning the ground for exposed prey.',
  warning: 'A diving bird is lining up its attack. Shelter offers protection.',
  swooping: 'Diving at the marked spot. Moving away can save the prey.',
  fallen: 'This animal has died.'
};

export function explainBehavior(e,nav){
  if(!e)return '';
  const action=e.action||'roaming';
  if(action==='flying'&&(e.type==='bee'||e.type==='butterfly'))return 'Looking for another plant to pollinate.';
  if(action==='scouting together'){
    const other=nav?.scoutPartner;
    return other ? 'Checking a food patch with Nimble #'+other.id+' while both are safe.' :
      'Exploring a nearby food patch together.';
  }
  if(action.startsWith('following #'))return 'A youngster stays close to a parent or another adult.';
  if(action.startsWith('exploring near #'))return 'Young Nimbles range farther from adults as they grow.';
  if(action.startsWith('returning to #'))return 'Heading back to a youngster that fell behind.';
  if(action.startsWith('watching #'))return 'Staying close enough to help a youngster in danger.';
  if(action.startsWith('protecting #'))return 'Driving a hunter away from a youngster costs energy.';
  if(action==='sheltering'&&nav?.threatEntity)return 'A nearby hunter cannot target a Nimble inside a refuge.';
  if(action==='resting'&&e.type==='nimble'&&!e.auto)return 'Waiting for your directions. Resume automatic behavior to roam.';
  return Object.hasOwn(notes,action)?notes[action]:'Observing the habitat.';
}
