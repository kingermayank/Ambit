# Bas Ek Aur

"Just one more." A phone game that looks like a feed of short videos, except that every
reel is a five-second game about a day in the life of an Indian student: hide your phone
when Papa looks up, slap hands off your 1 AM noodles, answer two roll numbers in one
class, delete Uncle ji's good morning pictures, and never, ever like a photo from 2017.
The phone is on 4%. Each miss costs 1%, and the feed gets faster every five reels.

Open `index.html` in a browser, or serve the folder (`python3 -m http.server`) and open
it on a phone. There is no build step and nothing to install.

## Ways to play

| Mode | What it is |
| --- | --- |
| The feed | On 4% battery, for as long as it lasts. Ten clears in a row win 1% back. From the 25th reel each game gets shorter too, so even an expert runs out. |
| Playlists | Ghar, Phone, College, Hostel and Bahar: eight reels each, at three speeds, up to three stars. |
| Stickers | Sixty to collect, three for each reel: first clear, fifth clear, and clearing it at its hardest. Never by chance. |
| Today | "Aaj ka trend": the same ten reels for everyone, one try a day, with a streak. |
| Friends | "Dosti test": two to four people pass one phone around, 3% battery each. |

## Files

| File | Job |
| --- | --- |
| `js/games.js` | The rules of the twenty games. No drawing, so tests can play thousands of rounds. |
| `js/reels.js` | Every word: titles, POV lines, comments, stickers, and which playlist a reel is in. |
| `js/core.js` | Runs, battery, speed, stars, the daily trend, stickers and the save. |
| `js/ink.js` | Drawing: flat colour, white die-cut edges, lettering, and sprites that are drawn once. |
| `js/folk.js` | The people, built from parts, so one cast turns up in every reel. |
| `js/art.js`, `js/art-*.js` | The scenes and stickers, one file for each playlist. All drawn in code; there are no image files. |
| `js/stage.js` | The canvas: the cover, the feed, the battery, fingers and timing. |
| `js/screens.js` | The menus. |
| `js/sound.js` | A 126 BPM dhol and bass loop and about forty noises, all synthesised. There are no audio files. |

To add a reel: write its rules in `games.js`, its words in `reels.js` and its scene in an
`art-` file, all under the same name, then run the tests. Slang dates quickly, so the
jokes are about situations, and every word a player reads is in `reels.js` or `index.html`.

## Tests

    node test/core.js     # runs, stars, stickers, streaks, saves
    node test/bots.js     # a bot with human limits plays every game, then whole runs as four kinds of player
    node test/sound.js    # nothing silent, nothing clipped        (needs Playwright)
    node test/play.js     # plays the real page by touch, all modes, eight screen sizes  (needs Playwright)

`test/bots.js` is also the difficulty dial: change a number in `games.js`, run it, and
read how often the bot wins and how long a run lasts (about three minutes for a typical
player).

## Where ads would go

No ads are built in. The natural spots, best first:

1. **Borrow a power bank** (`set('endone', …)` in `js/screens.js`): a rewarded video the
   player chooses to watch to go on with 1%. It is free today.
2. A second try at **Aaj ka trend**.
3. A full-screen ad between runs, at most every third one. Never between reels: the feed
   not stopping is the whole game.

Many players will be under 18, so plan for non-personalised ads in India.

## Credits

Lettering is Modak and [Anek](https://github.com/EkType/Anek) by Ek Type, both under the
SIL Open Font License 1.1 (`licences/`), cut down to the letters the game uses and
embedded in `fonts.css`. All pictures and sounds were made for this game. Every handle,
app and shop in it is made up. The name has not been checked for trademarks.
