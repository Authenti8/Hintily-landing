const stories = [
  { role: "Software engineering", category: "Technical", question: "How would you design a scalable REST API?", context: "Explain the API contract, resource design, caching and the trade-offs behind your architecture." },
  { role: "Data analysis", category: "Technical", question: "How do you approach an unfamiliar dataset?", context: "Describe your validation steps, analysis methods and the insights you would communicate to stakeholders." },
  { role: "Product management", category: "Behavioral", question: "How do you prioritize competing feature requests?", context: "Connect customer needs, business impact and engineering constraints to a clear decision." },
  { role: "Backend development", category: "Technical", question: "How would you diagnose a slow database query?", context: "Walk through query plans, indexing, access patterns and how you would measure improvements." },
  { role: "Quality assurance", category: "Scenario", question: "What would you test before a major release?", context: "Cover risk-based testing, edge cases, regression checks and how you would communicate readiness." },
  { role: "UX design", category: "Portfolio", question: "Tell me about a challenging design decision.", context: "Describe your research, constraints, alternatives and the outcome of your actual design work." },
  { role: "Cloud engineering", category: "Technical", question: "How would you design for high availability?", context: "Discuss redundancy, failover, monitoring, recovery and the relevant cost trade-offs." },
  { role: "Business analysis", category: "Behavioral", question: "How do you handle conflicting stakeholder requirements?", context: "Show how you clarify needs, establish priorities and help stakeholders agree on success criteria." },
  { role: "Frontend engineering", category: "Technical", question: "How do you improve web application performance?", context: "Explain measurement, rendering, network requests, asset optimization and accessibility." },
  { role: "DevOps engineering", category: "Scenario", question: "How would you respond to a failed deployment?", context: "Describe triage, rollback, observability and the changes that could prevent recurrence." },
  { role: "Customer success", category: "Behavioral", question: "How would you manage an unhappy customer?", context: "Describe listening, identifying the root cause, agreeing on next steps and follow-up." },
  { role: "Sales engineering", category: "Scenario", question: "How would you explain a complex product to a customer?", context: "Connect the technical solution to the customer's needs, constraints and evaluation criteria." }
]

const storyGrid = document.querySelector("#story-grid")
const moreButton = document.querySelector("#more-stories")
if (storyGrid && moreButton) {
  const fragment = document.createDocumentFragment()
  stories.forEach((story, index) => {
    const article = document.createElement("article")
    article.className = "story"
    article.hidden = index >= 6
    const header = document.createElement("div")
    header.className = "story-header"
    const role = document.createElement("span")
    role.className = "story-role"
    role.textContent = story.role
    const category = document.createElement("span")
    category.className = "story-category"
    category.textContent = story.category
    header.append(role, category)
    const question = document.createElement("h3")
    question.textContent = story.question
    const context = document.createElement("p")
    context.textContent = story.context
    article.append(header, question, context)
    fragment.append(article)
  })
  storyGrid.append(fragment)
  moreButton.addEventListener("click", () => {
    const expanded = moreButton.getAttribute("aria-expanded") === "true"
    storyGrid.querySelectorAll(".story").forEach((story, index) => { story.hidden = expanded && index >= 6 })
    moreButton.setAttribute("aria-expanded", String(!expanded))
    moreButton.textContent = expanded ? "View all 12 interview scenarios ＋" : "Show fewer scenarios −"
  })
}

const toggle = document.querySelector(".mobile-toggle")
const nav = document.querySelector(".nav")
function closeMenu() {
  if (!toggle || !nav) return
  toggle.setAttribute("aria-expanded", "false")
  nav.classList.remove("open")
}
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true"
    toggle.setAttribute("aria-expanded", String(open))
    nav.classList.toggle("open", open)
  })
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu))
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu() })
}

const video = document.querySelector("#product-video")
const videoToggle = document.querySelector("#video-toggle")
if (video && videoToggle) {
  const text = document.querySelector("#video-toggle-text")
  const icon = document.querySelector("#video-toggle-icon")
  function updateVideoButton() {
    const paused = video.paused
    text.textContent = paused ? "Play" : "Pause"
    icon.textContent = paused ? "▷" : "Ⅱ"
    videoToggle.setAttribute("aria-label", paused ? "Play product demo" : "Pause product demo")
    videoToggle.setAttribute("aria-pressed", String(paused))
  }
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
  if (motion.matches) { video.autoplay = false; video.pause() }
  video.addEventListener("play", updateVideoButton)
  video.addEventListener("pause", updateVideoButton)
  video.addEventListener("error", () => { videoToggle.disabled = true; text.textContent = "Unavailable" })
  videoToggle.addEventListener("click", async () => {
    if (video.paused) await video.play().catch(() => {})
    else video.pause()
    updateVideoButton()
  })
  document.querySelector("#video-fullscreen")?.addEventListener("click", async () => {
    if (video.requestFullscreen) await video.requestFullscreen().catch(() => {})
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen()
  })
  updateVideoButton()
}

const downloads = {
  windows: import.meta.env.VITE_WINDOWS_DOWNLOAD_URL,
  intel: import.meta.env.VITE_MAC_INTEL_DOWNLOAD_URL,
  silicon: import.meta.env.VITE_MAC_SILICON_DOWNLOAD_URL
}
function validPublicUrl(value) {
  if (!value) return null
  try {
    const parsed = new URL(value)
    return ["https:", "http:"].includes(parsed.protocol) ? parsed : null
  } catch { return null }
}
for (const link of document.querySelectorAll("[data-download]")) {
  const type = link.dataset.download
  const url = validPublicUrl(downloads[type])
  if (url) {
    link.href = url.href
    link.textContent = "Download installer ↓"
    const status = document.querySelector(`[data-download-status="${type}"]`)
    if (status) status.textContent = "Installer available"
  }
}
const checkout = validPublicUrl(import.meta.env.VITE_CHECKOUT_URL)
if (checkout) {
  for (const link of document.querySelectorAll("[data-plan]")) {
    const url = new URL(checkout)
    url.searchParams.set("plan", link.dataset.plan)
    link.href = url.href
  }
} else {
  document.querySelectorAll("[data-plan]").forEach(link => {
    link.setAttribute("aria-label", `${link.textContent.trim()}. Download Hintily to choose a plan in the app.`)
  })
}
document.querySelectorAll("[data-year]").forEach(element => { element.textContent = new Date().getFullYear() })
