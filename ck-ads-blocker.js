/**
 * AdBlock Detection and Redirection Script
 * This script checks for ad blockers and, if detected, replaces the
 * page content with a message asking the user to disable their ad blocker.
 */
const detectedAdblock = async () => {
    // --- AdBlock Detection Checks ---

    // Check 1: Fetch common ad-serving scripts
    const outbrainErrorCheck = async () => {
        try {
            await fetch("https://widgets.outbrain.com/outbrain.js");
            return false;
        } catch (e) {
            return true;
        }
    };

    // Check 2: Fetch another ad-related domain
    const adligatureErrorCheck = async () => {
        try {
            await fetch("https://adligature.com/", { mode: "no-cors" });
            return false;
        } catch (e) {
            return true;
        }
    };

    // Check 3: Fetch a tracking script
    const quantserveErrorCheck = async () => {
        try {
            await fetch("https://secure.quantserve.com/quant.js", { mode: "no-cors" });
            return false;
        } catch (e) {
            return true;
        }
    };

    // Check 4: Fetch a CSS file from an ad network CDN
    const adligatureCssErrorCheck = async () => {
        try {
            await fetch("https://cdn.adligature.com/work.ink/prod/rules.css", { mode: "no-cors" });
            return false;
        } catch (e) {
            return true;
        }
    };

    // Check 5: Fetch another CSS file from a tracking domain
    const srvtrackErrorCheck = async () => {
        try {
            await fetch("https://srvtrck.com/assets/css/LineIcons.css", { mode: "no-cors" });
            return false;
        } catch (e) {
            return true;
        }
    };

    // Check 6: Fetch a YieldKit script
    const yieldkitCheck = async () => {
        try {
            await fetch("https://js.srvtrck.com/v1/js?api_key=40710abb89ad9e06874a667b2bc7dee7&site_id=1f10f78243674fcdba586e526cb8ef08", { mode: "no-cors" });
            return false;
        } catch (e) {
            return true;
        }
    };

    // Check 7: A simple setInterval check
    const setIntervalCheck = () => {
        return new Promise((resolve) => {
            const timeout = setTimeout(() => resolve(true), 2000);
            const interval = setInterval(() => {
                clearInterval(interval);
                clearTimeout(timeout);
                resolve(false);
            }, 100);
        });
    };

    // Check 8: Check for hidden ad elements ("bait elements")
    const idCheck = async () => {
        const bannerIds = ['AdHeader', 'AdContainer', 'AD_Top', 'homead', 'ad-lead'];
        const bannerString = bannerIds.map((bannerId) => `<div id="${bannerId}" style="position:absolute; left:-9999px; top:-9999px;">&nbsp;</div>`).join('');
        const dataContainer = document.createElement("div");
        dataContainer.innerHTML = bannerString;
        document.body.append(dataContainer);

        let adblocker = false;
        // Wait a moment for the browser to apply styles
        await new Promise(resolve => setTimeout(resolve, 50));

        bannerIds.forEach(id => {
            const elem = document.getElementById(id);
            if (!elem || elem.offsetHeight === 0 || window.getComputedStyle(elem).display === 'none') {
                adblocker = true;
            }
            elem?.remove();
        });
        return adblocker;
    };

    // --- Run all checks in parallel ---
    const results = await Promise.all([
        outbrainErrorCheck(),
        adligatureErrorCheck(),
        quantserveErrorCheck(),
        adligatureCssErrorCheck(),
        srvtrackErrorCheck(),
        setIntervalCheck(),
        yieldkitCheck(),
        idCheck()
    ]);

    // If any of the checks return true, an ad blocker is likely present.
    return results.some(result => result === true);
};

/**
 * Renders the "Disable Adblock" page by replacing the current body content.
 */
const showDisableAdblockPage = () => {
    // Clear the existing page content
    document.head.innerHTML = `
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Disable Adblock</title>
    `;
    document.body.innerHTML = '';
    document.body.style.cssText = 'font-family: Arial, sans-serif; background-color: #f9f9f9; color: #333; text-align: center; padding: 50px; margin: 0;';

    const adblockPageHTML = `
        <style>
            .container { background-color: #fff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); display: inline-block; max-width: 800px; padding: 40px; text-align: left; }
            h1 { color: #de2b2b; font-size: 24px; }
            p { font-size: 16px; line-height: 1.6; }
            .instructions { margin-top: 30px; text-align: left; }
            .browser-instructions { margin-bottom: 20px; }
            .browser-instructions h3 { border-bottom: 2px solid #eee; padding-bottom: 10px; }
            .step { margin-bottom: 10px; }
            .button { background-color: #4CAF50; border: none; border-radius: 5px; color: white; cursor: pointer; font-size: 16px; margin-top: 20px; padding: 15px 30px; text-align: center; text-decoration: none; }
            .button:hover { background-color: #45a049; }
        </style>
        <div class="container">
            <h1>Please Disable Your Ad Blocker</h1>
            <p>Our website is made possible by displaying online advertisements to our visitors. Please consider supporting us by disabling your ad blocker.</p>
            <div class="instructions">
                <div class="browser-instructions">
                    <h3>General Steps</h3>
                    <div class="step">1. Find the icon for your ad blocker extension in your browser's toolbar (usually top-right).</div>
                    <div class="step">2. Click the icon.</div>
                    <div class="step">3. Choose the option to "pause on this site," "disable for this site," or whitelist our domain.</div>
                </div>
            </div>
            <button class="button" onclick="location.reload();">I've Disabled My Ad Blocker</button>
        </div>
    `;

    // Append the new content to the body
    document.body.innerHTML = adblockPageHTML;
};


// --- Main Execution ---
// Run the detection when the script loads
detectedAdblock().then(isBlocked => {
    if (isBlocked) {
        console.log("Adblock detected. Showing disable page.");
        showDisableAdblockPage();
    } else {
        console.log("Adblock not detected.");
    }
});
