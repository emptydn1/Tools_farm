import fs from "fs";
import { spawn } from "child_process";
import sharp from "sharp";
import { sleep } from './utils/utils.js';
import { findMatchingRegionsAndroids } from './utils/opencvNodejs.js';
import readline from "readline";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});


function question(text) {
    return new Promise(resolve => {
        rl.question(text, resolve);
    });
}

async function init() {
    let input;

    // Nhập 1 lần
    while (true) {
        input = await question("Nhập: ");

        const arr = input.split("-");

        if (arr.length !== 3) {
            console.log("❌ Nhập sai! Ví dụ: 1+5-huy-1+15");
            continue;
        }

        const accountRange = arr[0].split("+");
        const name = arr[1];
        const numberRange = arr[2].split("+");

        if (
            accountRange.length !== 2 ||
            numberRange.length !== 2 ||
            isNaN(accountRange[0]) ||
            isNaN(accountRange[1]) ||
            isNaN(numberRange[0]) ||
            isNaN(numberRange[1]) ||
            !name
        ) {
            console.log("❌ Nhập sai! Ví dụ: 1+5-huy-1+15");
            continue;
        }

        const start = parseInt(accountRange[0]);
        const end = parseInt(accountRange[1]);

        const startNumber = parseInt(numberRange[0]);
        const endNumber = parseInt(numberRange[1]);

        const accounts = [];

        for (let i = start; i <= end; i++) {
            const temp = [];

            for (let j = startNumber; j <= endNumber; j++) {
                temp.push(`${i}${name}${j}`);
            }

            accounts.push(temp);
        }

        return accounts;
    }
}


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


async function input_text(host, text) {
    await runAdb(["-s", host, "shell", "input", "text", text]);
}


async function swipe(host, x1, y1, x2, y2, duration = 300) {
    await runAdb(["-s", host, "shell", "input", "swipe", String(x1), String(y1), String(x2), String(y2), String(duration)]);
    await sleep(200)
}

function generateUniqueFileName(prefix = 'file') {
    const [seconds, nanoseconds] = process.hrtime();
    const random = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${seconds}${nanoseconds}_${random}.png`;
}

// ────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────



// const ports = [16448]
// const ports = [16448, 16480, 16512, 16544, 16576, 16608, 16640, 16672, 16704, 16736, 16768, 16800, 16832, 16864, 16896, 16928]
const ports = [
    16448,
    // 16480, 16512, 16544, 16576,
    // 16608, 16640, 16672, 16704, 16736,
    // 16768, 16800, 16832, 16864, 16896,
    // 16928, 16960, 16992, 17024, 17056
]



let isPaused = false; // o = dừng, i = tiếp tục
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
        }
        if (key.ctrl && key.name === "c") {
            process.exit();
        }
    });

    console.log('Phím điều khiển: [i] Tiếp tục  [o] Tạm dừng  [k] Kill all\n');
}

async function captureAndMatch(host, link) {
    const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
    const pngBuffer = await sharp(buffer)
        .extract({ left: 350, top: 230, width: 250, height: 70 })
        .toBuffer();

    const { matchedPoints } = await findMatchingRegionsAndroids({
        buffer: pngBuffer,
        templateImages: [link],
        matchThreshold: 0.8,
    });

    const isOk = matchedPoints.some(p => p.mathImagePath === link);
    return { host, isOk };
}

////////////////////////////
////////////////////////////
////////////////////////////

const BATCH_SIZE = 8;
function chunkArray(arr, size) {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
    }
    return chunks;
}

async function waitUntilAllMatch(hosts, templatePath) {
    const done = new Set();

    while (done.size < hosts.length) {
        const remaining = hosts.filter(h => !done.has(h));
        const batches = chunkArray(remaining, BATCH_SIZE);

        for (const batch of batches) {
            const results = await Promise.all(
                batch.map(host =>
                    captureAndMatch(host, templatePath).catch(err => {
                        console.error(`Lỗi ở ${host}:`, err.message);
                        return { host, isOk: false };
                    })
                )
            );

            for (const { host, isOk } of results) {
                if (isOk) {
                    console.log(`ok - ${host}`);
                    done.add(host);
                }
            }

            if (done.size < hosts.length) {
                await new Promise(r => setTimeout(r, 500));
            }
        }
    }
}





import { spawnSync } from 'child_process';

const ADB = 'adb';                      // nếu adb không nằm trong PATH: 'C:\\...\\platform-tools\\adb.exe'
const PKG = 'com.example.adbproxy';
const DEFAULT_TYPE = 'socks5';          // loại khi chuỗi không có http:// hoặc socks5://
const OPT = { encoding: 'utf8', windowsHide: true, timeout: 30000 };

// Tách logic parse 1 dòng proxy ra riêng để dùng chung cho cả 2 hàm
function parseProxyLine(raw) {
    let s = raw.trim();
    let type = DEFAULT_TYPE;
    let ipport = '';
    let userpass = '';

    if (s === '' || s.toLowerCase() === 'null') {
        return { type, ipport, userpass }; // coi như tắt proxy
    }

    const scheme = s.match(/^(\w+):\/\/(.*)$/);
    if (scheme) {
        type = scheme[1].toLowerCase().startsWith('socks') ? 'socks5' : 'http';
        s = scheme[2].trim();
    }

    const a = s.match(/^(\d{1,3}(?:\.\d{1,3}){3}:\d{1,5})@([^:]+:.+)$/);   // ip:port@user:pass
    const b = s.match(/^([^:]+:.+)@(\d{1,3}(?:\.\d{1,3}){3}:\d{1,5})$/);   // user:pass@ip:port

    if (a) { ipport = a[1]; userpass = a[2]; }
    else if (b) { ipport = b[2]; userpass = b[1]; }
    else return null; // sai định dạng

    return { type, ipport, userpass };
}

/**
 * Chạy proxy trực tiếp từ 1 chuỗi (string), áp dụng cho tất cả các cổng (ports) truyền vào.
 * @param {string} proxyString  vd: "socks5://23.26.71.145:5628@gxuxruss:6p28orm6po7i"
 * @param {number[]} ports      danh sách cổng emulator, vd: [5555, 5557]
 */
export function runProxy(proxyString, ports) {
    const parsed = parseProxyLine(proxyString);
    if (parsed === null) {
        throw new Error(`Chuỗi proxy sai định dạng: ${proxyString}`);
    }
    const { type, ipport, userpass } = parsed;

    for (let i = 0; i < ports.length; i++) {
        const serial = `127.0.0.1:${ports[i]}`;
        const tag = `[${i + 1}] ${serial}`;

        spawnSync(ADB, ['connect', serial], OPT);
        let r;
        if (ipport === '') {                  // null: tắt proxy nếu đang chạy
            r = spawnSync(ADB, ['-s', serial, 'shell', 'am', 'force-stop', PKG], OPT);
        } else {
            spawnSync(ADB, ['-s', serial, 'shell', 'appops', 'set', PKG, 'ACTIVATE_VPN', 'allow'], OPT);
            spawnSync(ADB, ['-s', serial, 'shell', 'am', 'force-stop', PKG], OPT);
            const value = `${ipport}@${userpass}`.replace(/'/g, `'"'"'`);   // an toàn khi mật khẩu có dấu '
            r = spawnSync(ADB, ['-s', serial, 'shell', `am start -n ${PKG}/.MainActivity --es type ${type} --es proxy '${value}'`], OPT);
        }

        const out = r.error ? r.error.message : `${r.stdout}${r.stderr}`.trim();
        if (r.error || r.status !== 0 || /Error|Exception/.test(out)) {
            console.log(`${tag}: lỗi - ${out.split('\n').pop() || 'không có phản hồi'}`);
        } else if (ipport === '') {
            console.log(`${tag}: không chạy proxy (chuỗi null/trống)`);
        } else {
            console.log(`${tag}: đã bật ${type} ${ipport}`);
        }
    }
}

(async () => {
    try {
        await connectAll();
        const accounts = await init()
        setupKeyboard();

        let pathMatch = "C:\\Users\\huy\\Desktop\\Tools_farm\\z-match-img\\z-tai_khoan\\dang_ky"

        let proxies = [
            "socks5://160.187.227.74:8673@bZ8tmpy3VwZ:7GzOru6R",
            "socks5://160.187.2.198:4370@vNBuUKsb:dkYWcaBl7qkP",
            "socks5://160.30.193.137:2412@9cQVyHKBg:DbQRUt51W",
            "socks5://103.77.215.247:9670@9xCl9z7H:KVaxwuH8eS1k",
            "socks5://103.77.215.54:3559@7z1MVYQjfOg:gxtceBKkVeG2",
            "socks5://160.187.2.160:3695@kacFcdFGX:wCivr44bOiv",
            "socks5://157.66.253.108:19812@cOHCHe:iZVBPG",
            "socks5://160.22.173.0:10102@cOHCHe:iZVBPG",
            "socks5://160.30.190.123:20624@cOHCHe:iZVBPG",
            "socks5://203.175.96.158:23857@cOHCHe:iZVBPG",
            "socks5://203.175.96.173:25164@cOHCHe:iZVBPG",
            "socks5://45.38.107.97:6014@gxuxruss:6p28orm6po7i",
            "socks5://38.154.185.97:6370@gxuxruss:6p28orm6po7i",
            "socks5://198.46.161.42:5092@gxuxruss:6p28orm6po7i",
            "socks5://64.137.10.153:5803@gxuxruss:6p28orm6po7i",
            "socks5://104.164.49.38:7693@gxuxruss:6p28orm6po7i",
            "socks5://23.26.71.145:5628@gxuxruss:6p28orm6po7i",
            "socks5://104.239.107.47:5699@gxuxruss:6p28orm6po7i",
            "socks5://23.229.19.94:8689@gxuxruss:6p28orm6po7i",
            "socks5://2.57.20.2:6983@gxuxruss:6p28orm6po7i",
            "socks5://198.154.89.151:6242@gxuxruss:6p28orm6po7i",
        ]

        // let countProxy = 0;
        // runProxy(proxies[countProxy], [16448]);


        const hosts = ports.map(port => `127.0.0.1:${port}`);
        let count = 0;
        while (!isKilled) {
            while (isPaused && !isKilled) {
                await sleep(300);
            }

            if (isKilled) break;

            await Promise.all(hosts.map(host => tap(host, 500, 105))); // click input
            await sleep(800)
            await Promise.all(hosts.map((host, index) => input_text(host, accounts[count][index])));
            count++
            await sleep(500)
            await Promise.all(hosts.map(host => tap(host, 760, 215))); // click ở ngoài để tắt forrm thành công
            await sleep(500)
            await Promise.all(hosts.map(host => tap(host, 760, 215))); // click ở ngoài để tắt forrm thành công
            await sleep(800)
            await Promise.all(hosts.map(host => tap(host, 660, 460))); // đồng ý tạo

            // B1
            await waitUntilAllMatch(hosts, `${pathMatch}\\b1.png`);
            await Promise.all(hosts.map(host => tap(host, 760, 215))); // click ở ngoài để tắt forrm thành công
            await sleep(500)
            await Promise.all(hosts.map(host => tap(host, 760, 215))); // click ở ngoài để tắt forrm thành công
            await sleep(500)
            await Promise.all(hosts.map(host => tap(host, 760, 215))); // click ở ngoài để tắt forrm thành công
            await sleep(500)
            console.log("done");
        }

        console.log("Tất cả đã dừng!");
        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
})();