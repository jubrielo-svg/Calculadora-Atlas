const fs = require('fs');
const PDFParser = require('pdf2json');

const pdfParser = new PDFParser(this, 1);
pdfParser.on('pdfParser_dataError', errData => console.error(errData.parserError));
pdfParser.on('pdfParser_dataReady', pdfData => {
    console.log(pdfParser.getRawTextContent().substring(0, 5000));
});
pdfParser.loadPDF('C:\\Users\\gabriel lopez\\Downloads\\Plan_Entrenamiento_MariaJose.pdf');
