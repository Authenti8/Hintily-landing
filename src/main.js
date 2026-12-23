const stories = [
  { role: "Software engineer", initials: "SE", focus: "Live transcription", quote: "I sometimes lose my train of thought when a technical question has multiple parts. Having the question and a suggested answer structure in front of me helped me explain the trade-offs more clearly." },
  { role: "Data analyst", initials: "DA", focus: "Resume context", quote: "I uploaded my resume before the interview. When the conversation turned to reporting and SQL, Hintily helped me remember the relevant projects I could actually talk about." },
  { role: "Product manager", initials: "PM", focus: "Behavioral questions", quote: "I used to ramble through behavioral questions. The prompts helped me organize my examples around the situation, my decisions and the impact of my work." },
  { role: "Backend developer", initials: "BD", focus: "Technical discussions", quote: "When a database question got into performance and indexing, the suggestions gave me a starting point. I could focus on explaining my reasoning instead of rushing." },
  { role: "QA engineer", initials: "QA", focus: "Session review", quote: "I liked being able to review the transcript afterwards. It helped me spot where my explanations needed more detail and what I should practice before the next round." },
  { role: "UX designer", initials: "UX", focus: "Portfolio discussion", quote: "Talking through a portfolio can be stressful. Hintily helped me keep the context of my project in mind and explain why I made each design decision." },
  { role: "Cloud engineer", initials: "CE", focus: "System design", quote: "When practicing a high-availability design question, I could break my response into availability, recovery and cost. That made the conversation feel much more manageable." },
  { role: "Business analyst", initials: "BA", focus: "Role-specific guidance", quote: "The resume context was especially helpful when discussing stakeholder requirements. I found it easier to connect the question to the actual work I had done." },
  { role: "Frontend engineer", initials: "FE", focus: "Screen questions", quote: "During a screen-based practice question, having the problem and key points visible gave me time to think through the approach and explain my next steps." },
  { role: "DevOps engineer", initials: "DE", focus: "Follow-up questions", quote: "Follow-up questions about incidents used to throw me off. Keeping the conversation visible helped me build on what I had already said and stay consistent." },
  { role: "Customer success candidate", initials: "CS", focus: "Interview practice", quote: "I wanted to sound more natural while explaining how I handled difficult customers. Practicing with contextual prompts helped me turn my experience into a clearer story." },
  { role: "Sales engineer", initials: "SL", focus: "Session preparation", quote: "Preparing a session with the role and resume made it easier to focus on relevant examples. I could spend more of my practice interview explaining the value behind my work." }
]

const storyTrack = document.querySelector("#story-track")
const storyCarousel = document.querySelector("#story-carousel")
const storyPause = document.querySelector("#story-pause")

if (storyTrack && storyCarousel && storyPause) {
  const group = document.createElement("div")
  group.className = "story-group"
  group.setAttribute("role", "list")

  stories.forEach((story, index) => {
    const article = document.createElement("article")
    article.className = "story"
    article.setAttribute("role", "listitem")

    const header = document.createElement("div")
    header.className = "story-header"
    const mark = document.createElement("span")
    mark.className = "story-quote-mark"
    mark.setAttribute("aria-hidden", "true")
    mark.textContent = "“"
    const focus = document.createElement("span")
    focus.className = "story-category"
    focus.textContent = story.focus
    header.append(mark, focus)

    const quote = document.createElement("blockquote")
    quote.textContent = story.quote

    const author = document.createElement("div")
    author.className = "story-author"
    const avatar = document.createElement("span")
    avatar.className = `story-avatar tone-${index % 3}`
    avatar.setAttribute("aria-hidden", "true")
    avatar.textContent = story.initials
    const role = document.createElement("span")
    role.className = "story-role"
    role.textContent = story.role
    author.append(avatar, role)
    article.append(header, quote, author)
    group.append(article)
  })

  function repeatGroup() {
    const duplicate = group.cloneNode(true)
    duplicate.setAttribute("aria-hidden", "true")
    duplicate.inert = true
    return duplicate
  }

  storyTrack.append(repeatGroup(), group, repeatGroup())

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  let playing = !reducedMotion.matches
  let hovering = false
  let focused = false
  let visible = true
  let loopWidth = 0
  let position = 0
  let previousTime = 0

  function updatePlayButton() {
    storyPause.textContent = playing ? "Ⅱ  Pause" : "▷  Play"
    storyPause.setAttribute("aria-label", playing ? "Pause candidate stories" : "Play candidate stories")
  }

  function middlePosition(value) {
    return loopWidth + ((value % loopWidth) + loopWidth) % loopWidth
  }

  function measure() {
    const width = group.getBoundingClientRect().width
    if (!width || width === loopWidth) return
    loopWidth = width
    position = width
    storyCarousel.scrollLeft = position
  }

  function setPlaying(value) {
    playing = value
    if (playing && loopWidth) {
      position = middlePosition(storyCarousel.scrollLeft)
      storyCarousel.scrollLeft = position
    }
    updatePlayButton()
  }

  function animate(time) {
    const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0
    previousTime = time
    if (playing && visible && !hovering && !focused && !document.hidden && loopWidth) {
      // Moving toward smaller scroll offsets makes the cards travel left to right.
      position -= elapsed * 0.035
      if (position < loopWidth) position += loopWidth
      storyCarousel.scrollLeft = position
    } else {
      position = storyCarousel.scrollLeft
    }
    requestAnimationFrame(animate)
  }

  function moveByCard(direction) {
    setPlaying(false)
    if (!loopWidth) return
    storyCarousel.scrollLeft = middlePosition(storyCarousel.scrollLeft)
    const cards = group.children
    const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left
    storyCarousel.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? "instant" : "smooth" })
  }

  document.querySelector("#story-previous")?.addEventListener("click", () => moveByCard(-1))
  document.querySelector("#story-next")?.addEventListener("click", () => moveByCard(1))
  storyPause.addEventListener("click", () => setPlaying(!playing))
  storyCarousel.addEventListener("pointerenter", () => { hovering = true })
  storyCarousel.addEventListener("pointerleave", () => { hovering = false })
  storyCarousel.addEventListener("pointerdown", () => setPlaying(false))
  storyCarousel.addEventListener("focusin", () => { focused = true })
  storyCarousel.addEventListener("focusout", () => { focused = false })
  storyCarousel.addEventListener("wheel", event => {
    if (event.deltaX !== 0 || event.shiftKey) setPlaying(false)
  }, { passive: true })
  reducedMotion.addEventListener("change", event => setPlaying(!event.matches))
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting }).observe(storyCarousel)
  new ResizeObserver(measure).observe(group)
  measure()
  updatePlayButton()
  requestAnimationFrame(animate)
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
  mac: import.meta.env.VITE_MAC_UNIVERSAL_DOWNLOAD_URL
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
