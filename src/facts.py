"""Everything Ghurza knows. An answer may only use these lines.

To change what it knows, change this file. Nothing private belongs here: the page is public.
"""

UPDATED = "2026-12-30"
EMAIL = "t.sharia2000@gmail.com"

# Where a fact comes from: name, period and links shown under an answer.
SOURCES = {
    "cv": {"name": "CV"},
    "ets": {"name": "Experts Turnkey Solutions", "period": "Jul 2022 to present"},
    "proficien": {"name": "Proficien (part-time internship)", "period": "Apr to Jun 2026"},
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
    ("cv-1", "cv", "Software developer with over 4 years of experience building and supporting business applications for major regional clients, including integrations, SQL and production support."),
    ("cv-2", "cv", "Based in Ramallah, Palestine."),
    ("cv-3", "cv", "Languages: Arabic (native), English (fluent), German (intermediate), Hebrew (basic)."),
    ("cv-4", "cv", "Backend tools from the internship and own projects: Node.js, NestJS, Express and BullMQ job queues; also Laravel and FastAPI."),
    ("cv-5", "cv", "Programming languages: SQL in client work; TypeScript, JavaScript, Python, PHP and C# in the internship and own projects."),
    ("cv-6", "cv", "Databases: SQL Server, Oracle and MySQL in client work; PostgreSQL, Firebase and Drizzle ORM in the internship and own projects."),
    ("cv-7", "cv", "DevOps tools from the internship and own projects: Docker, Nginx, Linux VPS, CI/CD with GitHub Actions, Git."),
    ("cv-8", "cv", "Frontend tools from the internship and own projects: React and Next.js; also Angular, HTML and CSS."),
    ("cv-9", "cv", "Low-code platforms: Appian (Senior Certified) and Kony Temenos."),
    ("ets-1", "ets", "Delivered around 30 applications and change requests for major regional clients (including Kahramaa, Al-Quds Bank, AIB and Jordan Kuwait Bank), serving hundreds of end users."),
    ("ets-2", "ets", "Owns production support end to end: finds root causes in live systems, fixes them, and stays on critical tickets until they are resolved."),
    ("ets-3", "ets", "Acts as a point of contact for clients, sets up production environments, and follows up with delivery teams."),
    ("ets-4", "ets", "Designs and integrates REST APIs and SQL data models, and builds process automation on Appian and Kony."),
    ("ets-5", "ets", "Leads and mentors multiple junior developers: assigns tasks, reviews work and guides delivery."),
    ("ets-6", "ets", "Writes handover manuals for developers, production deployment guides and short client manuals."),
    ("ets-7", "ets", "Asked regularly by teammates, including senior developers, to help solve difficult technical problems."),
    ("ets-8", "ets", "Integrates business applications with client systems, including SharePoint and SOA services, through APIs and SQL; built an API for an internal audit team to trace request logs."),
    ("ets-9", "ets", "Handles client issues by phone, email, Jira and ITSM tickets, and on site at client offices."),
    ("ets-10", "ets", "Traced a record missing from a 40,000-row Excel export at a major client to a batching bug that overwrote rows, and fixed it; the export is still in use today."),
    ("ets-11", "ets", "Replaced a database view with Appian record relationships: faster search, fewer queries and less code."),
    ("ets-12", "ets", "Redesigned parent and child records to work on one screen, now common practice in the team."),
    ("ets-13", "ets", "Tools used in client work: REST APIs, SOA services, SharePoint, Postman, Jira, SQL Server, Oracle, MySQL, Appian and Kony."),
    ("pro-1", "proficien", "Built the core backend modules of Tendopost, a multi-tenant cold-email SaaS: authentication, campaigns, contacts and email sending, with NestJS and PostgreSQL."),
    ("pro-2", "proficien", "Built an email-provider layer that supports several providers, including a user's own SMTP, without changing the campaign code."),
    ("pro-3", "proficien", "Designed the PostgreSQL schema with Drizzle, and built background sending with BullMQ queues, retries and rate limits."),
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
