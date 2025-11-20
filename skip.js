(function () {
  console.info('Netflix Auto Skip loaded');

  const targets = [
    { selector: '[data-uia="player-skip-intro"]', message: 'Skipping intro…' },
    { selector: '[data-uia="next-episode-seamless-button"]', message: 'Next episode…' },
    { selector: '[data-uia="next-episode-seamless-button-draining"]', message: 'Next episode (draining)…' },
    { selector: '[data-uia="player-skip-recap"]', message: 'Skipping recap…' },
    { selector: '[data-uia="player-skip-preplay"]', message: 'Skipping preplay…' },
  ];

  const clickTargetsWithin = (root) => {
    if (!root || !(root.querySelector || root.matches)) {
      return;
    }

    targets.forEach(({ selector, message }) => {
      let candidate = null;

      if (root.matches && root.matches(selector)) {
        candidate = root;
      }

      if (!candidate && root.querySelector) {
        candidate = root.querySelector(selector);
      }

      if (candidate) {
        // grab video element to get current time
        const video = document.querySelector('video');
        if (video) {
          // convert to hh:mm:ss
          const seconds = Math.floor(video.currentTime % 60);
          const minutes = Math.floor((video.currentTime / 60) % 60);
          const hours = Math.floor(video.currentTime / 3600);
          console.info(`${message} triggered at ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        } else {
          console.info(message);
        }
        candidate.click();
      }
    });
  };

  const ensureObserver = () => {
    if (!('MutationObserver' in window)) {
      console.warn('MutationObserver unavailable, falling back to interval polling.');
      setInterval(() => clickTargetsWithin(document), 1000);
      return;
    }

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;

          const element = node;
          clickTargetsWithin(element);

          if (element.shadowRoot) {
            clickTargetsWithin(element.shadowRoot);
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Initial check in case buttons are already present
    clickTargetsWithin(document);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureObserver, { once: true });
  } else {
    ensureObserver();
  }
})();
