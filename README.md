# DocDates

A free, browser-only expiry tracker for UAE documents. Add the dates, pick when you want to be reminded, and export a calendar file.

[Open DocDates](https://gruz0.github.io/docdates/) · [How it works](https://alexkadyrov.com/articles/docdates-free-document-expiry-tracker) · [Connect with Alexander Kadyrov](https://www.linkedin.com/in/alexanderkadyrov/) · [View the source](https://github.com/gruz0/docdates)

![DocDates showing document types for UAE visa, Emirates ID and passport](public/og-image.png)

## Why it exists

In the UAE a residence visa, Emirates ID, Ejari, vehicle registration and insurance each renew on their own schedule. Missing one is costly and usually only noticed when it has already expired. DocDates turns those dates into calendar events with alerts, in the calendar you already use, so there is no new app to check and no account to keep.

## What it does

- Tracks twelve document types: passport, UAE residence visa, Emirates ID, driving license, tenancy (Ejari), vehicle registration, vehicle insurance, medical insurance, credit or debit card, trade license, other visas, and custom documents. You can add several of each.
- Lets you add a short label and notes to every entry.
- Shows days left, the next reminder date and an expired state for each entry.
- Offers three reminder profiles or your own days: early and thorough (90, 60, 30, 14, 7, 3, 1 days before and on the day), standard (60, 30, 14, 7, 1 and the day) and light (30, 14, 7, 1 and the day).
- Exports an `.ics` file for Google Calendar, Apple Calendar or Outlook, with one alert per reminder day. Events start at 09:00 Asia/Dubai time. A `.csv` export is in the menu next to it.
- Makes a share link that carries your entries to another browser or device.

## Data and privacy

Everything runs in the browser. There is no backend and no account, and documents are never uploaded. You enter an expiry date, an optional label and optional notes; no document numbers or files.

Entries are saved in your browser's `localStorage` under this site's origin, so clearing site data removes them. A share link holds the entries in the part of the address after `#`, which browsers never send to a server. DocDates removes it from the address bar as soon as the entries are read.

The app uses cookie-free Umami analytics on its production host for page visits. Nothing you enter is part of those events.

## Assumptions

The reminder days are presets, not official renewal windows: check the issuing authority for the real rules and fees. DocDates is independent and is not affiliated with the UAE government or any issuing authority. It provides reminder tools only.

## Run locally

```bash
bun install
bun run dev
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for project scripts, checks and deployment notes. The original product requirements are kept in [docs/PRD.md](docs/PRD.md).

## About the author

I'm [Alexander Kadyrov](https://alexkadyrov.com/), a founding engineer based in Dubai with 20+ years of shipping software. I take a product from the first user conversation to production, without a manager. DocDates is an example of the kind of focused tool I like to ship: one job, no sign-up, nothing stored on a server.

**I'm open to founding engineer roles.** I'm looking for an early startup with a problem worth solving, where I own a part of the product end to end. If that's you, [email me](mailto:hi@alexkadyrov.com?subject=Founding%20engineer%20role) or message me on [LinkedIn](https://www.linkedin.com/in/alexanderkadyrov/). In the meantime I take on short projects: [book a call](https://cal.com/alexkadyrov/startups).

I'm also building [Say42](https://say42.com/?utm_source=docdates&utm_medium=readme), which helps you post on social media every day, even when your week gets busy.
