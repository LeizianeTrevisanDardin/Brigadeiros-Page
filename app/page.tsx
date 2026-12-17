
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';

// ==========================================
// DYNAMIC 3D SCENE
// ==========================================

const BrigadeiroScene = dynamic(
  () => import('../components/BrigadeiroScene'),
  {
    ssr: false,
    loading: () => (
      <div className="scene-loading">
        Preparing something sweet…
      </div>
    ),
  }
);

// ==========================================
// BRIGADEIRO FLAVORS
// ==========================================

const flavors = [
  {
    id: 'chocolate',
    name: 'Dark Chocolate',
    short: 'Chocolate',
    eyebrow: 'THE ORIGINAL',
    description:
      'Rich chocolate. Silky texture. Pure indulgence.',
    ingredients:
      'Condensed milk · cocoa  · thick cream · butter · dark chocolate sprinkles',
    color: '#542719',
    sprinkle: '#8c4b2e',
    coating: 'sprinkles',
    image: '/images/chocolate.webp',
  },
  {
    id: 'coconut',
    name: 'Coconut Flakes',
    short: 'Coconut',
    eyebrow: 'LIGHT & DELICATE',
    description:
      'Creamy, delicate and covered in soft coconut flakes.',
    ingredients:
      'Condensed milk · coconut · thick cream · butter · milk powder · coconut flakes',
    color: '#f4e4c7',
    sprinkle: '#fff5df',
    coating: 'flakes',
    image: '/images/coconut-crop.webp',
  },
  {
    id: 'ninho',
    name: 'Nido Milk Powder',
    short: 'Nido Milk Powder',
    eyebrow: 'A BRAZILIAN FAVOURITE',
    description:
      'A velvety milk truffle with a delicate, sweet finish.',
    ingredients:
      'Condensed milk · milk powder (Nido) · thick cream · butter · covered in milk powder',
    color: '#e8d4ad',
    sprinkle: '#fff0d1',
    coating: 'dust',
    image: '/images/ninho-crop.webp',
  },
];

// ==========================================
// MOUSE ROTATION ICON
// ==========================================

function MouseIcon() {
  return (
    <svg
      className="mouse-icon"
      width="48"
      height="40"
      viewBox="0 0 60 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Mouse body */}
      <rect
        x="18"
        y="4"
        width="24"
        height="40"
        rx="12"
      />

      {/* Mouse buttons */}
      <path d="M30 4V20" />
      <path d="M18 20H42" />

      {/* Left arrow */}
      <path d="M3 24H13" />
      <path d="M7 20L3 24L7 28" />

      {/* Right arrow */}
      <path d="M47 24H57" />
      <path d="M53 20L57 24L53 28" />
    </svg>
  );
}

// ==========================================
// NAVIGATION ARROW COMPONENT
// ==========================================

type ArrowIconProps = {
  direction: 'left' | 'right';
};

function ArrowIcon({ direction }: ArrowIconProps) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d={
          direction === 'left'
            ? 'M15 6L9 12L15 18'
            : 'M9 6L15 12L9 18'
        }
      />
    </svg>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function Home() {
  const [active, setActive] = useState(0);
  const [details, setDetails] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const flavor = flavors[active];

  // Navigate between flavors
  const changeFlavor = (step: number) => {
    setActive(
      (current) =>
        (current + step + flavors.length) %
        flavors.length
    );

    setDetails(false);
  };

  // Select a specific flavor
  const selectFlavor = (index: number) => {
    setActive(index);
    setDetails(false);
  };

  // Scroll to the flavor selector
  const scrollToFlavors = () => {
    document
      .getElementById('flavours')
      ?.scrollIntoView({
        behavior: 'smooth',
      });
  };

  return (
    <main className="page-shell">
      {/* Background effects */}
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      {/* =================================
          HEADER
      ================================= */}

      <header className="topbar">
        <a className="brand" href="#top">
          <span>
            Sweets
            <span className="brand-heart">♡</span>.
          </span>

          <small>BRIGADEIRO EXPERIENCE</small>
        </a>

        <nav>
          <a href="#flavours">The Flavors</a>
          <a href="#ingredients">Ingredients</a>
          <a href="#experience">The Experience</a>
        </nav>

        <a className="enjoy" href="#flavours">
          Enjoy <span>♡</span>
        </a>

{/* Mobile navigation toggle */}

<button
  type="button"
  className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}
  aria-label={menuOpen ? 'Close menu' : 'Open menu'}
  aria-expanded={menuOpen}
  aria-controls="mobile-navigation"
  onClick={() => setMenuOpen((current) => !current)}
>
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {menuOpen ? (
      <>
        <path d="M6 6L18 18" />
        <path d="M18 6L6 18" />
      </>
    ) : (
      <>
        <path d="M5 7H19" />
        <path d="M5 12H19" />
        <path d="M5 17H19" />
      </>
    )}
  </svg>
</button>

{/* Mobile dropdown navigation */}

<AnimatePresence>
  {menuOpen && (
    <motion.div
      id="mobile-navigation"
      className="mobile-navigation"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22 }}
    >
      <a
        href="#flavours"
        onClick={() => setMenuOpen(false)}
      >
        The Flavors
        <span>→</span>
      </a>

      <a
        href="#ingredients"
        onClick={() => {
          setDetails(true);
          setMenuOpen(false);
        }}
      >
        Ingredients
        <span>→</span>
      </a>

      <a
        href="#experience"
        onClick={() => setMenuOpen(false)}
      >
        The Experience
        <span>→</span>
      </a>

      <a
        href="#flavours"
        className="mobile-enjoy"
        onClick={() => setMenuOpen(false)}
      >
        Enjoy ♡
      </a>
    </motion.div>
  )}
</AnimatePresence>

      </header>

      {/* =================================
          HERO SECTION
      ================================= */}

      <section className="hero" id="top">

        {/* Introduction */}

        <div className="intro">
          <p className="eyebrow">
            HANDCRAFTED WITH LOVE
          </p>

          <h1>
            A little piece
            <br />
            of Brazil
            <span className="pink-dot">.</span>
          </h1>

          <div className="heart-doodle">♡</div>

          <p className="intro-copy">
            Happy Holidays to you and your Family. <br />
            Discover the decadent brigadeiros
            <br />
            in an interactive 3D experience.
          </p>

          <div className="drag-hint">
            <MouseIcon />
            <span>Drag to rotate 360°</span>
          </div>
        </div>

        {/* Interactive 3D showcase */}

        <div
          className="showcase"
          id="experience"
        >
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />

          <div className="sparkle sparkle-a">
            ✦
          </div>

          <div className="sparkle sparkle-b">
            ✧
          </div>

          <BrigadeiroScene flavor={flavor} />

          <div className="shadow-ellipse" />

          <div className="scene-caption">
            A LITTLE MOMENT OF JOY
          </div>
        </div>

        {/* Product information */}

        <div className="product-copy">
          <AnimatePresence mode="wait">
            <motion.div
              key={flavor.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <p className="eyebrow">
                {flavor.eyebrow}
              </p>

              <h2>{flavor.name}</h2>

              <p className="description">
                {flavor.description}
              </p>

              <button
                type="button"
                className="details-button"
                aria-expanded={details}
                onClick={() =>
                  setDetails((current) => !current)
                }
              >
                {details
                  ? 'Close Details'
                  : 'View Details'}

                <span>→</span>
              </button>

              <AnimatePresence>
                {details && (
                  <motion.div
                    className="ingredients-pop"
                    initial={{
                      opacity: 0,
                      height: 0,
                    }}
                    animate={{
                      opacity: 1,
                      height: 'auto',
                    }}
                    exit={{
                      opacity: 0,
                      height: 0,
                    }}
                    transition={{
                      duration: 0.25,
                    }}
                  >
                    <strong>Made with</strong>

                    <p>{flavor.ingredients}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* =================================
          FLAVOR SELECTOR
      ================================= */}

      <section
        className="flavour-selector"
        id="flavours"
      >

        {/* Previous flavor */}

        <button
          type="button"
          className="arrow arrow-left"
          aria-label="Previous flavor"
          onClick={() => changeFlavor(-1)}
        >
          <ArrowIcon direction="left" />
        </button>

        {/* Flavor thumbnails */}

        <div className="flavour-list">
          {flavors.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={`flavour-option ${
                active === index ? 'selected' : ''
              }`}
              onClick={() => selectFlavor(index)}
              aria-pressed={active === index}
            >
              <span
                className={`mini-stage mini-${item.id}`}
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={180}
                  height={180}
                  className="mini-product-image"
                  draggable={false}
                />
              </span>

              <span className="flavour-pill">
                {item.short}
              </span>
            </button>
          ))}
        </div>

        {/* Next flavor */}

        <button
          type="button"
          className="arrow arrow-right"
          aria-label="Next flavor"
          onClick={() => changeFlavor(1)}
        >
          <ArrowIcon direction="right" />
        </button>
      </section>

      {/* =================================
          PROGRESS BAR
      ================================= */}

      <div className="progress-track">
        <motion.div
          className="progress-fill"
          animate={{
            width: `${
              ((active + 1) / flavors.length) * 100
            }%`,
          }}
          transition={{ duration: 0.35 }}
        />
      </div>

      {/* =================================
          FOOTER
      ================================= */}

      <footer id="ingredients">
        <span>
          MADE BY LIZZY · SHARED WITH LOVE
        </span>

        <span>
          REAL INGREDIENTS. LITTLE MOMENTS.
        </span>
      </footer>
    </main>
  );
}
