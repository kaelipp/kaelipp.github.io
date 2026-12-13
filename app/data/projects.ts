// One entry per project. Text here is the public wording; keep it factual and free of invented numbers.
// A project with a `study` gets its own page at /projects/<slug>; one without stays a plain card.
export interface StudySection {
  heading: string
  text?: string
  items?: string[]
}

// One cell of the spec band at the top of a project page: a short label and its value.
export interface SpecRow {
  label: string
  value: string
}

// A real "x of y" figure from the page text, drawn as a stat bar. Only counts that the text states.
export interface Figure {
  label: string
  value: number
  of: number
  unit?: string
}

// The line drawing in a case page's panel: its caption (shown above the panel) and a plain sentence for screen readers.
// Both name only parts that the case text states.
export interface CaseFigure {
  caption: string
  alt: string
}

export interface Project {
  code: string
  slug: string
  title: string
  summary: string
  // Route colour: the same colour as this project's row in the home page's navy band (RouteSection.vue).
  color: string
  study?: {
    meta: string
    spec: SpecRow[]
    figures?: Figure[]
    figure: CaseFigure
    sections: StudySection[]
  }
}

export const projects: Project[] = [
  {
    code: '01',
    slug: 'site-health-checker',
    title: 'site-health-checker',
    summary: 'Reads a few pages of a website and lists what to fix first',
    color: '#6FF0C8',
    study: {
      meta: 'Python command-line tool, 2026. Runs locally and only reads pages.',
      spec: [
        { label: 'year', value: '2026' },
        { label: 'type', value: 'Python command-line tool' },
        { label: 'access', value: 'read-only, runs locally' },
        { label: 'rate', value: '1 request per second per host' },
        { label: 'scope', value: 'up to 10 pages per run' },
        { label: 'redirects', value: 'up to 5 hops' },
      ],
      // Checked 2026-12-04: 62 passed.
      figures: [{ label: 'automated tests passing', value: 62, of: 62 }],
      figure: {
        caption: 'one run, start to report',
        alt: 'Diagram: up to 10 pages go through 8 checks into a report ordered by priority, at one request per second.',
      },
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
    summary: 'Daily running of a server room, plus work at events',
    color: '#FF7A2F',
    study: {
      meta: 'Network administrator internship, 2025 to 2026. BP3IP Jakarta.',
      spec: [
        { label: 'years', value: '2025 to 2026' },
        { label: 'type', value: 'network administrator internship' },
        { label: 'organization', value: 'BP3IP Jakarta' },
        { label: 'temperature log', value: 'daily, on paper' },
        { label: 'rack cleaning', value: 'every two weeks' },
        { label: 'events', value: 'camera operator, equipment installer' },
      ],
      figure: {
        caption: 'one rack, inspection points',
        alt: "Diagram: a server rack with its cables to a network switch, indicator lights and labels, beside a paper temperature log and the room's CCTV camera.",
      },
      sections: [
        {
          heading: 'What it was',
          text: "An internship covering the daily running of BP3IP Jakarta's server room, plus operational work at events.",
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
    summary: 'A team-built device that tests the security of WiFi, Bluetooth and NFC cards',
    color: '#F0285F',
    study: {
      meta: 'Capstone prototype, Telkom University, 2025. Team of three.',
      spec: [
        { label: 'year', value: '2025' },
        { label: 'university', value: 'Telkom University' },
        { label: 'team', value: 'three people' },
        { label: 'role', value: 'development, documentation and testing' },
        { label: 'hardware', value: 'Raspberry Pi 4' },
        { label: 'protocols', value: 'WiFi, BLE, NFC/RFID' },
      ],
      figures: [
        { label: 'BLE value write', value: 9, of: 10, unit: 'attempts' },
        { label: 'NFC card dump', value: 8, of: 10, unit: 'attempts' },
        { label: 'NFC write to blank card', value: 7, of: 10, unit: 'attempts' },
      ],
      figure: {
        caption: 'one device with three links',
        alt: 'Diagram: a Raspberry Pi 4 linked to three lab targets: a test WiFi network, an ESP32 BLE device and an NFC card.',
      },
      sections: [
        {
          heading: 'What it is',
          text: 'A portable security-testing device on a Raspberry Pi 4. Open-source tools sit behind one command-line menu and cover three wireless protocols: WiFi (WPA/WPA2), Bluetooth Low Energy, and NFC/RFID cards. The project started from a gap the report describes: existing test tools are costly, complex, or cover few protocols.',
        },
        {
          heading: 'Role',
          text: 'Development, documentation and testing.',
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
    summary: 'Published articles on a travel website and set them up for search',
    color: '#B9DDF4',
    study: {
      meta: 'Remote contract, 2024. Content publishing for Travelxplore.id.',
      spec: [
        { label: 'year', value: '2024' },
        { label: 'type', value: 'remote contract' },
        { label: 'site', value: 'Travelxplore.id' },
        { label: 'platform', value: 'WordPress' },
        { label: 'search tools', value: 'Yoast plugin, Google search operators' },
        { label: 'scope', value: 'content publishing, no back-end work' },
      ],
      figure: {
        caption: 'one article, page to search result',
        alt: 'Diagram: a WordPress article passes through the Yoast fields for keyword, slug and description to a search-result preview.',
      },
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
