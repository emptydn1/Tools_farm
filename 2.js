import Tesseract from "tesseract.js";

async function findNumbersInImage(imagePath) {
    const worker = await Tesseract.createWorker("eng");

    // Chỉ cho phép nhận diện chữ số
    await worker.setParameters({
        tessedit_char_whitelist: "0123456789",
    });

    const { data } = await worker.recognize(imagePath);
    await worker.terminate();

    const numbers = data.text.match(/\d+/g) || [];
    console.log("Các số tìm thấy:", numbers);

    return numbers;
}

findNumbersInImage("./111.png");