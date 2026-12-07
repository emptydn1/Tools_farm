import fs from "fs";
import { spawn } from "child_process";
import sharp from "sharp";
import { sleep } from './utils/utils.js';
import { findMatchingRegionsAndroids } from './utils/opencvNodejs.js';
import readline from "readline";
// import Tesseract from "tesseract.js";


function runAdb(args) {
    return new Promise((resolve, reject) => {
        const proc = spawn("adb", args);
        const stdout = [];
        const stderr = [];

        proc.stdout.on("data", d => stdout.push(d));
        proc.stderr.on("data", d => stderr.push(d));

        proc.on("close", code => {
            if (code !== 0) {
                reject(Buffer.concat(stderr).toString());
                return;
            }
            resolve(Buffer.concat(stdout));
        });
    });
}

async function connectAll() {
    for (const port of ports) {
        const host = `127.0.0.1:${port}`;
        try {
            const result = await runAdb(["connect", host]);
            console.log(`[${host}] Connected:`, result.toString().trim());
        } catch (err) {
            console.error(`[${host}] Failed:`, err.toString().trim());
        }
    }
    console.log("Done.");
}

async function tap(host, x, y) {
    await runAdb(["-s", host, "shell", "input", "tap", String(x), String(y)]);
}

function generateUniqueFileName(prefix = 'file') {
    const [seconds, nanoseconds] = process.hrtime();
    const random = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${seconds}${nanoseconds}_${random}.png`;
}

const actions = {
    1: (host) => tap(host, 190, 295),
    2: (host) => tap(host, 190, 345),
    3: (host) => tap(host, 190, 385),
    4: (host) => tap(host, 190, 430),
};

// ────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────


const data = JSON.parse(fs.readFileSync("C:\\Users\\huy\\Desktop\\Tools_farm\\z-utils_hoa-dang_bst_vv\\answer_Tesseract.json", "utf8"));
// const ports = [16448, 16480, 16512, 16544, 16576, 16608, 16640, 16672, 16704, 16736, 16768, 16800, 16832];
// const ports = [16448, 16480, 16512, 16544, 16576, 16608, 16640, 16672, 16704, 16736, 16768, 16800, 16832, 16864, 16896, 16928];
const ports = [
    16448,
    16480, 16512, 16544, 16576,
    16608, 16640, 16672, 16704, 16736,
    16768, 16800, 16832, 16864, 16896,
    16928, 16960, 16992, 17024, 17056
]



let isPaused = true; // o = dừng, i = tiếp tục
let isKilled = false; // k = kill all

function setupKeyboard() {
    readline.emitKeypressEvents(process.stdin);
    if (process.stdin.isTTY) process.stdin.setRawMode(true);

    process.stdin.on('keypress', (str, key) => {
        if (key.name === 'i') {
            isPaused = false;
            console.log('\n[CONTROL] ▶ Tiếp tục chạy');
        } else if (key.name === 'o') {
            isPaused = true;
            console.log('\n[CONTROL] ⏸ Tạm dừng');
        } else if (key.name === 'k') {
            isKilled = true;
            isPaused = false; // bỏ pause để các vòng while thoát được
            console.log('\n[CONTROL] ✖ Kill all - đang dừng...');
        } else if (key.ctrl && key.name === "c") {
            process.exit();
        }
    });

    console.log('Phím điều khiển: [i] Tiếp tục  [o] Tạm dừng  [k] Kill all\n');
}


(async () => {
    try {
        // await runAdb(["disconnect"]);
        setupKeyboard();
        await connectAll();
        let pathMatch = "C:\\Users\\huy\\Desktop\\Tools_farm\\z-match-img\\z-hoa_dang"

        // const worker = await Tesseract.createWorker("vie");
        // await worker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.SINGLE_LINE });

        const workerPromises = [];

        for (const [index, port] of ports.entries()) {
            await sleep(500);

            const p = (async () => {
                const host = `127.0.0.1:${port}`;
                let exclude = [];

                while (!isKilled) {
                    while (isPaused && !isKilled) {
                        await sleep(300);
                    }

                    if (isKilled) break;

                    try {
                        const pngBuffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                        const base = sharp(pngBuffer);
                        const metadata = await base.metadata();

                        const hoa_dang_buffer = await base.clone()
                            .extract({
                                left: 250,
                                top: 110,
                                width: metadata.width - 250,
                                height: metadata.height - 110,
                            })
                            .toBuffer();

                        const { matchedPoints: click_hoa_dang } = await findMatchingRegionsAndroids({
                            buffer: hoa_dang_buffer,
                            templateImages: [`${pathMatch}\\hop.png`].filter(item => !exclude.includes(item)),
                            matchThreshold: 0.8,
                        });

                        if (click_hoa_dang.length > 0) {
                            const seen = new Set();
                            let matchedFilter = click_hoa_dang.filter(point => !seen.has(point.mathImagePath) && seen.add(point.mathImagePath));

                            for (const { x, y, mathImagePath } of matchedFilter) {
                                await tap(host, x + 250, y + 110);
                            }
                            await sleep(3500);
                        } else {
                            const random = Math.floor(Math.random() * 2) + 1;

                            if (random === 2) {
                                const positions = [
                                    [480, 150], // up
                                    [480, 395], // down
                                    [350, 260], // left
                                    [650, 260], // right
                                ];

                                const [x, y] = positions[Math.floor(Math.random() * positions.length)];
                                await tap(host, x, y);
                                exclude = [];
                            }
                        }


                        await tap(host, 60, 385);
                        await sleep(300)
                    } catch (e) {
                        console.error(`[${host}] Error:`, e.toString());
                    }
                }

                console.log(`[${host}] Stopped`);
            })();
            workerPromises.push(p);
        }

        while (!isKilled) {
            await sleep(500);
        }

        await Promise.all(workerPromises);
        // await worker.terminate();

        console.log("Tất cả đã dừng!");
        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
})();