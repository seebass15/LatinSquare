// ads.js - Monetization & Rewarded Ad Handling
const UNDOS_PER_AD = 3;
const TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917'; // Google's test ad

let adBusy = false;
let adsReady = false;

function showAdModal() {
    document.getElementById('adModal').style.display = 'flex';
}

function closeAdModal() {
    document.getElementById('adModal').style.display = 'none';
}

function grantAdReward() {
    playerState.undos += UNDOS_PER_AD;
    savePlayerState();
}

// Runs when the player taps "Watch Ad"
function completeAdReward() {
    if (window.Capacitor && window.Capacitor.getPlatform() === 'android') {
        showRewardedVideo();
    } else {
        closeAdModal();
        grantAdReward(); // web test version has no real ad
    }
}

async function showRewardedVideo() {
    if (adBusy) return;
    adBusy = true;

    const AdMob = window.Capacitor.Plugins.AdMob;

    try {
        if (!adsReady) {
            await AdMob.initialize();
            await AdMob.addListener('onRewardedVideoAdReward', grantAdReward);
            await AdMob.addListener('onRewardedVideoAdDismissed', function () { adBusy = false; });
            await AdMob.addListener('onRewardedVideoAdFailedToShow', function () { adBusy = false; });
            await AdMob.addListener('onRewardedVideoAdShowed', closeAdModal);
            adsReady = true;
        }

        await AdMob.prepareRewardVideoAd({ adId: TEST_REWARDED_ID });
        await AdMob.showRewardVideoAd();
    } catch (error) {
        console.log('Rewarded ad failed', error);
        adBusy = false;
        alert('Ad error: ' + (error.message || JSON.stringify(error)));
    }
}
