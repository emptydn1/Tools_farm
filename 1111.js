import fs from 'fs-extra';
import path from 'path';
import axios from 'axios';
import CDP from 'chrome-remote-interface';
import clipboardy from 'clipboardy';

import { runChrome } from './core/runChrome.mjs';

import { processTasks, processTasks2 } from './utils/constant.js';
import { waitForInput, sleep, writeTimeToFile } from './utils/utils.js';
import { resetAll } from './utils/mouseSync.js';

import { MouseSyncController, get_start_click, set_start_click, get_click_fish } from './utils/mouseSync.js';
// import { findMatchingRegions, monitorFPSAndCapture } from './utils/opencvNodejs.js';


// Hàm click chuột tại một điểm
async function clickPoint(tab, x, y, delay = 50) {
    try {
        await sleep(delay);
        await tab.Input.dispatchMouseEvent({ type: 'mouseMoved', x, y });
        await tab.Input.dispatchMouseEvent({ type: 'mousePressed', x, y, button: 'left' });
        await tab.Input.dispatchMouseEvent({ type: 'mouseReleased', x, y, button: 'left' });
    } catch (error) {
    }
}



const MainBrowser = async ({ userProfileIndex, proxy, positionX, positionY, index }) => {
    try {
        let { chrome, cursor, cursorSession, client, cursorActionClient, sessionIframe, cursorActionIframe, iframes, workers, mouseControler } = await runChrome({
            userProfileIndex,
            proxy,
            args: [
                `--window-position=${positionX},${positionY}`,
                '--window-size=400,780',
                `--force-device-scale-factor=${scale}`,
            ],
            // url: "chrome-extension://mcohilncbfahbmgdjkbpemcciiolgcge/popup.html#/initialize",
            // accessIframe: false,
            // closeTabs: false,
            // okx: true,
        });

        // const response = await axios.get(`http://localhost:${chrome.port}/json`);
        // const tabs = response.data;

        // const port = chrome.port;


        // const validUrls = [
        //     'https://www.okx.com/web3/extension/welcome',
        //     'https://web3.okx.com/extension/welcome',
        //     'https://web3.okx.com/'
        // ];
        // for (const tab of tabs) {
        //     if (tab.url === 'https://www.google.com/') {
        //         const tabPopup = await CDP({ target: tab?.webSocketDebuggerUrl, port });
        //         await tabPopup.Target.closeTarget({ targetId: tab?.id });
        //     }
        //     if (validUrls.includes(tab.url)) {
        //         const tabPopup = await CDP({ target: tab?.webSocketDebuggerUrl, port });
        //         await tabPopup.Target.closeTarget({ targetId: tab?.id });
        //     }
        // }



        await waitForInput();
        await client.close();
        await chrome.kill();
    } catch (error) {
        console.log(error);
        console.error("Error:", error.message);
        // await waitForInput();
    }
}

// ^(.*)\n\1$





let scale = 0.5;
// scale = 1;

let STTWallet = 13;
let walletAccount = `Account 06`;


(async () => {
    await processTasks(MainBrowser, {
        totalElements: 1,
        stop: 0,
        numTasksPerRun: 1,
        columns: 8,
        delayDuration: 500,
        xStep: 480,
        yStep: 700,
        callback: async () => {
            resetAll();
        },
    })
})();

