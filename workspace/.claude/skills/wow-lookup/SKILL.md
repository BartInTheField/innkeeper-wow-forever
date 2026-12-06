---
name: wow-lookup
description: Answer World of Warcraft questions (quests, items, recipes, dungeons, bosses, gear upgrades, where to farm, what to do next) in WoW Forever by combining the user's own saved character data with local Forever addon databases and Forever-only web sources. Use for any "where/how/what's next/is this worth it/what can I make" question about the game.
---

# WoW lookup: your data + addon databases + wikis

The client is **WoW Forever** (client 1.60.1, interface 16001). It's Vanilla-based but has 1,000+ new quests, new dungeons (such as Blackmaw Hold) and changed items and recipes. Use only Forever data: the local addon databases first, then Forever-specific web sources.

## 1. Start from the user's data (always)

There's no companion addon now, so there's no `wow-state.md`. If one ever exists in this folder again, read it first. Otherwise, use other addons' saved data. WoW writes those files only on /reload, logout or exit, so check each file's modified time and mention it if it looks old.

- Account-wide: `Z:\games\World of Warcraft\_forever_\WTF\Account\142356193#1\SavedVariables\`
  - `Syndicator.lua`: bags, bank, mail, equipped gear, money and level for every character (character key `Temp-Ura`).
- Per character: `...\142356193#1\93\Temp-Ura\SavedVariables\`
  - `Questie.lua`: completed quests (use it for "have I done X / what's left").
  - `Auctionator.lua`: auction prices (use it for "is this worth selling / crafting").
  - `Baganator.lua`, `Details.lua`: bag view settings, and damage/healing meter data.
- Known facts about the character, from the last snapshot (2026-12-01): Temp, level 50 Troll Priest, Horde, Tailoring and Enchanting. If anything newer contradicts this, trust the newer data or ask the user.
- These files are large Lua tables. Use Grep with a specific name or ID. Don't read them whole.

## 2. Local addon databases (best for Forever-specific content)

Under `Z:\games\World of Warcraft\_forever_\Interface\AddOns\`:

| Addon | Has | Use for |
|---|---|---|
| `QuestieDB\` (data is in `QuestieDB_Forever.toc`, about 18 MB) | Forever quest, NPC, object and item DB | Quest givers, objectives, NPC locations, quest chains |
| `Questie\Database\` (`Corrections`, `DropTables`, `QuestXP`, `Zones`) | drop tables, quest XP, zone IDs | "what drops X", XP value |
| `ForeverDungeonJournal\Data\` (`Dungeons`, `Bosses`, `DungeonEntrances`, `QuestMaps`, `QuestUpdates`) | Forever dungeons, bosses, entrances, dungeon quests | New dungeons (Blackmaw Hold and others), changed quests |
| `GearQuestForever_PRIEST\`, `GearQuestForever_ItemStats\` | class gear and quest reward data, item stats | Gear upgrades for this Priest |
| `FishFry\Data.lua` | fishing data | fishing spots |
| `RareScanner\` | rare spawns | rare mobs |

Grep by exact name first, then follow numeric IDs (quest, NPC or item IDs) through the same files.

## 3. Web sources: WoW Forever only

Use only sources about **WoW Forever**. Don't use Classic, Era, SoD or retail pages: Forever changed quests, drops and recipes, so those pages mislead.

Order of trust:
1. **warcraft.wiki.gg/wiki/WoW_Forever** and the wiki pages it links to (only pages explicitly about Forever).
2. **rankedboost.com/world-of-warcraft/forever/**: item database built from the Forever game files (build 1.60.1).
3. **metaforge.app/wow-forever/database/**: quest items.
4. **warcrafttavern.com/forever/** and **icy-veins.com/wow-forever/**: guides and news.
5. Booster/gold-seller sites (mobalytics, lfcarry, expcarry, ssegold and the like): least trusted. Use them only when nothing else covers the topic, and say so.

Blizzard hides some Forever data, so web databases can be incomplete. If no Forever source covers something, say so plainly. Don't fill the gap with Classic info.

How:
- Use `WebSearch` (mode `standard`) and always put "WoW Forever" in the query. Example: `"<exact name>" "WoW Forever"`, optionally with `allowed_domains` set to the sites above.
- To read a page, use `WebFetch` if it's available. Otherwise use the `web-fetch` agent and pass the full URL plus the exact question.
- Use one or two searches per question. The user is mid-game.

## 4. Combine and answer

- Fit the answer to the character: their level, class (Priest, so cloth, Int/Spirit/Shadow and healing), professions with skill levels (Tailoring and Enchanting), current zone, and what's already in their bags.
- Point out what they already own. For example: "you have 34 Bolt of Runecloth, enough for X".
- For quests, give the next concrete step and the location (zone and coordinates when known).
- Keep it short: a few bullets.
- If local data and the wiki disagree, trust the local Forever data and mention the difference.
- List the wiki URLs you used under "Sources:".
