// What is printed on each label, and which box it comes in.
//   say    the shout, in Hinglish       help  the same thing in plain English
//   how    the gesture, shown by a hand before the match is struck
//   brand  the real label               fake  the knock-off, the way SHIP became SHIB and SLIP
(function (root) {
  'use strict';
  const LABELS = {
    seeti: { say: 'Gino!', how: 'tap', help: s => `Turn it off after whistle ${s.n}`, brand: 'Teen Seeti', fake: 'Teen City', dev: 'सीटी', note: 'Seeti is the cooker’s whistle. Recipes here count whistles, not minutes.', bar: 'yel' },
    macchar: { say: 'Maaro!', how: 'tap', help: 'Swat every mosquito', brand: 'Macchar', fake: 'Matcher', dev: 'मच्छर', note: 'Macchar is a mosquito. The electric racket is a summer-night sport.', bar: 'yel' },
    batti: { say: 'Dhoondo!', how: 'slide', help: 'Find the candle in the dark', brand: 'Batti Gul', fake: 'Betty Girl', dev: 'बत्ती गुल', note: 'Batti gul means the power is gone. Every home has a candle nobody can find.', bar: 'red' },
    antenna: { say: 'Ghumao!', how: 'slide', help: 'Slide to clear the TV picture', brand: 'Antenna', fake: 'Aunty Na', dev: 'एंटीना', note: 'One on the roof, one at the TV, one at the window shouting “Aaya?”', bar: 'yel' },
    cricket: { say: 'Chhakka!', how: 'tap', help: 'Tap when the ball reaches the bat', brand: 'Gully Cricket', fake: 'Jolly Cricket', dev: 'गली क्रिकेट', note: 'Street cricket. A chhakka is a six. A broken window ends the match.', bar: 'red' },
    chappal: { say: 'Bacho!', how: 'slide', help: 'Slide away from the flying chappal', brand: 'Hawai Chappal', fake: 'Hawaii Chapel', dev: 'हवाई चप्पल', note: 'Hawai chappal are rubber slippers. Hawai also means “of the air”.', bar: 'yel' },
    horn: { say: 'Horn do!', how: 'mash', help: 'Tap fast to move the cow', brand: 'Horn Please', fake: 'Corn Please', dev: 'हॉर्न प्लीज़', note: 'Painted on the back of trucks: honk before you overtake.', bar: 'red' },
    golgappa: { say: 'Khao!', how: 'slide', help: 'Slide to catch every golgappa', brand: 'Golgappa', fake: 'Goal Gappa', dev: 'गोलगप्पा', note: 'Also pani puri, puchka or gupchup, depending on your city.', bar: 'red' },
    chai: { say: 'Bharo!', how: 'hold', help: 'Hold to pour, let go at the band', brand: 'Cutting Chai', fake: 'Cutting Chair', dev: 'कटिंग चाय', note: 'Cutting is half a glass of tea, the Mumbai way.', bar: 'red' },
    jalebi: { say: 'Gol gol!', how: 'round', help: 'Draw round and round', brand: 'Jalebi', fake: 'Jelly Bee', dev: 'जलेबी', note: 'Batter piped in circles, fried, then dropped in syrup.', bar: 'yel' },
    chhutta: { say: 'Chhutta do!', how: 'tap', help: s => `Pay exactly ₹${s.price}`, brand: 'Chhutta', fake: 'Cheetah', dev: 'छुट्टा', note: 'Chhutta is loose change. No shop has ever had any.', bar: 'red' },
    rumaal: { say: 'Seat roko!', how: 'tap', help: 'Throw your hankie on the empty seat', brand: 'Rumaal', fake: 'Room All', dev: 'रूमाल', note: 'A rumaal is a hankie. One on the seat means the seat is taken.', bar: 'blu' },
    patang: { say: 'Kaato!', how: 'slash', help: 'Slash the black kite’s string', brand: 'Patang', fake: 'Pattern', dev: 'पतंग', note: 'Patang is a kite. Cut a rival’s string and the whole roof shouts.', bar: 'yel' },
    kolam: { say: 'Jodo!', how: 'draw', help: 'Join every dot without lifting', brand: 'Kolam', fake: 'Column', dev: 'कोलम', note: 'Rice-flour patterns drawn at the front door in Tamil homes.', bar: 'yel' },
    diya: { say: 'Jalao!', how: 'draw', help: 'Light every diya', brand: 'Diya', fake: 'D.I.Y.', dev: 'दीया', note: 'A clay lamp. One match can light the whole row.', bar: 'org' },
    dhol: { say: 'Bajao!', how: 'mash', help: 'Hit the side that glows', brand: 'Dhol', fake: 'Doll', dev: 'ढोल', note: 'A drum with two faces: one deep, one sharp.', bar: 'yel' },
    aam: { say: 'Nishana!', how: 'pull', help: 'Pull back, let go, hit the mango', brand: 'Kacha Aam', fake: 'Catch Arm', dev: 'कच्चा आम', note: 'Raw mango. It tastes better from someone else’s tree.', bar: 'red' },
    statue: { say: 'Statue!', how: 'none', help: 'Don’t touch the screen', brand: 'Statue', fake: 'Status', dev: 'स्टैच्यू', note: 'The playground game: your friend says “statue” and you freeze.', bar: 'red' },
    dabba: { say: 'Lagao!', how: 'tap', help: 'Tap to stack the dabba', brand: 'Dabba', fake: 'Dubai', dev: 'डब्बा', note: 'The stacked steel lunch box. It has to click shut.', bar: 'yel' },
    scooter: { say: 'Kick maaro!', how: 'kick', help: 'Swipe down to kick-start', brand: 'Scooter', fake: 'Shooter', dev: 'स्कूटर', note: 'Tilt it, kick it, say sorry to it, kick it again.', bar: 'yel' },
  };
  const BOXES = [
    { id: 'ghar', name: 'Ghar', gloss: 'Home', ink: 'red', has: ['seeti', 'macchar', 'batti', 'antenna'] },
    { id: 'gali', name: 'Gali', gloss: 'Street', ink: 'pink', has: ['cricket', 'chappal', 'horn', 'golgappa'] },
    { id: 'bazaar', name: 'Bazaar', gloss: 'Market', ink: 'org', has: ['chai', 'jalebi', 'chhutta', 'rumaal'] },
    { id: 'mela', name: 'Mela', gloss: 'Festival', ink: 'navy', has: ['patang', 'kolam', 'diya', 'dhol'] },
    { id: 'chhutti', name: 'Chhutti', gloss: 'Holidays', ink: 'sky', has: ['aam', 'statue', 'dabba', 'scooter'] },
  ];
  const api = { LABELS, BOXES, IDS: BOXES.flatMap(b => b.has) };
  if (typeof module !== 'undefined') module.exports = api; else root.Labels = api;
})(typeof self !== 'undefined' ? self : this);
