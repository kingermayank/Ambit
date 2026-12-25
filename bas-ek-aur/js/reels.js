// Every word in the feed. For each reel:
//   say     the shout            help   the same in plain English (a string, or a function of the round)
//   pov     the caption on top   how    the gesture to show: hold tap mash down up flick swipe slide drag press none
//   by      who posted it        won, lost   comments that turn up afterwards
//   died    how the obituary goes: "Phone died because ..."
//   st      three chat stickers: first clear, fifth clear, clear at the hardest level
// The jokes are about situations rather than slang, because slang is stale in a month.
(function (root) {
  'use strict';
  const REELS = {
    // ---- Ghar
    papa: { say: 'Chhupao!', help: 'Hold to scroll. Let go when Papa looks', pov: 'You told Papa you are studying', how: 'hold', by: 'beta_padh_raha_hai',
      won: ['Papa: kitna padhega? So ja ab', '10/10 acting, someone call a casting director', 'My sister would have told him in 2 seconds'], lost: ['The silence after this', 'The phone now lives in Papa\'s cupboard', 'He knew the whole time'], died: 'Papa looked up',
      st: ['Papa aa gaye', 'Padhai chal rahi hai', 'Sab theek hai'] },
    snooze: { say: 'Snooze!', help: 'Tap every alarm', pov: 'Six alarms for one 8 AM class', how: 'tap', by: 'kal_se_pakka',
      won: ['5 more minutes = 2 hours', 'The whole floor is awake except you', '8 AM class? Never met her'], lost: ['Mummy is the final alarm', 'Neighbours are awake. You are not.', 'Snoozed the exam too'], died: 'alarm number six won',
      st: ['5 minute aur', 'Kal se pakka', 'Aaj nahi'] },
    pair: { say: 'Pair chhuo!', help: 'Swipe down, but only for elders', pov: 'Every relative at one wedding', how: 'down', by: 'shaadi_season',
      won: ['Knees gone. Blessings collected.', '₹501 incoming', 'Sharma ji\'s kid could never'], lost: ['Bua ji noticed. Now everyone will.', 'Kiska bachcha hai ye?', 'The dog was touched, honestly'], died: 'one Bua ji was ignored',
      st: ['Pranaam', 'Jeete raho', 'Sanskaari mode on'] },
    morning: { say: 'Delete!', help: 'Tap only the good morning pictures', pov: 'The family group ate your storage', how: 'tap', by: 'storage_full_hai',
      won: ['4 GB free. Until 6 AM tomorrow.', 'Uncle ji is already sending more', 'The rose had a rose on it'], lost: ['Those were your notes', 'Storage full. Again.', 'You deleted the one good photo of you'], died: 'the family group sent one more rose',
      st: ['Good morning ji', 'Storage full', 'Bas karo uncle'] },

    // ---- Phone
    otp: { say: 'OTP daalo!', help: s => (s && s.lv === 3 ? 'Remember the code. The keys are shuffled' : 'Remember the code, then type it'), pov: 'The OTP expires in 5 seconds', how: 'tap', by: 'resend_in_29s',
      won: ['Fastest thumbs in the district', 'Do not share this talent with anyone', 'I need the message open to do this'], lost: ['OTP expired. So did I.', 'Resend in 29 seconds', 'Read it 4 times, typed my birthday'], died: 'the OTP expired',
      st: ['OTP bhej', 'Expired', 'Kisi ko mat batana'] },
    charger: { say: 'Hilna mat!', help: 'Slide until it charges, then stay there', pov: 'Your charger works at one angle', how: 'slide', by: 'one_percent_club',
      won: ['Nobody breathe', '1% to 2% is character development', 'Tape is a lifestyle'], lost: ['Someone opened a door', 'The cable remembers every fold', 'Roommate walked past. It is over.'], died: 'someone breathed near the charger',
      st: ['1% bacha hai', 'Hilna mat', 'Charger kiske paas hai?'] },
    group: { say: 'Wapas lo!', help: 'Hold your meme until it is deleted', pov: 'You sent it to the family group', how: 'press', by: 'galat_group',
      won: ['"This message was deleted." Bua ji saw it.', 'Chachu: beta kya delete kiya?', 'New fear unlocked'], lost: ['Seen by 47', 'Chachu is typing...', 'It is his profile picture now'], died: 'Chachu saw the meme',
      st: ['Galat group', 'Delete kar de', 'Seen by 47'] },
    stalk: { say: 'Mat chhuna!', help: 'Do not touch the screen', pov: 'You are in their photos from 2017', how: 'none', by: '214_weeks_deep',
      won: ['Discipline. Respect.', 'Hands behind the back technique', 'And they never knew'], lost: ['You liked it. From 2017.', 'Airplane mode will not save you', 'Time to change my name and city'], died: 'you liked a photo from 2017',
      st: ['Pakde gaye', 'Bas dekh rahe the', '2017 tak pahunch gaye'] },

    // ---- College
    proxy: { say: 'Present, sir!', help: s => { const m = s ? s.mine : [7, 23]; return `Tap only for ${m.slice(0, -1).join(', ')} and ${m[m.length - 1]}`; }, pov: 'Your friend is still in bed', how: 'tap', by: 'attendance_74.9',
      won: ['One voice, three roll numbers', 'You owe me one samosa', '74.9% is now 75%'], lost: ['Sir: stand up. Both of you.', 'He looked up. He never looks up.', 'The friend had come to class'], died: 'sir looked up',
      st: ['Present, sir', 'Proxy laga dena', '75% please'] },
    submit: { say: 'Submit!', help: 'Close the pop-ups, then submit', pov: 'Due at 11:59. It is 11:58.', how: 'tap', by: 'final_FINAL_v7',
      won: ['11:59:58. Easy.', 'Sir will open it in three weeks', 'final_FINAL_v7_use_this.pdf'], lost: ['Submissions are now closed', 'The Wi-Fi has a deadline too', 'Uploaded the wrong file anyway'], died: 'it turned 12:00',
      st: ['11:59 club', 'Ho gaya submit', 'Extension milega?'] },
    lecture: { say: 'Jaago!', help: 'Swipe up to keep your eyes open', pov: '2 PM lecture, right after lunch', how: 'up', by: 'last_bench_lounge',
      won: ['Eyes open. Nobody home.', 'Rajma chawal did this', 'Nodded 40 times. Learnt nothing.'], lost: ['Sir stopped talking. Everyone is looking.', 'Best sleep of the semester', 'There is drool on the notes'], died: 'you slept in the front row',
      st: ['Neend aa rahi hai', 'Samajh nahi aaya', 'Chai chahiye'] },
    selfie: { say: 'Click!', help: 'Tap when every eye is open', pov: 'One photo. The whole gang.', how: 'tap', by: 'ek_aur_ek_aur',
      won: ['Nobody blinked? Frame it.', 'Send kar. Send kar. Send kar.', 'Only took 46 tries'], lost: ['Ek aur, ek aur, last one', 'He always blinks', 'This is the one Mummy will print'], died: 'somebody blinked',
      st: ['Send kar', 'Ek aur photo', 'Aankh band thi'] },

    // ---- Hostel
    kursi: { say: 'Ek aur kapda!', help: 'Tap to drop it on the pile', pov: 'This chair is not for sitting', how: 'tap', by: 'laundry_on_sunday',
      won: ['It is not a mess, it is a system', 'The cupboard is unemployed', 'The clean pile and the dirty pile have merged'], lost: ['The floor is also a chair', 'Newton lived in a hostel', 'Now it is Mummy\'s problem'], died: 'the chair gave up',
      st: ['Kal kar lenge', 'It is a system', 'Kapde dhone hain'] },
    bite: { say: 'Ek bite?', help: 'Slap the hands off your noodles', pov: 'You opened noodles at 1 AM', how: 'tap', by: 'mess_ka_khana',
      won: ['Friendship ends where noodles begin', 'Eaten in 9 seconds, standing up', 'They could smell it from B block'], lost: ['"Ek bite" is 80%', 'Only the masala water is left', 'And he brought his own plate'], died: 'everyone had just one bite',
      st: ['Ek bite de', 'Mera hai', 'Bhookh lagi hai'] },
    flags: { say: 'Red flag?', help: 'Swipe left for red flags, right for green', pov: 'Picking a roommate', how: 'flick', by: 'room_no_204',
      won: ['You will still get the snorer', 'Better matches than any app', 'The towel one should be illegal'], lost: ['And that is your roommate for 4 years', 'You ignored a flag that big?', 'Warden: no changes now'], died: 'you picked the snorer',
      st: ['Red flag', 'Green flag', 'Room change chahiye'] },
    reel: { say: 'Step karo!', help: 'Swipe the way each arrow points', pov: 'This trend ends in 5 seconds', how: 'swipe', by: 'two_left_feet',
      won: ['Mummy shared it in the family group', 'The dog is a better dancer but ok', 'Take 48. Worth it.'], lost: ['Step was left. You went right.', 'Draft. Delete. Cry.', 'The person walking behind you did it better'], died: 'the step was left and you went right',
      st: ['Nach le', 'Do left feet', 'Full vibe'] },

    // ---- Bahar
    ticket: { say: 'Pakdo!', help: s => `Tap ${s ? s.need : 2} green seats before they go`, pov: '2,43,117 people are ahead of you', how: 'tap', by: 'queue_mein_hoon',
      won: ['Seats: yes. Rent: we will see.', 'Behind a pillar. Still crying.', 'Noodles for the next 3 months'], lost: ['Sold out in 4 seconds', 'Resale price: one scooter', 'I will watch the reels of it'], died: 'it sold out in 4 seconds',
      st: ['Mil gayi!', 'Sold out', 'Paise khatam'] },
    gaddha: { say: 'Gaddha!', help: 'Slide to dodge the potholes', pov: 'The map says 5 minutes', how: 'slide', by: 'bas_5_minute',
      won: ['Spine: filing a complaint', 'This road has levels', 'The road was here yesterday'], lost: ['It was a swimming pool', 'The cow had right of way', 'My spine left the chat'], died: 'the pothole had a deep end',
      st: ['Bas 5 minute', 'Raste mein hoon', 'Gaddha!'] },
    bargain: { say: 'Kam karo!', help: 'Tap the price into the green, then stop', pov: 'Bhaiya, final price batao', how: 'mash', by: 'sarojini_survivor',
      won: ['Mummy would be proud', 'He smiled. You still got looted.', 'Same shirt was ₹150 next door'], lost: ['Walked away. He did not call back.', '"Rehne do," said with his whole chest', 'That was the first customer of the day'], died: 'he did not call you back',
      st: ['Final batao', 'Mehenga hai', 'Rehne do'] },
    scan: { say: 'Scan karo!', help: 'Drag the box and stay on the code', pov: 'Ten people are waiting behind you', how: 'drag', by: 'cash_nahi_hai',
      won: ['Payment received. Ten rupees.', 'Chai has been secured', 'The speaker told the whole street'], lost: ['Server down hai, bhaiya', 'Ten people sighed at once', 'Paid in toffees'], died: 'the server was down',
      st: ['Payment received', 'Cash nahi hai', 'Party kab hai?'] },
  };

  // type: who you are if this is where you score best.
  const LISTS = [
    { id: 'ghar', name: 'Ghar', gloss: 'At home', has: ['papa', 'snooze', 'pair', 'morning'], type: 'Mummy\'s secret agent' },
    { id: 'phone', name: 'Phone', gloss: 'Online life', has: ['otp', 'charger', 'group', 'stalk'], type: 'Certified scroller' },
    { id: 'college', name: 'College', gloss: 'Back bench', has: ['proxy', 'submit', 'lecture', 'selfie'], type: 'Back bench topper' },
    { id: 'hostel', name: 'Hostel', gloss: 'Room 204', has: ['kursi', 'bite', 'flags', 'reel'], type: 'Jugaad engineer' },
    { id: 'bahar', name: 'Bahar', gloss: 'Out and about', has: ['ticket', 'gaddha', 'bargain', 'scan'], type: 'Street-smart legend' },
  ];
  const HANDLES = ['hosteller_420', 'sharma_ji_ka_beta', 'backbench.officer', 'bua_ji_official', 'chai_tapri', 'didi_is_watching', 'wifi_wale_bhaiya', 'pg_aunty', 'sleepy.samosa', 'topper_since_nursery', 'half_day_fullday', 'roommate.reviews', 'mummy_ka_wifi', 'auto_meter_se'];
  // Between speeds the phone asks whether you are still there. You always give the same answer.
  const NAGS = [['Kal 8 baje class hai', 'You have class at 8 tomorrow'], ['So ja', 'Go to sleep'], ['Abhi bhi?', 'Still here?'], ['Aankhein dekh apni', 'Look at your eyes'], ['Mummy uth jayegi', 'Mummy will wake up'], ['Subah ho gayi', 'It is morning']];

  const api = { REELS, LISTS, HANDLES, NAGS, IDS: Object.keys(REELS) };
  if (typeof module !== 'undefined') module.exports = api; else root.Reels = api;
})(typeof self !== 'undefined' ? self : this);
