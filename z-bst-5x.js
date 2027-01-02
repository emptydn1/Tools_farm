import fs from "fs";
import { spawn } from "child_process";
import sharp from "sharp";
import { sleep } from './utils/utils.js';
import { findMatchingRegionsAndroids } from './utils/opencvNodejs.js';
import readline from "readline";
// import Tesseract from "tesseract.js";
// import { distance } from "fastest-levenshtein";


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

async function swipe(host, x1, y1, x2, y2, duration = 300) {
    try {
        await runAdb(["-s", host, "shell", "input", "swipe", String(x1), String(y1), String(x2), String(y2), String(duration)]);
        await sleep(200)
    } catch (error) {

    }
}

async function input_text(host, text) {
    await runAdb(["-s", host, "shell", "input", "text", text]);
}

// ────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────


// const ports = [16448]
// const ports = [16448, 16480, 16512, 16544, 16576, 16608, 16640, 16672, 16704, 16736, 16768, 16800, 16832, 16864, 16896, 16928]
const ports = [
    16448,
    16480, 16512, 16544, 16576,
    16608, 16640, 16672, 16704, 16736,
    16768, 16800, 16832, 16864, 16896,
    16928, 16960, 16992, 17024, 17056
]






let isPaused = false; // o = dừng, i = tiếp tục
let isKilled = false; // k = kill all
let chayAutoToDoi = false;

function setupKeyboard() {
    readline.emitKeypressEvents(process.stdin);
    if (process.stdin.isTTY) process.stdin.setRawMode(true);

    process.stdin.on('keypress', (str, key) => {
        // if (key.name === 'i') {
        //     isPaused = false;
        //     console.log('\n[CONTROL] ▶ Tiếp tục chạy');
        // } else if (key.name === 'o') {
        //     isPaused = true;
        //     console.log('\n[CONTROL] ⏸ Tạm dừng');
        // } else
        if (key.name === 'k') {
            chayAutoToDoi = !chayAutoToDoi;
            console.log(chayAutoToDoi ? "BẬT auto pt" : "TẮT auto pt");

            // isKilled = true;
            // isPaused = false; // bỏ pause để các vòng while thoát được
            // console.log('\n[CONTROL] ✖ Kill all - đang dừng...');
        }
        if (key.ctrl && key.name === "c") {
            process.exit();
        }
    });

    console.log('Phím điều khiển: [i] Tiếp tục  [o] Tạm dừng  [k] Kill all\n');
}

const data = [
    // Group: abdd
    { pos: "22 7", name: "hoang tram", group: "abdd" },
    { pos: "31 14", name: "vo quang", group: "abdd" },
    { pos: "39 27", name: "phan my44", group: "abdd" },
    { pos: "57 5", name: "lam tai", group: "abdd" },
    { pos: "68 16", name: "nong tu", group: "abdd" },

    // Group: ddtt
    { pos: "19 18", name: "nong nhu", group: "ddtt" },
    { pos: "21 27", name: "che linh4", group: "ddtt" },
    { pos: "35 18", name: "phan trang", group: "ddtt" },
    { pos: "39 1", name: "trinh dao", group: "ddtt" },
    { pos: "55 11", name: "vo minh", group: "ddtt" },

    // Group: ttd
    { pos: "15 34", name: "phan long11", group: "ttd" },
    { pos: "23 5", name: "duong hoang", group: "ttd" },
    { pos: "28 19", name: "bui sam5", group: "ttd" },
    { pos: "54 45", name: "tham diep", group: "ttd" },
    { pos: "56 18", name: "phan hieu", group: "ttd" },

    // Group: ttt1
    { pos: "11 31", name: "le dang", group: "ttt1" },
    { pos: "41 4", name: "che hong22", group: "ttt1" },
    { pos: "45 25", name: "na linh", group: "ttt1" },
    { pos: "62 36", name: "doan vinh", group: "ttt1" },
    { pos: "66 20", name: "lai tu23", group: "ttt1" }
];



async function captureAndMatch({ deviceId, region, templateImages, matchThreshold = 0.95 }) {
    const buffer = await runAdb(["-s", deviceId, "exec-out", "screencap", "-p"]);
    const pngBuffer = await sharp(buffer)
        .extract(region)
        .toBuffer();

    // fs.writeFileSync("xxxxxxxx.png", pngBuffer)
    const { matchedPoints } = await findMatchingRegionsAndroids({
        buffer: pngBuffer,
        templateImages,
        matchThreshold,
    });

    return matchedPoints;
}


let nhan_tra_nv_bst = async (host) => {
    await sleep(1000);
    await tap(host, 175, 185)  // to doi
    await sleep(500);
    await tap(host, 175, 185)  // to doi
    await sleep(500);
    await tap(host, 184, 111)  // huy? hien thong tin chu pt
    await sleep(500);
    await tap(host, 400, 440)  // roi doi
    await sleep(500);
    await tap(host, 820, 270)  // nc npc
    await sleep(100);
    await tap(host, 820, 270)  // nc npc
    await sleep(100);
    await tap(host, 820, 270)  // nc npc
    await sleep(100);
    await tap(host, 820, 270)  // nc npc
    await sleep(100);
    await tap(host, 820, 270)  // nc npc
    await sleep(1000);
    await tap(host, 180, 295)  // click tham gia nv
    await sleep(1000);
    await tap(host, 640, 461)
    await sleep(200);
    await tap(host, 640, 461)
    await sleep(200);
    await tap(host, 640, 461)
    await sleep(200);
    await tap(host, 640, 461)
    await sleep(200);
    await tap(host, 640, 461)

    await sleep(200);
    await tap(host, 390, 470)
    await sleep(200)
    await tap(host, 390, 470)
    await sleep(200)

    await tap(host, 640, 461)
}


let logout = async (host) => {
    await sleep(500)
    await tap(host, 30, 385);   // click ra ngoai goc 8h
    await sleep(800)
    await tap(host, 30, 385);   // click ra ngoai goc 8h
    await sleep(800)
    await tap(host, 946, 257)
    await sleep(800);
    await tap(host, 946, 337)
    await sleep(800);
    await tap(host, 153, 115)
    await sleep(500);
    await tap(host, 800, 250)
    await sleep(500);
}

async function waitUntilMatch({ deviceId, region, templateImages, matchThreshold = 0.8, interval = 300, onEachLoop = null }) {
    while (true) {
        if (typeof onEachLoop === 'function') {
            await onEachLoop();
        }

        const result = await captureAndMatch({ deviceId, region, templateImages, matchThreshold });

        if (result.length > 0) {
            await sleep(500);
            return result;
        }

        await sleep(interval)
    }
}



async function runToDoiUntilCheck({ host, TARGET_IMAGE, todoiList, checkGameStartPath }) {
    let done = false; // true nếu check_to_doi thành công (match b4)

    // chờ login hoặc đã lên trên map đánh bst
    await waitUntilMatch({
        deviceId: host,
        region: { left: 150, top: 50, width: 180, height: 50 },
        templateImages: [`${checkGameStartPath}\\luyen-cong.png`],
        matchThreshold: 0.8,
    });

    while (!done) {
        await tap(host, 175, 185)  // to doi
        await sleep(500);
        await tap(host, 175, 185)  // to doi
        await sleep(500);
        await tap(host, 140, 260)  // doi xung quanh
        await sleep(1000);

        let matchedPoints = await captureAndMatch({
            deviceId: host,
            region: { left: 220, top: 80, width: 120, height: 380 },
            templateImages: todoiList,
        });
        let target = matchedPoints.find(p => p.mathImagePath === TARGET_IMAGE);

        if (!target) {
            await swipe(host, 475, 365, 475, 155, 750);
            await sleep(3000);
            matchedPoints = await captureAndMatch({
                deviceId: host,
                region: { left: 220, top: 80, width: 120, height: 380 },
                templateImages: todoiList,
            });
            target = matchedPoints.find(p => p.mathImagePath === TARGET_IMAGE);
        }

        if (target) {
            // console.log(target.x + 540 + 220, target.y + 85);
            await tap(host, target.x + 540 + 220, target.y + 85);
            await sleep(500)
            await tap(host, 30, 385);   // click ra ngoai goc 8h
            await sleep(500)
            await tap(host, 30, 385);   // click ra ngoai goc 8h
        }

        // // lần 2
        // if (!target) {
        //     await sleep(500);
        //     await swipe(host, 475, 365, 475, 155, 750);
        //     await sleep(3000);
        //     matchedPoints = await captureAndMatch({
        //         deviceId: host,
        //         region: { left: 220, top: 80, width: 120, height: 380 },
        //         templateImages: todoiList,
        //     });
        //     target = matchedPoints.find(p => p.mathImagePath === TARGET_IMAGE);

        //     if (target) {
        //         // console.log(target.x + 540 + 220, target.y + 85);
        //         await tap(host, target.x + 540 + 220, target.y + 85);
        //         await sleep(500)
        //         await tap(host, 30, 385);   // click ra ngoai goc 8h
        //         await sleep(500)
        //         await tap(host, 30, 385);   // click ra ngoai goc 8h
        //     }
        // }


        await sleep(1000);
        await tap(host, 175, 185); // to doi
        await sleep(1000);

        const matchedPoints2 = await captureAndMatch({
            deviceId: host,
            region: { top: 68, left: 451, width: 58, height: 61 },
            templateImages: [`${checkGameStartPath}\\check-to-doi.png`],
            matchThreshold: 0.8,
        });

        if (matchedPoints2.length > 0) {
            await tap(host, 30, 385);   // click ra ngoai goc 8h
            await tap(host, 30, 385);   // click ra ngoai goc 8h
            await sleep(500);
            await tap(host, 60, 190);   // tab nv
            done = true; // check_to_doi thành công
        } else {
            if (chayAutoToDoi) {
                await tap(host, 30, 385);   // click ra ngoai goc 8h
                await tap(host, 30, 385);   // click ra ngoai goc 8h
                // await tap(host, 325, 90);   // click tat popup

                await sleep(500);
                await tap(host, 60, 190);   // tab nv
                await sleep(1000);

                const checkHienThiBanNhiemVuTab = await captureAndMatch({
                    deviceId: host,
                    region: { top: 42, left: 409, width: 137, height: 57 },
                    templateImages: [`${checkGameStartPath}\\tab-nhiem-vu-canh-to-doi.png`],
                    matchThreshold: 0.8,
                });
                if (checkHienThiBanNhiemVuTab.length > 0) {
                    await tap(host, 855, 60);   // mở/đóng bản đồ
                    await sleep(500);
                }

                await tap(host, 100, 265);
                await tap(host, 100, 265);
            } else {
                await tap(host, 30, 385);   // click ra ngoai goc 8h
                await tap(host, 30, 385);   // click ra ngoai goc 8h
            }
        }
    }
    return done;
}








const actionsNhanVat = {
    1: (host) => tap(host, 75, 130),
    2: (host) => tap(host, 75, 230),
    3: (host) => tap(host, 75, 330),
};


async function runPort(indexPort, port, accounts, templatePath) {
    const host = `127.0.0.1:${port}`;
    const { posBST, todoiList, posCitys, basePath, loginPath, checkGameStartPath, camNangPath } = templatePath
    let countLogin = 4;

    for (let i = 0; i < accounts.length; i++) {
        for (let round = 0; round < 3; round++) {
            console.log(accounts[i][indexPort]);

            while (true) {
                await tap(host, 860, 85) // nút hủy
                await sleep(300);

                const result3 = await captureAndMatch({
                    deviceId: host,
                    region: { left: 340, top: 415, width: 260, height: 70 },
                    templateImages: [`${loginPath}\\vao-giang-ho.png`],
                });
                if (result3.length > 0) {
                    await tap(host, 490, 445) // nhấn đăng nhập vào chọn nhân vật
                    continue;
                }

                const result4 = await captureAndMatch({
                    deviceId: host,
                    region: { left: 750, top: 420, width: 210, height: 80 },
                    templateImages: [`${loginPath}\\vao_game.png`],
                });
                if (result4.length > 0) break;


                const result1 = await captureAndMatch({
                    deviceId: host,
                    region: { left: 330, top: 340, width: 300, height: 100 },
                    templateImages: [`${loginPath}\\dang-nhap-voi-mbox-id.png`],
                });
                if (result1.length > 0) {
                    await tap(host, 490, 425)// bấm đăng nhập để nhập tài khoản
                    await sleep(1000);
                }


                const result2 = await captureAndMatch({
                    deviceId: host,
                    region: { left: 400, top: 120, width: 170, height: 60 },
                    templateImages: [`${loginPath}\\form_login.png`],
                });
                if (result2.length > 0) {
                    if (countLogin == 4) {
                        await tap(host, 480, 200) // chỗ nhập tài khoản
                        await sleep(1000);
                        await input_text(host, accounts[i][indexPort]);
                        await sleep(500);
                    }

                    await tap(host, 585, 360) // nhấn đăng nhập
                    await sleep(500);
                    await tap(host, 490, 445) // nhấn đăng nhập vào chọn nhân vật
                    await sleep(500);
                }
            }

            if (countLogin == 4) countLogin = 1;

            await actionsNhanVat[countLogin](host);
            await sleep(100);
            await actionsNhanVat[countLogin](host);
            await sleep(100);
            await actionsNhanVat[countLogin](host);
            await sleep(1000);
            await tap(host, 864, 453);

            countLogin++


            let isCheckingInterval = false;
            let timeIntervalKillTHDNB = setInterval(async () => {
                if (isCheckingInterval) return; // lượt trước chưa xong thì bỏ qua
                isCheckingInterval = true;

                const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                const pngBuffer = await sharp(buffer)
                    .extract({ top: 143, left: 440, width: 71, height: 75 })
                    .toBuffer();
                const { matchedPoints: joinBST } = await findMatchingRegionsAndroids({
                    buffer: pngBuffer,
                    templateImages: [`${checkGameStartPath}\\THDNB.png`],
                    matchThreshold: 0.8,
                });

                if (joinBST.length > 0) {
                    await tap(host, 768, 130);
                    // tao có thêm 1 hàm như này ở chỗ kiểm tra bst đã xong 4nv chưa, xong rồi thì out
                    // clearInterval(timeIntervalKillTHDNB);
                }

                isCheckingInterval = false;
            }, 8000);


            // bật pk
            // đã login xong
            await waitUntilMatch({
                deviceId: host,
                region: { left: 150, top: 50, width: 180, height: 50 },
                templateImages: [`${checkGameStartPath}\\luyen-cong.png`],
                matchThreshold: 0.8,
            });
            await sleep(8000);
            await sleep(500);
            await tap(host, 212, 185)  // nhấn pk

            let takeTask = false
            while (!takeTask) {
                // đã login xong
                await waitUntilMatch({
                    deviceId: host,
                    region: { left: 150, top: 50, width: 180, height: 50 },
                    templateImages: [`${checkGameStartPath}\\luyen-cong.png`],
                    matchThreshold: 0.8,
                });

                await sleep(1000);

                // is citys and bst_cam_nang
                const result = await captureAndMatch({
                    deviceId: host,
                    region: { left: 830, top: 80, width: 100, height: 50 },
                    templateImages: [
                        ...posCitys,
                        `${camNangPath}\\bien_kinh.png`,
                        `${camNangPath}\\lam_an.png`,
                        `${camNangPath}\\phuong_tuong.png`,
                        `${camNangPath}\\tuong_duong.png`,
                    ],
                    matchThreshold: 0.95,
                });
                if (result.length > 0) {
                    await tap(host, 820, 270)  // nc npc
                    await sleep(100);
                    await tap(host, 820, 270)  // nc npc
                    await sleep(100);
                    await tap(host, 820, 270)  // nc npc
                    await sleep(1000);

                    // kiểm tra đã nc với npc nv bst chưa
                    const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                    const pngBuffer1 = await sharp(buffer)
                        .extract({ left: 40, top: 280, width: 300, height: 50 })
                        .toBuffer();
                    const { matchedPoints: joinBST } = await findMatchingRegionsAndroids({
                        buffer: pngBuffer1,
                        templateImages: [`${checkGameStartPath}\\tham-gia-nv-bst.png`],
                        matchThreshold: 0.8,
                    });

                    if (joinBST.length > 0) {
                        await tap(host, 180, 295)  // click tham gia nv
                        await sleep(1000)
                        await tap(host, 640, 461)
                        await sleep(200)
                        await tap(host, 640, 461)
                        await sleep(200)
                        await tap(host, 640, 461)
                        await sleep(200)
                        await tap(host, 640, 461)
                        await sleep(200)

                        await tap(host, 390, 470)
                        await sleep(200)
                        await tap(host, 390, 470)
                        await sleep(200)

                        await tap(host, 640, 461)
                        takeTask = true;
                    }
                } else {
                    // click cam nang de toi lai diem boss sat thu
                    await tap(host, 38, 125)
                    await sleep(1000);

                    // kiểm tra hiển thị cẩm nang chưa
                    const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                    const pngBuffer1 = await sharp(buffer)
                        .extract({ top: 77, left: 78, width: 193, height: 46 })
                        .toBuffer();
                    const { matchedPoints: camnang } = await findMatchingRegionsAndroids({
                        buffer: pngBuffer1,
                        templateImages: [`${camNangPath}\\b1_cam_nang.png`],
                        matchThreshold: 0.8,
                    });

                    if (camnang.length > 0) {
                        await tap(host, 260, 275);
                        await sleep(400);
                        await tap(host, 855, 450);
                    }
                }
                await sleep(300);
            }





            outerLoop:
            while (true) {
                // phát hiện đã mở bảng nhiệm vụ tại nhiếp thí trần
                while (true) {
                    const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);

                    // nút hủy và khiêu chiến bst
                    const pngBuffer1 = await sharp(buffer)
                        .extract({ left: 480, top: 430, width: 320, height: 70 })
                        .toBuffer();
                    const { matchedPoints: matchedPoints1 } = await findMatchingRegionsAndroids({
                        buffer: pngBuffer1,
                        templateImages: [`${checkGameStartPath}\\nv-khieu-chien.png`],
                        matchThreshold: 0.8,
                    });

                    if (matchedPoints1.length > 0) break;


                    // nếu không tìm thấy vị trí thì kiểm tra xem end chưa
                    const pngBuffer2 = await sharp(buffer)
                        .extract({ left: 240, top: 170, width: 480, height: 200 })
                        .toBuffer();
                    const { matchedPoints } = await findMatchingRegionsAndroids({
                        buffer: pngBuffer2,
                        templateImages: [`${checkGameStartPath}\\end-bst-1.png`, `${checkGameStartPath}\\end-bst-2.png`],
                        matchThreshold: 0.8,
                    });

                    if (matchedPoints.length > 0) {
                        clearInterval(timeIntervalKillTHDNB);
                        // await logout(host)

                        const tempSource = `C:\\Users\\huy\\Desktop\\Tools_farm\\z-match-img\\z-lam_bst`;
                        let checkLogOutPath = `${tempSource}\\log-out`
                        await tap(host, 30, 385);   // click ra ngoai goc 8h
                        await tap(host, 30, 385);   // click ra ngoai goc 8h
                        await tap(host, 30, 385);   // click ra ngoai goc 8h
                        await tap(host, 30, 385);   // click ra ngoai goc 8h
                        await tap(host, 946, 257)
                        await sleep(1000)

                        let checkLogOut = true;
                        while (checkLogOut) {
                            const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                            const bufferBanhRang = await sharp(buffer)
                                .extract({ top: 324, left: 726, width: 39, height: 40 })
                                .toBuffer();
                            const { matchedPoints: banhRang } = await findMatchingRegionsAndroids({
                                buffer: bufferBanhRang,
                                templateImages: [`${checkLogOutPath}\\banh_rang.png`],
                                matchThreshold: 0.8,
                            });

                            if (banhRang.length > 0) {
                                checkLogOut = false;

                                let checkSetting = true;
                                while (checkSetting) {
                                    const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                                    const bufferSetting = await sharp(buffer)
                                        .extract({ top: 406, left: 120, width: 65, height: 59 })
                                        .toBuffer();
                                    const { matchedPoints: setting } = await findMatchingRegionsAndroids({
                                        buffer: bufferSetting,
                                        templateImages: [`${checkLogOutPath}\\setting.png`],
                                        matchThreshold: 0.8,
                                    });
                                    if (setting.length > 0) {
                                        checkSetting = false;
                                        await tap(host, 153, 115)
                                        await tap(host, 153, 115)
                                        await tap(host, 153, 115)
                                        await sleep(800);
                                        await tap(host, 800, 250)
                                        await tap(host, 800, 250)
                                        await tap(host, 800, 250)
                                    } else {
                                        await tap(host, 946, 337)
                                    }
                                    await sleep(1000)
                                }
                            } else {
                                await tap(host, 946, 257)
                            }
                            await sleep(1000)
                        }

                        break outerLoop;
                    }


                    // nếu không ở chỗ boss sat thủ hoặc chưa click nhận nv thì check lại
                    let takeTask = false
                    while (!takeTask) {
                        // is citys and bst_cam_nang
                        const result = await captureAndMatch({
                            deviceId: host,
                            region: { left: 830, top: 80, width: 100, height: 50 },
                            templateImages: [
                                ...posCitys,
                                `${camNangPath}\\bien_kinh.png`,
                                `${camNangPath}\\lam_an.png`,
                                `${camNangPath}\\phuong_tuong.png`,
                                `${camNangPath}\\tuong_duong.png`,
                            ],
                            matchThreshold: 0.95,
                        });
                        if (result.length > 0) {
                            await tap(host, 820, 270)  // nc npc
                            await sleep(100);
                            await tap(host, 820, 270)  // nc npc
                            await sleep(100);
                            await tap(host, 820, 270)  // nc npc
                            await sleep(1000);

                            // kiểm tra đã nc với npc nv bst chưa
                            const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                            const pngBuffer1 = await sharp(buffer)
                                .extract({ left: 40, top: 280, width: 300, height: 50 })
                                .toBuffer();
                            const { matchedPoints: joinBST } = await findMatchingRegionsAndroids({
                                buffer: pngBuffer1,
                                templateImages: [`${checkGameStartPath}\\tham-gia-nv-bst.png`],
                                matchThreshold: 0.8,
                            });

                            if (joinBST.length > 0) {
                                await tap(host, 180, 295)  // click tham gia nv
                                await sleep(1000)
                                await tap(host, 640, 461)
                                await sleep(200)
                                await tap(host, 640, 461)
                                await sleep(200)
                                await tap(host, 640, 461)
                                await sleep(200)
                                await tap(host, 640, 461)
                                await sleep(200)

                                await tap(host, 390, 470)
                                await sleep(200)
                                await tap(host, 390, 470)
                                await sleep(200)

                                await tap(host, 640, 461)
                                takeTask = true;
                            }
                        } else {
                            // click cam nang de toi lai diem boss sat thu
                            await tap(host, 38, 125)
                            await sleep(1000);

                            // kiểm tra hiển thị cẩm nang chưa
                            const buffer = await runAdb(["-s", host, "exec-out", "screencap", "-p"]);
                            const pngBuffer1 = await sharp(buffer)
                                .extract({ top: 77, left: 78, width: 193, height: 46 })
                                .toBuffer();
                            const { matchedPoints: camnang } = await findMatchingRegionsAndroids({
                                buffer: pngBuffer1,
                                templateImages: [`${camNangPath}\\b1_cam_nang.png`],
                                matchThreshold: 0.8,
                            });

                            if (camnang.length > 0) {
                                await tap(host, 260, 275);
                                await sleep(400);
                                await tap(host, 855, 450);
                            }
                        }
                        await sleep(300);
                    }
                    await sleep(500);
                }


                const matchedPoints = await captureAndMatch({
                    deviceId: host,
                    region: { left: 580, top: 125, width: 145, height: 30 },
                    templateImages: posBST,
                });

                if (matchedPoints.length > 0) {
                    for (const { x, y, mathImagePath } of matchedPoints) {
                        const found = data.find(item => {
                            const expectedPath = `${basePath}\\todoi\\posBst\\${item.pos}.png`;
                            return mathImagePath === expectedPath;
                        });

                        if (found) {
                            // bảng nhiêm vụ sat thủ
                            await waitUntilMatch({
                                deviceId: host,
                                region: { left: 350, top: 40, width: 300, height: 60 },
                                templateImages: [`${checkGameStartPath}\\bang-nv-bst.png`],
                                matchThreshold: 0.8,
                            });

                            await tap(host, 730, 460); // khiêu chiến bst
                            await tap(host, 730, 460); // khiêu chiến bst
                            await tap(host, 730, 460); // khiêu chiến bst
                            await tap(host, 730, 460); // khiêu chiến bst
                            await sleep(1000);
                            await tap(host, 730, 460); // khiêu chiến bst


                            // bước 1 cuộn xuống
                            // chờ login hoặc đã lên trên map đánh bst
                            await waitUntilMatch({
                                deviceId: host,
                                region: { left: 150, top: 50, width: 180, height: 50 },
                                templateImages: [`${checkGameStartPath}\\luyen-cong.png`],
                                matchThreshold: 0.8,
                            });

                            async function loopScrollBst(host) {
                                let isScrollDown = true;
                                let pairCount = 0;        // đếm số lần đã cuộn xuống-lên hoàn chỉnh
                                let useAltTarget = false; // false: cuộn xuống tới y=0, true: cuộn xuống tới y=54

                                while (true) {
                                    // check cuộn xuống nhiêm vụ sat thủ thành công
                                    const result = await captureAndMatch({
                                        deviceId: host,
                                        region: { left: 10, top: 205, width: 180, height: 80 },
                                        templateImages: [`${checkGameStartPath}\\check-table-bst.png`],
                                        matchThreshold: 0.8,
                                    });

                                    if (result.length > 0) {
                                        await tap(host, 100, 265);
                                        await sleep(500)
                                        await tap(host, 100, 265);
                                        break
                                    }

                                    if (isScrollDown) {
                                        // cuộn xuống
                                        if (useAltTarget) {
                                            await swipe(host, 115, 295, 115, 0, 2000);
                                        } else {
                                            await swipe(host, 115, 295, 115, 0, 2000);
                                            await sleep(500)
                                            await swipe(host, 115, 295, 115, 220, 2000);
                                        }

                                        isScrollDown = false;
                                    } else {
                                        // cuộn lên
                                        await swipe(host, 115, 215, 115, 700, 500);
                                        isScrollDown = true;

                                        pairCount++;
                                        if (pairCount % 3 === 0) {
                                            useAltTarget = !useAltTarget; // sau mỗi 3 lần xuống-lên thì đổi target
                                        }
                                    }

                                    await sleep(400);
                                }
                            }

                            await loopScrollBst(host)

                            // if (["45 25", "66 20", "11 31"].includes(found.pos)) {
                            //     await sleep(1000)
                            //     // phù đến thiên tầm tháp 1
                            //     await tap(host, 801, 300); // nhấn phù
                            //     await sleep(800);
                            //     await tap(host, 310, 380);
                            //     await sleep(800);
                            //     await swipe(host, 310, 420, 310, 380, 2000);
                            //     await sleep(800);
                            //     await tap(host, 310, 420);
                            //     await sleep(800);
                            //     await tap(host, 310, 285);
                            //     await sleep(3000);

                            //     await tap(host, 100, 265);  // đi tới boss
                            //     await sleep(500)
                            //     await tap(host, 100, 265);
                            //     await sleep(500)
                            //     await tap(host, 100, 265);
                            //     await sleep(500)
                            //     await tap(host, 100, 265);
                            //     await sleep(1000);
                            // }

                            // Bước 2: vào tổ đội -> check cho tới khi thành công lần đầu
                            let TARGET_IMAGE = `${basePath}\\todoi\\team\\${found.pos}.png`;
                            await runToDoiUntilCheck({ host, TARGET_IMAGE, todoiList, checkGameStartPath });
                            await sleep(1000)

                            await loopScrollBst(host)


                            // Bước 3:
                            while (true) {
                                await tap(host, 100, 265);
                                await sleep(800);
                                await tap(host, 100, 265);

                                await sleep(2000);

                                await waitUntilMatch({
                                    deviceId: host,
                                    region: { left: 150, top: 50, width: 180, height: 50 },
                                    templateImages: [`${checkGameStartPath}\\luyen-cong.png`],
                                    matchThreshold: 0.8,
                                    onEachLoop: async () => {
                                        await tap(host, 30, 385);   // click ra ngoai goc 8h
                                    },
                                });


                                await sleep(1000);

                                // là citys
                                const result = await captureAndMatch({
                                    deviceId: host,
                                    region: { left: 830, top: 80, width: 100, height: 50 },
                                    templateImages: posCitys,
                                    matchThreshold: 0.95,
                                });

                                if (result.length > 0) {
                                    let roiDoi = false;
                                    while (!roiDoi) {
                                        await tap(host, 175, 185)  // to doi
                                        await sleep(500);
                                        await tap(host, 175, 185)  // to doi
                                        await sleep(500);
                                        await tap(host, 184, 111)  // huy? hien thong tin chu pt
                                        await sleep(500);
                                        await tap(host, 400, 440)  // roi doi
                                        await sleep(500);

                                        const result = await captureAndMatch({
                                            deviceId: host,
                                            region: { top: 240, left: 65, width: 100, height: 60 },
                                            templateImages: [`${checkGameStartPath}\\todoi.png`],
                                            matchThreshold: 0.8,
                                        });

                                        if (result.length > 0) roiDoi = true;
                                    }

                                    await tap(host, 820, 270)  // nc npc
                                    await sleep(100);
                                    await tap(host, 820, 270)  // nc npc
                                    await sleep(100);
                                    await tap(host, 820, 270)  // nc npc
                                    await sleep(1000);
                                    await tap(host, 180, 295)  // click tham gia nv
                                    await sleep(1000);
                                    await tap(host, 640, 461)
                                    await sleep(200);
                                    await tap(host, 640, 461)
                                    await sleep(200);
                                    await tap(host, 640, 461)
                                    await sleep(200);
                                    await tap(host, 640, 461)
                                    await sleep(200);
                                    await tap(host, 640, 461)

                                    await sleep(200);
                                    await tap(host, 390, 470)
                                    await sleep(200)
                                    await tap(host, 390, 470)
                                    await sleep(200)

                                    await tap(host, 640, 461)

                                    break;
                                } else {
                                    if (chayAutoToDoi) {
                                        // check to doi lai
                                        await tap(host, 175, 185); // to doi
                                        await sleep(500);
                                        await tap(host, 175, 185); // to doi
                                        await sleep(1000);

                                        const matchedPoints2 = await captureAndMatch({
                                            deviceId: host,
                                            region: { top: 68, left: 451, width: 58, height: 61 },
                                            templateImages: [`${checkGameStartPath}\\check-to-doi.png`],
                                            matchThreshold: 0.8,
                                        });

                                        if (matchedPoints2.length > 0) {
                                            await tap(host, 30, 385);   // click ra ngoai goc 8h
                                            await tap(host, 30, 385);   // click ra ngoai goc 8h
                                            await sleep(500);
                                            await tap(host, 60, 190);   // tab nv
                                        } else {
                                            await tap(host, 140, 260)  // doi xung quanh
                                            await sleep(1000);

                                            let matchedPoints = await captureAndMatch({
                                                deviceId: host,
                                                region: { left: 220, top: 80, width: 120, height: 380 },
                                                templateImages: todoiList,
                                            });
                                            let target = matchedPoints.find(p => p.mathImagePath === TARGET_IMAGE);

                                            if (!target) {
                                                await swipe(host, 475, 365, 475, 155, 750);
                                                await sleep(3000);
                                                matchedPoints = await captureAndMatch({
                                                    deviceId: host,
                                                    region: { left: 220, top: 80, width: 120, height: 380 },
                                                    templateImages: todoiList,
                                                });
                                                target = matchedPoints.find(p => p.mathImagePath === TARGET_IMAGE);
                                            }

                                            if (target) {
                                                await tap(host, target.x + 540 + 220, target.y + 85);
                                                await sleep(500)
                                                await tap(host, 30, 385);   // click ra ngoai goc 8h
                                                await tap(host, 30, 385);   // click ra ngoai goc 8h
                                            } else {
                                                await tap(host, 30, 385);   // click ra ngoai goc 8h
                                                await tap(host, 30, 385);   // click ra ngoai goc 8h
                                                // await tap(host, 325, 90);   // click tat popup

                                                await sleep(500);
                                                await tap(host, 60, 190);   // tab nv
                                                await sleep(1000);

                                                const checkHienThiBanNhiemVuTab = await captureAndMatch({
                                                    deviceId: host,
                                                    region: { top: 42, left: 409, width: 137, height: 57 },
                                                    templateImages: [`${checkGameStartPath}\\tab-nhiem-vu-canh-to-doi.png`],
                                                    matchThreshold: 0.8,
                                                });
                                                if (checkHienThiBanNhiemVuTab.length > 0) {
                                                    await tap(host, 855, 60);   // mở/đóng bản đồ
                                                    await sleep(500);
                                                }

                                                await tap(host, 100, 265);
                                                await tap(host, 100, 265);
                                            }
                                        }
                                    }
                                }
                            } // end while
                        }
                    }
                }
            }
        }
    }
}

(async () => {
    try {
        setupKeyboard();
        await connectAll();
        let accounts = await init();

        const basePath = `C:\\Users\\huy\\Desktop\\Tools_farm\\z-match-img\\z-lam_bst\\5x`;
        const resourcePath = `C:\\Users\\huy\\Desktop\\Tools_farm\\z-match-img\\z-lam_bst`;

        const posBST = data.map(item => `${basePath}\\todoi\\posBst\\${item.pos}.png`);
        const todoiList = data.map(item => `${basePath}\\todoi\\team\\${item.pos}.png`);

        const camNangPath = `${resourcePath}\\cam-nang`;
        const checkGameStartPath = `${resourcePath}\\check-vao-game`;
        const posCitys = Array.from({ length: 7 }, (_, i) => `${resourcePath}\\citys\\${i + 1}.png`);
        const loginPath = `${resourcePath}\\dang-nhap`;

        const workerPromises = [];
        for (const [index, port] of ports.entries()) {
            await sleep(1500);
            const p = runPort(index, port, accounts, { posBST, todoiList, posCitys, basePath, loginPath, checkGameStartPath, camNangPath });
            workerPromises.push(p);
        }

        while (!isKilled) await sleep(500);
        await Promise.all(workerPromises);

        console.log("Tất cả đã dừng!");
        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
})();