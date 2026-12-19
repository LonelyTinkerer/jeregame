#!/bin/bash
cd "$(dirname "$0")"
{ cat <<'H'
<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Jeremias & Louis in Basel</title>
<meta name="claude:search" content="A family arcade game with eleven mini-games set in a comic Basel. Players pick Jeremias or Louis, walk around a map of Basel and play sledging in Nuglar, a drum memory game, skiing on the Margarethenhügel, kayaking and surfing on the Rhine, badminton in Binningen, a bike-jam sliding puzzle, trampoline, mountain biking, a Frogger-style crossing at Wettsteinplatz with Rhine ferries and a cups-and-ball magic trick. Works with touch or keyboard.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
html,body{margin:0;height:100%;background:#14304a;overflow:hidden}
body{display:flex;align-items:center;justify-content:center;font-family:sans-serif}
canvas{display:block;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
</style>
</head>
<body>
<canvas id="c" width="480" height="720" aria-label="Jeremias und Louis Spiel"></canvas>
H
printf '<script>\n'; cat vendor/peerjs.min.js; printf '\n</script>\n<script>\n'
cat src/*.js
printf '</script>\n</body>\n</html>\n'; } > index.html
