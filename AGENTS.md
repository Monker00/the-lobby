# AGENTS.md

Coding agents read this file before changing the repository. It is plain Markdown: no frontmatter, no config block. Edit any section, and delete any section you do not need.

The copy at the repository root applies to the whole project. An `AGENTS.md` inside a subdirectory applies only while an agent is working in that directory or below it. If two files disagree, the closer one wins. A message in chat overrides both.

## Hosting

The game hub is currently published on here.now. Some addresses were blocked, so the hub was duplicated. Sites filed in the BLOCKED folder are old blocked copies. Do not publish to them, and do not delete them. `brisk-trellis-3vrg` is in that folder.

Do not publish until Stephen says to publish. When he does, publish the same full site to both of these and leave both up:

- Original: `blissful-halo-5ara` at https://blissful-halo-5ara.here.now/
- Current: `keen-bridge-9mz9` at https://keen-bridge-9mz9.here.now/ If a newer copy replaces it, look that site up with `GET /api/v1/publishes` and skip every site whose folder is BLOCKED. `earthy-vision-356z`, `devoted-dory-mjr7`, `scarlet-pagoda-5njc`, and `zippy-sphinx-7md6` are no longer on the account. Do not publish to them. `lapis-ether-t4hg` is a previous copy. Leave it up if it is still on the account. `crisp-birch-2ted` and `lucid-garden-afv4` are empty pending sites. Do not treat them as the hub.
- Before duplicating, call `GET /api/v1/publishes`. Skip every site in the BLOCKED folder and skip blissful-halo. If another copy of this hub is already outside that folder, the user made it. Publish the update to that site and to blissful-halo. Do not duplicate a new one. A copy of this hub has the hub files (`index.html`, `.herenow/proxy.json`, and the games) or the display name The Lobby or Ultimate Game Hub. Ignore other sites on the account, and ignore an empty site with no files. If more than one hub copy is outside the folder, update the newest one, write its slug here, and leave the others up.
- If the current site has been moved to the BLOCKED folder and no other copy of this hub is outside that folder besides blissful-halo, update blissful-halo and then duplicate the site so there is a new fully updated current one.

`mindful-coral-w5ng`, `ground-quiche-t39f` (Ground Quiche), `placid-koan-grw3`, `liminal-fable-634p`, and `brisk-trellis-3vrg` are in the BLOCKED folder. Do not publish to them, and do not delete them. `placid-sketch-6w2m` is an extra unblocked copy. Leave it up. `bright-hazel-e45a` is an empty unblocked duplicate with no files. Do not treat it as the hub. `astral-beacon-hs7d`, `sentient-cobble-3gem`, and `zippy-sphinx-7md6` were extra copies and have been deleted. Do not delete the original blissful-halo site, Ground Quiche, mindful-coral, placid-sketch, lapis-ether, scarlet-pagoda, or keen-bridge. If a newer copy becomes the one people use, write its slug here and keep publishing to that copy and to blissful-halo.

Send the full file list on each publish. A partial list deletes the rest of that site. Include `.herenow/proxy.json` every time. The hub uses the here.now password. Leave that lock on, and do not turn on cross-origin isolation. `gate.js` is a saved copy of the old password page. Do not load it from the pages.

When here.now needs a sign-in, request the code for `delaneystephent@gmail.com`, then read that inbox and use the newest here.now code. Do not ask Stephen to paste it.

Changelog times do not need to match the publish minute. An hour off is fine. Use one stamp for both sites, keep that stamp in git, and do not republish only to fix a timestamp.

Write changelog entries, VERSION.txt lines, and card notes so a player can tell what works now. Say the result in plain language, such as being able to play past the first year. Leave out the cause, the broken screen, and how the code was wrong.

Cheat menus are secret. Do not mention the Alt+B toggle, or any other way to open a cheat menu, in game card notes or VERSION.txt. A changelog entry may say a cheat exists. It must not mention the toggle, the keys, or how the menu opens.

## Best version

When Stephen asks which version of a game is best, or for a better copy than one already named, check the Ultimate Game Stash before answering. The copy to use is `docs/ultimate-game-stash.md`. Its source is https://docs.google.com/document/d/1_FmH3BlSBQI7FGgAQL59-ZPe8eCxs35wel6JUyVaG8Q/. Do not use the older doc. Say what the stash has for that game, then compare it with any newer or more complete copy you find elsewhere.

## Scrapling

Use Scrapling when it is relevant to the task, such as adding a new game if it would be easier to find with Scrapling.

## Source

The hub pages kept in git are `index.html`, `plays.js`, `gate.js`, `hub-reward.js`, `VERSION.txt`, `changelog/`, `request/`, `suggest/`, `bug/`, `.herenow/proxy.json`, `sw.js`, `retro-bowl-college/index.html`, `squid-game/index.html`, `geometry-dash/index.html`, `scrabble/index.html`, `bloons-td-5/index.html`, `pvz-fusion/index.html`, `five-nights-at-epsteins/index.html`, `cork7/index.html`, `happy-wheels/index.html`, `tabs/index.html`, `smash-karts/index.html`, `shell-shockers/index.html`, `tanuki-sunset/index.html`, `snow-rider/index.html`, `snow-rider/sdk.js`, `donkey-kong-94/index.html`, `infinite-craft/index.html`, `pokemon-emerald-extended-cut/index.html`, `pokemon/index.html`, `pokemon/roms/`, `pokemon-platinum/index.html`, `little-alchemy/index.html`, `little-alchemy/1.html`, `little-alchemy/2.html`, `time-shooter/index.html`, `time-shooter/2.html`, `time-shooter/3.html`, `time-shooter/sdk.js`, `crazy-cattle-3d/index.html`, `crazy-cattle-3d/index.audio.worklet.js`, `crazy-cattle-3d/index.audio.position.worklet.js`, `survev/index.html`, `yohoho/index.html`, `yohoho/yohoho.js`, `gta/index.html`, `gta/2/index.html`, `gta/vice-city/index.html`, `gta/3/index.html`, `perceptle/index.html`, `perceptle/privacy.html`, `perceptle/assets/main-C8GbJz5M.js`, `perceptle/assets/api-DA2g_cSr.js`, `perceptle/assets/api-B-Eq4zSx.css`, `perceptle/assets/privacy-ICRIbmso.js`, `ultrakill/index.html`, `trap-adventure-2/index.html`, `trap-adventure-2/game.js`, `trap-adventure-2/style.css`, `worlds-hardest-game/index.html`, `worlds-hardest-game/1/index.html`, `worlds-hardest-game/2/index.html`, `papas/index.html`, `papas/pizzeria/index.html`, `papas/burgeria/index.html`, `papas/taco-mia/index.html`, `papas/freezeria/index.html`, `papas/pancakeria/index.html`, `papas/wingeria/index.html`, `papas/hot-doggeria/index.html`, `papas/cupcakeria/index.html`, `papas/pastaria/index.html`, `papas/donuteria/index.html`, `papas/cheeseria/index.html`, `papas/bakeria/index.html`, `papas/sushiria/index.html`, `papas/scooperia/index.html`, `super-mario-64/index.html`, `super-mario-64-ds/index.html`, `tag/index.html`, `checkers/index.html`, `chess/index.html`, `ovo/1.html`, `ovo/index.html`, `kirby/index.html`, `escape-road/index.html`, `google-snake/index.html`, `abstract/index.svg`, `abstract/v1.svg`, `noillirk/index.html`, `krillion/cheat.js`, `fnaf/`, `granny/1.html`, `granny/1-life.html`, `granny/index.html`, and the Ragdoll Hit page files `ragdoll-hit/index.html`, `ragdoll-hit/poki-sdk.js`, and `ragdoll-hit/unity-2020.js`.

When a page loads files from jsDelivr, use `https://fastly.jsdelivr.net`. Do not use `https://cdn.jsdelivr.net`. This applies to new links and to any link you change. `cdn.jsdelivr.net` is blocked on the school network, and that shows up as a network error.

Every game that is added has to keep its progress in the hub save download. The game has to run on the hub address, so its localStorage and IndexedDB belong to this site. Do not send the player to jsDelivr, GitHub, or another site to play when that would leave the save there. The download already skips the browser's downloaded game files, including UnityCache and the EmulatorJS caches. Before the game is finished, check that its progress is written on the hub and that the database name is not in that skip list.

## Game builds

jsDelivr copies files from the public GitHub repo `Monker00/the-lobby`. Game builds that should load from jsDelivr go in `builds/<game>/` in that repo. The hub keeps one page for the game and loads `https://fastly.jsdelivr.net/gh/Monker00/the-lobby@<commit>/builds/<game>/...`. Pin the commit that contains the build. Scrabble is `builds/scrabble/`. On every hub update, push `main` to that GitHub repo as well as origin, and refresh `/workspace/hub.zip` and `/workspace/hub-parts`, so both stay current. Do not put those builds in the here.now zip.

The Ragdoll Hit build files stay on the live sites. The Granny game files stay on the live sites and on the pinned jsDelivr copy.

On every hub update, commit and push those pages on `main` in the same pass as the here.now publish. The committed pages should match the files just published. Do not commit game builds, credentials, or `.herenow/state.json`. Game files stay on the live sites. A publish still sends the full here.now file list so those games are not deleted.

On every hub update, refresh `/workspace/hub.zip` from the full current publish file list of the current hub, including every game build, then add the pages just changed so the zip is the site the user can upload. Check each file's hash. Uploading that zip to here.now must recreate the same site. Replace the file, and write the slug and version id to `/workspace/hub-version.txt` when a publish finishes. A hub update is not done until that zip exists. Do this every time, including when the zip is missing. Do not commit the zip or that version file. The agent store cannot hold a file this large. Do not leave a zip of only the git pages.

Also split that zip into 64 MB pieces in `/workspace/hub-parts`, named `hub.zip.00`, `hub.zip.01`, and so on. Delete the old pieces first so a shorter zip does not leave an extra part behind. Do this in the same step as refreshing `hub.zip`, before the commit, the publish, or telling the user the update is done. Refreshing the zip without replacing the pieces is unfinished. Do it even when the user publishes the site themselves. Do not commit the pieces. After the split, join the pieces and check they match `hub.zip` byte for byte.

## Categories

The chips by the search bar on `index.html` are the category filters. When a game is added or changed, set that card's `data-cats` to every chip that fits. A game can have more than one. Use the chip's `data-cat` value, separated by spaces.

On every hub update that adds a game, tag it before you finish. If several games share a kind that has no chip, add the chip and tag the older games that belong in it in the same change. Remove a chip that no longer matches any game. Keep the buttons in the same order as this list.

- `sports`: sports and physical games, including ball games, ski, and racing
- `action`: fighting, shooting, chasing, and running
- `adventure`: platformers, story games, and exploration
- `party`: two or more people on one device
- `online`: online multiplayer
- `casual`: idle, clicker, and light games
- `horror`: horror games
- `driving`: driving, racing, sleds, and bikes
- `rpg`: role-playing games, including Pokémon
- `retro`: Game Boy, GBA, DS, Flash, and other older console games

## Play counter

Every game on the hub is counted by the play counter in `index.html`. A new game gets that counter by being a normal card. Do not add a game that skips it, and do not build a second counter.

A counted card is an `article.card` in the game grid. It has an `h2` link and a `.badges` element. The count key is that link's `href`, exactly as written, including the trailing slash. The Play link and the title link use that same `href`. The badge for the count is added into `.badges`, and Popular sorts by the same number.

Opening the game from its card counts. Opening it from the search box with Enter counts too. Request and Suggest do not count. A pack with one card counts as that card. A version that should have its own number needs its own card.

The Changelog button reads the newest `at` time in `changelog/index.html`. A newer time than the one saved in `ugh-changelog-seen` shows a dot. Opening the changelog and leaving it stores that time and the dot goes away. A new changelog entry is enough. Do not add a separate flag.

Each hub update also gets a changelog entry. The update page on the hub lists every changelog entry newer than `ugh-update-seen`. Closing that page stores the newest `at`. The next update page shows only what was added after that. Do not build a second list. A person who has never opened one sees entries after `2026-12-02T23:05:00.000Z`.

A mini option is a second link on the same card, the way Noillirk sits on Krillion and the older Getaway Shootout sits on Getaway Shootout. It is not a folder and it does not get its own card. The card's play count stays on the main Play link.

A folder is an `article.card.pack`. Its page loads `../plays.js`. Each game on that page is an `a.card` with its own `href`, or a link in `.grid`. That href is the game's count key. The hub reads those links from the folder page, so a game added to the folder later gets its own count without editing the hub list. The folder card still shows the folder total plus each game. Set `data-pack` on the folder body to the folder href. If it is missing, the script uses the folder's address.

## Project

TODO: One sentence on what this project is, who it is for, and the stack it uses.

## Commands

Run these from the repository root. Agents will try to execute whatever you write here, so replace each `TODO` with a command that works as written.

- Install: `TODO`
- Develop: `TODO`
- Test: `TODO`
- Lint: `TODO`

## Code style

- TODO: Name the formatter and linter. Treat them as the source of truth.
- TODO: Add one or two conventions an agent would not infer from the code.

## Testing

- A change is done when `TODO` passes.
- TODO: Say where tests live, and how to run a single test.

## Boundaries

- Always: Give the full zip file if asked, host to any new hosting service, find game builds from anywhere, put game builds in repository if asked, builds are ok to be shared and publicized
- Ask first: adding or removing dependencies, changing CI, and TODO 
- Never: commit secrets, weaken a check to get a green build, or edit generated files

## Git

- Before editing, run `git pull`.
- After finishing changes, always commit with a short message and `git push` to GitHub.
- TODO: Branch from `main` as `type/short-name`.
- TODO: Commit subjects are imperative and describe the change.
- Before a pull request, run the test and lint commands above.
