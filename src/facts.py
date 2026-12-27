"""Everything Ghurza knows. An answer may only use these lines.

To change what it knows, change this file. Nothing private belongs here: the page is public.
"""

UPDATED = "2026-12-27"
EMAIL = "t.sharia2000@gmail.com"

# Where a fact comes from: name, period and links shown under an answer.
SOURCES = {
    "cv": {"name": "CV"},
    "ets": {"name": "Experts Turnkey Solutions", "period": "Jul 2022 to present"},
    "proficien": {"name": "Proficien (internship)", "period": "Apr to Jun 2026"},
    "cfp": {"name": "Code for Palestine", "period": "Jul 2018 to Jul 2021"},
    "blue": {"name": "Blue Ltd. (internship)", "period": "Jul to Aug 2021"},
    "braid": {"name": "Braid", "period": "Oct 2026 to present", "live": "https://braid.t-sharia2000.workers.dev", "code": "https://github.com/TariqSharia/Braid"},
    "namliyeh": {"name": "Namliyeh", "period": "Oct 2026 to present", "live": "https://namliyeh.pages.dev/demo?lang=en", "code": "https://github.com/TariqSharia/namliyeh"},
    "jobsift": {"name": "jobsift", "period": "Oct 2026 to present", "code": "https://github.com/TariqSharia/jobsift"},
    "tfr": {"name": "Future Rize website", "period": "2020 to present", "live": "https://future-rize.com"},
    "ghurza": {"name": "Ghurza (this bot)", "period": "Dec 2026", "code": "https://github.com/TariqSharia/ghurza"},
    "education": {"name": "Education and certificates"},
}

# id, source, text
FACTS = [
    ("cv-1", "cv", "Software developer with over 4 years of experience delivering enterprise applications, system integrations and production support for major regional clients."),
    ("cv-2", "cv", "Based in Ramallah, Palestine."),
    ("cv-3", "cv", "Languages: Arabic (native), English (fluent), German (intermediate), Hebrew (basic)."),
    ("cv-4", "cv", "Main backend tools: Node.js, NestJS, Express and BullMQ job queues; also Laravel and FastAPI."),
    ("cv-5", "cv", "Programming languages: TypeScript, JavaScript and SQL; also Python, PHP and C#."),
    ("cv-6", "cv", "Databases: PostgreSQL, SQL Server, Oracle, Firebase; Drizzle ORM."),
    ("cv-7", "cv", "DevOps: Docker, Nginx, Linux VPS, CI/CD with GitHub Actions, Git."),
    ("cv-8", "cv", "Frontend: React and Next.js; also Angular, HTML and CSS."),
    ("cv-9", "cv", "Low-code platforms: Appian (Senior Certified) and Kony Temenos."),
    ("ets-1", "ets", "Delivered around 30 applications and change requests for major regional clients (including Kahramaa, Al-Quds Bank, AIB and Jordan Kuwait Bank), serving hundreds of end users."),
    ("ets-2", "ets", "Owns production support end to end: finds and fixes problems directly in live systems, sometimes working several days on one critical ticket until it is resolved."),
    ("ets-3", "ets", "Acts as a point of contact for clients, sets up production environments, and follows up with delivery teams."),
    ("ets-4", "ets", "Designs and integrates REST APIs and SQL data models, and builds process automation on Appian and Kony."),
    ("ets-5", "ets", "Leads and mentors multiple junior developers: assigns tasks, reviews work and guides delivery."),
    ("ets-6", "ets", "Writes handover manuals for developers, production deployment guides and short client manuals."),
    ("ets-7", "ets", "Asked regularly by teammates, including senior developers, to help solve difficult technical problems."),
    ("pro-1", "proficien", "Built the core backend modules of Tendopost, a multi-tenant cold-email SaaS: authentication, campaigns, contacts and email sending, with NestJS and PostgreSQL."),
    ("pro-2", "proficien", "Built an email-provider layer that supports several providers, including a user's own SMTP, without changing the campaign code."),
    ("pro-3", "proficien", "Designed the PostgreSQL schema, and built background sending with queues, retries and rate limits."),
    ("pro-4", "proficien", "Deployed the product on a Linux VPS with Docker and Nginx, with CI/CD through GitHub Actions."),
    ("cfp-1", "cfp", "Taught workshops in Python, React Native and web development, and mentored students through project-based coding camps for three years."),
    ("blue-1", "blue", "Built 9 responsive web pages and helped with backend integration on enterprise web applications."),
    ("braid-1", "braid", "Live web app in English and Arabic that records overlapping work and counts each minute once. Built with NestJS, PostgreSQL, Next.js and Docker."),
    ("braid-2", "braid", "Tested against a real database in CI, with rules in the database for requests that arrive at the same moment."),
    ("nam-1", "namliyeh", "Live Arabic and English web app that works offline and syncs between phones, used daily by his household. Built with React, TypeScript, Supabase and PowerSync."),
    ("nam-2", "namliyeh", "Covers stock, shopping lists, expenses, barcode scanning, meal planning and expiry reminders."),
    ("job-1", "jobsift", "Python pipeline that reads about 2,000 job posts per run from more than ten sources, several times a day; filters, scores and removes duplicates, then sends the best matches to Telegram. Covered by automated tests."),
    ("tfr-1", "tfr", "Built and maintained a consulting firm's website for over five years as sole developer, through three rebuilds from static pages to Laravel, including requirements, hosting and maintenance."),
    ("ghz-1", "ghurza", "This bot. It answers questions about his work in English and Arabic and shows the proof for each answer. Built with Python, FastAPI and an AI model on Cloudflare Workers."),
    ("ghz-2", "ghurza", "Every answer is checked in code before it is shown: the facts must exist, and the numbers and tool names must be in them. Covered by automated tests."),
    ("edu-1", "education", "BSc Computer Science, Birzeit University, 2022."),
    ("edu-2", "education", "Appian Senior Developer (2026) and Appian Associate Developer (2023)."),
    ("edu-3", "education", "Udacity Nanodegrees: Full-Stack JavaScript Developer (2026) and Generative AI (2026)."),
    ("edu-4", "education", "KOICA Hackathon and Technology Program, Seoul, South Korea, 2019."),
    ("ai-1", "cv", "Recent personal projects are built with AI-assisted development."),
]
