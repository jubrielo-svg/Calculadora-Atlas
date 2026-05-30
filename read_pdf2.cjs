const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
const fs = require('fs');

async function extractText(path) {
    const data = new Uint8Array(fs.readFileSync(path));
    const loadingTask = pdfjsLib.getDocument(data);
    const pdfDocument = await loadingTask.promise;
    let text = '';
    for (let i = 1; i <= pdfDocument.numPages; i++) {
        const page = await pdfDocument.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        text += `--- Page ${i} ---\n` + pageText + '\n\n';
    }
    console.log(text);
}

extractText('C:\\Users\\gabriel lopez\\Downloads\\Plan_Entrenamiento_MariaJose.pdf').catch(console.error);
