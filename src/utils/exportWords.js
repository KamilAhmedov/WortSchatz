/**
 * Soz siyahisinin ixracı (Excel / PDF).
 * Mentiq WordList-den olduğu kimi kocurulub; yalniz komponent state-i
 * funksiya parametrine cevrilib.
 */
import { localDateStr } from './localDate';

/** Azerbaycan/Turk/Alman herflerini ASCII-ye cevirir. */
const HERFLER = {
  ə: 'e', Ə: 'E', ı: 'i', İ: 'I', ğ: 'g', Ğ: 'G', ü: 'u', Ü: 'U',
  ş: 's', Ş: 'S', ö: 'o', Ö: 'O', ç: 'c', Ç: 'C', ß: 'ss',
  ä: 'a', Ä: 'A', é: 'e', â: 'a', î: 'i', û: 'u',
};

/** Fayl adinda islenebilecek tehlukesiz parca. */
function sadelesdir(metin) {
  return String(metin || '')
    .replace(/[əƏıİğĞüÜşŞöÖçÇßäÄéâîû]/g, (h) => HERFLER[h] || h)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')   // qalan isaretler
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'liste';
}

/**
 * Menali fayl adi qurur:
 *   WortSchatz-Reisen-42-2026-08-27.xlsx
 */
function faylAdi({ t, exportCategory, say, uzanti }) {
  const kat = exportCategory === 'all'
    ? t('export.file.allShort')
    : t(`cat.${exportCategory}`);
  return `WortSchatz-${sadelesdir(kat)}-${say}-${localDateStr()}.${uzanti}`;
}

/* Agir kitabxanalar (exceljs, jspdf, font) YALNIZ ixrac aninda
   dinamik yuklenir - asagidaki funksiyalarin icine bax. Statik idxal
   onlari esas pakete yigirdi. */


export async function exportWordsToExcel({ words, exportCategory, exportColumns, onDone, notify, t }) {
        // Filter words by selected category
        const excelWords = words.filter(wordObj => {
            const matchesCategory = exportCategory === 'all' || 
                (Array.isArray(wordObj.category) 
                    ? wordObj.category.includes(exportCategory) 
                    : (wordObj.category || 'Genel') === exportCategory);
            return matchesCategory;
        });

        if (excelWords.length === 0) {
            notify(t('export.empty'), 'warning');
            return;
        }

        // Excel kitabxanasi yalniz burada yuklenir (aciilis suretini artirir)
        const [{ default: ExcelJS }, { saveAs }] = await Promise.all([
            import('exceljs'),
            import('file-saver'),
        ]);

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(t('export.file.sheet'), {
            views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }]
        });

        const columns = [];
        if (exportColumns.article) columns.push({ header: t('export.file.article'), key: 'article', width: 15 });
        if (exportColumns.word) columns.push({ header: t('export.file.word'), key: 'word', width: 25 });
        if (exportColumns.translation) columns.push({ header: t('export.file.translation'), key: 'translation', width: 25 });
        if (exportColumns.grammarInfo) columns.push({ header: t('export.file.grammar'), key: 'grammarInfo', width: 25 });
        if (exportColumns.category) columns.push({ header: t('export.file.category'), key: 'category', width: 25 });
        if (exportColumns.sentence) columns.push({ header: t('export.file.sentence'), key: 'sentence', width: 60 });

        worksheet.columns = columns;

        // Stil: Başlık Satırı (Header Row)
        const headerRow = worksheet.getRow(1);
        headerRow.height = 30;
        headerRow.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF8B5CF6' } // Mor arka plan (Uygulamanın ana rengi)
            };
            cell.font = {
                color: { argb: 'FFFFFFFF' },
                bold: true,
                size: 12,
                name: 'Arial'
            };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                left: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                right: { style: 'thin', color: { argb: 'FFFFFFFF' } }
            };
        });

        // Verileri Ekleme
        excelWords.forEach((w) => {
            const rowData = {};
            if (exportColumns.article) rowData.article = w.article !== 'none' ? w.article : '-';
            if (exportColumns.word) rowData.word = w.word;
            if (exportColumns.translation) rowData.translation = w.translation;
            if (exportColumns.grammarInfo) rowData.grammarInfo = w.grammarInfo || '-';
            if (exportColumns.category) rowData.category = Array.isArray(w.category) ? w.category.join(', ') : (w.category || 'Genel');
            if (exportColumns.sentence) rowData.sentence = w.sentence || '-';
            worksheet.addRow(rowData);
        });

        // Stil: Veri Satırları
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) { // Başlık satırı hariç
                const isEven = rowNumber % 2 === 0;

                row.eachCell((cell) => {
                    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
                    cell.font = { size: 11, name: 'Arial', color: { argb: 'FF333333' } };

                    if (isEven) {
                        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F4F6' } };
                    }

                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
                        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
                        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
                        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
                    };
                });
            }
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(
            new Blob([buffer]),
            faylAdi({ t, exportCategory, say: excelWords.length, uzanti: 'xlsx' }),
        );
        onDone?.();
}

export async function exportWordsToPdf({ words, exportCategory, exportColumns, pdfOrientation, pdfTheme, onDone, notify, t }) {
        // Filter words by selected category
        const pdfWords = words.filter(wordObj => {
            const matchesCategory = exportCategory === 'all' || 
                (Array.isArray(wordObj.category) 
                    ? wordObj.category.includes(exportCategory) 
                    : (wordObj.category || 'Genel') === exportCategory);
            return matchesCategory;
        });

        if (pdfWords.length === 0) {
            notify(t('export.empty'), 'warning');
            return;
        }

        // PDF kitabxanalari yalniz burada yuklenir
        const [{ jsPDF }, { default: autoTable }, { robotoRegularBase64 }] = await Promise.all([
            import('jspdf'),
            import('jspdf-autotable'),
            import('../utils/pdfFontRoboto'),
        ]);

        // Initialize jsPDF
        const doc = new jsPDF({
            orientation: pdfOrientation,
            unit: 'mm',
            format: 'a4'
        });

        // Add Unicode Font (Roboto)
        try {
            doc.addFileToVFS('Roboto-Regular.ttf', robotoRegularBase64);
            doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
            doc.setFont('Roboto');
        } catch (e) {
            console.error("Font loading error:", e);
        }

        // Tema renkleri - PDF ag kagiza basildigi ucun sabit RGB islenir
        // (CSS deyiskeni jsPDF terefinden taninmir)
        const TEMALAR = {
            purple: [139, 92, 246],
            blue:   [37, 99, 235],
            green:  [22, 128, 82],
            dark:   [38, 38, 42],
        };
        const primaryColor = TEMALAR[pdfTheme] || TEMALAR.purple;
        const headerTextColor = [255, 255, 255];
        const alternateRowColor = [246, 246, 248];   // cox acıq boz zolaq

        // Add Header
        doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.rect(0, 0, doc.internal.pageSize.getWidth(), 35, 'F');

        doc.setTextColor(headerTextColor[0], headerTextColor[1], headerTextColor[2]);
        doc.setFontSize(22);
        doc.setFont('Roboto', 'normal');
        doc.text("WortSchatz", 14, 18);

        doc.setFontSize(10);
        const categoryLabel = exportCategory === 'all' ? t('export.allCategories') : t(`cat.${exportCategory}`);
        doc.text(
            t('export.file.meta', {
                kat: categoryLabel,
                n: pdfWords.length,
                tarix: new Date().toLocaleDateString(),
            }),
            14, 28,
        );

        // Prepare columns and body data
        const columns = [];
        if (exportColumns.article) columns.push({ header: t('export.file.article'), dataKey: 'article' });
        if (exportColumns.word) columns.push({ header: t('export.file.word'), dataKey: 'word' });
        if (exportColumns.translation) columns.push({ header: t('export.file.translation'), dataKey: 'translation' });
        if (exportColumns.grammarInfo) columns.push({ header: t('export.file.grammar'), dataKey: 'grammarInfo' });
        if (exportColumns.category) columns.push({ header: t('export.file.category'), dataKey: 'category' });
        if (exportColumns.sentence) columns.push({ header: t('export.file.sentence'), dataKey: 'sentence' });

        const body = pdfWords.map(w => {
            const rowData = {};
            if (exportColumns.article) rowData.article = w.article !== 'none' ? w.article : '-';
            if (exportColumns.word) rowData.word = w.word;
            if (exportColumns.translation) rowData.translation = w.translation;
            if (exportColumns.grammarInfo) rowData.grammarInfo = w.grammarInfo || '-';
            if (exportColumns.category) rowData.category = Array.isArray(w.category) ? w.category.join(', ') : (w.category || 'Genel');
            if (exportColumns.sentence) rowData.sentence = w.sentence || '-';
            return rowData;
        });

        // Add AutoTable
        autoTable(doc, {
            columns: columns,
            body: body,
            startY: 42,
            styles: {
                font: 'Roboto',
                fontSize: 9,
                cellPadding: 3,
                valign: 'middle',
                overflow: 'linebreak'
            },
            headStyles: {
                fillColor: primaryColor,
                textColor: headerTextColor,
                fontSize: 10,
                fontStyle: 'normal',
                halign: 'left'
            },
            alternateRowStyles: {
                fillColor: alternateRowColor
            },
            columnStyles: {
                article: { cellWidth: 15 },
                word: { cellWidth: 25 },
                translation: { cellWidth: 25 },
                grammarInfo: { cellWidth: 25 },
                category: { cellWidth: 25 },
                sentence: { cellWidth: 'auto' }
            },
            margin: { left: 14, right: 14 },
            didDrawPage: (data) => {
                // Add page numbers
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                const str = t('export.file.page', { n: data.pageNumber, toplam: doc.internal.getNumberOfPages() });
                doc.text(str, doc.internal.pageSize.getWidth() - 14 - doc.getTextWidth(str), doc.internal.pageSize.getHeight() - 10);
                doc.text(t('export.file.footer'), 14, doc.internal.pageSize.getHeight() - 10);
            }
        });

        doc.save(faylAdi({ t, exportCategory, say: pdfWords.length, uzanti: 'pdf' }));
        onDone?.();
}
