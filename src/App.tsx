import { useEffect, useRef, useState } from 'react'

const CHECKOUT_URL = 'https://compra.impultienda.ar'
const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_064122_c4750c0e-7476-4b44-94a2-a85a65c63bf2.mp4'
const DEMO_VIDEO_URL = '/video1.mp4'

const OFFER_INCLUDES = [
  '15 Skills Profesionales (Instrucciones Maestras de Configuración)',
  '15 Bibliotecas de 40 Prompts cada una (600+ comandos listos para usar)',
  '15 Manuales Prácticos específicos por profesión',
  'Documento General de Uso e Instalación paso a paso',
  'Distribución Digital con Entrega Inmediata',
  'Actualizaciones Gratuitas incluidas para futuras mejoras del sistema',
]

const FAQ_ITEMS = [
  {
    q: '¿Necesito pagar la versión de pago de ChatGPT, Claude o Gemini para usar esto?',
    a: 'No es obligatorio. Todas las Skills y bibliotecas funcionan tanto en las versiones gratuitas como en las versiones Pro/Plus de las principales plataformas de IA.',
  },
  {
    q: '¿Cómo recibo el material después de comprar?',
    a: 'La distribución es 100% digital y automática. Apenas se acredita tu pago, recibes acceso inmediato para descargar toda la colección ordenada por carpetas y especialidades.',
  },
  {
    q: '¿Qué diferencia hay entre esto y comprar un paquete de 1.000 prompts en internet?',
    a: 'Los paquetes masivos suelen ser frases genéricas sin contexto. En PRO SKILL, cada especialidad incluye primero la Skill Profesional (que reprograma el rol y criterio de la IA) y luego una biblioteca curada de 40 prompts diseñados específicamente para trabajar sobre esa configuración, además de su manual de uso.',
  },
  {
    q: '¿Qué pasa si se actualiza la inteligencia artificial en el futuro?',
    a: 'Tu compra incluye actualizaciones gratuitas del catálogo para que tus instrucciones sigan rindiendo al máximo nivel.',
  },
]

type Specialty = {
  icon: string
  name: string
  desc: string
}

const DIGITAL_SPECIALTIES: Specialty[] = [
  {
    icon: '✍️',
    name: 'COPYWRITER',
    desc: 'Redacción persuasiva de alto impacto, anuncios que convierten, páginas de venta, secuencias de emails y textos comerciales.',
  },
  {
    icon: '📱',
    name: 'COMMUNITY MANAGER',
    desc: 'Gestión integral de redes sociales, construcción de comunidades, calendarios editoriales, ideas de publicaciones e interacción estratégica.',
  },
  {
    icon: '🎨',
    name: 'DISEÑADOR',
    desc: 'Conceptualización visual, bases de identidad gráfica, dirección de composiciones y estructuras para diseños publicitarios.',
  },
  {
    icon: '🎬',
    name: 'CREADOR DE CONTENIDO',
    desc: 'Estrategias de crecimiento, lluvia de ideas virales, guiones retenedores, storytelling y adaptación multiplataforma.',
  },
  {
    icon: '🔍',
    name: 'SEO',
    desc: 'Investigación de palabras clave, optimización semántica de contenidos, estrategias de posicionamiento orgánico y auditorías web.',
  },
]

const PRO_SPECIALTIES: Specialty[] = [
  {
    icon: '⚖️',
    name: 'ABOGADO',
    desc: 'Apoyo en investigación jurídica, análisis y síntesis de documentos complejos, redacción técnica y organización de información legal.',
  },
  {
    icon: '🏠',
    name: 'AGENTE INMOBILIARIO',
    desc: 'Estrategias de captación, redacción atractiva de fichas y presentación de propiedades, anuncios, atención a clientes y seguimiento comercial.',
  },
  {
    icon: '🌱',
    name: 'AGRICULTOR',
    desc: 'Planificación de ciclos de cultivos, análisis de suelo y riego, manejo agrícola eficiente, control de costos y optimización de productividad.',
  },
  {
    icon: '📐',
    name: 'ARQUITECTO',
    desc: 'Conceptualización de diseño, planificación de etapas de proyectos, memorias, documentación, propuestas y organización arquitectónica.',
  },
  {
    icon: '📊',
    name: 'CONTADOR',
    desc: 'Organización contable, análisis financiero claro, estructuración de informes y apoyo ágil en tareas administrativas y fiscales.',
  },
  {
    icon: '🚀',
    name: 'EMPRENDEDOR',
    desc: 'Desarrollo y bajada a tierra de ideas de negocio, planificación estratégica, validación de mercado y organización empresarial.',
  },
  {
    icon: '🩺',
    name: 'MÉDICO',
    desc: 'Apoyo informativo agilizado, organización de documentación clínica, síntesis de investigación y tareas profesionales administrativas (Herramienta de soporte; no sustituye el criterio clínico).',
  },
  {
    icon: '🎓',
    name: 'PROFESOR',
    desc: 'Planificación estructurada de clases, creación de materiales educativos, diseño de actividades dinámicas, evaluaciones y adaptación de contenidos.',
  },
  {
    icon: '💻',
    name: 'PROGRAMADOR',
    desc: 'Desarrollo ágil, explicación clara de lógica, depuración de errores (debugging), diseño de pruebas y documentación técnica de código.',
  },
  {
    icon: '🖥️',
    name: 'DISEÑADOR WEB',
    desc: 'Arquitectura y estructuración de sitios web, optimización de experiencia de usuario (UX), páginas de aterrizaje y mejora de interfaces.',
  },
]

export function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'digital' | 'pro'>('all')
  const [demoPlaying, setDemoPlaying] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let direction = 1
    let currentTarget = 0
    let seekPending = false
    let lastTs = 0
    let rafId = 0

    const doSeek = () => {
      if (video.seeking) {
        seekPending = true
        return
      }
      seekPending = false
      video.currentTime = Math.max(0, currentTarget)
    }

    const step = (ts: number) => {
      if (direction !== -1) return
      if (!lastTs) lastTs = ts
      const dt = (ts - lastTs) / 1000
      lastTs = ts
      currentTarget -= dt

      if (currentTarget <= 0) {
        direction = 1
        lastTs = 0
        seekPending = false
        video.currentTime = 0
        void video.play().catch(() => {})
        return
      }

      doSeek()
      rafId = requestAnimationFrame(step)
    }

    const handleEnded = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return
      direction = -1
      currentTarget = video.duration
      seekPending = false
      lastTs = 0
      rafId = requestAnimationFrame(step)
    }

    const handleSeeked = () => {
      if (direction === -1 && seekPending) {
        doSeek()
      }
    }

    video.addEventListener('ended', handleEnded)
    video.addEventListener('seeked', handleSeeked)

    return () => {
      cancelAnimationFrame(rafId)
      video.removeEventListener('ended', handleEnded)
      video.removeEventListener('seeked', handleSeeked)
    }
  }, [])

  return (
    <>
      <svg className="c3-sr-svg" aria-hidden="true">
        <defs>
          <filter id="c3-noise" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.5"
              numOctaves={2}
              result="noise"
            />
            <feComponentTransfer in="noise" result="fadedNoise">
              <feFuncA type="linear" slope={0.075} />
            </feComponentTransfer>
            <feComposite
              in="fadedNoise"
              in2="SourceGraphic"
              operator="in"
              result="clippedNoise"
            />
            <feBlend in="SourceGraphic" in2="clippedNoise" mode="overlay" />
          </filter>
        </defs>
      </svg>

      <video
        ref={videoRef}
        className="c3-bg-video"
        src={VIDEO_URL}
        autoPlay
        muted
        playsInline
      />

      {/* BARRA DE NAVEGACIÓN / HEADER */}
      <header className="c3-header">
        <a href="#inicio" className="c3-logo-link">
          <img
            src="/images/logo.jpg"
            alt="Logo PRO SKILL"
            className="c3-logo-img"
          />
          <span className="c3-logo-text">
            PRO <span className="c3-logo-accent">SKILL</span>
          </span>
        </a>

        <nav className={`c3-nav${menuOpen ? ' active' : ''}`} aria-label="Navegación principal">
          <button
            type="button"
            className="c3-nav-close"
            aria-label="Cerrar menú"
            onClick={() => setMenuOpen(false)}
          >
            ✕
          </button>

          <a
            href="#como-funciona"
            className="c3-nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Cómo funciona
          </a>
          <a
            href="#especialidades"
            className="c3-nav-link"
            onClick={() => setMenuOpen(false)}
          >
            15 Especialidades
          </a>
          <a
            href="#oferta"
            className="c3-nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Qué incluye
          </a>
          <a
            href="#faq"
            className="c3-nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Preguntas Frecuentes
          </a>

          <a
            href={CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="c3-nav-btn"
            onClick={() => setMenuOpen(false)}
          >
            Obtener Colección Completa
          </a>
        </nav>

        <button
          type="button"
          className="c3-hamburger"
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {/* WATERMARK DE DISEÑO */}
      <div className="c3-watermark-container" aria-hidden="true">
        <div className="c3-watermark-main">PRO SKILL</div>
      </div>

      {/* SECCIÓN 1: HERO (PRIMERA IMPRESIÓN Y PROMESA) */}
      <main id="inicio" className="c3-hero-wrap">
        <section className="c3-card c3-hero-card">
          <div className="c3-badge">
            <span className="c3-badge-bolt" aria-hidden="true">⚡</span>
            SISTEMA PROFESIONAL DE INTELIGENCIA ARTIFICIAL
            <span className="c3-badge-dot" aria-hidden="true">•</span>
            ENTREGA INMEDIATA
          </div>

          <h1 className="c3-hero-title">
            Tu pasión a <span className="c3-title-accent">otro Nivel:</span> El cerebro de tu IA
            listo para que lo uses
          </h1>

          <h2 className="c3-hero-subtitle">
            Deja de perder horas peleando con prompts genéricos que dan respuestas mediocres. Instala en tu IA favorita el cerebro de 15 especialistas listos para trabajar contigo desde el primer segundo.
          </h2>

          <div className="c3-hero-media">
            <img
              src="/images/cine.jpg"
              alt="PRO SKILL conectado con ChatGPT, Gemini, Claude y plataformas de IA bajo el lema Simplifica TU PROFESION en minutos"
            />
          </div>

          <div className="c3-hero-actions">
            <a
              href={CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="c3-btn"
            >
              👉 QUIERO SIMPLIFICAR MI TRABAJO AHORA
            </a>
            <p className="c3-hero-microcopy">
              Acceso digital inmediato <span className="c3-dot">•</span> Pago único{' '}
              <span className="c3-dot">•</span> Actualizaciones gratuitas de por vida
            </p>
          </div>
        </section>

        {/* SECCIÓN 2: EL PROBLEMA VS. LA SOLUCIÓN */}
        <section id="problema-solucion" className="c3-card c3-section-card">
          <div className="c3-section-header">
            <span className="c3-kicker">POR QUÉ NO SON SOLO PROMPTS</span>
            <h2 className="c3-section-title">
              La mayoría usa la Inteligencia Artificial a un 10% de su capacidad.
            </h2>
          </div>

          <div className="c3-vs-grid">
            <div className="c3-problem-copy">
              <p>
                Seguramente ya lo notaste: cuando le pides algo complejo a ChatGPT, Claude o Gemini
                sin contexto, recibes textos robóticos, consejos superficiales o errores técnicos
                que te hacen perder más tiempo corrigiendo que haciéndolo tú mismo.
              </p>
              <p className="c3-problem-highlight">
                No necesitas &ldquo;otra lista de prompts sueltos&rdquo; guardada en un bloc de
                notas que nunca abres.
              </p>
              <p>
                Lo que necesitas es configurar el comportamiento base de tu IA para que piense,
                estructure y ejecute exactamente como un experto en tu rubro.
              </p>
            </div>

            <div className="c3-concept-box">
              <div className="c3-concept-label">
                <span className="c3-concept-dot" aria-hidden="true" />
                El Concepto PRO SKILL
              </div>
              <p className="c3-concept-text">
                No vendemos simples preguntas. Te entregamos un sistema completo de arquitectura
                profesional:{' '}
                <span className="c3-lime-accent">instrucciones maestras de configuración</span> +{' '}
                <span className="c3-lime-accent">bibliotecas tácticas de ejecución</span> +{' '}
                <span className="c3-lime-accent">manuales paso a paso</span> para dominar tu área
                cotidiana.
              </p>
            </div>
          </div>
        </section>

        {/* SECCIÓN 3: CÓMO FUNCIONA (LA ANATOMÍA DE CADA PRO SKILL) */}
        <section id="como-funciona" className="c3-how-section">
          <div className="c3-card c3-how-intro-card">
            <div className="c3-section-header">
              <span className="c3-kicker">CÓMO FUNCIONA • LA ANATOMÍA DE CADA PRO SKILL</span>
              <h2 className="c3-section-title">
                <span className="c3-title-accent">3 herramientas de precisión</span> dentro de cada
                especialidad
              </h2>
              <p className="c3-section-subtitle">
                Cada una de las 15 profesiones de la colección está diseñada como un módulo
                independiente compuesto por tres documentos listos para usar:
              </p>
            </div>

            <div className="c3-how-grid">
              <article className="c3-how-card">
                <div className="c3-how-top">
                  <span className="c3-how-icon" aria-hidden="true">
                    🧠
                  </span>
                  <span className="c3-how-step">01</span>
                </div>
                <h3 className="c3-how-title">
                  SKILL PROFESIONAL <span className="c3-how-tag">(El Cerebro)</span>
                </h3>
                <p className="c3-how-desc">
                  Las instrucciones maestras del sistema. Copias, pegas en la configuración de tu
                  IA y automáticamente asume el rol, el criterio, el tono y los estándares técnicos
                  de esa profesión.
                </p>
              </article>

              <article className="c3-how-card c3-how-card-featured">
                <div className="c3-how-top">
                  <span className="c3-how-icon" aria-hidden="true">
                    📚
                  </span>
                  <span className="c3-how-step">02</span>
                </div>
                <h3 className="c3-how-title">
                  BIBLIOTECA DE 40 PROMPTS <span className="c3-how-tag">(La Ejecución)</span>
                </h3>
                <p className="c3-how-desc">
                  Una colección curada de 40 instrucciones prácticas, organizadas por categorías
                  reales de trabajo. Sin rellenos: solo comandos listos para resolver tareas diarias
                  en segundos.
                </p>
              </article>

              <article className="c3-how-card">
                <div className="c3-how-top">
                  <span className="c3-how-icon" aria-hidden="true">
                    📘
                  </span>
                  <span className="c3-how-step">03</span>
                </div>
                <h3 className="c3-how-title">
                  MANUAL DE USO <span className="c3-how-tag">(La Guía)</span>
                </h3>
                <p className="c3-how-desc">
                  Instrucciones claras para instalar, configurar y exprimir al máximo la Skill,
                  acompañadas de la Guía General de Instalación para que no tengas dudas técnicas
                  sin importar qué plataforma de IA uses.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* SECCIÓN 4: EL CATÁLOGO COMPLETO (15 ESPECIALIDADES EN 1 COLECCIÓN) */}
        <section id="especialidades" className="c3-card c3-section-card">
          <div className="c3-section-header">
            <span className="c3-kicker">EL CATÁLOGO COMPLETO • 15 ESPECIALIDADES EN 1 COLECCIÓN</span>
            <h2 className="c3-section-title">
              Todo un equipo de expertos disponible{' '}
              <span className="c3-title-accent">24/7 en tu computadora</span>
            </h2>
            <p className="c3-section-subtitle">
              Con la Colección Completa PRO SKILL obtienes acceso simultáneo a dos grandes
              universos profesionales:
            </p>

            <div className="c3-filter-tabs" role="tablist" aria-label="Filtrar especialidades">
              <button
                type="button"
                role="tab"
                aria-selected={catalogFilter === 'all'}
                className={`c3-filter-tab${catalogFilter === 'all' ? ' active' : ''}`}
                onClick={() => setCatalogFilter('all')}
              >
                Todas (15)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={catalogFilter === 'digital'}
                className={`c3-filter-tab${catalogFilter === 'digital' ? ' active' : ''}`}
                onClick={() => setCatalogFilter('digital')}
              >
                🌐 Mundo Digital (5)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={catalogFilter === 'pro'}
                className={`c3-filter-tab${catalogFilter === 'pro' ? ' active' : ''}`}
                onClick={() => setCatalogFilter('pro')}
              >
                💼 Profesiones Especializadas (10)
              </button>
            </div>
          </div>

          {(catalogFilter === 'all' || catalogFilter === 'digital') && (
            <div className="c3-catalog-block">
              <div className="c3-block-header">
                <div className="c3-block-title-row">
                  <span className="c3-block-badge">🌐 BLOQUE 1: MUNDO DIGITAL IA PRO</span>
                  <span className="c3-block-count">5 Especialidades</span>
                </div>
                <p className="c3-block-subtitle">
                  Ideal para escalar proyectos online, agencias, marcas personales y ventas
                  digitales.
                </p>
              </div>

              <div className="c3-digital-grid">
                {DIGITAL_SPECIALTIES.map((item) => (
                  <article key={item.name} className="c3-spec-card">
                    <div className="c3-spec-head">
                      <span className="c3-spec-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <h3 className="c3-spec-name">
                        {item.name} <span className="c3-spec-pro">IA PRO</span>
                      </h3>
                    </div>
                    <p className="c3-spec-desc">{item.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {(catalogFilter === 'all' || catalogFilter === 'pro') && (
            <div className="c3-catalog-block">
              <div className="c3-block-header">
                <div className="c3-block-title-row">
                  <span className="c3-block-badge">💼 BLOQUE 2: PROFESIONES ESPECIALIZADAS</span>
                  <span className="c3-block-count">10 Especialidades</span>
                </div>
                <p className="c3-block-subtitle">
                  Diseñadas para agilizar la gestión, análisis y producción en rubros técnicos y
                  tradicionales.
                </p>
              </div>

              <div className="c3-pro-grid">
                {PRO_SPECIALTIES.map((item) => (
                  <article key={item.name} className="c3-spec-card">
                    <div className="c3-spec-head">
                      <span className="c3-spec-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <h3 className="c3-spec-name">
                        {item.name} <span className="c3-spec-pro">IA PRO</span>
                      </h3>
                    </div>
                    <p className="c3-spec-desc">{item.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SECCIÓN 5: VISUALIZACIÓN DEL RESULTADO (VIDEO / DEMOSTRACIÓN) */}
        <section id="demostracion" className="c3-card c3-section-card">
          <div className="c3-section-header">
            <span className="c3-kicker">VISUALIZACIÓN DEL RESULTADO • DEMOSTRACIÓN</span>
            <h2 className="c3-section-title">
              De la saturación operativa a{' '}
              <span className="c3-title-accent">tener el control de tu tiempo</span>
            </h2>
          </div>

          <div className="c3-demo-frame">
            {demoPlaying ? (
              <video
                className="c3-demo-video"
                src={DEMO_VIDEO_URL}
                poster="/images/miniatura.jpg"
                controls
                autoPlay
                playsInline
              />
            ) : (
              <div className="c3-demo-poster">
                <img
                  src="/images/miniatura.jpg"
                  alt="PRO SKILL ya está disponible — Simplifica tu profesión en minutos"
                  className="c3-demo-img"
                />
                <div className="c3-demo-overlay">
                  <button
                    type="button"
                    className="c3-play-btn"
                    aria-label="Reproducir video1.mp4"
                    onClick={() => setDemoPlaying(true)}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.14v14l11-7-11-7z" />
                    </svg>
                  </button>
                  <span className="c3-demo-caption">
                    Mira en 60 segundos cómo se instala una Skill y transforma tus entregables
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="c3-demo-benefits">
            <div className="c3-benefit-card">
              <span className="c3-check-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <p className="c3-benefit-text">
                <strong>Ahorra hasta 10 horas semanales</strong> en tareas repetitivas de redacción,
                análisis y planificación.
              </p>
            </div>

            <div className="c3-benefit-card">
              <span className="c3-check-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <p className="c3-benefit-text">
                <strong>Multi-plataforma:</strong> Funciona en ChatGPT, Claude, Gemini y los
                principales modelos de IA del mercado.
              </p>
            </div>

            <div className="c3-benefit-card">
              <span className="c3-check-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <p className="c3-benefit-text">
                <strong>Cero curva de aprendizaje:</strong> Si sabes copiar y pegar, ya sabes
                instalar PRO SKILL.
              </p>
            </div>
          </div>
        </section>

        {/* SECCIÓN 6: OFERTA IRRESISTIBLE Y CIERRE (PRICING BOX) */}
        <section id="oferta" className="c3-card c3-section-card">
          <div className="c3-section-header">
            <span className="c3-kicker">OFERTA IRRESISTIBLE • ACCESO INMEDIATO</span>
            <h2 className="c3-section-title">
              Accede hoy a la{' '}
              <span className="c3-title-accent">Colección Completa PRO SKILL</span>
            </h2>
            <p className="c3-section-subtitle">
              Llévate el ecosistema completo con las 15 especialidades profesionales por un único
              pago, sin suscripciones mensuales ocultas.
            </p>
          </div>

          <div className="c3-offer-grid">
            <div className="c3-offer-list-box">
              <h3 className="c3-offer-list-title">Resumen de lo que recibes al instante:</h3>
              <ul className="c3-list">
                {OFFER_INCLUDES.map((item) => (
                  <li key={item}>
                    <span className="c3-check-circle" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="c3-price-card">
              <div className="c3-price-urgency">
                EL PRECIO SUBE EN ENERO/27 A <span className="c3-old-price">$47 USD</span>
              </div>

              <div className="c3-tier-small">HOY COLECCIÓN COMPLETA</div>

              <div className="c3-tier-large">
                $27 <span className="c3-price-currency">USD</span>
              </div>
              <div className="c3-price-note">(Pago único • Acceso de por vida)</div>

              <a
                href={CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="c3-btn c3-btn-offer"
              >
                🔥 DESCARGAR COLECCIÓN COMPLETA AHORA
              </a>

              <div className="c3-payment-trust">
                <span className="c3-trust-icons" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                </span>
                <span>Métodos de pago seguro • Acceso instantáneo por email tras confirmar</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECCIÓN 7: PREGUNTAS FRECUENTES (FAQ) */}
        <section id="faq" className="c3-card c3-section-card">
          <div className="c3-section-header">
            <span className="c3-kicker">PREGUNTAS FRECUENTES • SOPORTE Y DUDAS</span>
            <h2 className="c3-section-title">
              Resolvemos tus dudas antes de <span className="c3-title-accent">empezar</span>
            </h2>
          </div>

          <div className="c3-faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={item.q}
                  className={`c3-faq-item${isOpen ? ' active' : ''}`}
                >
                  <button
                    type="button"
                    className="c3-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span className="c3-faq-question">{item.q}</span>
                    <span className="c3-faq-toggle" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && <p className="c3-faq-answer">{item.a}</p>}
                </div>
              )
            })}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="c3-footer">
        <div className="c3-footer-inner">
          <a href="#inicio" className="c3-footer-brand">
            <img
              src="/images/logo.jpg"
              alt="Logo PRO SKILL"
              className="c3-logo-img"
            />
            <span className="c3-logo-text">
              PRO <span className="c3-logo-accent">SKILL</span>
            </span>
          </a>

          <p className="c3-footer-copy">
            PRO SKILL — Tu pasión a otro Nivel: El cerebro de tu IA listo para que lo uses.
          </p>

          <div className="c3-footer-links">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#especialidades">15 Especialidades</a>
            <a href="#oferta">Qué incluye</a>
            <a href="#faq">FAQ</a>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
