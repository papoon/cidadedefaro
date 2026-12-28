// alerts.js - Non-intrusive Local Alerts System
// Sistema de alertas locais não intrusivos para informações importantes

(function() {
    'use strict';

    // Configuration
    const STORAGE_KEY = 'guiafaro-dismissed-alerts';

    // Alert types and their icons
    // Values are sprite ids from src/partials/icons.html
    const ALERT_TYPES = {
        info: 'i-info',
        warning: 'i-alert',
        event: 'i-calendar',
        success: 'i-check',
        important: 'i-siren'
    };

    // Only these interrupt a screen reader (role="alert"). The others are read
    // when it is quiet (role="status"), like the container (aria-live="polite").
    const URGENT_TYPES = new Set(['warning', 'important']);

    // Translated text, or the Portuguese fallback while the language file is loading.
    // The data-i18n attributes kept on the elements cover the other order: i18n.js
    // translates whatever is already in the page when the file arrives.
    function tr(key, fallback) {
        return window.i18n?.t?.(key) || fallback;
    }

    // Store for active alerts
    let alertsContainer = null;
    let dismissedAlerts = new Set();
    let activeAlerts = new Map();

    /**
     * Initialize the alerts system
     */
    function init() {
        // Create alerts container
        createAlertsContainer();
        
        // Load dismissed alerts from localStorage
        loadDismissedAlerts();
        
        // Expose global API
        window.localAlerts = {
            show: showAlert,
            dismiss: dismissAlert,
            dismissAll: dismissAllAlerts,
            clearDismissed: clearDismissedAlerts
        };

        // Listen for custom events to show alerts
        document.addEventListener('showLocalAlert', function(e) {
            if (e.detail) {
                showAlert(e.detail);
            }
        });

        console.log('✨ Local alerts system initialized');
    }

    /**
     * Create the alerts container element
     */
    function createAlertsContainer() {
        if (document.getElementById('alerts-container')) {
            alertsContainer = document.getElementById('alerts-container');
            return;
        }

        alertsContainer = document.createElement('div');
        alertsContainer.id = 'alerts-container';
        alertsContainer.setAttribute('role', 'region');
        alertsContainer.setAttribute('aria-label', tr('alerts.region_label', 'Alertas informativos'));
        alertsContainer.setAttribute('data-i18n', 'alerts.region_label');
        alertsContainer.setAttribute('data-i18n-attr', 'aria-label');
        alertsContainer.setAttribute('aria-live', 'polite');

        // After the skip link (src/partials/header.html), which must stay the first
        // thing Tab reaches; the alerts are fixed at the top, so this is only DOM order.
        const skipLink = document.querySelector('.skip-link');
        if (skipLink) skipLink.after(alertsContainer);
        else document.body.prepend(alertsContainer);
    }

    /**
     * Show an alert
     * @param {Object} options - Alert options
     * @param {string} options.id - Unique alert ID
     * @param {string} options.type - Alert type (info, warning, event, success, important)
     * @param {string} options.title - Alert title
     * @param {string} options.message - Alert message (rendered as plain text, HTML is not parsed)
     * @param {boolean} options.dismissible - Whether alert can be dismissed (default: true)
     * @param {boolean} options.persistent - If false, remembers dismissal across sessions (default: false)
     * @param {number} options.autoDismiss - Auto-dismiss after milliseconds (optional)
     */
    function showAlert(options) {
        // Validate required options
        if (!options || !options.id) {
            console.error('Alert ID is required');
            return;
        }

        // Check if alert was already dismissed (and is persistent)
        if (!options.persistent && dismissedAlerts.has(options.id)) {
            return;
        }

        // Check if alert is already shown
        if (activeAlerts.has(options.id)) {
            return;
        }

        // Default values
        const type = options.type || 'info';
        const title = options.title || '';
        const message = options.message || '';
        const dismissible = options.dismissible !== false;
        const icon = ALERT_TYPES[type] || ALERT_TYPES.info;

        // Create alert element
        const alertElement = document.createElement('div');
        alertElement.className = `local-alert alert-${type}`;
        alertElement.setAttribute('role', URGENT_TYPES.has(type) ? 'alert' : 'status');
        alertElement.setAttribute('data-alert-id', options.id);
        
        // Build alert content via DOM APIs so title/message are always
        // treated as plain text, never parsed as HTML (avoids XSS from
        // alert content that may originate outside this codebase).
        const iconSpan = document.createElement('span');
        iconSpan.className = 'alert-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        const svgNS = 'http://www.w3.org/2000/svg';
        const iconSvg = document.createElementNS(svgNS, 'svg');
        iconSvg.setAttribute('class', 'icon');
        const iconUse = document.createElementNS(svgNS, 'use');
        iconUse.setAttribute('href', '#' + icon);
        iconSvg.appendChild(iconUse);
        iconSpan.appendChild(iconSvg);
        alertElement.appendChild(iconSpan);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'alert-content';

        if (title) {
            const titleDiv = document.createElement('div');
            titleDiv.className = 'alert-title';
            titleDiv.textContent = title;
            contentDiv.appendChild(titleDiv);
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = 'alert-message';
        messageDiv.textContent = message;
        contentDiv.appendChild(messageDiv);

        alertElement.appendChild(contentDiv);

        if (dismissible) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'alert-close';
            const closeLabel = tr('alerts.close_button', 'Fechar alerta');
            closeBtn.setAttribute('aria-label', closeLabel);
            closeBtn.setAttribute('title', closeLabel);
            closeBtn.setAttribute('data-i18n', 'alerts.close_button');
            closeBtn.setAttribute('data-i18n-attr', 'aria-label,title');
            closeBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg>';
            closeBtn.addEventListener('click', function() {
                dismissAlert(options.id, !options.persistent);
            });
            alertElement.appendChild(closeBtn);
        }

        // Add to container
        alertsContainer.appendChild(alertElement);
        activeAlerts.set(options.id, alertElement);

        // Auto-dismiss if configured
        if (options.autoDismiss && options.autoDismiss > 0) {
            setTimeout(() => {
                dismissAlert(options.id, !options.persistent);
            }, options.autoDismiss);
        }
    }

    /**
     * Dismiss an alert
     * @param {string} alertId - Alert ID to dismiss
     * @param {boolean} remember - Remember dismissal for future sessions
     */
    function dismissAlert(alertId, remember = false) {
        const alertElement = activeAlerts.get(alertId);
        if (!alertElement) return;

        // Add closing animation
        alertElement.classList.add('closing');

        // Remove after animation
        setTimeout(() => {
            if (alertElement.parentNode) {
                alertElement.parentNode.removeChild(alertElement);
            }
            activeAlerts.delete(alertId);
        }, 300);

        // Remember dismissal if requested
        if (remember) {
            dismissedAlerts.add(alertId);
            saveDismissedAlerts();
        }
    }

    /**
     * Dismiss all active alerts
     */
    function dismissAllAlerts() {
        const alertIds = Array.from(activeAlerts.keys());
        alertIds.forEach(id => dismissAlert(id, false));
    }

    /**
     * Clear dismissed alerts history
     */
    function clearDismissedAlerts() {
        dismissedAlerts.clear();
        localStorage.removeItem(STORAGE_KEY);
    }

    /**
     * Load dismissed alerts from localStorage
     */
    function loadDismissedAlerts() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                dismissedAlerts = new Set(parsed);
            }
        } catch (error) {
            console.error('Error loading dismissed alerts:', error);
        }
    }

    /**
     * Save dismissed alerts to localStorage
     */
    function saveDismissedAlerts() {
        try {
            const array = Array.from(dismissedAlerts);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(array));
        } catch (error) {
            console.error('Error saving dismissed alerts:', error);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
