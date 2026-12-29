// ads.js - Monetization & Rewarded Ad Handling
const UNDOS_PER_AD = 1;

// Test provider: uses the popup in latinSquare.html
const simulatedAds = {
    showRewardedAd: function () {
        document.getElementById('adModal').style.display = 'flex';
    }
};

// To change ad platforms, point this at a different provider
let adProvider = simulatedAds;

function showAdModal() {
    adProvider.showRewardedAd();
}

function closeAdModal() {
    document.getElementById('adModal').style.display = 'none';
}

// A real provider calls this when the ad is fully watched
function grantAdReward() {
    playerState.undos += UNDOS_PER_AD;
    savePlayerState();
}

// Used by the test popup's Claim button
function completeAdReward() {
    closeAdModal();
    grantAdReward();
}
