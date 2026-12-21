/**
 * Simple SPA Router for Seamless Transitions
 * Intercepts internal links and swaps content without reload
 * Preserves Three.js background context
 */

document.addEventListener('DOMContentLoaded', () => {
    // Handle navigation clicks
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;

        // Ignore if valid external link or special protocol
        const href = link.getAttribute('href');
        if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;

        // Check if internal
        const url = new URL(link.href);
        if (url.origin !== window.location.origin) return;

        // Ignore same page anchors (let browser handle smooth scroll)
        if (url.pathname === window.location.pathname && url.hash) return;

        // Intercept
        e.preventDefault();
        navigateTo(href);
    });

    // Handle back/forward buttons
    window.addEventListener('popstate', () => {
        navigateTo(window.location.pathname + window.location.hash, false);
    });
});

async function navigateTo(url, pushState = true) {
    // Add exit animation
    const content = document.getElementById('page-content');
    if (!content) {
        window.location.href = url; // Fallback if no wrapper
        return;
    }

    content.classList.add('page-exit');

    try {
        // Fetch new page
        // Clean URL for fetch (remove hash)
        const fetchUrl = url.split('#')[0];

        const response = await fetch(fetchUrl);
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newContent = doc.getElementById('page-content');

        if (!newContent) {
            window.location.href = url;
            return;
        }

        // Wait for exit animation
        await new Promise(r => setTimeout(r, 400));

        // Swap content
        content.innerHTML = newContent.innerHTML;
        document.title = doc.title;

        if (pushState) {
            history.pushState(null, '', url);
        }

        // Re-initialize scripts
        if (window.initPageComponents) {
            window.initPageComponents();
        }
        // Re-init beat sequencer if on music page
        if (window.initSequencer) {
            window.initSequencer();
        }

        // Handle Hash Scroll or Top Scroll
        const hash = url.split('#')[1];
        if (hash) {
            const el = document.getElementById(hash);
            if (el) el.scrollIntoView();
        } else {
            window.scrollTo(0, 0);
        }

        // Enter animation
        content.classList.remove('page-exit');
        content.classList.add('page-enter');

        // Trigger reflow
        void content.offsetWidth;

        content.classList.remove('page-enter');

        // Update active nav link
        updateActiveLink(url);

    } catch (err) {
        console.error('Navigation failed:', err);
        window.location.href = url;
    }
}

function updateActiveLink(url) {
    // Simple check to update active state if needed
    // Can be expanded
}
