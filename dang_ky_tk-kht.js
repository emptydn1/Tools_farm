import fs from 'fs-extra';
import path from 'path';
import axios from 'axios';
import CDP from 'chrome-remote-interface';
import clipboardy from 'clipboardy';
import sharp from 'sharp';
import Tesseract from "tesseract.js";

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
            proxy: null,
            args: [
                `--window-position=${positionX},${positionY}`,
                '--window-size=400,980',
                // `--force-device-scale-factor=${scale}`,
            ],
            url: "https://id.mboxvn.com/vi/register",
            accessIframe: false,
            // closeTabs: false,
            // okx: true,
        });

        const worker = await Tesseract.createWorker("eng");
        await worker.setParameters({ tessedit_char_whitelist: "0123456789", tessedit_pageseg_mode: '7', });

        async function preprocessFromBase64(base64String) {
            // Loại bỏ phần header "data:image/jpeg;base64," nếu có
            const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '');
            const buffer = Buffer.from(base64Data, 'base64');

            const processedBuffer = await sharp(buffer)
                .resize({ width: 600 })
                .grayscale()
                .threshold(140)
                .toBuffer(); // trả về buffer thay vì ghi file, tiện khi xử lý trực tiếp trong code

            return processedBuffer;
        }

        // const data = {
        //     "v-0-0-0-0-1": "abc",
        //     "v-0-0-0-0-2": "Hoang123@",
        //     "v-0-0-0-0-3": "Hoang123@",
        //     "v-0-0-0-0-4": "0907876678",
        //     "v-0-0-0-0-5": "emgialsdsd@gmail.com",
        // };

        // const setter = Object.getOwnPropertyDescriptor(
        //     HTMLInputElement.prototype,
        //     "value"
        // ).set;

        // Object.entries(data).forEach(([id, value]) => {
        //     const input = document.getElementById(id);
        //     if (!input) {
        //         console.warn("Không tìm thấy:", id);
        //         return;
        //     }

        //     input.focus();
        //     setter.call(input, value);
        //     input.dispatchEvent(new Event("input", { bubbles: true }));
        //     input.dispatchEvent(new Event("change", { bubbles: true }));
        //     input.blur();
        // });



        for (let i = 1; i <= 20; i++) {
            for (let j = 1; j <= 20; j++) {
                await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-0-1" });
                await client.Input.insertText({ text: `${i}s0lam${j}` });
                await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-0-2" });
                await client.Input.insertText({ text: "Hoang123@" });
                await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-0-3" });
                await client.Input.insertText({ text: "Hoang123@" });
                await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-0-4" });
                await client.Input.insertText({ text: "0907876678" });
                await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-0-5" });
                await client.Input.insertText({ text: "huysdhkdf@gmail.com" });

                const { result } = await client.Runtime.evaluate({ expression: `document.querySelector('#v-0-0-0-0-0 img').src` });
                const cleanBuffer = await preprocessFromBase64(result.value);
                const { data } = await worker.recognize(cleanBuffer);

                const numbers = data.text.match(/\d+/g) || [];
                console.log("Các số tìm thấy:", numbers);


                await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-0-6" });
                await client.Input.insertText({ text: `${numbers}` });
                // await cursorActionClient.moveToSelector({ selector: "#v-0-0-0-3-7" });

                await client.Runtime.evaluate({
                    expression: `(async () => {
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const el1 = document.querySelector('#v-0-0-0-3-7');
    if (el1) el1.click();

    await delay(2000);

    const el2 = document.querySelector("#v-0-0-0-0-0 > div.flex.justify-center.gap-2.pt-2.md\\\\:flex-row.md\\\\:justify-end > button");
    if (el2) el2.click();
  })()`,
                    awaitPromise: true
                });

                const { result: checkDangKy } = await client.Runtime.evaluate({
                    expression: `document.querySelector("#__nuxt > div div.text-sm.font-medium")?.textContent == "Đăng ký thất bại"`,
                    returnByValue: true
                });

                if (checkDangKy.value) {
                    console.log("xx2xxx");
                    await waitForInput();
                } else {
                    await sleep(1000)
                }

                await client.Page.navigate({ url: "https://id.mboxvn.com/vi/register" });
                await client.Page.loadEventFired();
            }
        }

        console.log("xx2xxx");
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

