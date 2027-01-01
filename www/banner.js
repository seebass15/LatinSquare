const TEST_BANNER_ID = 'ca-app-pub-3940256099942544/9214589741'; // Google's test banner

function makeRoomForBanner(height) {
    document.body.style.boxSizing = 'border-box';
    document.body.style.paddingBottom = height + 'px';
}

async function setupBanner() {
    if (!window.Capacitor || window.Capacitor.getPlatform() !== 'android') return;

    const AdMob = window.Capacitor.Plugins.AdMob;
    const onGamePage = window.location.pathname.endsWith('latinSquare.html');

    try {
        await AdMob.initialize();

        if (!onGamePage) {
            await AdMob.removeBanner();
            return;
        }

        makeRoomForBanner(Number(sessionStorage.getItem('bannerHeight')) || 60);

        await AdMob.addListener('bannerAdSizeChanged', function (size) {
            if (size.height > 0) {
                sessionStorage.setItem('bannerHeight', size.height);
                makeRoomForBanner(size.height);
            }
        });

        await AdMob.showBanner({
            adId: TEST_BANNER_ID,
            adSize: 'ADAPTIVE_BANNER',
            position: 'BOTTOM_CENTER'
        });
    } catch (error) {
        console.log('Banner:', error);
    }
}

setupBanner();
