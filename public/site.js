// Google Analytics: collect traffic only on the published GitHub Pages site.
if (location.hostname === 'brucedeng517-cmd.github.io') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  const googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-KFHTJ8WK';
  document.head.appendChild(googleTag);
}

const videos = [...document.querySelectorAll('video[data-demo]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const nearby = new Set();

function syncVideo(video) {
  if (!nearby.has(video) || motion.matches || !video.getClientRects().length) {
    video.pause();
    return;
  }
  const source = video.querySelector('source[data-src]');
  if (!source.src) {
    source.src = source.dataset.src;
    video.load();
  }
  video.muted = true;
  video.play().catch(() => {
    // Playback may be deferred by the browser until the video becomes visible.
  });
}

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) nearby.add(target);
    else nearby.delete(target);
    syncVideo(target);
  }
}, { rootMargin: '250px 0px' });

for (const video of videos) observer.observe(video);
motion.addEventListener('change', () => videos.forEach(syncVideo));

let scrollAnimation;
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href="#top"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  cancelAnimationFrame(scrollAnimation);

  const from = window.scrollY;
  if (motion.matches || from === 0) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  const start = performance.now();
  function scrollFrame(now) {
    const remaining = Math.max(0, 1 - (now - start) / 300);
    window.scrollTo({ top: from * remaining ** 3, behavior: 'instant' });
    if (remaining > 0) scrollAnimation = requestAnimationFrame(scrollFrame);
  }
  scrollAnimation = requestAnimationFrame(scrollFrame);
});
