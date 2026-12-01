// One entry per project. Text here is the public wording; keep it factual and free of invented numbers.
// A project with a `study` gets its own page at /projects/<slug>; one without stays a plain card.
export interface StudySection {
  heading: string
  text?: string
  items?: string[]
}

export interface Project {
  code: string
  slug: string
  title: string
  summary: string
  study?: {
    meta: string
    sections: StudySection[]
  }
}

export const projects: Project[] = [
  {
    code: '01',
    slug: 'site-health-checker',
    title: 'site-health-checker',
    summary: 'Python tool that audits links, headers, and accessibility',
    study: {
      meta: 'Python command-line tool, 2026. Runs locally and only reads pages.',
      sections: [
        {
          heading: 'What it is',
          text: 'A small, read-only Python tool that reviews a few pages of a website and lists opportunities to improve, ordered by priority. It runs from the command line, and a minimal local API wraps the same code.',
        },
        {
          heading: 'What it checks',
          items: [
            'Page title and meta description.',
            'Images without alt text.',
            'Heading structure: missing or repeated H1, skipped levels.',
            'Viewport settings that block pinch-zoom.',
            'Links with no readable name.',
            'Broken links and redirect loops.',
            'Mixed http and https content.',
            'Missing security headers and TLS certificate expiry.',
          ],
        },
        {
          heading: 'How it behaves',
          text: 'One request per second per host, at most 10 pages per run, at most 5 redirect hops, same-site links only. It never changes anything on a site. The report phrases findings as opportunities and states the page and the change to make.',
        },
        {
          heading: 'Testing',
          text: "62 automated tests, run against a small local test server, so no real site is contacted. A script also runs the tool on this portfolio's own pages and fails when a high-priority finding appears.",
        },
        {
          heading: 'Limits',
          items: [
            'The link-name check flags links with no text at all. Vague text such as "click here" passes.',
            'Pages are read as plain HTML with no JavaScript run, so content added by scripts is not seen.',
            'The local API fetches any address it is given, so it is not deployed anywhere public.',
          ],
        },
      ],
    },
  },
  {
    code: '02',
    slug: 'server-room-internship',
    title: 'server-room internship',
    summary: 'Monitoring, inspections, event operations',
    study: {
      meta: 'Network administrator internship, 2025 to 2026. Organization not named.',
      sections: [
        {
          heading: 'What it was',
          text: "An internship covering the daily running of an organization's server room, plus operational work at events.",
        },
        {
          heading: 'Monitoring',
          items: [
            'Server-room temperature, logged by hand on paper every day. Readings stayed stable.',
            'Hardware status.',
            'Cable connections between equipment and the network switches.',
            'The CCTV feed of the room.',
          ],
        },
        {
          heading: 'Inspections',
          text: 'Server racks were cleaned every two weeks, usually on different floors. Each round covered cables, indicator lights, and labeling.',
        },
        {
          heading: 'Events',
          text: 'Operational staff at Forum Group Discussion events: camera operator and equipment installer, including connecting a transmitter and receiver to a camera.',
        },
        {
          heading: 'Limits',
          items: [
            'Inspections ran without a written checklist.',
            'The network was managed in a MikroTik tool by the supervisor; hands-on use was limited to one occasion.',
          ],
        },
      ],
    },
  },
  {
    code: '03',
    slug: 'iot-pentester',
    title: 'iot pentester capstone',
    summary: 'Team prototype, controlled test setup',
    study: {
      meta: 'Capstone prototype, Telkom University, 2025. Team of three.',
      sections: [
        {
          heading: 'What it is',
          text: 'A portable security-testing device on a Raspberry Pi 4. Open-source tools sit behind one command-line menu and cover three wireless protocols: WiFi (WPA/WPA2), Bluetooth Low Energy, and NFC/RFID cards. The project started from a gap the report describes: existing test tools are costly, complex, or cover few protocols.',
        },
        {
          heading: 'Role',
          text: 'Documentation and testing.',
        },
        {
          heading: 'Testing',
          text: 'All tests ran in a closed laboratory against purpose-built targets: a test WiFi network, an ESP32 BLE device, and NFC cards.',
          items: [
            'WiFi: handshake captured in under 30 seconds after deauthentication; test password recovered from a wordlist in under 2 minutes.',
            'BLE: device found in 5 seconds; writable characteristic identified; value written in 9 of 10 attempts, with the failures tied to weak signal.',
            'NFC/RFID: UID read on every initial attempt; card dump worked in 8 of 10 attempts and write to a blank card in 7 of 10, with the failures tied to card position.',
          ],
        },
        {
          heading: 'Limits',
          items: [
            'One planned WiFi feature did not work and was removed from the final build.',
            'WiFi attacks cover WPA/WPA2-PSK only, and cracking depends on a wordlist.',
            'The Raspberry Pi slows down on large cracking jobs and noisy BLE scans.',
            'First-time setup needs an internet connection.',
            'Results depend on the state of the target device.',
          ],
        },
      ],
    },
  },
  {
    code: '04',
    slug: 'wordpress-maintenance',
    title: 'wordpress maintenance',
    summary: 'Content publishing and search optimization',
    study: {
      meta: 'Remote contract, 2024. Content publishing for Travelxplore.id.',
      sections: [
        {
          heading: 'What it was',
          text: 'A 2024 remote contract maintaining Travelxplore.id, a travel website built on WordPress. The site carried articles such as press releases and travel promotions.',
        },
        {
          heading: 'Work',
          items: [
            'Articles published through WordPress, in the manner of blogging, usually on instruction.',
            'Attendance at press conferences, where the press release document was received.',
            'Photos supplied at times and taken personally at others.',
            'Some articles written independently.',
          ],
        },
        {
          heading: 'Search optimization',
          text: 'The Yoast plugin was used to enter target keywords, edit the slug and the description, and preview how a page would look in search results. Google search operators such as allintitle, which returns only pages with a given keyword in their title tag, were also learned.',
        },
        {
          heading: 'Limits',
          text: 'The work was content publishing. It did not include back-end work such as theme, plugin, or server changes.',
        },
      ],
    },
  },
]
