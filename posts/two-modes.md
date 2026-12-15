Title: A sleeper car for the web
Category: Build log
Summary: I wanted a site I could send to a hiring manager and a site with a neon computer. I kept both.
Cover: ../neon.jpg
Alt: A dark translucent desktop computer lit with cyan and pink neon
Order: 3

The first version of this site was a pretend newspaper called The Scaled Spectator. It had a visitor counter, letters to the editor and a very strong opinion about Netscape Navigator.

It made me laugh. It also made you do a lot of work to find out what I actually do.

## One switch, two moods

I kept thinking about sleeper cars. From the pavement they look like something you’d take to the shops. Then the lights change.

I wanted the résumé to be easy to read the first time you land here. I also wanted to keep the bit of me that enjoys making an ordinary button light up like an arcade floor. Try hovering over Don Zone at the top of the page, then switch it on.

The computer on the homepage is a pair of AI-generated product shots. The second uses the first as a reference so the keyboard, the mouse and that little command prompt stay in place when the lighting changes.

The switch has 60 little tiles. I wanted the light to move across them in a wave, so each tile waits a few milliseconds longer than its neighbor. Here’s the timing for column x and row y.

```js
const delay = x * 14 + Math.abs(2 - y) * 32;
cell.style.setProperty('--beat', delay + 'ms');
```

The middle lights up first. By the time you’ve decided whether to press the button, the whole thing is glowing.

## What I kept

I kept the parts you can play with. Change the number of meetings on my calendar and see which follow-ups still fit. Review a reply before and after you’ve checked the customer’s account.

That’s the part I used to struggle to explain in interviews. Now I can hand someone the controls.

[Try the daily planner](../../index.html#rounds)
