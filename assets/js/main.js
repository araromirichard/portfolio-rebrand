/*=============== SHOW MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
    navToggle = document.getElementById('nav-toggle'),
    navClose = document.getElementById('nav-close')

/* Menu show */
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu')
    })
}

/* Menu hidden */
if (navClose) {
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu')
    })
}


/*=============== REMOVE MENU MOBILE ===============*/
const navLink = document.querySelectorAll('.nav__link')

const linkAction = () => {
    const navMenu = document.getElementById('nav-menu')
    // When we click on each nav__link, we remove the show-menu class
    navMenu.classList.remove('show-menu')
}
navLink.forEach(n => n.addEventListener('click', linkAction))


/*=============== SHADOW HEADER ===============*/
const shadowHeader = () => {
    const header = document.getElementById('header')
    // Add a class if the bottom offset is greater than 50 of the viewport
    this.scrollY >= 50 ? header.classList.add('shadow-header')
        : header.classList.remove('shadow-header')
}
window.addEventListener('scroll', shadowHeader)

/*=============== CONTACT FORM (Netlify Forms) ===============*/
const contactForm    = document.getElementById('contact-form')
const contactMessage = document.getElementById('contact-message')
const submitButton   = document.getElementById('submit-button')
const loader         = document.getElementById('loader')

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    loader.classList.remove('hidden')
    submitButton.disabled = true
    contactMessage.textContent = 'Sending…'

    try {
        const formData = new FormData(contactForm)
        formData.append('form-name', 'contact')

        const res = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString(),
        })

        if (res.ok) {
            contactMessage.textContent = 'Message sent successfully ✅'
            contactForm.reset()
        } else {
            throw new Error()
        }
    } catch {
        contactMessage.textContent = 'Message not sent (service error) ❌'
    } finally {
        loader.classList.add('hidden')
        submitButton.disabled = false
        setTimeout(() => { contactMessage.textContent = '' }, 5000)
    }
})
/*=============== SHOW SCROLL UP ===============*/
const scrollUp = () => {
    const scrollUp = document.getElementById('scroll-up')

    //when the scroll is more than 350 viewport add the show-scroll class to the tag with the scrollUp id
    this.scrollY >= 350 ? scrollUp.classList.add('show-scroll') : scrollUp.classList.remove('show-scroll')
}

window.addEventListener('scroll', scrollUp)

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]')

const scrollActive = () => {
    const scrollDown = window.scrollY

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight,
            sectionTop = current.offsetTop - 58,
            sectionId = current.getAttribute('id'),
            sectionsClass = document.querySelector('.nav__menu a[href*=' + sectionId + ']')

        if (scrollDown > sectionTop && scrollDown <= sectionTop + sectionHeight) {
            sectionsClass.classList.add('active-link')
        } else {
            sectionsClass.classList.remove('active-link')
        }
    })
}
window.addEventListener('scroll', scrollActive)

/*=============== DARK LIGHT THEME ===============*/
const themeButton = document.getElementById('theme-button')
const darkTheme = 'dark-theme'
const iconTheme = 'ri-sun-line'

// Previously selected topic (if user selected)
const selectedTheme = localStorage.getItem('selected-theme')
const selectedIcon = localStorage.getItem('selected-icon')

// We obtain the current theme that the interface has by validating the dark-theme class
const getCurrentTheme = () => document.body.classList.contains(darkTheme) ? 'dark' : 'light'
const getCurrentIcon = () => themeButton.classList.contains(iconTheme) ? 'ri-moon-line' : 'ri-sun-line'

// We validate if the user previously chose a topic
if (selectedTheme) {
    // If the validation is fulfilled, we ask what the issue was to know if we activated or deactivated the dark
    document.body.classList[selectedTheme === 'dark' ? 'add' : 'remove'](darkTheme)
    themeButton.classList[selectedIcon === 'ri-moon-line' ? 'add' : 'remove'](iconTheme)
}

// Activate / deactivate the theme manually with the button
themeButton.addEventListener('click', () => {
    // Add or remove the dark / icon theme
    document.body.classList.toggle(darkTheme)
    themeButton.classList.toggle(iconTheme)
    // We save the theme and the current icon that the user chose
    localStorage.setItem('selected-theme', getCurrentTheme())
    localStorage.setItem('selected-icon', getCurrentIcon())
})

/*=============== SCROLL REVEAL ANIMATION ===============*/
const scRev = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: 2500,
    delay: 400,
    reset: true
})

scRev.reveal(`.home__perfil, .about__image, .contact__mail`, { origin: 'right' });
scRev.reveal(`.home__name, .home__info,
                .about__container .section__title-1, .about__info,
                .contact__social, .contact__data`, { origin: 'left' });
scRev.reveal(`.projects__card`, { interval: 100 });

/*=============== DYNAMIC PROJECTS ===============*/
// Read projects straight from Supabase (public read via RLS policy "public_read_projects").
// The anon key is public by design; writes still require a logged-in admin.
const SUPABASE_URL      = 'https://qdprxrhhobghdpyftbzu.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkcHJ4cmhob2JnaGRweWZ0Ynp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwMTM0NjAsImV4cCI6MjEwNTU4OTQ2MH0.grMLW8-1LTgFFwm7NmZEYDApiw8UIbaiBXwh4O-NfLg'

const projectsGrid  = document.getElementById('projects-grid')
const projectsLoader = document.getElementById('projects-loader')
const loadMoreBtn   = document.getElementById('load-more-btn')
const pageInfoEl    = document.getElementById('projects-page-info')

let currentPage  = 1
let totalPages   = 1
const PAGE_SIZE  = 6

function buildProjectCard(p) {
    const stacks = (p.stacks || [])
        .map(s => `<span class="projects__stack-tag">${escapeHtml(s)}</span>`)
        .join('')

    const liveBtn = p.live_url
        ? `<a href="${escapeHtml(p.live_url)}" target="_blank" class="projects__button button">
               <i class="ri-arrow-right-up-line"></i>
           </a>`
        : ''

    const ghLink = p.github_url
        ? `<div class="projects__buttons">
               <a href="${escapeHtml(p.github_url)}" target="_blank" class="projects__link">
                   <i class="ri-github-line"></i>View
               </a>
           </div>`
        : ''

    const img = p.image_url
        ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}" class="projects__img" loading="lazy">`
        : ''

    return `
        <article class="projects__card">
            <div class="projects__image">
                ${img}
                ${liveBtn}
            </div>
            <div class="projects__content">
                <h3 class="projects__subtitle">${escapeHtml(p.subtitle || 'Project')}</h3>
                <h2 class="projects__title">${escapeHtml(p.title)}</h2>
                <p class="projects__description">${escapeHtml(p.description || '')}</p>
                <button type="button" class="projects__more" aria-expanded="false" hidden>
                    Read more <i class="ri-arrow-down-s-line"></i>
                </button>
            </div>
            ${stacks ? `<div class="projects__terminologies">${stacks}</div>` : ''}
            ${ghLink}
        </article>`
}

const CACHE_KEY = page => `projects-cache:${page}:${PAGE_SIZE}`
const sleep = ms => new Promise(r => setTimeout(r, ms))

async function requestProjects(page, signal) {
    const offset = (page - 1) * PAGE_SIZE
    const url = `${SUPABASE_URL}/rest/v1/projects?select=*`
        + `&order=order_index.asc,created_at.desc&limit=${PAGE_SIZE}&offset=${offset}`

    const res = await fetch(url, {
        signal,
        headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            Prefer: 'count=exact',
        },
    })
    if (!res.ok) throw new Error('Supabase error ' + res.status)

    const data  = await res.json()
    // Content-Range looks like "0-5/12"
    const total = parseInt((res.headers.get('content-range') || '').split('/')[1], 10) || data.length
    return {
        data,
        meta: { total, page, limit: PAGE_SIZE, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) },
    }
}

// Timeout + retries so a slow network or brief outage doesn't blank the section
async function fetchProjects(page, { retries = 2, timeout = 10000 } = {}) {
    let lastErr
    for (let attempt = 0; attempt <= retries; attempt++) {
        const ctrl = new AbortController()
        const timer = setTimeout(() => ctrl.abort(), timeout)
        try {
            const json = await requestProjects(page, ctrl.signal)
            try { localStorage.setItem(CACHE_KEY(page), JSON.stringify(json)) } catch {}
            return json
        } catch (err) {
            lastErr = err
            if (attempt < retries) await sleep(1500 * (attempt + 1))
        } finally {
            clearTimeout(timer)
        }
    }
    throw lastErr
}

function readCachedProjects(page) {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY(page))) } catch { return null }
}

function renderProjects({ data, meta }, page) {
    if (projectsLoader) projectsLoader.remove()

    if (page === 1) {
        projectsGrid.innerHTML = data.map(buildProjectCard).join('')
    } else {
        projectsGrid.insertAdjacentHTML('beforeend', data.map(buildProjectCard).join(''))
    }

    currentPage = meta.page
    totalPages  = meta.totalPages

    if (meta.page >= meta.totalPages) {
        loadMoreBtn.classList.add('hidden')
        pageInfoEl.textContent = `Showing all ${meta.total} project${meta.total !== 1 ? 's' : ''}`
    } else {
        loadMoreBtn.classList.remove('hidden')
        loadMoreBtn.disabled = false
        loadMoreBtn.innerHTML = '<i class="ri-refresh-line"></i> Load More'
        pageInfoEl.textContent = `Page ${meta.page} of ${meta.totalPages}`
    }

    scRev.reveal('.projects__card', { interval: 100 })
    markLongDescriptions()
}

/* Show "Read more" only on cards whose description is actually cut off */
function markLongDescriptions() {
    projectsGrid.querySelectorAll('.projects__card').forEach(card => {
        if (card.classList.contains('projects__card--expanded')) return
        const desc = card.querySelector('.projects__description')
        const more = card.querySelector('.projects__more')
        if (desc && more) more.hidden = desc.scrollHeight <= desc.clientHeight + 1
    })
}

/* Read more / Read less: expands the description into a scrollable area inside the same card height */
projectsGrid.addEventListener('click', e => {
    const more = e.target.closest('.projects__more')
    if (!more) return
    const card     = more.closest('.projects__card')
    const expanded = card.classList.toggle('projects__card--expanded')
    more.setAttribute('aria-expanded', expanded)
    more.innerHTML = expanded
        ? 'Read less <i class="ri-arrow-up-s-line"></i>'
        : 'Read more <i class="ri-arrow-down-s-line"></i>'
    if (!expanded) card.querySelector('.projects__description').scrollTop = 0
})

let descResizeTimer
window.addEventListener('resize', () => {
    clearTimeout(descResizeTimer)
    descResizeTimer = setTimeout(markLongDescriptions, 200)
})

async function loadDynamicProjects(page = 1) {
    if (page === 1 && projectsLoader) projectsLoader.style.display = 'flex'

    // Stale-while-revalidate: paint cached projects instantly, then refresh
    const cached = page === 1 ? readCachedProjects(page) : null
    if (cached) renderProjects(cached, page)

    try {
        const fresh = await fetchProjects(page)
        if (!cached || JSON.stringify(cached) !== JSON.stringify(fresh)) renderProjects(fresh, page)
    } catch {
        if (cached) return
        if (projectsLoader) projectsLoader.innerHTML = '<span>Could not load projects. Please refresh in a moment.</span>'
        loadMoreBtn.classList.add('hidden')
        pageInfoEl.textContent = ''
    }
}

if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', async () => {
        loadMoreBtn.disabled = true
        loadMoreBtn.innerHTML = '<i class="ri-loader-2-line"></i> Loading…'
        await loadDynamicProjects(currentPage + 1)
    })
}

loadDynamicProjects(1)


function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]))
}