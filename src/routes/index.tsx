import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarCheck,
  ChevronRight,
  Heart,
  Home,
  ImageUp,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Palette,
  Phone,
  Sun,
  User,
  Wand2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import * as THREE from 'three'

export const Route = createFileRoute('/')({
  component: DarshSpaceApp,
})

type Category = 'living' | 'kitchen' | 'bedroom' | 'office'
type Style = 'modern' | 'classic' | 'luxury' | 'minimal'

type Project = {
  id: string
  title: string
  category: Category
  style: Style
  location: string
  image: string
  description: string
  palette: string[]
}

type Profile = {
  favorites: string[]
  preferences: {
    room: Category
    style: Style
    budget: string
    palette: string
  }
}

type IdentityUser = {
  id?: string
  email?: string
  name?: string
  user_metadata?: {
    full_name?: string
  }
}

const projects: Project[] = [
  {
    id: 'terrace-residence',
    title: 'Terrace Residence',
    category: 'living',
    style: 'luxury',
    location: 'Ahmedabad',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
    description:
      'A warm living room with layered stone, soft boucle seating, brass lighting, and concealed storage for a polished family lounge.',
    palette: ['#f7f2ea', '#c8b28b', '#22201d'],
  },
  {
    id: 'monolith-kitchen',
    title: 'Monolith Kitchen',
    category: 'kitchen',
    style: 'modern',
    location: 'Vadodara',
    image:
      'https://images.unsplash.com/photo-1556912173-3bb406ef7e8d?auto=format&fit=crop&w=1400&q=85',
    description:
      'A seamless stone island, matte cabinetry, warm under-shelf lighting, and disciplined appliance zoning for daily use.',
    palette: ['#f9f7f2', '#d9c8a3', '#26231f'],
  },
  {
    id: 'calm-suite',
    title: 'Calm Suite',
    category: 'bedroom',
    style: 'minimal',
    location: 'Surat',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=85',
    description:
      'A quiet bedroom composition using linen textures, floating side tables, indirect lighting, and a low visual profile.',
    palette: ['#fffaf1', '#bda77f', '#35302b'],
  },
  {
    id: 'heritage-den',
    title: 'Heritage Den',
    category: 'living',
    style: 'classic',
    location: 'Udaipur',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
    description:
      'Classic millwork, carved accent furniture, and contemporary art balance tradition with practical city living.',
    palette: ['#fbf3e6', '#af8f5a', '#211c18'],
  },
  {
    id: 'atelier-office',
    title: 'Atelier Office',
    category: 'office',
    style: 'minimal',
    location: 'Mumbai',
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85',
    description:
      'A focused workspace with acoustic wall panels, a custom desk spine, cable-free surfaces, and flexible task lighting.',
    palette: ['#f4f0e8', '#d0b47a', '#1f211f'],
  },
  {
    id: 'penthouse-lounge',
    title: 'Penthouse Lounge',
    category: 'living',
    style: 'modern',
    location: 'Pune',
    image:
      'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1400&q=85',
    description:
      'A sculptural open-plan lounge defined by a low sectional, marble plinths, textured plaster, and skyline-facing seating.',
    palette: ['#ffffff', '#c2ad83', '#2c2924'],
  },
]

const defaultProfile: Profile = {
  favorites: ['terrace-residence'],
  preferences: {
    room: 'living',
    style: 'luxury',
    budget: '₹8L - ₹15L',
    palette: 'Warm neutral with soft gold',
  },
}

const categoryLabels: Record<Category, string> = {
  living: 'Living Room',
  kitchen: 'Kitchen',
  bedroom: 'Bedroom',
  office: 'Office',
}

const styleLabels: Record<Style, string> = {
  modern: 'Modern',
  classic: 'Classic',
  luxury: 'Luxury',
  minimal: 'Minimal',
}

function DarshSpaceApp() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [style, setStyle] = useState<Style | 'all'>('all')
  const [selectedProject, setSelectedProject] = useState<Project | null>(projects[0])
  const [wallColor, setWallColor] = useState('#f4eadc')
  const [furnitureTone, setFurnitureTone] = useState('#2b2925')
  const [layout, setLayout] = useState<'open' | 'lounge' | 'studio'>('open')
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [aiReady, setAiReady] = useState(false)
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [user, setUser] = useState<IdentityUser | null>(null)
  const [profile, setProfile] = useState<Profile>(defaultProfile)

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        const categoryMatch = category === 'all' || project.category === category
        const styleMatch = style === 'all' || project.style === style
        return categoryMatch && styleMatch
      }),
    [category, style],
  )

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('darshspace-theme')
    setDarkMode(savedTheme === 'dark')

    async function hydrateIdentity() {
      try {
        const identity = await import('@netlify/identity')
        await identity.handleAuthCallback()
        const currentUser = await identity.getUser()
        setUser(currentUser as IdentityUser | null)
      } catch {
        setAuthMessage('Account features are available when Netlify Identity is enabled.')
      }
    }

    hydrateIdentity()
  }, [])

  useEffect(() => {
    window.localStorage.setItem('darshspace-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    if (!user) return

    async function loadProfile() {
      const response = await fetch('/api/design-profile', {
        credentials: 'include',
      })

      if (response.ok) {
        const data = (await response.json()) as Profile
        setProfile(data)
      }
    }

    loadProfile().catch(() => {
      setAuthMessage('Saved preferences could not be loaded right now.')
    })
  }, [user])

  async function persistProfile(nextProfile: Profile) {
    setProfile(nextProfile)
    if (!user) return

    const response = await fetch('/api/design-profile', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(nextProfile),
    })

    if (!response.ok) {
      setAuthMessage('Changes are shown locally. Sign in again to sync them.')
    }
  }

  function toggleFavorite(projectId: string) {
    const favorites = profile.favorites.includes(projectId)
      ? profile.favorites.filter((favorite) => favorite !== projectId)
      : [...profile.favorites, projectId]

    persistProfile({ ...profile, favorites }).catch(() => {
      setAuthMessage('Favorite could not be synced.')
    })
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthMessage('')

    try {
      const identity = await import('@netlify/identity')
      const nextUser =
        authMode === 'login'
          ? await identity.login(email, password)
          : await identity.signup(email, password, { full_name: fullName || email.split('@')[0] })

      setUser(nextUser as IdentityUser)
      setAuthMessage(
        authMode === 'signup'
          ? 'Account created. Check email if confirmation is required.'
          : 'Signed in to DarshSpace.',
      )
      setPassword('')
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : 'Authentication failed.')
    }
  }

  async function handleLogout() {
    const identity = await import('@netlify/identity')
    await identity.logout()
    setUser(null)
    setAuthMessage('Signed out.')
  }

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      setUploadedImage(String(reader.result))
      setAiReady(true)
    }
    reader.readAsDataURL(file)
  }

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormStatus('sending')
    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const payload = new URLSearchParams()
      formData.forEach((value, key) => {
        if (typeof value === 'string') payload.append(key, value)
      })

      const response = await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString(),
      })

      if (!response.ok) throw new Error('Booking failed')
      setFormStatus('sent')
      form.reset()
    } catch {
      setFormStatus('error')
    }
  }

  return (
    <main className={`darsh-app ${darkMode ? 'dark' : ''}`}>
      <header className="site-header">
        <a href="#home" className="brand" aria-label="DarshSpace home">
          <span className="brand-mark">D</span>
          <span>
            <strong>DarshSpace</strong>
            <small>by Darshit</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {['Portfolio', '3D Preview', 'AI Ideas', 'Services', 'About', 'Booking'].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replaceAll(' ', '-')}`}>
              {item}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button className="icon-button" type="button" onClick={() => setDarkMode(!darkMode)} aria-label="Toggle dark mode">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a className="ghost-button header-cta" href="#dashboard">
            <User size={16} />
            {user?.email ? 'Dashboard' : 'Login'}
          </a>
          <button className="icon-button menu-toggle" type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div className="mobile-menu">
          <button className="icon-button" type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
          {['Home', 'Portfolio', '3D Preview', 'AI Ideas', 'Services', 'About', 'Booking', 'Dashboard'].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replaceAll(' ', '-')}`} onClick={() => setMenuOpen(false)}>
              {item}
            </a>
          ))}
        </div>
      ) : null}

      <section id="home" className="hero-section">
        <div className="hero-media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=90"
            alt=""
          />
          <img
            src="https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=85"
            alt=""
          />
        </div>
        <div className="hero-copy reveal">
          <p className="eyebrow">Interior Design Studio</p>
          <h1>Design Your Dream Space</h1>
          <p>
            DarshSpace creates calm, functional interiors with premium materials, thoughtful lighting, and layouts made for everyday life.
          </p>
          <div className="hero-actions">
            <a href="#portfolio" className="solid-button">
              Explore Designs
              <ArrowRight size={17} />
            </a>
            <a href="#booking" className="outline-button">
              Book Consultation
              <CalendarCheck size={17} />
            </a>
          </div>
        </div>
        <div className="hero-stats">
          <span>31 curated rooms</span>
          <span>4 design styles</span>
          <span>1:1 studio guidance</span>
        </div>
      </section>

      <section id="portfolio" className="section">
        <div className="section-heading">
          <p className="eyebrow">Featured Projects</p>
          <h2>Rooms with restraint, texture, and a clear point of view.</h2>
          <p>Filter by room type or style, save favorites, and open each project for a closer design brief.</p>
        </div>

        <div className="filter-bar" aria-label="Portfolio filters">
          <FilterGroup
            label="Category"
            value={category}
            values={['all', 'living', 'kitchen', 'bedroom', 'office']}
            getLabel={(value) => (value === 'all' ? 'All Rooms' : categoryLabels[value as Category])}
            onChange={(value) => setCategory(value as Category | 'all')}
          />
          <FilterGroup
            label="Style"
            value={style}
            values={['all', 'modern', 'classic', 'luxury', 'minimal']}
            getLabel={(value) => (value === 'all' ? 'All Styles' : styleLabels[value as Style])}
            onChange={(value) => setStyle(value as Style | 'all')}
          />
        </div>

        <div className="portfolio-grid">
          {filteredProjects.map((project, index) => (
            <article
              className="project-card"
              key={project.id}
              style={{ animationDelay: `${index * 80}ms` }}
              onClick={() => setSelectedProject(project)}
            >
              <button
                className={`favorite-button ${profile.favorites.includes(project.id) ? 'active' : ''}`}
                type="button"
                aria-label={`Save ${project.title}`}
                onClick={(event) => {
                  event.stopPropagation()
                  toggleFavorite(project.id)
                }}
              >
                <Heart size={18} fill="currentColor" />
              </button>
              <img src={project.image} alt={project.title} />
              <div>
                <span>
                  {categoryLabels[project.category]} / {styleLabels[project.style]}
                </span>
                <h3>{project.title}</h3>
                <p>{project.location}</p>
              </div>
            </article>
          ))}
        </div>

        {selectedProject ? (
          <aside className="project-detail" aria-label="Selected project detail">
            <img src={selectedProject.image} alt={selectedProject.title} />
            <div>
              <p className="eyebrow">Project Detail</p>
              <h3>{selectedProject.title}</h3>
              <p>{selectedProject.description}</p>
              <div className="palette-row">
                {selectedProject.palette.map((color) => (
                  <span key={color} style={{ background: color }} />
                ))}
              </div>
            </div>
          </aside>
        ) : null}
      </section>

      <section id="3d-preview" className="section preview-section">
        <div className="section-heading compact">
          <p className="eyebrow">3D Room Preview</p>
          <h2>Visualize walls, furniture tone, and layout before a site visit.</h2>
        </div>
        <div className="preview-layout">
          <RoomScene wallColor={wallColor} furnitureTone={furnitureTone} layout={layout} />
          <div className="control-panel">
            <label>
              <span>Wall Color</span>
              <input type="color" value={wallColor} onChange={(event) => setWallColor(event.target.value)} />
            </label>
            <label>
              <span>Furniture</span>
              <input type="color" value={furnitureTone} onChange={(event) => setFurnitureTone(event.target.value)} />
            </label>
            <div>
              <span className="field-label">Layout</span>
              <div className="segmented">
                {(['open', 'lounge', 'studio'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={layout === option ? 'active' : ''}
                    onClick={() => setLayout(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <p>
              The preview updates instantly, helping clients compare color temperature, furniture contrast, and circulation flow.
            </p>
          </div>
        </div>
      </section>

      <section id="ai-ideas" className="section ai-section">
        <div className="ai-copy">
          <p className="eyebrow">AI Design Suggestion</p>
          <h2>Upload a room photo and receive a refined direction.</h2>
          <p>
            The assistant prepares practical ideas for wall treatment, furniture scale, lighting, and a premium neutral palette.
          </p>
          <label className="upload-box">
            <ImageUp size={24} />
            <span>{uploadedImage ? 'Change room photo' : 'Upload room photo'}</span>
            <input type="file" accept="image/*" onChange={handleUpload} />
          </label>
        </div>
        <div className="ai-result">
          {uploadedImage ? <img src={uploadedImage} alt="Uploaded room preview" /> : <div className="empty-upload" />}
          <div className="suggestion-card">
            <Wand2 size={22} />
            <h3>{aiReady ? 'Suggested Direction' : 'Awaiting Photo'}</h3>
            <p>
              {aiReady
                ? 'Use warm limewash walls, a low-profile modular sofa, linen drapery, brass task lighting, and one dark stone anchor piece.'
                : 'Suggestions will appear here after an image is selected.'}
            </p>
            <div className="palette-row">
              {['#f6efe2', '#d6bc83', '#4b453d', '#ffffff'].map((color) => (
                <span key={color} style={{ background: color }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="section">
        <div className="section-heading">
          <p className="eyebrow">Services</p>
          <h2>Design support for homes, workspaces, and renovations.</h2>
        </div>
        <div className="service-strip">
          <ServiceItem icon={<Home />} title="Home Design" text="Space planning, palette, materials, furniture, lighting, and turnkey coordination." />
          <ServiceItem icon={<BriefcaseBusiness />} title="Office Design" text="Brand-aligned workspaces with acoustic comfort, storage, and flexible collaboration zones." />
          <ServiceItem icon={<Building2 />} title="Renovation" text="Modern upgrades for existing rooms with measured drawings, finishes, and execution guidance." />
        </div>
        <div className="pricing-grid">
          {[
            ['Basic', '₹38,500', 'Concept board, layout, paint palette, shopping list'],
            ['Premium', '₹1,28,000', '3D views, material schedule, vendor shortlist, styling plan'],
            ['Luxury', 'Custom', 'Full design direction, bespoke furniture, site supervision, white-glove styling'],
          ].map(([name, price, text]) => (
            <article className="price-card" key={name}>
              <h3>{name}</h3>
              <strong>{price}</strong>
              <p>{text}</p>
              <a href="#booking">
                Start with {name}
                <ChevronRight size={16} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="section about-section">
        <img
          src="https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1100&q=85"
          alt="Darshit reviewing interior material samples"
        />
        <div>
          <p className="eyebrow">About Darshit</p>
          <h2>Creative direction with disciplined execution.</h2>
          <p>
            Darshit founded DarshSpace to make refined interiors more approachable. The studio pairs client routines with
            material honesty, careful lighting, and calm spatial planning.
          </p>
          <div className="mission-grid">
            <div>
              <Lightbulb size={20} />
              <h3>Vision</h3>
              <p>Homes and offices that feel personal, timeless, and deeply usable.</p>
            </div>
            <div>
              <Palette size={20} />
              <h3>Mission</h3>
              <p>Translate each client brief into elegant rooms with clear budgets and buildable details.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="booking" className="section contact-section">
        <div>
          <p className="eyebrow">Contact & Booking</p>
          <h2>Book a design consultation.</h2>
          <p>
            Share the room type, budget, and preferred date. DarshSpace will follow up with a consultation path and next steps.
          </p>
          <div className="contact-actions">
            <a href="https://wa.me/919999999999?text=Hi%20DarshSpace%2C%20I%20want%20to%20book%20an%20interior%20design%20consultation.">
              <Phone size={17} />
              WhatsApp DarshSpace
            </a>
            <a href="https://www.google.com/maps/search/?api=1&query=Ahmedabad%20Gujarat%20India">
              <MapPin size={17} />
              View Studio Map
            </a>
          </div>
        </div>
        <form name="booking" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={handleBooking} className="booking-form">
          <input type="hidden" name="form-name" value="booking" />
          <p className="hidden-field">
            <label>
              Do not fill this field <input name="bot-field" />
            </label>
          </p>
          <input name="name" placeholder="Full name" required />
          <input name="email" type="email" placeholder="Email" required />
          <input name="phone" placeholder="Phone / WhatsApp" required />
          <select name="service" defaultValue="home-design">
            <option value="home-design">Home design</option>
            <option value="office-design">Office design</option>
            <option value="renovation">Renovation</option>
          </select>
          <input name="date" type="date" />
          <input name="budget" placeholder="Budget range" />
          <textarea name="message" placeholder="Tell us about the space" rows={4} />
          <button className="solid-button" type="submit" disabled={formStatus === 'sending'}>
            {formStatus === 'sending' ? 'Sending...' : 'Book Appointment'}
            <CalendarCheck size={17} />
          </button>
          {formStatus === 'sent' ? <p className="form-note success">Booking request sent.</p> : null}
          {formStatus === 'error' ? <p className="form-note error">Booking could not be sent. Try again shortly.</p> : null}
        </form>
      </section>

      <section id="dashboard" className="section dashboard-section">
        <div className="section-heading compact">
          <p className="eyebrow">User Dashboard</p>
          <h2>Save favorite designs and tune studio preferences.</h2>
        </div>
        <div className="dashboard-grid">
          <div className="auth-panel">
            <LayoutDashboard size={24} />
            <h3>{user ? 'DarshSpace Account' : authMode === 'login' ? 'Login' : 'Create Account'}</h3>
            {user ? (
              <>
                <p>{user.name || user.user_metadata?.full_name || user.email}</p>
                <button className="outline-button" type="button" onClick={handleLogout}>
                  <LogOut size={16} />
                  Sign out
                </button>
              </>
            ) : (
              <form onSubmit={handleAuth} className="auth-form">
                {authMode === 'signup' ? (
                  <input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" />
                ) : null}
                <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="Email" required />
                <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="Password" required />
                <button className="solid-button" type="submit">
                  {authMode === 'login' ? 'Login' : 'Signup'}
                  <User size={16} />
                </button>
                <button className="text-button" type="button" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                  {authMode === 'login' ? 'Need an account?' : 'Already have an account?'}
                </button>
              </form>
            )}
            {authMessage ? <p className="form-note">{authMessage}</p> : null}
          </div>

          <div className="favorites-panel">
            <h3>Favorite Designs</h3>
            <div className="mini-projects">
              {projects
                .filter((project) => profile.favorites.includes(project.id))
                .map((project) => (
                  <button key={project.id} type="button" onClick={() => setSelectedProject(project)}>
                    <img src={project.image} alt="" />
                    <span>{project.title}</span>
                  </button>
                ))}
            </div>
          </div>

          <div className="preferences-panel">
            <h3>Preferences</h3>
            <label>
              Room
              <select
                value={profile.preferences.room}
                onChange={(event) =>
                  persistProfile({
                    ...profile,
                    preferences: { ...profile.preferences, room: event.target.value as Category },
                  })
                }
              >
                {Object.entries(categoryLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Style
              <select
                value={profile.preferences.style}
                onChange={(event) =>
                  persistProfile({
                    ...profile,
                    preferences: { ...profile.preferences, style: event.target.value as Style },
                  })
                }
              >
                {Object.entries(styleLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Palette
              <input
                value={profile.preferences.palette}
                onChange={(event) =>
                  persistProfile({
                    ...profile,
                    preferences: { ...profile.preferences, palette: event.target.value },
                  })
                }
              />
            </label>
          </div>
        </div>
      </section>
    </main>
  )
}

function FilterGroup({
  label,
  value,
  values,
  getLabel,
  onChange,
}: {
  label: string
  value: string
  values: string[]
  getLabel: (value: string) => string
  onChange: (value: string) => void
}) {
  return (
    <div className="filter-group">
      <span>{label}</span>
      <div>
        {values.map((item) => (
          <button key={item} type="button" className={value === item ? 'active' : ''} onClick={() => onChange(item)}>
            {getLabel(item)}
          </button>
        ))}
      </div>
    </div>
  )
}

function ServiceItem({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <article>
      <span>{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

function RoomScene({
  wallColor,
  furnitureTone,
  layout,
}: {
  wallColor: string
  furnitureTone: string
  layout: 'open' | 'lounge' | 'studio'
}) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer
    wall: THREE.Mesh
    sofa: THREE.Mesh
    table: THREE.Mesh
    shelf: THREE.Mesh
    animation: number
  } | null>(null)

  useEffect(() => {
    if (!mountRef.current) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#f9f5ed')
    const camera = new THREE.PerspectiveCamera(42, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 100)
    camera.position.set(5, 4, 6)
    camera.lookAt(0, 1, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight)
    renderer.shadowMap.enabled = true
    mountRef.current.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight('#fff7ed', 1.9)
    const key = new THREE.DirectionalLight('#fff1c7', 2.8)
    key.position.set(3, 6, 4)
    key.castShadow = true
    scene.add(ambient, key)

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshStandardMaterial({ color: '#d8c4a1', roughness: 0.72 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(7, 3.7, 0.18),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.92 }),
    )
    wall.position.set(0, 1.85, -3.35)
    wall.receiveShadow = true
    scene.add(wall)

    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 3.7, 7),
      new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.92 }),
    )
    sideWall.position.set(-3.35, 1.85, 0)
    sideWall.receiveShadow = true
    scene.add(sideWall)

    const sofa = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.72, 0.9),
      new THREE.MeshStandardMaterial({ color: furnitureTone, roughness: 0.62 }),
    )
    sofa.position.set(-0.65, 0.42, -1)
    sofa.castShadow = true
    scene.add(sofa)

    const table = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.24, 0.82),
      new THREE.MeshStandardMaterial({ color: '#c3a363', metalness: 0.18, roughness: 0.38 }),
    )
    table.position.set(0.95, 0.24, 0.15)
    table.castShadow = true
    scene.add(table)

    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 1.75, 0.35),
      new THREE.MeshStandardMaterial({ color: '#efe2cb', roughness: 0.7 }),
    )
    shelf.position.set(2.35, 0.92, -2.55)
    shelf.castShadow = true
    scene.add(shelf)

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.65),
      new THREE.MeshStandardMaterial({ color: '#f6ead7', roughness: 0.85 }),
    )
    rug.position.set(0.28, 0.015, 0.07)
    rug.rotation.x = -Math.PI / 2
    scene.add(rug)

    function animate() {
      scene.rotation.y = Math.sin(Date.now() * 0.00025) * 0.08
      renderer.render(scene, camera)
      sceneRef.current!.animation = window.requestAnimationFrame(animate)
    }

    sceneRef.current = { renderer, wall, sofa, table, shelf, animation: 0 }
    animate()

    function handleResize() {
      if (!mountRef.current || !sceneRef.current) return
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight
      camera.updateProjectionMatrix()
      sceneRef.current.renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (sceneRef.current) {
        window.cancelAnimationFrame(sceneRef.current.animation)
        sceneRef.current.renderer.dispose()
      }
      renderer.domElement.remove()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
          else object.material.dispose()
        }
      })
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!sceneRef.current) return
    ;(sceneRef.current.wall.material as THREE.MeshStandardMaterial).color.set(wallColor)
    ;(sceneRef.current.sofa.material as THREE.MeshStandardMaterial).color.set(furnitureTone)

    const positions = {
      open: { sofa: [-0.65, 0.42, -1], table: [0.95, 0.24, 0.15], shelf: [2.35, 0.92, -2.55] },
      lounge: { sofa: [-1.15, 0.42, -0.55], table: [0.1, 0.24, 0.45], shelf: [2.3, 0.92, -1.85] },
      studio: { sofa: [0.6, 0.42, -1.6], table: [-1.15, 0.24, -0.25], shelf: [-2.35, 0.92, -2.4] },
    }[layout]

    sceneRef.current.sofa.position.set(...(positions.sofa as [number, number, number]))
    sceneRef.current.table.position.set(...(positions.table as [number, number, number]))
    sceneRef.current.shelf.position.set(...(positions.shelf as [number, number, number]))
  }, [wallColor, furnitureTone, layout])

  return <div className="room-canvas" ref={mountRef} aria-label="Interactive 3D room preview" />
}
