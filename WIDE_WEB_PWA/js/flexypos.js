// ==========================================
// FlexyPOS — détection terminal & layout natif
// ==========================================

(function () {
    'use strict';

    const isCapacitorNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    const isAndroid = /Android/i.test(navigator.userAgent);
    const forceFlexy = /[?&]flexypos=1/i.test(window.location.search);

    function isFlexyPOSDevice() {
        if (forceFlexy) return true;
        if (isCapacitorNative) return true;
        if (!isAndroid) return false;
        const w = Math.max(window.screen.width, window.screen.height);
        const h = Math.min(window.screen.width, window.screen.height);
        return w <= 1400 && h <= 900;
    }

    function setViewportHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', vh + 'px');
    }

    function updateOrientation() {
        const landscape = window.innerWidth >= window.innerHeight;
        document.body.classList.toggle('flexypos-landscape', landscape);
        document.body.classList.toggle('flexypos-portrait', !landscape);
    }

    function applyFlexyPOS() {
        document.documentElement.classList.add('flexypos-root');
        document.body.classList.add('flexypos');

        setViewportHeight();
        updateOrientation();

        window.addEventListener('resize', function () {
            setViewportHeight();
            updateOrientation();
        });
        window.addEventListener('orientationchange', function () {
            setTimeout(function () {
                setViewportHeight();
                updateOrientation();
            }, 150);
        });

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) setViewportHeight();
        });

        console.log('FlexyPOS: mode terminal actif');
    }

    function init() {
        if (!isFlexyPOSDevice()) return;
        applyFlexyPOS();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.FlexyPOS = {
        isActive: function () { return document.body.classList.contains('flexypos'); },
        refreshLayout: function () {
            setViewportHeight();
            updateOrientation();
        }
    };
})();
