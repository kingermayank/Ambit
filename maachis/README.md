# Maachis

A phone game that looks like an Indian matchbox. It is twenty five-second games in
one: each is a matchbox label that comes to life while a match burns down. Dodge the
flying chappal, honk the cow off the road, pour cutting chai to the line, cut a
rival's kite. Clear a label and the next one slides in, a little faster.

Open `index.html` in a browser, or serve the folder (`python3 -m http.server`) and
open it on a phone. There is no build step and nothing to install.

## Ways to play

| Mode | What it is |
| --- | --- |
| Strike the match | Endless. Four matches, faster every five labels, ten in a row wins a match back. |
| Boxes | Five boxes of eight labels at three speeds, up to three stars each. |
| Today | The same ten labels for everyone, one try a day, with a streak. |
| Pass & play | Two to four people on one phone, three matches each. |
| Album | Sixty labels to collect: each game has a real one, a knock-off with a misspelt name, and a misprint. |

## Files

| File | Job |
| --- | --- |
| `js/games.js` | The rules of the twenty games. No drawing, so tests can play thousands of rounds. |
| `js/labels.js` | Every word on the labels, and which box each belongs to. |
| `js/core.js` | Runs, lives, speed, stars, the daily box, the album and the save. |
| `js/ink.js` | The printing press: flat inks, thick lines, colour slightly out of register. |
| `js/art-1.js`, `js/art-2.js` | The pictures. All drawn in code; there are no image files. |
| `js/label.js` | The frame around a picture, and the still versions for the album. |
| `js/stage.js` | The canvas: cover, burning match, fingers, timing. |
| `js/screens.js` | The menus. |
| `js/sound.js` | Tabla, plucked string and noises, all synthesised. There are no audio files. |

To add a game: write its rules in `games.js`, its words in `labels.js` and its picture
in an `art` file, all under the same name, then run the tests.

## Tests

    node test/core.js     # runs, stars, streaks, saves
    node test/bots.js     # a bot with human limits plays every game at four speeds
    node test/sound.js    # nothing silent, nothing clipped        (needs Playwright)
    node test/play.js     # plays the real page by touch, all modes, six screen sizes  (needs Playwright)

`test/bots.js` is also the difficulty dial: change a number in `games.js`, run it, and
read how often the bot wins.

## Where ads would go

No ads are built in. The natural spots, best first:

1. **Relight one match** (`set('endone', …)` in `js/screens.js`): a rewarded video the
   player chooses to watch. It is free today.
2. A second try at **Today's box**.
3. A full-screen ad between runs, at most every third one, and never between labels.

Many players will be under 18, so plan for non-personalised ads in India.

## Credits

Lettering is [Shrikhand](https://github.com/jonpinhorn/shrikhand) by Jonny Pinhorn and
[Khand](https://github.com/itfoundry/khand) by Indian Type Foundry, both under the SIL
Open Font License 1.1 (`licences/`), embedded in `fonts.css`. All pictures and sounds
were made for this game. The name has not been checked for trademarks.
