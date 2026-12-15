import { installApp, runProxyFromFile, stopVpn } from './utils/adb-proxy-utils.js';

const ports = [
    // 16448,
    // 16480,
    // 16512, 16544, 16576,
    // 16608, 16640, 16672, 16704, 16736,
    // 16768, 16800, 16832, 16864, 16896,
    // 16928, 16960, 16992, 17024, 17056

    // 17088,
    // 17120,
    // 17152,
    // 17184,
    // 17216,
];


const portsStop = [
    16448,
    16480,
    16512, 16544, 16576,
    16608, 16640, 16672, 16704, 16736,
    16768, 16800, 16832, 16864, 16896,
    16928, 16960, 16992, 17024, 17056,

    17088, 17120, 17152, 17184, 17216,
];


const filePath = "C:\\Users\\huy\\Desktop\\Tools_farm\\data\\proxy.txt";
const adbProxyPath = "C:\\Users\\huy\\Desktop\\Tools_farm\\data\\adbProxy.apk";

// Tránh bấm phím khi một tác vụ đang chạy dở (đặc biệt là các hàm async)
let isBusy = false;

async function runTask(name, task) {
    if (isBusy) {
        console.log('Đang xử lý tác vụ khác, vui lòng đợi...');
        return;
    }
    isBusy = true;
    console.log(`\n>>> Bắt đầu: ${name}`);
    try {
        await task();
        console.log(`>>> Hoàn thành: ${name}`);
    } catch (err) {
        console.error(`>>> Lỗi khi chạy ${name}:`, err);
    } finally {
        isBusy = false;
    }
}

function printMenu() {
    console.log('\n==== MENU ====');
    console.log('1: installApp');
    console.log('2: runProxyFromFile');
    console.log('3: stopVpn');
    console.log('q / Ctrl+C: Thoát');
    console.log('==============');
}

// Bật chế độ đọc từng phím một (raw mode) thay vì phải nhấn Enter
readlineSetup();

function readlineSetup() {
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    printMenu();

    stdin.on('data', async (key) => {
        // Ctrl+C
        if (key === '\u0003') {
            console.log('Đang thoát...');
            process.exit();
        }

        switch (key) {
            case '1':
                await runTask('installApp', () => installApp(adbProxyPath, ports, true));
                break;
            case '2':
                await runTask('runProxyFromFile', () => runProxyFromFile(filePath, ports));
                break;
            case '3':
                await runTask('stopVpn', () => stopVpn(portsStop));
                break;
            case 'q':
                console.log('Đang thoát...');
                process.exit();
            default:
                // Bỏ qua các phím khác
                return;
        }

        printMenu();
    });
}