import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight,
  Menu, MapPin, Play, X,
} from 'lucide-react';

const OFFICIAL_ART = 'https://www.rockstargames.com/VI/media/artwork-wallpapers';
const OFFICIAL_SHOTS = 'https://www.rockstargames.com/VI/media/screenshots';
const OFFICIAL_GALLERY = 'https://www.rockstargames.com/VI/launch-gallery';
const OFFICIAL_NEWS = 'https://www.rockstargames.com/newswire/article/';
const PLAY_DESTINATION = 'https://cuty.io/1AuuRKAvn';

const gallery = [
  { src: '/images/vice-city-streets.webp', alt: 'Jason and Lucia in a car on a busy Leonida street', label: 'Vice City, after dark' },
  { src: '/images/vehicle-whitecar.webp', alt: 'A white sports car on a palm-lined Vice City street', label: 'The long way home' },
  { src: '/images/jason-lucia-portrait.webp', alt: 'Official GTA VI artwork featuring Jason and Lucia', label: 'Two sides of Leonida' },
  { src: '/images/jason-lucia-scene.webp', alt: 'A group of characters gathered around a vehicle at dusk', label: 'Out past the city limits' },
];

const news = [
  {
    date: 'November 23, 2026',
    title: 'Grand Theft Auto VI: The Album (Deluxe Edition)',
    copy: 'Rockstar Newswire’s latest GTA VI feature, with details on the Deluxe Edition of the album.',
    href: `${OFFICIAL_NEWS}178ok8411a55o5`,
  },
  {
    date: 'November 19, 2026',
    title: 'Grand Theft Auto VI Now Available',
    copy: 'The official launch announcement for Grand Theft Auto VI from Rockstar Games.',
    href: `${OFFICIAL_NEWS}39akk424a9oo53`,
  },
  {
    date: 'November 10, 2026',
    title: 'Pre-Load Grand Theft Auto VI Now',
    copy: 'Read Rockstar’s official update about pre-loading the game.',
    href: `${OFFICIAL_NEWS}89834o94713o21`,
  },
];

const navItems = [
  ['Vice City', '#vice-city'],
  ['The duo', '#jason-lucia'],
  ['Gallery', '#gallery'],
  ['Vehicles', '#vehicles'],
  ['News', '#news'],
  ['Info', '#game-info'],
] as const;

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}

function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const closeMenu = () => setOpen(false);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="wrap nav-inner">
        <a className="brand" href="#top" aria-label="Vice City home" onClick={closeMenu}>
          <span className="brand-mark">VI</span>
          <span className="brand-copy"><span className="brand-title">VICE CITY</span><span className="brand-sub">A LEONIDA FAN TRIBUTE</span></span>
        </a>
        <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main navigation">
          {navItems.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
        </nav>
        <a className="nav-cta" href={PLAY_DESTINATION} target="_blank" rel="noopener noreferrer" aria-label="Open external GTA VI destination in a new tab"><Play size={12} fill="currentColor" /><span>Play GTA 6</span></a>
        <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}

function useModalFocus(active: boolean) {
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!active) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const getFocusable = () => Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    (getFocusable()[0] ?? dialog).focus();
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapTab);
    return () => {
      document.removeEventListener('keydown', trapTab);
      previous?.focus();
    };
  }, [active]);
  return dialogRef;
}

function GalleryLightbox({ index, onClose, onChange }: { index: number | null; onClose: () => void; onChange: (index: number) => void }) {
  const dialogRef = useModalFocus(index !== null);
  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onChange((index + 1) % gallery.length);
      if (event.key === 'ArrowLeft') onChange((index + gallery.length - 1) % gallery.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, onClose, onChange]);
  if (index === null) return null;
  const item = gallery[index];
  return (
    <div className="modal-backdrop lightbox" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-label="Screenshot gallery image" ref={dialogRef} tabIndex={-1}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close gallery" style={{ marginLeft: 'auto', marginBottom: 10 }}><X size={17} /></button>
        <img className="lightbox-image" src={item.src} alt={item.alt} />
        <div className="lightbox-tools">
          <button type="button" onClick={() => onChange((index + gallery.length - 1) % gallery.length)} aria-label="Previous image"><ArrowLeft size={17} /></button>
          <span>{item.label}</span>
          <button type="button" onClick={() => onChange((index + 1) % gallery.length)} aria-label="Next image"><ArrowRight size={17} /></button>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  useReveal();
  useEffect(() => {
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const openPhoto = useCallback((index: number) => setLightboxIndex(index), []);
  const changePhoto = useCallback((index: number) => setLightboxIndex(index), []);
  const closePhoto = useCallback(() => setLightboxIndex(null), []);

  return (
    <div className="site-shell min-h-screen bg-black text-white">
      <div className="top-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />
      <Navigation />
      <main>
        <section className="hero" id="top" aria-labelledby="hero-title">
          <img className="hero-art" src="/images/hero-vice-city.webp" alt="Official Grand Theft Auto VI artwork with Jason and Lucia against a Vice City sunset" fetchPriority="high" />
          <div className="hero-grid" aria-hidden="true" />
          <div className="wrap">
            <div className="hero-content">
              <div className="eyebrow">A fan-made tribute to Leonida</div>
              <h1 id="hero-title"><span>GRAND THEFT</span><span>AUTO <span className="hero-vi">VI</span></span></h1>
              <p className="hero-tagline">WELCOME TO VICE CITY.</p>
              <p className="hero-description">Experience the world of Leonida. The streets are waiting.</p>
              <a className="play-button" href={PLAY_DESTINATION} target="_blank" rel="noopener noreferrer" aria-label="Open the external GTA VI destination in a new tab"><Play size={15} className="play-icon" /> PLAY GTA 6 NOW <ArrowUpRight size={15} /></a>
              <p className="hero-disclaimer">Fan-made landing page. Not affiliated with Rockstar Games. The Play link opens an external site in a new tab; browser gameplay is not provided.</p>
            </div>
          </div>
          <div className="hero-index">LEONIDA · 26°08′N 80°08′W</div>
          <div className="wrap hero-bottom">
            <div className="hero-loc">The sunniest place in America<strong><MapPin size={13} style={{ display: 'inline', marginRight: 5 }} />LEONIDA, USA</strong></div>
            <a className="scroll-cue" href="#vice-city">Scroll to explore <span className="scroll-line" /><ArrowDown size={13} /></a>
          </div>
        </section>

        <section className="section section-dark" id="vice-city">
          <div className="wrap reveal">
            <div className="section-head">
              <div><span className="section-kicker">01 / The place</span><h2 className="section-title">EXPLORE <em>VICE CITY</em></h2></div>
              <p className="section-intro">A sunlit sprawl with a neon pulse. Step beyond the postcard and into the wide-open state of Leonida.</p>
            </div>
            <div className="city-layout">
              <div className="city-photo">
                <img src="/images/vice-city-streets.webp" alt="Rockstar Games screenshot of a busy Leonida street scene" loading="lazy" />
                <div className="photo-caption"><span>Leonida, USA</span><h3>Vice City</h3></div>
              </div>
              <div className="city-side">
                <div className="city-number">01</div>
                <div><span className="section-kicker">The darkest side of the sunniest place</span><p>From the coastal glow of Vice City to the quieter roads beyond it, Leonida is a place of bright lights, long horizons and stories unfolding in every direction.</p>
                  <div className="location-list"><span className="location-pill">Vice City</span><span className="location-pill">Leonida Keys</span><span className="location-pill">Port Gellhorn</span><span className="location-pill">Grassrivers</span></div>
                </div>
                <a className="text-link" href="https://www.rockstargames.com/VI/only-in-leonida" target="_blank" rel="noreferrer">Explore Leonida <ArrowUpRight size={14} /></a>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-plum" id="jason-lucia">
          <div className="wrap duo-section reveal">
            <div className="duo-copy">
              <span className="section-kicker">02 / Partners in crime</span>
              <h2 className="section-title">MEET JASON <em>&amp; LUCIA</em></h2>
              <p>Jason and Lucia have always known the deck is stacked against them. When an easy score goes wrong, they find themselves caught in a criminal conspiracy stretching across Leonida.</p>
              <p>In Vice City, trust can be the difference between having it all and losing everything. Their story starts with each other.</p>
              <blockquote className="duo-quote">“Forced to rely on each other more than ever if they want to make it out alive.”</blockquote>
              <a className="text-link" href={OFFICIAL_ART} target="_blank" rel="noreferrer">Browse official artwork <ArrowUpRight size={14} /></a>
            </div>
            <div className="duo-visual">
              <img src="/images/jason-lucia-portrait.webp" alt="Official portrait artwork of GTA VI protagonists Jason and Lucia" loading="lazy" />
              <span className="duo-serial">VICE CITY · 02</span>
              <div className="duo-label">Jason &amp; Lucia<span>Two lives. One way out.</span></div>
            </div>
          </div>
        </section>

        <section className="section section-dark" id="gallery">
          <div className="wrap reveal">
            <div className="section-head">
              <div><span className="section-kicker">03 / A world in motion</span><h2 className="section-title">OFFICIAL <em>SCREENSHOTS</em></h2></div>
              <p className="section-intro">A closer look at the people, places and moments of Leonida. Select a frame to view it larger.</p>
            </div>
            <div className="gallery-grid">
              {gallery.map((image, index) => <button className="gallery-item" key={image.src} type="button" onClick={() => openPhoto(index)} aria-label={`Open image: ${image.label}`}><img src={image.src} alt={image.alt} loading="lazy" /><span className="gallery-caption">{image.label}</span></button>)}
            </div>
            <div className="gallery-footer"><span>Artwork and screenshots © Rockstar Games. Presented here as a fan-made tribute.</span><a className="text-link" href={OFFICIAL_GALLERY} target="_blank" rel="noreferrer">View official gallery <ArrowUpRight size={14} /></a></div>
          </div>
        </section>

        <section className="section section-plum" id="vehicles">
          <div className="wrap reveal">
            <div className="section-head">
              <div><span className="section-kicker">04 / The open road</span><h2 className="section-title">FEATURED <em>VEHICLES</em></h2></div>
              <p className="section-intro">Chrome in the sun. Color after dark. A few frames from the roads of Leonida.</p>
            </div>
            <div className="vehicle-panel">
              <div className="vehicle-main"><img src="/images/vehicle-whitecar.webp" alt="Official GTA VI screenshot featuring a sports car on a palm-lined street" loading="lazy" /><span className="vehicle-stamp">LEONIDA MOTOR CLUB</span><span className="vehicle-caption">Made for the night</span></div>
              <div className="vehicle-aside"><div><span className="section-kicker">From coast to city</span><h3>THE ROAD<br />IS YOURS.</h3><p>See the official images in the gallery, then visit Rockstar Games for more GTA VI media.</p></div>
                <div className="vehicle-mini"><img src="/images/vehicle-sportscar.webp" alt="Official GTA VI screenshot of Lucia and Jason in a convertible during a street confrontation" loading="lazy" /><img src="/images/couple-scene.webp" alt="Official GTA VI artwork featuring Jason and Lucia" loading="lazy" /></div>
                <span className="vehicle-credit">Official Rockstar Games images · No vehicle specifications implied.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-dark" id="news">
          <div className="wrap reveal">
            <div className="section-head"><div><span className="section-kicker">05 / Straight from Rockstar</span><h2 className="section-title">LATEST <em>GTA VI NEWS</em></h2></div><a className="text-link" href="https://www.rockstargames.com/newswire" target="_blank" rel="noreferrer">Rockstar Newswire <ArrowUpRight size={14} /></a></div>
            <div className="news-grid">{news.map((story) => <a className="news-card" key={story.href} href={story.href} target="_blank" rel="noreferrer"><span className="news-date">{story.date}</span><h3>{story.title}</h3><p>{story.copy}</p><span className="news-link">Read on Rockstar Newswire <ArrowUpRight size={14} /></span></a>)}</div>
          </div>
        </section>

        <section className="section section-plum" id="game-info">
          <div className="wrap reveal">
            <div className="section-head"><div><span className="section-kicker">06 / The essentials</span><h2 className="section-title">GAME <em>INFORMATION</em></h2></div><p className="section-intro">For current release details, follow the official Rockstar Games page.</p></div>
            <div className="info-band">
              <div className="info-cell"><span className="info-label">Official title</span><span className="info-value">Grand Theft Auto VI</span></div>
              <div className="info-cell"><span className="info-label">Setting</span><span className="info-value">Leonida, USA</span></div>
              <div className="info-cell"><span className="info-label">Available since</span><span className="info-value">November 19, 2026</span></div>
              <div className="info-cell"><span className="info-label">Platforms listed</span><span className="info-value">PS5 · Xbox Series X|S</span></div>
            </div>
            <p className="info-note">Release date and platform availability are based on Rockstar Games’ official site as viewed on November 29, 2026. Availability may vary by region. This page does not sell or distribute the game.</p>
            <a className="text-link" href="https://www.rockstargames.com/VI" target="_blank" rel="noreferrer">Visit the official GTA VI page <ArrowUpRight size={14} /></a>
          </div>
        </section>

        <section className="section section-dark" id="faq">
          <div className="wrap reveal">
            <div className="section-head"><div><span className="section-kicker">07 / Before you go</span><h2 className="section-title">GOOD TO <em>KNOW</em></h2></div><p className="section-intro">A few straight answers about this fan-made site.</p></div>
            <div className="faq-list">
              <details className="faq-item"><summary>Can I play GTA VI in my browser here?</summary><div className="faq-answer">No. This is a fan-made information and media page. Browser gameplay is not provided. The Play GTA 6 link opens an external website, not a game.</div></details>
              <details className="faq-item"><summary>Is this an official Rockstar Games website?</summary><div className="faq-answer">No. This page is an independent fan-made tribute and is not affiliated with, endorsed by, or sponsored by Rockstar Games, Take-Two Interactive, or the Grand Theft Auto series rights holders.</div></details>
              <details className="faq-item"><summary>What happens when I select Play GTA 6 Now?</summary><div className="faq-answer">It opens cuty.io in a new tab. This is an external destination and does not start browser gameplay.</div></details>
              <details className="faq-item"><summary>Where can I find official screenshots and news?</summary><div className="faq-answer">Use the links to the <a href={OFFICIAL_GALLERY} target="_blank" rel="noreferrer">Rockstar Games screenshot gallery</a>, <a href={OFFICIAL_ART} target="_blank" rel="noreferrer">official artwork</a>, and <a href="https://www.rockstargames.com/newswire" target="_blank" rel="noreferrer">Rockstar Newswire</a>.</div></details>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-top">
            <a className="brand" href="#top"><span className="brand-mark">VI</span><span className="brand-copy"><span className="brand-title">VICE CITY</span><span className="brand-sub">A LEONIDA FAN TRIBUTE</span></span></a>
            <p className="footer-copy">Fan-made landing page. Not affiliated with Rockstar Games or Take-Two Interactive. All Grand Theft Auto VI names and artwork belong to their respective owners. The Play link opens an external website; browser gameplay is not provided.</p>
            <div className="footer-links"><a href={OFFICIAL_ART} target="_blank" rel="noreferrer">Official artwork</a><a href={OFFICIAL_SHOTS} target="_blank" rel="noreferrer">Official screenshots</a><a href="https://www.rockstargames.com/VI" target="_blank" rel="noreferrer">Rockstar Games</a></div>
          </div>
          <div className="footer-bottom"><span>VICE CITY · LEONIDA, USA</span><span>Images: Rockstar Games official media · Independent fan project</span></div>
        </div>
      </footer>
      <GalleryLightbox index={lightboxIndex} onClose={closePhoto} onChange={changePhoto} />
    </div>
  );
}

export default App;
