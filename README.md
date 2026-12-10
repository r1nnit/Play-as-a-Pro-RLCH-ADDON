# Play as a Pro — an RLC Hub Addon Manager addon

By **r1nnit** · for RL Career Hub 0.2.0-beta.38 (also works on beta.35 to beta.37) · player careers · MIT license

Start a player career as one of the real pros of your club, instead of a made-up player.

## Features

- A **Play as** row on the new-career screen (player career): pick **A new player** as usual, or any pro of the club you chose.
- You **become that pro**: his rating, age, country, contract, followers and stats. The club keeps its other players.
- The pro's **photo becomes your profile picture** once, so Socials, the drill overlay and the rest show him.
  Change or remove it later and your choice stays.
- Name, @handle and squad cards in the hub all follow the pro.

## Update from an older version

1. Close RLC Hub Addon Manager.
2. In `Documents\RLC Hub Addon Manager\addons`, delete the old `play-as-pro` folder.
3. Put the new `play-as-pro` folder from the release zip in its place.
4. Start RLC Hub Addon Manager again. Your saves are not touched and the addon stays turned on where it already was.

## Changes

- **1.1.0**: works with RL Career Hub beta.37's new two-column new-career screen (the **Play as** row was missing there),
  and fills in the name, country and age that beta.37 now asks for from the pro you pick. Still works on beta.36.
- **1.0.1**: first public release.

## Good to know

- Inside a Rocket League match, the scoreboard shows your own Epic/Steam name and picture. Rocket League takes those
  from your account and the game's plugin only renames the bots, so an addon can't change them.
- Only for new careers: it doesn't change a career that already started.

## Needs

- [RLC Hub Addon Manager](https://github.com/Dizuyte/RLC-Hub-Addon-Manager).
- A build of RL Career Hub with player careers.

## Install

1. Download this repository (green **Code** button > **Download ZIP**) or the latest release.
2. Put the `play-as-pro` folder in `Documents\RLC Hub Addon Manager\addons`.
3. Restart RLC Hub Addon Manager, turn **Play as a Pro** on when you create a player career, and pick your pro in the **Play as** row.

## License

MIT — see [LICENSE](LICENSE). Not affiliated with RL Career Hub, Psyonix or Epic Games.
