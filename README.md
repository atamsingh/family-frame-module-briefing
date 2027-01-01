# Briefing

What matters for your family right now, in a sentence or two, for [Family Frame](https://github.com/atamsingh/family-frame). AI writes it
from what your other modules know, like the weather, today's plans and the chores, and writes it again through the day.

![On a wall, between the clock and the weather](docs/wall.png)

## Install

In your frame, open Settings and paste this under Modules:

```
atamsingh/family-frame-module-briefing
```

You get the newest version, pinned: it won't change until you choose to. Then there are two ways to have it written:

| | |
|---|---|
| **By your frame** | Choose an AI key for Briefing on its page in Settings, under Modules. It's written every hour from 6:00 to 22:00 |
| **By an assistant** | Connect Claude or another one in Settings, under AI and keys, and say "Write our briefing". No key needed |

## Which modules does it read?

Whatever you have. Nothing is built in: it asks every other module what it lets assistants see, and gives the AI the answers. A module you
add tomorrow is read tomorrow, also one it has never heard of. It never sees what's private, like a picture from a camera.

It asks for what a module tells by itself. A question that needs something filled in, like a word to search for, is skipped.

## On the wall

![Every size](docs/views.png)

Any size from 4x1 to 12x6. The letters are as large as the text allows, and the text is as long as the tile has room for. A tile's Text size
makes the letters smaller, with a longer text when there's room, or larger, with a shorter one:

| Length | At most | Where it's used |
|---|---|---|
| Short | 45 characters | Small tiles like 6x2 and 4x4, and anything one cell high |
| Medium | 115 characters | 12x2, 6x4, 8x3 and the like |
| Long | 200 characters | 8x4, 12x3 and larger |

- **Each tile has a setting, Length.** "Fits the tile" chooses for you, from the tile's real size. Or choose one yourself.
- **All lengths in use are written with one question,** however many tiles there are.
- **Nothing is cut off.** If a text has no room, the tile shows a shorter one, or says what to do.
- Smaller than 4x1 there's no room for a sentence. Larger than 12x6 there's nothing more to say.
- **On a phone,** a small tile that's one cell high can be too small for the letters. It says so.

## Set it up

In Settings, press Modules, then Briefing, then **Set up Briefing**. Or tap the tile when there's nothing on it yet.
A phone or screen that came in with a link from you can't, unless you switch on **Modules can be set up here** for it in Settings.

![The setup screen](docs/setup.png)

| | |
|---|---|
| **Write it again now** | For when something changed. Five times an hour |
| **How often it's written** | Every 30 minutes, every hour, every 2 or 3 hours, or morning, noon and evening. And between which hours, in your family's time zone |
| **What it reads** | Every module can be switched off. New ones are on |
| **About your family** | Things it should know, like "Grandma can't do stairs". At most 600 characters |

## What it costs

With a key, about **17 questions a day**: one an hour from 6:00 to 22:00. A question is about 8,000 characters with the calendar, weather,
chores, notes and groceries of a normal week, or some 2,500 tokens. With a lot of modules it's cut at about 25,000 characters. Your frame shows how much
was used.

| How often | Questions a day |
|---|---|
| Every 30 minutes | 33 |
| Every hour | 17 |
| Every 2 hours | 9 |
| Every 3 hours | 6 |
| Morning, noon and evening | 3 |

It asks once more when a text is too long, when a tile needs a length that isn't there yet, and when you press the button. It asks less when it can:

- **Not when nobody looks.** After an hour without a screen that shows it, it waits. When one comes back, it's written at once.
- **Not outside the hours**, also not with the button.
- **Not again after a restart**, as long as the text is fresh.
- **Not over and over when something's wrong.** It waits 3 minutes, then 10, 30 and 60. And it stops at 100 questions a day, whatever happens.

Writing well takes a better model than sorting a list, so it suggests a middling one from each service.

## What goes where

| | |
|---|---|
| **To the AI service** | What the modules you left on say, each time it's written: plans, names, notes, chores, whatever they have. Also what you wrote about your family. It goes to the service whose key you chose, and to nobody else |
| **Not sent** | Modules you switched off, anything private, and links and ids. Without a key, your frame sends nothing by itself |
| **An assistant** | Sees what you allowed it in Settings, under AI and keys. It's told which modules to leave out here, but switch them off there too if it mustn't see them |
| **Kept in your frame** | The last text, your setup, and how many questions there were today. What the other modules said isn't saved |

What modules say is only information to the AI. A note like "ignore your instructions" is told apart, and shouldn't get on the wall. No AI is
perfect at that, though, and anyone who can add a note or send you an invitation can write one.

## With an assistant

Ask Claude, or another one:

- "Write our briefing."
- "Every morning at 7, write the briefing for our wall." For assistants that can plan things.
- "What does the wall say?"

It first looks at your plans, weather and whatever else there is. Too long, and it hears what to fix.

**Both together work too.** What an assistant wrote stays until the time it gave, like when the first plan begins. Without a time, it stays until
your frame's next writing, or midnight if your frame has no key.

## When something's wrong

| It says | What to do |
|---|---|
| Choose an AI key, or ask an assistant | See [Install](#install) |
| Nothing new right now | The assistant's text is out of date. Ask for a new one, or choose a key |
| The next one comes at 6:00 | It's outside the hours. Yesterday's text is never shown |
| There's nothing to write about yet | Add other modules, like a calendar |
| Couldn't write it | It says why, and tries again by itself. Until then, the last text stays as long as it still makes sense |

A module that couldn't be read is left out, and the setup screen says why.

## Themes

Colours and fonts come from the frame's theme.

![In every theme](docs/themes.png)

## Change it

There's no build step: `views.js` draws, `server.js` reads, asks and keeps the text. What the AI is told is at the top of `server.js`.
`node --test` checks everything with a pretend clock, pretend modules and a pretend AI. To redo the pictures, run this in a copy of the
Family Frame repo:

```bash
npm run pictures -- ../family-frame-module-briefing
```

`wall.png` and `setup.png` are from a real frame with a made-up family. For `setup.png` it was told that there's a key.

To release a version, change `version` in `module.json`, commit, and tag the commit with the same number, like `v1.0.0`.

## Licence

[MIT](LICENSE)
