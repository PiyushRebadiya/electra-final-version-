import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Works from './pages/Works';
import Contact from './pages/Contact';
import Directors from './pages/Directors';
import './App.css';
import './mobile-scroll-fix.css';

function RouteEffects() {
  const location = useLocation();

  useEffect(() => {
    const isMobileScrollView = () =>
      window.matchMedia('(max-width: 991px), (pointer: coarse)').matches;

    const forceNativeMobileScroll = () => {
      const html = document.documentElement;
      const body = document.body;

      html.classList.add('native-mobile-scroll', 'touch');
      html.classList.remove('stopScroll', 'fade', 'overflow', 'fadeOut', 'noTransition', 'noPointers', 'is-changing');
      body.classList.remove('overflow', 'fadeOut', 'noTransition');

      html.style.overflow = '';
      html.style.overflowY = 'auto';
      html.style.height = 'auto';
      body.style.overflow = '';
      body.style.overflowY = 'auto';
      body.style.height = 'auto';
      body.style.position = 'relative';
      body.style.top = 'auto';

      try {
        if (window.ScrollTrigger && typeof window.ScrollTrigger.getAll === 'function') {
          window.ScrollTrigger.getAll().forEach((t) => t.kill());
        }
      } catch {}

      try {
        const scroller = window.scroller;
        if (scroller) {
          if (typeof scroller.stop === 'function') scroller.stop();
          if (typeof scroller.destroy === 'function') scroller.destroy();

          scroller.start = () => {};
          scroller.stop = () => {};
          scroller.raf = () => {};
          scroller.resize = () => {};
          scroller.scrollTo = (target, options = {}) => {
            const top =
              typeof target === 'number'
                ? target
                : target?.getBoundingClientRect
                  ? target.getBoundingClientRect().top + window.scrollY + (options.offset || 0)
                  : 0;

            window.scrollTo({ top, behavior: options.immediate ? 'auto' : 'smooth' });
          };
        }
      } catch {}
    };

    const triggerTemplateInit = () => {
      try {
        if (window.ScrollTrigger && typeof window.ScrollTrigger.getAll === 'function') {
          window.ScrollTrigger.getAll().forEach((t) => t.kill());
        }
      } catch {}

      if (isMobileScrollView()) {
        forceNativeMobileScroll();
        return;
      }

      try {
        const $ = window.jQuery || window.$;
        if ($) $(document).trigger('initPage');
      } catch {}

      try {
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
          window.ScrollTrigger.refresh();
        }
      } catch {}

      try {
        if (window.scroller && typeof window.scroller.resize === 'function') {
          window.scroller.resize();
        }
      } catch {}
    };

    const unlockScroll = () => {
      const html = document.documentElement;
      const body = document.body;
      const isMobileView = isMobileScrollView();

      html.classList.remove('stopScroll', 'fade', 'overflow', 'fadeOut', 'noTransition', 'noPointers', 'is-changing');
      body.classList.remove('overflow', 'fadeOut', 'noTransition');

      html.style.overflow = '';
      html.style.height = '';
      body.style.overflow = '';
      body.style.height = '';
      body.style.position = '';
      body.style.top = '';

      try {
        if (!isMobileView && window.scroller && typeof window.scroller.start === 'function') {
          window.scroller.start();
        }
      } catch {}

      if (isMobileView) {
        forceNativeMobileScroll();
      } else {
        html.classList.remove('native-mobile-scroll');
      }
    };

    unlockScroll();

    let observer = null;
    const setupInviewObserver = () => {
      if (observer) observer.disconnect();

      const targets = Array.from(document.querySelectorAll('[data-scroll-inview]'));
      if (targets.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('inview');
              observer?.unobserve(entry.target);
            }
          });
        },
        { root: null, threshold: 0.12, rootMargin: '0px 0px -10% 0px' }
      );

      targets.forEach((el) => observer.observe(el));
    };

    const t = setTimeout(() => {
      setupInviewObserver();
      triggerTemplateInit();
    }, 0);
    const nativeScrollTimers = isMobileScrollView()
      ? [100, 500, 1200].map((delay) => setTimeout(forceNativeMobileScroll, delay))
      : [];

    window.addEventListener('resize', unlockScroll);
    window.addEventListener('orientationchange', unlockScroll);
    window.addEventListener('pageshow', unlockScroll);
    return () => {
      clearTimeout(t);
      nativeScrollTimers.forEach(clearTimeout);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', unlockScroll);
      window.removeEventListener('orientationchange', unlockScroll);
      window.removeEventListener('pageshow', unlockScroll);
    };
  }, [location.pathname]);

  return null;
}

function App() {
  return (
    <Router>
      <RouteEffects />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/directors" element={<Directors />} />
        <Route path="/works" element={<Works />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/our-works" element={<Works />} />
      </Routes>
    </Router>
  );
}

export default App;
