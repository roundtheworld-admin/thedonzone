Title: I am no developer. I built it anyway.
Category: Build log
Summary: I started with 200 customers. The book kept expanding, so I built somewhere for it to live.
Date: 2026-12-17
Order: 7

I couldn't keep 200 customers in my head.

The capacity for a CSM typically ranges from 10 to 30, and up to 50 at a stretch. For those customers, a great CSM should know their use case by heart, have close relationships with the key stakeholders and be a trusted advisor, helping them get value from your product and show it. That matters more as the average contract value goes up, or the logos get bigger.

Scaled is a different wrinkle on the same plan. You have a lot more customers, typically further down the food chain, who do need help, but don't need you to spend a lot of time on calls with them, and don't need you to know when their kids' birthdays are. Working at a B2B SaaS startup, a lot of our smaller customers were startups themselves, whose founders were doing customer support because they had to, due to a lack of resources. The value there is in enablement: helping them use the tool faster, and giving them insights and best practices when they're thinking of setting up a flow for their teams.

So that's how it started, and my book rapidly grew to 200+ customers in the scaled book, mostly reactive calls, when they needed help or wanted some onboarding calls. The calls climbed with it, to about 60 a month by the middle of 2025. From June 2025 to April 2026 I averaged about 2.7 calls every work day, and in November 2025 it peaked at 80 calls in the month. Four calls every work day, on top of everything else.

200 becomes unwieldy, and the big issue is when you take any time off: there's no one to step in to do these calls with you.

Then you need tools to start monitoring customer health. I've used Vitally and Gainsight as customer success platforms before, but typically the implementation was done by a different team, and the health score for scaled customers needed to be tuned differently than the out of the box scores. They weren't super useful.

I was using Claude for a bunch of things, but it was really inefficient at looking at information, especially from the support platform. I also just found it boring: switch tabs, ask Claude a question, then go to my CRM to find the customer's account, then try to outreach from there. And so I started working on the Dón Zone. I asked Claude if I could change its UI, and it said I could make a program that did that if I had an API key. So I got one, plugged it in, and then I could chat to it from this other interface, WarGames style.

I'm no developer. That was never really the obstacle, though, because I knew exactly what I wanted to see. Ask me to describe the screen that would help me manage that many customers and I could have drawn it for you. The screen just didn't exist, and building screens was supposed to be somebody else's job. With AI it is now easier than ever to build it yourself. So I did. And then, with each process I needed to streamline as the number of accounts grew, I streamlined it.

## A CSV and a dashboard

It started in February, the way these things usually do, with an export. I uploaded a CSV of the scaled book, 661 accounts and about $2.83M in ARR, and asked for a dashboard I could re-feed whenever the numbers changed.

That became the Book of Business dashboard, and its job was clear from the first day: find the accounts that had outgrown scaled and should really be with a dedicated CSM. In March the per-account feature heatmap got a name of its own, the Customer Healthcheck, and by April 1 the whole thing had a name too. The Dón Zone. I can't find the session where I built it or named it. It just turns up in my notes one day, already wired into my tools, as if it had always been there.

## The move-out engine

The first real engine in it was the expansion scan, which ranked accounts by predicted ARR: seat overuse, unpaid add-on use, overages, plan upgrades, all the little signs that a customer was quietly outgrowing the scaled model. If someone was outgrowing us, I wanted to know about it before their renewal told me.

From April 30 the Dón Zone kept a review ledger of everything the scan flagged, and the write-back was the part that made it feel real. One click read the approver's reply in Slack, changed the account owner in the support platform and stamped the transition. By September 28, 83 accounts had moved out of scaled that way.

The honest result is still my favourite part of the whole story. Of the 46 accounts tracked through the scan, 22 grew, and between them they added $222k. The scan had predicted $464k. It picked the right accounts and the wrong amounts, which is useful, as long as you know which half of the prediction to trust.

In August a second lane arrived alongside it, the hot list: recognition lists, funding announcements, a scan of the local startup press, flags from teammates. It needed live-customer checks and fuzzy-name matching fairly quickly after that. Names are less unique than you would think.

## The boring parts

Renewals got their own workflow over the summer. The recap is a year in review for an account coming due: what they used, what changed, what it costs next. It arrives drafted, I check it, I send it.

The data broke for about a month in the middle of the year, because data does that. The fix was unglamorous, a weekly warehouse export feeding the views I actually look at, and nobody writes blog posts about the export. The export is most of the job.

Out of that came the daily pattern. The Rounds in the morning, who needs attention today and why. The Mailbox, triaged, so I answer the right thing next instead of the loudest thing. Releases matched against what customers had asked for, so somebody who requested a feature eight months ago hears about it from a person rather than finding it in a changelog. None of it is clever. It is the job I already had, with the tab-opening taken out.

## Cases became quests

On November 30 the newest layer arrived, and cases became quests. Signals surface the candidates, two of us each pick up to five a week, and every case runs one of seven playbooks, with completion criteria and a validate step before it counts as done. If you reject a case you have to say why, and the reasons feed back into the signals, so the list gets a little less wrong over time.

I tried a game-style skin for it and reverted it. Picking from a list beat being dealt a board, and early-life adoption mattered more than champion loss in the end. Most of the design decisions went that way, if I'm honest. I found out what I actually wanted by building the wrong version first and looking at it.

Underneath all of it, the rule never changed: nothing goes to a customer without me seeing it first. The machine can sort and summarise and draft all day long. The send button is mine.

## A sleeper car for the web

I kept thinking about sleeper cars. From the pavement they look like something you would take to the shops. Then the lights change.

The Dón Zone has two faces, and it has had them from early on. Because I was going to spend most of my working day inside it, I wanted it to be fun, so the sections that grew around the chat each got themed like an 80s or 90s TV show. Day to day it runs as a retro terminal, neon and scan lines. Then, when I share my screen with leadership, stealth mode makes the whole thing look like a normal SaaS dashboard. Same system, same numbers. One of them just behaves in meetings.

This website works the same way, deliberately. I wanted a résumé a hiring manager could read easily the first time they land here, and I also wanted to keep the bit of me that enjoys making an ordinary button light up like an arcade floor. So the site opens respectable, and the switch at the top turns the lights on.

I could have picked one face and been sensible about it. But the respectable version is for other people's rooms, and the neon one is the one I actually live in. I kept both.

## What it is now

The book is 769 accounts and $3.6M now, against the 200 customers I started with. The calls show what changed. Volume is down to the low 40s a month, about two calls a work day, and the share of customers who need a second call in the same month has fallen from about 18% to about 8%. Most customers who get in touch now get what they need first time. That is what the enablement was supposed to do.

The Dón Zone is the reason one person can still hold the book, mostly because it doesn't live in my head any more. It lives on the screen, where I can see it.

Looking back, the hard part was never the code. The hard part was deciding what deserved to be on that screen, what could wait, and what should never interrupt me at all. Building the thing just made me write down decisions I'd been making for years.

Scaled doesn't mean worse. It means the system has to be better, because there is only one of you.

I asked Charles for help with scale. He hired a dragon.
