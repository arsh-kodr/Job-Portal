// import pdfParse from "pdf-parse";

// export const extractTextFromPDF = async (buffer) => {
//   try {
//     const data = await pdfParse(buffer);
//     return data.text;
//   } catch (err) {
//     console.error("Error parsing PDF:", err);
//     return "";
//   }
// };



import PDFParser from "pdf2json";

export const extractTextFromPDF = (buffer) => {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (err) => reject(err.parserError));
    pdfParser.on("pdfParser_dataReady", (pdfData) => {
      let text = "";
      pdfData.Pages.forEach((page) => {
        page.Texts.forEach((t) => {
          text += decodeURIComponent(t.R[0].T) + " ";
        });
      });
      resolve(text);
    });

    pdfParser.parseBuffer(buffer);
  });
};

