import fs from "fs";
import { spawn } from "child_process";
import sharp from "sharp";
import path from "path";
import { sleep } from './utils/utils.js';
import { findMatchingRegionsAndroids } from './utils/opencvNodejs.js';
import readline from "readline";
import Tesseract from "tesseract.js";
import { distance } from "fastest-levenshtein";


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

async function chuyen_anh_sang_stt() {
    const rootFolder = "./z-chuc-nang-sap-viet/zzzz-bst-new2";
    const outputFolder = "./z-output";

    // Tạo folder output nếu chưa có
    if (!fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder);
    }

    // Lấy các folder con
    const folders = fs.readdirSync(rootFolder);

    for (const folder of folders) {
        const folderPath = path.join(rootFolder, folder);

        // Bỏ qua nếu không phải folder
        if (!fs.statSync(folderPath).isDirectory()) {
            continue;
        }

        console.log(`Đang xử lý folder: ${folder}`);

        const folderOutput = path.join(outputFolder, folder);
        if (!fs.existsSync(folderOutput)) {
            fs.mkdirSync(folderOutput);
        }

        // Lấy file PNG
        const files = fs.readdirSync(folderPath)
            .filter(file => file.toLowerCase().endsWith(".png"))
            .sort((a, b) => {
                return parseInt(a) - parseInt(b);
            });

        for (const file of files) {
            const filePath = path.join(folderPath, file);

            // Đọc file PNG
            const pngBuffer = fs.readFileSync(filePath);

            // Cắt ảnh
            const buffer = await sharp(pngBuffer)
                .extract({ left: 610, top: 120, width: 120, height: 40 })
                .toBuffer();
            // const buffer = await sharp(pngBuffer)
            //     .extract({ left: 500, top: 120, width: 240, height: 40 })
            //     .toBuffer();

            // Lấy tên file không có .png
            const fileName = path.parse(file).name;

            // Ví dụ: 1.png -> 1-1.png
            const outputPath = path.join(folderOutput, `${fileName}.png`);

            // Ghi file
            fs.writeFileSync(outputPath, buffer);
            console.log(`Đã lưu: ${outputPath}`);
        }
    }

    console.log("Hoàn thành!");
}


const data = [
    // pnst
    { pos: "148 68", name: "lam tai", group: "pnst" },
    { pos: "52 46", name: "nong tu", group: "pnst" },
    { pos: "135 65", name: "vo quang", group: "pnst" },
    { pos: "14 35", name: "phan my44", group: "pnst" },
    { pos: "100 74", name: "che linh4", group: "pnst" },
    { pos: "15 14", name: "hoang tram", group: "pnst" },
    { pos: "168 65", name: "nong nhu", group: "pnst" },

    // hhnd
    { pos: "8 9", name: "phan trang", group: "hhnd" },
    { pos: "46 11", name: "duong hoang", group: "hhnd" },
    { pos: "9 29", name: "tham diep", group: "hhnd" },
    { pos: "34 36", name: "trinh dao", group: "hhnd" },
    { pos: "67 20", name: "vo minh", group: "hhnd" },
    { pos: "65 30", name: "phan long11", group: "hhnd" },
    { pos: "67 8", name: "bui sam5", group: "hhnd" },

    // dts
    { pos: "63 79", name: "na linh", group: "dts" },
    { pos: "35 69", name: "che hong22", group: "dts" },
    { pos: "194 61", name: "le dang", group: "dts" },
    { pos: "206 41", name: "phan hieu", group: "dts" },
    { pos: "83 96", name: "doan vinh", group: "dts" },
    { pos: "19 71", name: "lai tu23", group: "dts" },
];

async function tap(host, x, y) {
    await runAdb(["-s", host, "shell", "input", "tap", String(x), String(y)]);
}

// const ports = [16448, 16480, 16512, 16544, 16576, 16608, 16640, 16672, 16704, 16736, 16768, 16800, 16832, 16864, 16896, 16928]
const ports = [16448];


async function captureAndMatch({ deviceId, region, templateImages, matchThreshold = 0.95 }) {
    // let buffer = fs.readFileSync("zx.png")
    const buffer = await runAdb(["-s", deviceId, "exec-out", "screencap", "-p"]);
    const pngBuffer = await sharp(buffer)
        .extract(region)
        .toBuffer();

    fs.writeFileSync("xxxxxxxx.png", pngBuffer)
    const { matchedPoints } = await findMatchingRegionsAndroids({
        buffer: pngBuffer,
        templateImages,
        matchThreshold,
    });

    return matchedPoints;
}

async function swipe(host, x1, y1, x2, y2, duration = 300) {
    await runAdb(["-s", host, "shell", "input", "swipe", String(x1), String(y1), String(x2), String(y2), String(duration)]);
    await sleep(200)
}

async function input_text(host, text) {
    await runAdb(["-s", host, "shell", "input", "text", text]);
}
(async () => {
    // const worker_get_number = await Tesseract.createWorker("eng");
    // await worker_get_number.setParameters({ tessedit_char_whitelist: "0123456789(),./", });

    // await connectAll();
    // const buffer = await runAdb(["-s", "127.0.0.1:16448", "exec-out", "screencap", "-p"]);

    // // let buffer = fs.readFileSync("xxx.png")

    // const pngBuffer = await sharp(buffer)
    //     .extract({ left: 10, top: 240, width: 90, height: 40 })
    //     .resize({
    //         width: 90 * 4,
    //         height: 40 * 4,
    //         kernel: sharp.kernel.lanczos3, // giữ nét khi phóng to
    //     })
    //     .grayscale()
    //     .normalize()          // tăng tương phản tự động
    //     .threshold(150)        // nhị phân hóa: 150 tùy vào độ sáng chữ, chỉnh nếu cần
    //     .sharpen()             // làm nét thêm biên chữ/dấu /
    //     .toBuffer();
    // fs.writeFileSync("xxxxxxxx.png", pngBuffer)

    // let { data: ocrToDoi } = await worker_get_number.recognize(pngBuffer)
    // const ocrTextToDoi = ocrToDoi.text.toLowerCase();
    // console.log(ocrTextToDoi);

    // const pngBuffer = await sharp(buffer)
    //     .extract({ left: 10, top: 240, width: 90, height: 40 })
    //     .toBuffer();
    // fs.writeFileSync("xxx.png", pngBuffer)
    // const { matchedPoints } = await findMatchingRegionsAndroids({
    //     buffer: pngBuffer,
    //     templateImages: [
    //         `C:\\Users\\huy\\Desktop\\Tools_farm\\t2.png`
    //     ],
    //     matchThreshold: 0.8,
    // });
    // for (const { x, y, mathImagePath } of matchedPoints) {
    //     if (matchedPoints == `C:\\Users\\huy\\Desktop\\Tools_farm\\t2.png`) {
    //         console.log("xxxxxxxxxxxxx");
    //     }
    // }
    // let buffer = fs.readFileSync("1.png")
    // fs.writeFileSync("xxx.png", pngBuffer)



    // thông báo giao dịch
    // .extract({ left: 270, top: 370, width: 120, height: 70 })

    // khung tien
    // .extract({ left: 240, top: 140, width: 140, height: 50 })

    // unlock and lock
    // .extract({ left: 650, top: 450, width: 250, height: 70 })



    await connectAll();
    // // let buffer = fs.readFileSync('./z-match-img/z-cay-kim-phong/kim_phong/temp/1.png')
    // let buffer = fs.readFileSync(`./111222.png`)
    let host = "127.0.0.1:16448";
    // const buffer = await runAdb(["-s", "127.0.0.1:16448", "exec-out", "screencap", "-p"]);
    // // // const metadata = await sharp(buffer).metadata();



    await tap(host, 60, 60);
    await sleep(1500);
    await tap(host, 455, 440);
    await sleep(800);

    // sức mạnh
    await tap(host, 680, 195);
    await sleep(800);
    // await input_text(host, "130");
    await input_text(host, "80");
    await sleep(800);

    // sinh khí
    await tap(host, 680, 223);
    await sleep(800);
    await input_text(host, "9999");

    await sleep(800);
    await tap(host, 710, 420);
    await sleep(800);
    await tap(host, 870, 95);







    // // // console.log(metadata.height);

    // const pngBuffer = await sharp(buffer)
    //     .extract({ left: 70, top: 50, width: 200, height: 70 })
    //     .toBuffer();

    // // let i = 1;
    // // while (fs.existsSync(`./zzzzzzzzzzzzzzzzzzzz6x/${i}.png`)) i++;
    // // fs.writeFileSync(`./zzzzzzzzzzzzzzzzzzzz6x/${i}.png`, buffer);

    // fs.writeFileSync(`./111111.png`, pngBuffer);
    fs.writeFileSync(`./111222.png`, buffer);
    // 





    // let resourcePath = `C:\\Users\\huy\\Desktop\\Tools_farm\\zzzzzzzzzzzzz\\`
    // const fn = Array.from({ length: 7 }, (_, i) => `${resourcePath}\\fn\\${i + 1}.png`);
    // const nv = Array.from({ length: 7 }, (_, i) => `${resourcePath}\\nv\\${i + 1}.png`);

    // // let templateImages = Array.from({ length: 6 }, (_, i) => `${resourcePath}\\b${i + 1}.png`);


    // let templateImages = [
    //     // 'C:\\Users\\huy\\Desktop\\Tools_farm\\zzzzzzzzzzzzz\\\\b1.png',
    //     // 'C:\\Users\\huy\\Desktop\\Tools_farm\\zzzzzzzzzzzzz\\\\b2.png',
    //     // 'C:\\Users\\huy\\Desktop\\Tools_farm\\zzzzzzzzzzzzz\\\\b3.png',
    //     // 'C:\\Users\\huy\\Desktop\\Tools_farm\\zzzzzzzzzzzzz\\\\b4.png',
    //     // 'C:\\Users\\huy\\Desktop\\Tools_farm\\zzzzzzzzzzzzz\\\\b5.png',
    // ]

    // for (const e of fn) {
    //     let buffer = fs.readFileSync(e)
    //     const pngBuffer = await sharp(buffer)
    //         .extract({ left: 10, top: 205, width: 180, height: 60 })
    //         .toBuffer();

    //     const { matchedPoints } = await findMatchingRegionsAndroids({
    //         buffer: pngBuffer,
    //         templateImages,
    //         matchThreshold: 0.95,
    //     });
    //     if (matchedPoints.length > 0) {
    //         console.log(e);

    //         // console.log(matchedPoints[0].mathImagePath);
    //     }
    // }








    // const resourcePath = `C:\\Users\\huy\\Desktop\\Tools_farm\\z-match-img\\z-lam_bst`;
    // const camNangPath = `${resourcePath}\\cam-nang`;

    // const buffer = await runAdb(["-s", "127.0.0.1:16448", "exec-out", "screencap", "-p"]);

    // const pngBuffer1 = await sharp(buffer)
    //     .extract({ top: 77, left: 78, width: 193, height: 46 })
    //     .toBuffer();
    // fs.writeFileSync(`./111111.png`, pngBuffer1);

    // const { matchedPoints: camnang } = await findMatchingRegionsAndroids({
    //     buffer: pngBuffer1,
    //     templateImages: [`${camNangPath}\\b1_cam_nang.png`],
    //     matchThreshold: 0.8,
    // });

    // if (camnang.length > 0) {
    //     console.log("xxx");

    //     await tap(host, 260, 275);
    //     await sleep(400);
    //     await tap(host, 855, 450);
    // }
})()





