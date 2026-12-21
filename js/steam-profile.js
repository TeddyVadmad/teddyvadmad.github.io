/**
 * Steam Profile Integration
 * Fetches live Steam profile data and updates the gaming card
 */

(function () {
    'use strict';

    const STEAM_API_ENDPOINT = '/api/steam.php';
    const STEAM_CARD_SELECTOR = '.gaming-card[href*="steamcommunity"]';

    // Status text mapping
    const STATUS_MAP = {
        0: { text: 'Offline', class: 'offline' },
        1: { text: 'Online', class: 'online' },
        2: { text: 'Busy', class: 'busy' },
        3: { text: 'Away', class: 'away' },
        4: { text: 'Snooze', class: 'snooze' },
        5: { text: 'Looking to Trade', class: 'online' },
        6: { text: 'Looking to Play', class: 'online' }
    };

    async function fetchSteamProfile() {
        try {
            const response = await fetch(STEAM_API_ENDPOINT);
            const data = await response.json();

            if (data.success) {
                updateSteamCard(data);
            } else {
                console.warn('Steam API error:', data.error);
            }
        } catch (error) {
            console.warn('Could not fetch Steam profile:', error);
        }
    }

    function updateSteamCard(profile) {
        const steamCard = document.querySelector(STEAM_CARD_SELECTOR);
        if (!steamCard) return;

        // Update profile link
        steamCard.href = profile.profileurl;

        // Update display name
        const labelEl = steamCard.querySelector('.gaming-label');
        if (labelEl) {
            labelEl.innerHTML = `Steam <span class="steam-status ${STATUS_MAP[profile.personastate].class}">${STATUS_MAP[profile.personastate].text}</span>`;
        }

        // Update persona name
        const valueEl = steamCard.querySelector('.gaming-value');
        if (valueEl) {
            let displayText = profile.personaname;

            // Show current game if playing
            if (profile.gameextrainfo) {
                displayText += ` <span class="steam-playing">🎮 ${profile.gameextrainfo}</span>`;
            }

            valueEl.innerHTML = displayText;
        }

        // Update avatar in icon
        const iconEl = steamCard.querySelector('.gaming-icon');
        if (iconEl && profile.avatar) {
            iconEl.innerHTML = `<img src="${profile.avatar}" alt="Steam Avatar" class="steam-avatar">`;
        }
    }

    // Fetch profile on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fetchSteamProfile);
    } else {
        fetchSteamProfile();
    }

    // Refresh every 5 minutes
    setInterval(fetchSteamProfile, 5 * 60 * 1000);
})();
