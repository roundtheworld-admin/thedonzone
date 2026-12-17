Title: I built a bot to keep us on vacation
Category: AI experiments
Summary: What happens when you open the support queue from a beach? A small piece of software takes it personally.
Order: 4
Cover: images/beach.svg
Alt: Charles takes the laptop away while Scales relaxes on a beach lounger.

There is a particular lie I tell myself on the first morning of a holiday: I'll just check that one ticket.

You know the one. You spent the last three days on it. You wrote a perfectly good handoff. You trust the person covering for you. And yet here you are, squinting at a support queue in direct sunlight.

So I built the Vacation Shamer.

## Three tools and a very small job for AI

Notion knows who is on leave. PostHog knows when somebody opens the product. A little function checks whether those two things have happened to the same person on the same day.

If they have, the team's Slack channel gets a gentle roast. I gave the writer ten different angles to work with. There are only so many times you can tell a colleague to put the laptop down before you have to get creative.

[demo:roast]

The part I like is how little the model gets to decide. The calendar and the product event settle whether someone is working on holiday. All the model has to do is come up with a better joke than I did yesterday.

## The handoff is the real test

If I am checking tickets on a day off because I am curious, fine. Make fun of me. If I am checking because nobody else knows what I promised a customer on Thursday, that is a different problem, and it is mine.

That is why the queues in the Dón Zone keep track of open promises and next steps. I want the person covering for me to have everything they need, including the confidence to tell me to go back to the beach.
