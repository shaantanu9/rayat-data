# Village data (public)

This repo is the save file of the village game. Every player who signs in with GitHub has one small file here.
The game's code lives elsewhere.

- `players/<last 2 digits of id>/<github id>.json`: one player (craft, house, rank, streak, points, plot). Written by the game's server; the commit's author is the player.
- `plots/<n>.json`: who lives on plot *n* of the village spiral. A plot file is created once and never shared.
- `village.json`: every player's public card in one file. Rebuilt by the Action in `.github/workflows/` after each save.

Everything here is public. To have your house removed, message the village on Instagram; we delete your `players/…` and `plots/…` files in one commit.
