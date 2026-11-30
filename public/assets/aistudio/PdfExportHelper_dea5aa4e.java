package com.creatorstudio.telugu.export;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/**
 * Generates multi-page A4 PDF files with Telugu + English Unicode wrapping via StaticLayout.
 */
public final class PdfExportHelper {

    private static final int PAGE_WIDTH = 595;
    private static final int PAGE_HEIGHT = 842;
    private static final int MARGIN = 40;

    private PdfExportHelper() {}

    public static File exportTextToPdf(Context context, String fileNamePrefix, String title, String body) throws IOException {
        File exportDir = new File(context.getCacheDir(), "exports");
        if (!exportDir.exists() && !exportDir.mkdirs()) {
            throw new IOException("Unable to create export directory");
        }

        File pdfFile = new File(exportDir, fileNamePrefix + "_" + System.currentTimeMillis() + ".pdf");
        PdfDocument document = new PdfDocument();

        TextPaint titlePaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        titlePaint.setColor(Color.parseColor("#0F172A"));
        titlePaint.setTextSize(16f);
        titlePaint.setFakeBoldText(true);

        TextPaint bodyPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        bodyPaint.setColor(Color.parseColor("#1E293B"));
        bodyPaint.setTextSize(11.5f);

        int contentWidth = PAGE_WIDTH - (MARGIN * 2);
        StaticLayout fullLayout = StaticLayout.Builder
                .obtain(body, 0, body.length(), bodyPaint, contentWidth)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setLineSpacing(4f, 1.15f)
                .build();

        int lineIndex = 0;
        int pageNum = 1;
        int totalLines = fullLayout.getLineCount();

        while (lineIndex < totalLines || pageNum == 1) {
            PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(PAGE_WIDTH, PAGE_HEIGHT, pageNum).create();
            PdfDocument.Page page = document.startPage(pageInfo);
            Canvas canvas = page.getCanvas();

            int yOffset = MARGIN;
            if (pageNum == 1) {
                StaticLayout titleLayout = StaticLayout.Builder
                        .obtain(title, 0, title.length(), titlePaint, contentWidth)
                        .build();
                canvas.save();
                canvas.translate(MARGIN, yOffset);
                titleLayout.draw(canvas);
                canvas.restore();
                yOffset += titleLayout.getHeight() + 16;
            }

            int maxPageBottom = PAGE_HEIGHT - MARGIN;
            while (lineIndex < totalLines) {
                int lineTop = fullLayout.getLineTop(lineIndex);
                int lineBottom = fullLayout.getLineBottom(lineIndex);
                int lineHeight = lineBottom - lineTop;
                if (yOffset + lineHeight > maxPageBottom) {
                    break;
                }
                int start = fullLayout.getLineStart(lineIndex);
                int end = fullLayout.getLineEnd(lineIndex);
                String lineText = body.substring(start, end);
                canvas.drawText(lineText, MARGIN, yOffset - fullLayout.getLineAscent(lineIndex), bodyPaint);
                yOffset += lineHeight;
                lineIndex++;
            }

            document.finishPage(page);
            if (lineIndex >= totalLines) {
                break;
            }
            pageNum++;
        }

        try (FileOutputStream out = new FileOutputStream(pdfFile)) {
            document.writeTo(out);
        } finally {
            document.close();
        }
        return pdfFile;
    }
}
