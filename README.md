# Jeremias & Louis in Basel

A family arcade game with eleven mini-games in a comic Basel. Pick Jeremias or Louis, walk around the map and play: sledging to Nuglar, drums, skiing on the Margarethenhügel, kayaking and surfing on the Rhine, badminton in Binningen, a bike-jam puzzle, trampoline, mountain biking, crossing at Wettsteinplatz, and a magic show.

Play alone or together: taking turns on one device, or on two phones ("Zu zweit" → "Zwei Handys": one phone opens a game, the other enters the 4-digit code).

## Play
`index.html` is the whole game in one file. With GitHub Pages switched on (Settings → Pages → Deploy from branch `main`, folder `/`), it runs at `https://lonelytinkerer.github.io/jeregame/`.

## Build
The source lives in `src/*.js`. `./build.sh` joins them (with PeerJS from `vendor/`) into `index.html`. `tools/shot.js` takes test screenshots with Playwright; `tools/rush.js` makes the bike-puzzle levels.
