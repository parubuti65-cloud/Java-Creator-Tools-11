import type { AndroidProjectFile } from './gradleFiles';

export function getJavaCoreFiles(): AndroidProjectFile[] {
  return [
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/model/CreatorLanguage.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.model;

public enum CreatorLanguage {
    BILINGUAL_TE_EN("bilingual", "Telugu + English"),
    TELUGU("te", "తెలుగు"),
    ENGLISH("en", "English");

    private final String code;
    private final String displayName;

    CreatorLanguage(String code, String displayName) {
        this.code = code;
        this.displayName = displayName;
    }

    public String getCode() {
        return code;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static CreatorLanguage fromCode(String code) {
        for (CreatorLanguage lang : values()) {
            if (lang.code.equalsIgnoreCase(code)) {
                return lang;
            }
        }
        return BILINGUAL_TE_EN;
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/model/ToolType.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.model;

public enum ToolType {
    AI_SCRIPT_WRITER("script_writer", "AI Script Writer", "AI స్క్రిప్ట్ రైటర్"),
    SEO_TITLE_GENERATOR("seo_title", "SEO & Title Generator", "SEO & టైటిల్ జనరేటర్"),
    SHORTS_PLANNER("shorts_planner", "Shorts Planner", "షార్ట్స్ ప్లానర్"),
    CHANNEL_AUDIT("channel_audit", "Channel Audit", "ఛానల్ ఆడిట్"),
    COMMENT_ASSISTANT("comment_assistant", "Comment Assistant", "కామెంట్ అసిస్టెంట్"),
    HISTORY_BACKUP("history_backup", "Local History & Backup", "లోకల్ హిస్టరీ & బ్యాకప్");

    private final String id;
    private final String titleEn;
    private final String titleTe;

    ToolType(String id, String titleEn, String titleTe) {
        this.id = id;
        this.titleEn = titleEn;
        this.titleTe = titleTe;
    }

    public String getId() {
        return id;
    }

    public String getTitleEn() {
        return titleEn;
    }

    public String getTitleTe() {
        return titleTe;
    }

    public static ToolType fromId(String id) {
        for (ToolType type : values()) {
            if (type.id.equalsIgnoreCase(id)) {
                return type;
            }
        }
        return AI_SCRIPT_WRITER;
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/model/CreatorSkill.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.model;

public class CreatorSkill {
    private final String id;
    private final String index;
    private final String category;
    private final String nameEn;
    private final String nameTe;
    private final String pythonRef;
    private final String descriptionEn;
    private final String descriptionTe;
    private final String directive;

    public CreatorSkill(
            String id,
            String index,
            String category,
            String nameEn,
            String nameTe,
            String pythonRef,
            String descriptionEn,
            String descriptionTe,
            String directive
    ) {
        this.id = id;
        this.index = index;
        this.category = category;
        this.nameEn = nameEn;
        this.nameTe = nameTe;
        this.pythonRef = pythonRef;
        this.descriptionEn = descriptionEn;
        this.descriptionTe = descriptionTe;
        this.directive = directive;
    }

    public String getId() { return id; }
    public String getIndex() { return index; }
    public String getCategory() { return category; }
    public String getNameEn() { return nameEn; }
    public String getNameTe() { return nameTe; }
    public String getPythonRef() { return pythonRef; }
    public String getDescriptionEn() { return descriptionEn; }
    public String getDescriptionTe() { return descriptionTe; }
    public String getDirective() { return directive; }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/model/HistoryEntry.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.model;

import org.json.JSONException;
import org.json.JSONObject;

public class HistoryEntry {
    private final String id;
    private final String toolId;
    private final String toolTitle;
    private final String languageCode;
    private final String topic;
    private final String output;
    private final String createdAt;
    private final boolean favorite;

    public HistoryEntry(
            String id,
            String toolId,
            String toolTitle,
            String languageCode,
            String topic,
            String output,
            String createdAt
    ) {
        this(id, toolId, toolTitle, languageCode, topic, output, createdAt, false);
    }

    public HistoryEntry(
            String id,
            String toolId,
            String toolTitle,
            String languageCode,
            String topic,
            String output,
            String createdAt,
            boolean favorite
    ) {
        this.id = id;
        this.toolId = toolId;
        this.toolTitle = toolTitle;
        this.languageCode = languageCode;
        this.topic = topic;
        this.output = output;
        this.createdAt = createdAt;
        this.favorite = favorite;
    }

    public String getId() { return id; }
    public String getToolId() { return toolId; }
    public String getToolTitle() { return toolTitle; }
    public String getLanguageCode() { return languageCode; }
    public String getTopic() { return topic; }
    public String getOutput() { return output; }
    public String getCreatedAt() { return createdAt; }
    public boolean isFavorite() { return favorite; }

    public HistoryEntry withFavorite(boolean nextFavorite) {
        return new HistoryEntry(id, toolId, toolTitle, languageCode, topic, output, createdAt, nextFavorite);
    }

    public JSONObject toJson() throws JSONException {
        JSONObject obj = new JSONObject();
        obj.put("id", id);
        obj.put("toolId", toolId);
        obj.put("toolTitle", toolTitle);
        obj.put("languageCode", languageCode);
        obj.put("topic", topic);
        obj.put("output", output);
        obj.put("createdAt", createdAt);
        obj.put("favorite", favorite);
        return obj;
    }

    public static HistoryEntry fromJson(JSONObject obj) throws JSONException {
        return new HistoryEntry(
                obj.optString("id", String.valueOf(System.currentTimeMillis())),
                obj.optString("toolId", "script_writer"),
                obj.optString("toolTitle", "Creator Tool"),
                obj.optString("languageCode", "bilingual"),
                obj.optString("topic", "Untitled"),
                obj.optString("output", ""),
                obj.optString("createdAt", ""),
                obj.optBoolean("favorite", false)
        );
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/skills/SkillRegistry.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.skills;

import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Java replacement for all 11 Python creator skills.
 */
public final class SkillRegistry {

    private static final List<CreatorSkill> SKILLS;

    static {
        List<CreatorSkill> list = new ArrayList<>();
        list.add(new CreatorSkill(
                "skill_01_hook_architecture", "01", "Scripting",
                "3-Second Hook Architecture", "3-సెకన్ల హుక్ నిర్మాణం",
                "skills/hook_architecture.py",
                "Opens with an immediate curiosity gap and visual stakes in the first 15 seconds.",
                "మొదటి 15 సెకన్లలోనే ఆసక్తిని పెంచే ఓపెనింగ్ హుక్.",
                "Start directly with a bold promise or curiosity gap without slow greetings."
        ));
        list.add(new CreatorSkill(
                "skill_02_retention_pacing", "02", "Scripting",
                "Retention Beat Pacing", "రిటెన్షన్ బీట్ పేసింగ్",
                "skills/retention_pacing.py",
                "Inserts pattern interrupts and open loops every 45-60 seconds.",
                "ప్రతి 45-60 సెకన్లకు ఒక కొత్త ఇంటరప్ట్ మరియు ఓపెన్ లూప్.",
                "Structure body sections into escalating beats with transition hooks."
        ));
        list.add(new CreatorSkill(
                "skill_03_bilingual_tenglish", "03", "Scripting",
                "Telugu-English Code-Mixing", "తెలుగు-ఇంగ్లీష్ సహజ శైలి",
                "skills/bilingual_tenglish.py",
                "Blends spoken Telugu flow with clear English technical keywords.",
                "సహజమైన తెలుగుతో పాటు అవసరమైన ఇంగ్లీష్ టెక్నికల్ పదాలు.",
                "Keep conversational Telugu warm while preserving searchable English terms."
        ));
        list.add(new CreatorSkill(
                "skill_04_ctr_psychology", "04", "Discovery",
                "CTR Title Psychology", "CTR టైటిల్ సైకాలజీ",
                "skills/ctr_psychology.py",
                "Crafts sub-60 character titles using curiosity and proof framing.",
                "60 అక్షరాలలోపు క్లిక్ చేయాలనిపించే CTR టైటిల్స్.",
                "Keep titles concise (<62 chars) and pair with 2-3 word thumbnail text."
        ));
        list.add(new CreatorSkill(
                "skill_05_keyword_clustering", "05", "Discovery",
                "Bilingual Keyword Clustering", "ద్విభాషా కీవర్డ్ క్లస్టరింగ్",
                "skills/keyword_clustering.py",
                "Combines English search terms with Telugu transliterated queries.",
                "ఇంగ్లీష్ + తెలుగు సెర్చ్ కీవర్డ్ క్లస్టరింగ్.",
                "Include both English keywords and Telugu/Tenglish search phrases."
        ));
        list.add(new CreatorSkill(
                "skill_06_thumbnail_brief", "06", "Discovery",
                "Thumbnail Contrast Brief", "థంబ్‌నెయిల్ కాంట్రాస్ట్ బ్రీఫ్",
                "skills/thumbnail_brief.py",
                "Defines 3-element composition: focal subject, proof object, <=3 words.",
                "సబ్జెక్ట్, ప్రూఫ్ మరియు 3 పదాల టెక్స్ట్‌తో థంబ్‌నెయిల్ బ్రీఫ్.",
                "Design thumbnail briefs that complement rather than repeat the title."
        ));
        list.add(new CreatorSkill(
                "skill_07_shorts_loop", "07", "Shorts",
                "60s Seamless Loop Scripting", "60s సీమ్‌లెస్ లూప్ స్క్రిప్టింగ్",
                "skills/shorts_loop.py",
                "Connects the final sentence back to the opening 0-second hook.",
                "చివరి వాక్యం మళ్లీ మొదటి సెకండ్‌కు కనెక్ట్ అయ్యే లూప్.",
                "End the Short with a phrase that grammatically loops into the opener."
        ));
        list.add(new CreatorSkill(
                "skill_08_caption_rhythm", "08", "Shorts",
                "Vertical Caption Rhythm", "వర్టికల్ క్యాప్షన్ రిథమ్",
                "skills/caption_rhythm.py",
                "Splits captions into 2-4 word bursts for 9:16 mobile safe zones.",
                "మొబైల్ స్క్రీన్ కోసం 2-4 పదాల క్యాప్షన్ విభజన.",
                "Use crisp 2-4 word visual caption chunks timed every 1.5 seconds."
        ));
        list.add(new CreatorSkill(
                "skill_09_channel_diagnostics", "09", "Growth",
                "CTR & Retention Diagnostics", "CTR & రిటెన్షన్ డయాగ్నస్టిక్స్",
                "skills/channel_diagnostics.py",
                "Separates packaging bottlenecks (CTR) from pacing bottlenecks (AVD).",
                "ప్యాకేజింగ్ (CTR) మరియు పేసింగ్ (Retention) సమస్యల విశ్లేషణ.",
                "Benchmark CTR (>=5%) separately from Retention (>=40%) with action steps."
        ));
        list.add(new CreatorSkill(
                "skill_10_comment_conversion", "10", "Community",
                "Comment-to-Community Loop", "కామెంట్-టు-కమ్యూనిటీ లూప్",
                "skills/comment_conversion.py",
                "Converts comments into pinned-comment polls and follow-up Shorts.",
                "కామెంట్లను పిన్డ్ పోల్స్ మరియు తదుపరి వీడియో ఐడియాలుగా మార్చడం.",
                "Reply with a warm follow-up question to spark ongoing comment threads."
        ));
        list.add(new CreatorSkill(
                "skill_11_archive_portability", "11", "Growth",
                "Local Archive & JSON Portability", "లోకల్ ఆర్కైవ్ & JSON బ్యాకప్",
                "skills/archive_portability.py",
                "Formats outputs for SharedPreferences storage, PDF export, and JSON backup.",
                "SharedPreferences, PDF ఎగుమతి మరియు JSON బ్యాకప్ ఫార్మాటింగ్.",
                "Structure every result with clean headings ready for PDF and JSON archiving."
        ));
        SKILLS = Collections.unmodifiableList(list);
    }

    private SkillRegistry() {}

    public static List<CreatorSkill> getAllSkills() {
        return SKILLS;
    }

    public static List<CreatorSkill> findByIds(List<String> ids) {
        List<CreatorSkill> selected = new ArrayList<>();
        if (ids == null) return selected;
        for (CreatorSkill skill : SKILLS) {
            if (ids.contains(skill.getId())) {
                selected.add(skill);
            }
        }
        return selected;
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/storage/LocalHistoryManager.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.storage;

import android.content.Context;
import android.content.SharedPreferences;
import com.creatorstudio.telugu.model.HistoryEntry;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;

public class LocalHistoryManager {
    private static final String PREF_NAME = "creator_studio_prefs";
    private static final String KEY_HISTORY_JSON = "local_history_entries_v1";
    private static final String KEY_UI_TELUGU = "pref_ui_telugu";

    private final SharedPreferences prefs;

    public LocalHistoryManager(Context context) {
        this.prefs = context.getApplicationContext()
                .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public boolean isTeluguUiEnabled() {
        return prefs.getBoolean(KEY_UI_TELUGU, false);
    }

    public void setTeluguUiEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_UI_TELUGU, enabled).apply();
    }

    public List<HistoryEntry> getAllEntries() {
        List<HistoryEntry> entries = new ArrayList<>();
        String raw = prefs.getString(KEY_HISTORY_JSON, "[]");
        try {
            JSONArray array = new JSONArray(raw);
            for (int i = 0; i < array.length(); i++) {
                entries.add(HistoryEntry.fromJson(array.getJSONObject(i)));
            }
        } catch (JSONException ignored) {
        }
        return entries;
    }

    public HistoryEntry addEntry(String toolId, String toolTitle, String languageCode, String topic, String output) {
        String now = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(new Date());
        HistoryEntry entry = new HistoryEntry(
                "entry_" + System.currentTimeMillis(),
                toolId,
                toolTitle,
                languageCode,
                topic,
                output,
                now
        );
        List<HistoryEntry> current = getAllEntries();
        current.add(0, entry);
        saveAllEntries(current);
        return entry;
    }

    public HistoryEntry getLatestEntry() {
        List<HistoryEntry> all = getAllEntries();
        return all.isEmpty() ? null : all.get(0);
    }

    public void toggleFavorite(String entryId) {
        List<HistoryEntry> current = getAllEntries();
        List<HistoryEntry> updated = new ArrayList<>();
        for (HistoryEntry item : current) {
            if (item.getId().equals(entryId)) {
                updated.add(item.withFavorite(!item.isFavorite()));
            } else {
                updated.add(item);
            }
        }
        saveAllEntries(updated);
    }

    public void deleteEntry(String entryId) {
        List<HistoryEntry> current = getAllEntries();
        List<HistoryEntry> filtered = new ArrayList<>();
        for (HistoryEntry item : current) {
            if (!item.getId().equals(entryId)) {
                filtered.add(item);
            }
        }
        saveAllEntries(filtered);
    }

    public void clearAll() {
        prefs.edit().putString(KEY_HISTORY_JSON, "[]").apply();
    }

    public void saveAllEntries(List<HistoryEntry> entries) {
        JSONArray array = new JSONArray();
        for (HistoryEntry entry : entries) {
            try {
                array.put(entry.toJson());
            } catch (JSONException ignored) {
            }
        }
        prefs.edit().putString(KEY_HISTORY_JSON, array.toString()).apply();
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/storage/BackupRestoreManager.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.storage;

import com.creatorstudio.telugu.model.HistoryEntry;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class BackupRestoreManager {

    private static final int BACKUP_SCHEMA_VERSION = 1;
    private final LocalHistoryManager historyManager;

    public BackupRestoreManager(LocalHistoryManager historyManager) {
        this.historyManager = historyManager;
    }

    public String exportBackupJson() throws JSONException {
        JSONObject root = new JSONObject();
        root.put("app", "CreatorJavaStudio");
        root.put("schemaVersion", BACKUP_SCHEMA_VERSION);
        root.put("exportedAt", System.currentTimeMillis());
        root.put("teluguUiEnabled", historyManager.isTeluguUiEnabled());

        JSONArray items = new JSONArray();
        for (HistoryEntry entry : historyManager.getAllEntries()) {
            items.put(entry.toJson());
        }
        root.put("entries", items);
        return root.toString(2);
    }

    public int restoreFromJson(String jsonText, boolean mergeWithExisting) throws JSONException {
        JSONObject root = new JSONObject(jsonText);
        if (!root.has("entries")) {
            throw new JSONException("Invalid backup format: missing entries array");
        }
        JSONArray array = root.getJSONArray("entries");
        List<HistoryEntry> imported = new ArrayList<>();
        for (int i = 0; i < array.length(); i++) {
            imported.add(HistoryEntry.fromJson(array.getJSONObject(i)));
        }
        if (mergeWithExisting) {
            List<HistoryEntry> combined = new ArrayList<>(imported);
            for (HistoryEntry existing : historyManager.getAllEntries()) {
                boolean exists = false;
                for (HistoryEntry inc : imported) {
                    if (inc.getId().equals(existing.getId())) {
                        exists = true;
                        break;
                    }
                }
                if (!exists) {
                    combined.add(existing);
                }
            }
            historyManager.saveAllEntries(combined);
        } else {
            historyManager.saveAllEntries(imported);
        }
        return imported.size();
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/export/PdfExportHelper.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.export;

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
import java.io.OutputStream;

/**
 * Generates multi-page A4 PDF files with Telugu + English Unicode wrapping, divider line, and page footers.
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
        try (FileOutputStream out = new FileOutputStream(pdfFile)) {
            writePdfToStream(out, title, body);
        }
        return pdfFile;
    }

    public static void writePdfToStream(OutputStream out, String title, String body) throws IOException {
        String safeTitle = (title == null || title.trim().isEmpty()) ? "CreatorJava Studio" : title.trim();
        String safeBody = (body == null || body.isEmpty()) ? " " : body;

        PdfDocument document = new PdfDocument();

        TextPaint titlePaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        titlePaint.setColor(Color.parseColor("#0F172A"));
        titlePaint.setTextSize(16f);
        titlePaint.setFakeBoldText(true);

        TextPaint bodyPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        bodyPaint.setColor(Color.parseColor("#1E293B"));
        bodyPaint.setTextSize(11.5f);

        TextPaint footerPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        footerPaint.setColor(Color.parseColor("#64748B"));
        footerPaint.setTextSize(9f);

        Paint dividerPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        dividerPaint.setColor(Color.parseColor("#CBD5E1"));
        dividerPaint.setStrokeWidth(1f);

        int contentWidth = PAGE_WIDTH - (MARGIN * 2);
        StaticLayout fullLayout = StaticLayout.Builder
                .obtain(safeBody, 0, safeBody.length(), bodyPaint, contentWidth)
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
                        .obtain(safeTitle, 0, safeTitle.length(), titlePaint, contentWidth)
                        .build();
                canvas.save();
                canvas.translate(MARGIN, yOffset);
                titleLayout.draw(canvas);
                canvas.restore();
                yOffset += titleLayout.getHeight() + 10;
                canvas.drawLine(MARGIN, yOffset, PAGE_WIDTH - MARGIN, yOffset, dividerPaint);
                yOffset += 14;
            }

            int maxPageBottom = PAGE_HEIGHT - MARGIN - 24;
            while (lineIndex < totalLines) {
                int lineTop = fullLayout.getLineTop(lineIndex);
                int lineBottom = fullLayout.getLineBottom(lineIndex);
                int lineHeight = lineBottom - lineTop;
                if (yOffset + lineHeight > maxPageBottom) {
                    break;
                }
                int start = fullLayout.getLineStart(lineIndex);
                int end = fullLayout.getLineEnd(lineIndex);
                String lineText = safeBody.substring(start, end).replace("\r", "").replace("\n", "");
                if (!lineText.isEmpty()) {
                    canvas.drawText(lineText, MARGIN, yOffset - fullLayout.getLineAscent(lineIndex), bodyPaint);
                }
                yOffset += lineHeight;
                lineIndex++;
            }

            canvas.drawText("CreatorJava Studio · Page " + pageNum, MARGIN, PAGE_HEIGHT - 20, footerPaint);
            document.finishPage(page);
            if (lineIndex >= totalLines) {
                break;
            }
            pageNum++;
        }

        try {
            document.writeTo(out);
        } finally {
            document.close();
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/export/ShareHelper.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.export;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import androidx.core.content.FileProvider;
import java.io.File;

public final class ShareHelper {

    private ShareHelper() {}

    public static void copyToClipboard(Context context, String label, String text) {
        ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
        if (clipboard != null) {
            clipboard.setPrimaryClip(ClipData.newPlainText(label, text));
        }
    }

    public static void shareText(Context context, String subject, String body) {
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_SUBJECT, subject);
        intent.putExtra(Intent.EXTRA_TEXT, body);
        context.startActivity(Intent.createChooser(intent, "Share Creator Output"));
    }

    public static void sharePdfFile(Context context, File pdfFile, String subject) {
        Uri uri = FileProvider.getUriForFile(
                context,
                context.getPackageName() + ".fileprovider",
                pdfFile
        );
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("application/pdf");
        intent.putExtra(Intent.EXTRA_SUBJECT, subject);
        intent.putExtra(Intent.EXTRA_STREAM, uri);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        context.startActivity(Intent.createChooser(intent, "Share PDF Document"));
    }

    public static void shareVideoFile(Context context, File mp4File, String subject) {
        Uri uri = FileProvider.getUriForFile(
                context,
                context.getPackageName() + ".fileprovider",
                mp4File
        );
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("video/mp4");
        intent.putExtra(Intent.EXTRA_SUBJECT, subject);
        intent.putExtra(Intent.EXTRA_STREAM, uri);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        context.startActivity(Intent.createChooser(intent, "Share MP4 Video"));
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/export/PromptVideoEncoder.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.export;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.PaintFlagsDrawFilter;
import android.graphics.RectF;
import android.graphics.Shader;
import android.media.ExifInterface;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import android.view.Surface;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/**
 * Offline Prompt & Photo-to-MP4 Video Encoder with Synth Sound & Optional Offline TTS Voice (Zero API Key).
 */
public final class PromptVideoEncoder {

    public static final int SOUND_CHIME = 0;
    public static final int SOUND_BEAT = 1;
    public static final int SOUND_VOICE_AND_MUSIC = 2;
    public static final int SOUND_SILENT = 3;
    public static final int SOUND_CUSTOM = 4;

    public static final int VFX_FIRE = 0;
    public static final int VFX_NEON = 1;
    public static final int VFX_CLEAN = 2;

    private static final int SAMPLE_RATE = 44100;
    private static final int VIDEO_FPS = 30;
    private static final long FRAME_DURATION_US = 33_333L;

    public interface ProgressListener {
        void onProgress(int percent, int currentFrame, int totalFrames);
    }

    public static final class Scene {
        public final String label;
        public final String heading;
        public final String caption;

        public Scene(String label, String heading, String caption) {
            this.label = label;
            this.heading = heading;
            this.caption = caption;
        }
    }

    private static final class AudioPacket {
        final byte[] data;
        final int flags;
        final long ptsUs;

        AudioPacket(byte[] data, int flags, long ptsUs) {
            this.data = data;
            this.flags = flags;
            this.ptsUs = ptsUs;
        }
    }

    private static final class EncodedAudioTrack {
        final MediaFormat format;
        final List<AudioPacket> packets;

        EncodedAudioTrack(MediaFormat format, List<AudioPacket> packets) {
            this.format = format;
            this.packets = packets;
        }
    }

    private PromptVideoEncoder() {}

    public static List<Scene> buildScenesFromPrompt(String prompt, boolean teluguMode) {
        String clean = (prompt == null || prompt.trim().isEmpty())
                ? "Code On The Go లో Android App Build చేయడం ఎలా?"
                : prompt.trim();
        String[] parts = clean.split("[.!?\\n|]+");
        List<String> valid = new ArrayList<>();
        for (String p : parts) {
            if (!p.trim().isEmpty()) valid.add(p.trim());
        }
        String topic = valid.isEmpty() ? clean : valid.get(0);
        String beat1 = valid.size() > 1
                ? valid.get(1)
                : (teluguMode ? "మొదటి 3 సెకన్లలోనే బలమైన హుక్ మరియు స్పష్టమైన ఉదాహరణ." : "Start with a 3-second hook and clear visual proof.");
        String beat2 = valid.size() > 2
                ? valid.get(2)
                : (teluguMode ? "ప్రతి స్టెప్‌ను స్క్రీన్ క్యాప్షన్లతో వివరించండి." : "Walk through each step with crisp captions.");
        String cta = teluguMode
                ? "వీడియో నచ్చితే Save & Share చేసి సబ్‌స్క్రైబ్ చేయండి!"
                : "Save, share, and subscribe for the next Telugu + English guide!";

        List<Scene> scenes = new ArrayList<>();
        scenes.add(new Scene("01 · HOOK (0-3s)", topic, teluguMode ? "పూర్తి గైడ్ ఇప్పుడే చూద్దాం!" : "Zero API Key Offline Video"));
        scenes.add(new Scene("02 · CORE IDEA", teluguMode ? "ముఖ్యమైన స్టెప్ #1" : "Key Insight", beat1));
        scenes.add(new Scene("03 · WALKTHROUGH", teluguMode ? "స్టెప్-బై-స్టెప్" : "Step-by-Step Flow", beat2));
        scenes.add(new Scene("04 · LOOP & CTA", teluguMode ? "తదుపరి యాక్షన్" : "Follow & Share", cta));
        return scenes;
    }

    public static Bitmap loadScaledBitmap(Context context, Uri uri, int maxDim) {
        if (uri == null) return null;
        try {
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            try (InputStream in = context.getContentResolver().openInputStream(uri)) {
                if (in == null) return null;
                BitmapFactory.decodeStream(in, null, bounds);
            }
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null;

            int sampleSize = 1;
            int w = bounds.outWidth;
            int h = bounds.outHeight;
            while ((w / (sampleSize * 2)) >= maxDim && (h / (sampleSize * 2)) >= maxDim) {
                sampleSize *= 2;
            }

            BitmapFactory.Options decodeOpts = new BitmapFactory.Options();
            decodeOpts.inSampleSize = sampleSize;
            decodeOpts.inPreferredConfig = Bitmap.Config.ARGB_8888;
            Bitmap decoded;
            try (InputStream in = context.getContentResolver().openInputStream(uri)) {
                if (in == null) return null;
                decoded = BitmapFactory.decodeStream(in, null, decodeOpts);
            }
            if (decoded == null) return null;

            int rotation = 0;
            try (InputStream exifIn = context.getContentResolver().openInputStream(uri)) {
                if (exifIn != null) {
                    ExifInterface exif = new ExifInterface(exifIn);
                    int ori = exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                    if (ori == ExifInterface.ORIENTATION_ROTATE_90) rotation = 90;
                    else if (ori == ExifInterface.ORIENTATION_ROTATE_180) rotation = 180;
                    else if (ori == ExifInterface.ORIENTATION_ROTATE_270) rotation = 270;
                }
            } catch (Exception ignored) {
            }

            if (rotation != 0) {
                Matrix m = new Matrix();
                m.postRotate(rotation);
                Bitmap rotated = Bitmap.createBitmap(decoded, 0, 0, decoded.getWidth(), decoded.getHeight(), m, true);
                if (rotated != decoded) decoded.recycle();
                return rotated;
            }
            return decoded;
        } catch (Exception ignored) {
            return null;
        }
    }

    public static File renderPromptVideo(
            Context context,
            List<Scene> scenes,
            List<Bitmap> photos,
            boolean portraitShorts,
            int secondsPerScene,
            int soundMode,
            boolean teluguVoice
    ) throws IOException {
        return renderPromptVideo(context, scenes, photos, portraitShorts, secondsPerScene, soundMode, teluguVoice, VFX_FIRE);
    }

    public static File renderPromptVideo(
            Context context,
            List<Scene> scenes,
            List<Bitmap> photos,
            boolean portraitShorts,
            int secondsPerScene,
            int soundMode,
            boolean teluguVoice,
            int vfxStyle
    ) throws IOException {
        return renderPromptVideo(context, scenes, photos, portraitShorts, secondsPerScene, soundMode, teluguVoice, vfxStyle, false, null);
    }

    public static File renderPromptVideo(
            Context context,
            List<Scene> scenes,
            List<Bitmap> photos,
            boolean portraitShorts,
            int secondsPerScene,
            int soundMode,
            boolean teluguVoice,
            int vfxStyle,
            boolean fullPhotoOnly,
            File customAudioFile
    ) throws IOException {
        return renderPromptVideo(context, scenes, photos, portraitShorts, secondsPerScene, soundMode, teluguVoice, vfxStyle, fullPhotoOnly, customAudioFile, true);
    }

    public static File renderPromptVideo(
            Context context,
            List<Scene> scenes,
            List<Bitmap> photos,
            boolean portraitShorts,
            int secondsPerScene,
            int soundMode,
            boolean teluguVoice,
            int vfxStyle,
            boolean fullPhotoOnly,
            File customAudioFile,
            boolean fullHd1080p
    ) throws IOException {
        int totalSeconds = Math.max(4, scenes.size() * secondsPerScene);
        return renderPromptVideoWithDuration(context, scenes, photos, portraitShorts, totalSeconds, soundMode, teluguVoice, vfxStyle, fullPhotoOnly, customAudioFile, fullHd1080p, null);
    }

    public static File renderPromptVideoWithDuration(
            Context context,
            List<Scene> scenes,
            List<Bitmap> photos,
            boolean portraitShorts,
            int totalSeconds,
            int soundMode,
            boolean teluguVoice,
            int vfxStyle,
            boolean fullPhotoOnly,
            File customAudioFile,
            boolean fullHd1080p,
            ProgressListener progressListener
    ) throws IOException {
        File outDir = new File(context.getCacheDir(), "videos");
        if (!outDir.exists() && !outDir.mkdirs()) {
            throw new IOException("Unable to create videos directory");
        }
        File mp4File = new File(outDir, "rs_riya_video_" + System.currentTimeMillis() + ".mp4");

        int safeTotalSeconds = Math.max(4, totalSeconds);
        EncodedAudioTrack encodedAudio = null;
        if (soundMode != SOUND_SILENT) {
            try {
                short[] pcm = buildPcmAudioTrack(context, scenes, safeTotalSeconds, soundMode, teluguVoice, customAudioFile);
                encodedAudio = encodePcmToAac(pcm);
            } catch (Exception ignored) {
                encodedAudio = null;
            }
        }

        if (fullHd1080p) {
            try {
                int w1080 = portraitShorts ? 1080 : 1920;
                int h1080 = portraitShorts ? 1920 : 1080;
                encodeVideoToMp4(mp4File, w1080, h1080, 10_000_000, scenes, photos, portraitShorts, safeTotalSeconds, vfxStyle, fullPhotoOnly, encodedAudio, progressListener);
                return mp4File;
            } catch (Exception ignored) {
                if (mp4File.exists()) mp4File.delete();
            }
        }

        int w720 = portraitShorts ? 720 : 1280;
        int h720 = portraitShorts ? 1280 : 720;
        encodeVideoToMp4(mp4File, w720, h720, 6_000_000, scenes, photos, portraitShorts, safeTotalSeconds, vfxStyle, fullPhotoOnly, encodedAudio, progressListener);
        return mp4File;
    }

    private static void encodeVideoToMp4(
            File mp4File,
            int width,
            int height,
            int bitrate,
            List<Scene> scenes,
            List<Bitmap> photos,
            boolean portraitShorts,
            int totalSeconds,
            int vfxStyle,
            boolean fullPhotoOnly,
            EncodedAudioTrack encodedAudio,
            ProgressListener progressListener
    ) throws IOException {
        int fps = VIDEO_FPS;
        int totalFrames = Math.max(fps * 4, totalSeconds * fps);
        float framesPerScene = totalFrames / (float) Math.max(1, scenes.size());
        int secondsPerScene = Math.max(1, Math.round(totalSeconds / (float) Math.max(1, scenes.size())));

        MediaFormat format = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, width, height);
        format.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
        format.setInteger(MediaFormat.KEY_BIT_RATE, bitrate);
        format.setInteger(MediaFormat.KEY_FRAME_RATE, fps);
        format.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1);
        try {
            format.setInteger(MediaFormat.KEY_BITRATE_MODE, MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_VBR);
        } catch (Exception ignored) {}

        MediaCodec codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC);
        codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        Surface inputSurface = codec.createInputSurface();
        codec.start();

        MediaMuxer muxer = new MediaMuxer(mp4File.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
        MediaCodec.BufferInfo bufferInfo = new MediaCodec.BufferInfo();
        long[] muxerState = new long[]{-1L, 0L, -1L}; // [videoTrackIndex, started(0/1), lastVideoPtsUs]
        int lastPct = -5;

        try {
            for (int f = 0; f < totalFrames; f++) {
                int sIdx = Math.min(scenes.size() - 1, (int) (f / framesPerScene));
                float progress = Math.max(0f, Math.min(1f, (f - sIdx * framesPerScene) / framesPerScene));
                Bitmap scenePhoto = (photos != null && !photos.isEmpty())
                        ? photos.get(sIdx % photos.size())
                        : null;

                Canvas canvas = inputSurface.lockCanvas(null);
                try {
                    drawScene(canvas, width, height, scenes.get(sIdx), scenePhoto, sIdx, scenes.size(), progress, secondsPerScene, portraitShorts, vfxStyle, fullPhotoOnly);
                } finally {
                    inputSurface.unlockCanvasAndPost(canvas);
                }

                drainVideoEncoder(codec, muxer, bufferInfo, muxerState, encodedAudio, false);

                if (progressListener != null) {
                    int pct = Math.min(99, (int) (((f + 1) * 100L) / totalFrames));
                    if (pct >= lastPct + 5 || f == totalFrames - 1) {
                        lastPct = pct;
                        progressListener.onProgress(pct, f + 1, totalFrames);
                    }
                }
            }

            codec.signalEndOfInputStream();
            drainVideoEncoder(codec, muxer, bufferInfo, muxerState, encodedAudio, true);
            if (progressListener != null) {
                progressListener.onProgress(100, totalFrames, totalFrames);
            }
        } finally {
            try {
                codec.stop();
            } catch (Exception ignored) {}
            codec.release();
            inputSurface.release();
            if (muxerState[1] == 1L) {
                try {
                    muxer.stop();
                } catch (Exception ignored) {}
            }
            muxer.release();
        }
    }

    private static short[] buildPcmAudioTrack(
            Context context,
            List<Scene> scenes,
            int totalSeconds,
            int soundMode,
            boolean teluguVoice,
            File customAudioFile
    ) {
        int totalSamples = totalSeconds * SAMPLE_RATE;

        if (soundMode == SOUND_CUSTOM && customAudioFile != null && customAudioFile.exists()) {
            short[] customPcm = decodeAudioFileToPcm(customAudioFile, totalSamples);
            if (customPcm != null) {
                return customPcm;
            }
        }

        short[] pcm = new short[totalSamples];

        short[] voicePcm = null;
        if (soundMode == SOUND_VOICE_AND_MUSIC) {
            voicePcm = synthesizeOfflineTts(context, scenes, totalSamples, teluguVoice);
        }

        double[] rootFreqs = {261.63, 196.00, 220.00, 174.61}; // C4, G3, A3, F3
        double[] fifthFreqs = {392.00, 293.66, 329.63, 261.63};
        double[] chimeFreqs = {523.25, 587.33, 659.25, 783.99};

        int samplesPerScene = Math.max(1, totalSamples / Math.max(1, scenes.size()));
        boolean beatMode = (soundMode == SOUND_BEAT);

        for (int i = 0; i < totalSamples; i++) {
            double t = i / (double) SAMPLE_RATE;
            int sIdx = Math.min(scenes.size() - 1, i / samplesPerScene);
            double sceneT = (i % samplesPerScene) / (double) SAMPLE_RATE;

            // Smooth ambient chord pad
            double pad = Math.sin(2.0 * Math.PI * rootFreqs[sIdx % rootFreqs.length] * t) * 0.14
                    + Math.sin(2.0 * Math.PI * fifthFreqs[sIdx % fifthFreqs.length] * t) * 0.10;

            // Sub-bass impact boom on scene transition cut
            double boom = 0.0;
            if (sceneT < 0.45) {
                double boomEnv = Math.exp(-sceneT * 8.5);
                double boomFreq = 46.0 + 95.0 * Math.exp(-sceneT * 14.0);
                boom = Math.sin(2.0 * Math.PI * boomFreq * sceneT) * boomEnv * (beatMode ? 0.34 : 0.22);
            }

            // Transition chime
            double chimeEnv = Math.exp(-sceneT * 4.5);
            double chime = Math.sin(2.0 * Math.PI * chimeFreqs[sIdx % chimeFreqs.length] * t) * chimeEnv * 0.20;

            double beat = 0.0;
            if (beatMode) {
                double beatCycle = t % 0.5; // 120 BPM
                double kickEnv = Math.exp(-beatCycle * 24.0);
                double kickFreq = 48.0 + 92.0 * Math.exp(-beatCycle * 32.0);
                beat += Math.sin(2.0 * Math.PI * kickFreq * beatCycle) * kickEnv * 0.38;

                // Snare + hi-hat snap on off-beats
                double halfBeat = (t + 0.25) % 0.5;
                if (halfBeat < 0.07) {
                    double noise = (((i * 1103515245 + 12345) & 0xFF) / 128.0 - 1.0);
                    beat += noise * Math.exp(-halfBeat * 45.0) * 0.14;
                }
            }

            // Fade in/out across whole clip
            double edgeEnv = 1.0;
            if (i < SAMPLE_RATE / 5) edgeEnv = i / (double) (SAMPLE_RATE / 5);
            else if (i > totalSamples - SAMPLE_RATE / 2) edgeEnv = (totalSamples - i) / (double) (SAMPLE_RATE / 2);

            double musicSample = (pad + boom + chime + beat) * edgeEnv;
            double combined = musicSample;
            if (voicePcm != null) {
                double v = voicePcm[i] / 32767.0;
                combined = musicSample * 0.24 + v * 0.92;
            }

            double clamped = Math.max(-0.95, Math.min(0.95, combined));
            pcm[i] = (short) (clamped * 32767.0);
        }
        return pcm;
    }

    private static short[] decodeAudioFileToPcm(File audioFile, int targetSamples) {
        MediaExtractor extractor = new MediaExtractor();
        MediaCodec decoder = null;
        try {
            extractor.setDataSource(audioFile.getAbsolutePath());
            int audioTrackIndex = -1;
            MediaFormat trackFormat = null;
            for (int i = 0; i < extractor.getTrackCount(); i++) {
                MediaFormat fmt = extractor.getTrackFormat(i);
                String mime = fmt.getString(MediaFormat.KEY_MIME);
                if (mime != null && mime.startsWith("audio/")) {
                    audioTrackIndex = i;
                    trackFormat = fmt;
                    break;
                }
            }
            if (audioTrackIndex < 0 || trackFormat == null) return null;

            extractor.selectTrack(audioTrackIndex);
            String mime = trackFormat.getString(MediaFormat.KEY_MIME);
            if (mime == null) return null;

            int srcRate = trackFormat.containsKey(MediaFormat.KEY_SAMPLE_RATE)
                    ? trackFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE)
                    : SAMPLE_RATE;
            int channels = trackFormat.containsKey(MediaFormat.KEY_CHANNEL_COUNT)
                    ? trackFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
                    : 1;

            decoder = MediaCodec.createDecoderByType(mime);
            decoder.configure(trackFormat, null, null, 0);
            decoder.start();

            ByteArrayOutputStream monoPcmBytes = new ByteArrayOutputStream();
            int maxNeededSrcFrames = (int) Math.ceil((targetSamples / (double) SAMPLE_RATE) * Math.max(8000, srcRate)) + srcRate;
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            boolean inputDone = false;
            boolean outputDone = false;

            while (!outputDone && (monoPcmBytes.size() / 2) < maxNeededSrcFrames) {
                if (!inputDone) {
                    int inIdx = decoder.dequeueInputBuffer(10_000);
                    if (inIdx >= 0) {
                        ByteBuffer inBuf = decoder.getInputBuffer(inIdx);
                        if (inBuf != null) {
                            int sampleSize = extractor.readSampleData(inBuf, 0);
                            if (sampleSize < 0) {
                                decoder.queueInputBuffer(inIdx, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                                inputDone = true;
                            } else {
                                decoder.queueInputBuffer(inIdx, 0, sampleSize, extractor.getSampleTime(), 0);
                                extractor.advance();
                            }
                        }
                    }
                }

                int outIdx = decoder.dequeueOutputBuffer(info, 10_000);
                if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    MediaFormat outFmt = decoder.getOutputFormat();
                    if (outFmt.containsKey(MediaFormat.KEY_SAMPLE_RATE)) {
                        srcRate = outFmt.getInteger(MediaFormat.KEY_SAMPLE_RATE);
                    }
                    if (outFmt.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) {
                        channels = outFmt.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
                    }
                } else if (outIdx >= 0) {
                    ByteBuffer outBuf = decoder.getOutputBuffer(outIdx);
                    if (outBuf != null && info.size > 0) {
                        byte[] chunk = new byte[info.size];
                        outBuf.position(info.offset);
                        outBuf.limit(info.offset + info.size);
                        outBuf.get(chunk);
                        ByteBuffer pcmView = ByteBuffer.wrap(chunk).order(ByteOrder.LITTLE_ENDIAN);
                        int ch = Math.max(1, channels);
                        int frameBytes = ch * 2;
                        int frameCount = chunk.length / frameBytes;
                        for (int f = 0; f < frameCount; f++) {
                            int sum = 0;
                            for (int c = 0; c < ch; c++) {
                                sum += pcmView.getShort((f * ch + c) * 2);
                            }
                            short mono = (short) (sum / ch);
                            monoPcmBytes.write(mono & 0xFF);
                            monoPcmBytes.write((mono >> 8) & 0xFF);
                        }
                    }
                    decoder.releaseOutputBuffer(outIdx, false);
                    if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                        outputDone = true;
                    }
                }
            }

            byte[] raw = monoPcmBytes.toByteArray();
            int srcFrames = raw.length / 2;
            if (srcFrames <= 0) return null;

            ByteBuffer srcView = ByteBuffer.wrap(raw).order(ByteOrder.LITTLE_ENDIAN);
            short[] out = new short[targetSamples];
            double ratio = Math.max(8000, srcRate) / (double) SAMPLE_RATE;
            for (int i = 0; i < targetSamples; i++) {
                int sPos = ((int) (i * ratio)) % srcFrames;
                double sample = srcView.getShort(sPos * 2);
                double fade = 1.0;
                if (i < SAMPLE_RATE / 6) fade = i / (double) (SAMPLE_RATE / 6);
                else if (i > targetSamples - SAMPLE_RATE / 2) fade = (targetSamples - i) / (double) (SAMPLE_RATE / 2);
                out[i] = (short) Math.max(-32767, Math.min(32767, sample * fade));
            }
            return out;
        } catch (Exception ignored) {
            return null;
        } finally {
            if (decoder != null) {
                try {
                    decoder.stop();
                } catch (Exception ignored) {}
                decoder.release();
            }
            try {
                extractor.release();
            } catch (Exception ignored) {}
        }
    }

    private static short[] synthesizeOfflineTts(
            Context context,
            List<Scene> scenes,
            int targetSamples,
            boolean teluguVoice
    ) {
        StringBuilder script = new StringBuilder();
        for (Scene s : scenes) {
            script.append(s.heading).append(". ").append(s.caption).append(". ");
        }
        final File wavFile = new File(context.getCacheDir(), "tts_voice_" + System.currentTimeMillis() + ".wav");
        final CountDownLatch initLatch = new CountDownLatch(1);
        final CountDownLatch synthLatch = new CountDownLatch(1);
        final boolean[] ok = {false};
        final TextToSpeech[] ttsHolder = {null};

        try {
            ttsHolder[0] = new TextToSpeech(context.getApplicationContext(), status -> {
                ok[0] = (status == TextToSpeech.SUCCESS);
                initLatch.countDown();
            });
            if (!initLatch.await(3, TimeUnit.SECONDS) || !ok[0]) {
                return null;
            }

            TextToSpeech tts = ttsHolder[0];
            Locale desired = teluguVoice ? new Locale("te", "IN") : Locale.US;
            int res = tts.setLanguage(desired);
            if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                tts.setLanguage(Locale.US);
            }
            tts.setSpeechRate(1.05f);

            final boolean[] synthDone = {false};
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String utteranceId) {}
                @Override public void onDone(String utteranceId) {
                    synthDone[0] = true;
                    synthLatch.countDown();
                }
                @Override public void onError(String utteranceId) {
                    synthLatch.countDown();
                }
            });

            Bundle params = new Bundle();
            int callRes = tts.synthesizeToFile(script.toString(), params, wavFile, "creator_tts");
            if (callRes != TextToSpeech.SUCCESS) return null;

            synthLatch.await(7, TimeUnit.SECONDS);
            if (!synthDone[0] || !wavFile.exists() || wavFile.length() < 64) return null;

            return readAndResampleWav(wavFile, targetSamples);
        } catch (Exception ignored) {
            return null;
        } finally {
            if (ttsHolder[0] != null) {
                try {
                    ttsHolder[0].shutdown();
                } catch (Exception ignored) {}
            }
            if (wavFile.exists()) {
                wavFile.delete();
            }
        }
    }

    private static short[] readAndResampleWav(File wavFile, int targetSamples) throws IOException {
        byte[] bytes;
        try (FileInputStream fis = new FileInputStream(wavFile);
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[4096];
            int r;
            while ((r = fis.read(buf)) != -1) bos.write(buf, 0, r);
            bytes = bos.toByteArray();
        }
        if (bytes.length < 44) return null;

        ByteBuffer hdr = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN);
        int channels = hdr.getShort(22) & 0xFFFF;
        int srcRate = hdr.getInt(24);
        int bitsPerSample = hdr.getShort(34) & 0xFFFF;
        if (srcRate <= 0 || bitsPerSample != 16 || channels <= 0) return null;

        int dataOffset = 44;
        for (int i = 12; i < bytes.length - 8; i++) {
            if (bytes[i] == 'd' && bytes[i + 1] == 'a' && bytes[i + 2] == 't' && bytes[i + 3] == 'a') {
                dataOffset = i + 8;
                break;
            }
        }
        int frameBytes = channels * 2;
        int srcFrames = (bytes.length - dataOffset) / frameBytes;
        if (srcFrames <= 0) return null;

        short[] monoSrc = new short[srcFrames];
        for (int f = 0; f < srcFrames; f++) {
            int pos = dataOffset + f * frameBytes;
            monoSrc[f] = hdr.getShort(pos);
        }

        short[] out = new short[targetSamples];
        double ratio = srcRate / (double) SAMPLE_RATE;
        for (int i = 0; i < targetSamples; i++) {
            int sPos = (int) (i * ratio);
            if (sPos >= srcFrames) break;
            out[i] = monoSrc[sPos];
        }
        return out;
    }

    private static EncodedAudioTrack encodePcmToAac(short[] pcm) throws IOException {
        MediaFormat format = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, SAMPLE_RATE, 1);
        format.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
        format.setInteger(MediaFormat.KEY_BIT_RATE, 96_000);
        format.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);

        MediaCodec codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
        codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        codec.start();

        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
        List<AudioPacket> packets = new ArrayList<>();
        MediaFormat outputFormat = null;
        int offset = 0;
        boolean inputDone = false;
        boolean outputDone = false;
        long lastAudioPtsUs = -1L;

        try {
            while (!outputDone) {
                if (!inputDone) {
                    int inIdx = codec.dequeueInputBuffer(10_000);
                    if (inIdx >= 0) {
                        ByteBuffer inBuf = codec.getInputBuffer(inIdx);
                        if (inBuf != null) {
                            inBuf.clear();
                            inBuf.order(ByteOrder.LITTLE_ENDIAN);
                            if (offset >= pcm.length) {
                                long ptsUs = (offset * 1_000_000L) / SAMPLE_RATE;
                                codec.queueInputBuffer(inIdx, 0, 0, ptsUs, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                                inputDone = true;
                            } else {
                                int maxShorts = inBuf.remaining() / 2;
                                int chunk = Math.min(Math.min(1024, maxShorts), pcm.length - offset);
                                for (int k = 0; k < chunk; k++) {
                                    inBuf.putShort(pcm[offset + k]);
                                }
                                long ptsUs = (offset * 1_000_000L) / SAMPLE_RATE;
                                codec.queueInputBuffer(inIdx, 0, chunk * 2, ptsUs, 0);
                                offset += chunk;
                            }
                        }
                    }
                }

                int outIdx = codec.dequeueOutputBuffer(info, 10_000);
                if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    outputFormat = codec.getOutputFormat();
                } else if (outIdx >= 0) {
                    ByteBuffer outBuf = codec.getOutputBuffer(outIdx);
                    if (outBuf != null && info.size > 0 && (info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0) {
                        byte[] copy = new byte[info.size];
                        outBuf.position(info.offset);
                        outBuf.limit(info.offset + info.size);
                        outBuf.get(copy);
                        long pts = Math.max(info.presentationTimeUs, lastAudioPtsUs + 1L);
                        lastAudioPtsUs = pts;
                        packets.add(new AudioPacket(copy, info.flags & ~MediaCodec.BUFFER_FLAG_END_OF_STREAM, pts));
                    }
                    codec.releaseOutputBuffer(outIdx, false);
                    if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                        outputDone = true;
                    }
                }
            }
        } finally {
            try {
                codec.stop();
            } catch (Exception ignored) {}
            codec.release();
        }
        return (outputFormat != null && !packets.isEmpty()) ? new EncodedAudioTrack(outputFormat, packets) : null;
    }

    private static void drainVideoEncoder(
            MediaCodec codec,
            MediaMuxer muxer,
            MediaCodec.BufferInfo info,
            long[] muxerState,
            EncodedAudioTrack encodedAudio,
            boolean endOfStream
    ) {
        final int timeoutUs = 10_000;
        while (true) {
            int outIndex = codec.dequeueOutputBuffer(info, timeoutUs);
            if (outIndex == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!endOfStream) break;
            } else if (outIndex == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                if (muxerState[1] == 1L) throw new IllegalStateException("Format changed twice");
                muxerState[0] = muxer.addTrack(codec.getOutputFormat());
                int audioTrack = -1;
                if (encodedAudio != null) {
                    audioTrack = muxer.addTrack(encodedAudio.format);
                }
                muxer.start();
                muxerState[1] = 1L;
                if (audioTrack >= 0) {
                    MediaCodec.BufferInfo aInfo = new MediaCodec.BufferInfo();
                    for (AudioPacket pkt : encodedAudio.packets) {
                        aInfo.set(0, pkt.data.length, pkt.ptsUs, pkt.flags);
                        muxer.writeSampleData(audioTrack, ByteBuffer.wrap(pkt.data), aInfo);
                    }
                }
            } else if (outIndex >= 0) {
                ByteBuffer encoded = codec.getOutputBuffer(outIndex);
                if (encoded != null && info.size > 0 && (info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0 && muxerState[1] == 1L) {
                    long pts = muxerState[2] < 0 ? 0L : muxerState[2] + FRAME_DURATION_US;
                    info.presentationTimeUs = pts;
                    muxerState[2] = pts;
                    encoded.position(info.offset);
                    encoded.limit(info.offset + info.size);
                    muxer.writeSampleData((int) muxerState[0], encoded, info);
                }
                codec.releaseOutputBuffer(outIndex, false);
                if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                    break;
                }
            }
        }
    }

    private static void drawScene(
            Canvas canvas,
            int w,
            int h,
            Scene scene,
            Bitmap photo,
            int sceneIndex,
            int totalScenes,
            float progress,
            int secondsPerScene,
            boolean portrait,
            int vfxStyle,
            boolean fullPhotoOnly
    ) {
        canvas.setDrawFilter(new PaintFlagsDrawFilter(0, Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG | Paint.DITHER_FLAG));
        canvas.drawColor(Color.parseColor("#090D16"));

        int baseW = portrait ? 720 : 1280;
        int baseH = portrait ? 1280 : 720;
        float uiScale = w / (float) baseW;

        float sceneSeconds = progress * secondsPerScene;
        float beatPhase = (sceneSeconds * 2.0f) % 1.0f;
        float beatKick = (vfxStyle == VFX_CLEAN) ? 0f : (float) Math.exp(-beatPhase * 7.5);
        float cutFlash = (vfxStyle == VFX_CLEAN) ? 0f : Math.max(0f, 1.0f - (progress / 0.14f));
        float shakeAmp = (vfxStyle == VFX_CLEAN) ? 0f : (progress < 0.12f ? cutFlash * 7f : 0f);
        float shakeX = (float) Math.sin(progress * 85f + sceneIndex * 3f) * shakeAmp;
        float shakeY = (float) Math.cos(progress * 74f + sceneIndex * 5f) * (shakeAmp * 0.7f);

        boolean hasPhoto = photo != null && !photo.isRecycled();
        if (hasPhoto) {
            float scale = Math.max(w / (float) photo.getWidth(), h / (float) photo.getHeight());
            float zoomDir = (sceneIndex % 2 == 0) ? 1f : -1f;
            float baseZoom = zoomDir > 0 ? (1.01f + 0.09f * progress) : (1.10f - 0.08f * progress);
            float kenBurnsZoom = baseZoom + beatKick * 0.015f;
            float drawW = photo.getWidth() * scale * kenBurnsZoom;
            float drawH = photo.getHeight() * scale * kenBurnsZoom;
            float panX = ((w - drawW) * 0.5f) + ((progress - 0.5f) * 24f * uiScale * zoomDir) + shakeX * uiScale;
            float panY = ((h - drawH) * 0.5f) + ((progress - 0.5f) * 12f * uiScale) + shakeY * uiScale;
            RectF dst = new RectF(panX, panY, panX + drawW, panY + drawH);
            Paint photoPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG | Paint.DITHER_FLAG);
            canvas.drawBitmap(photo, null, dst, photoPaint);

            Paint gradientPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            if (fullPhotoOnly) {
                gradientPaint.setShader(new LinearGradient(
                        0, 0, 0, h,
                        new int[]{Color.parseColor("#28090D16"), Color.TRANSPARENT, Color.TRANSPARENT, Color.parseColor("#70090D16")},
                        new float[]{0f, 0.25f, 0.75f, 1f},
                        Shader.TileMode.CLAMP
                ));
            } else {
                gradientPaint.setShader(new LinearGradient(
                        0, 0, 0, h,
                        new int[]{Color.parseColor("#24090D16"), Color.TRANSPARENT, Color.parseColor("#DC090D16")},
                        new float[]{0f, 0.45f, 1f},
                        Shader.TileMode.CLAMP
                ));
            }
            canvas.drawRect(0, 0, w, h, gradientPaint);
        }

        canvas.save();
        canvas.scale(uiScale, uiScale);
        int lw = baseW;
        int lh = baseH;

        // Fire / Neon Bottom Glow & Rising Ember Sparks VFX
        if (vfxStyle != VFX_CLEAN) {
            boolean isFire = (vfxStyle == VFX_FIRE);
            int glowTop = (int) (lh * 0.62f);
            int glowColor = isFire
                    ? Color.argb((int) (46 + beatKick * 42), 249, 115, 22)
                    : Color.argb((int) (42 + beatKick * 38), 14, 165, 233);
            Paint glowPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            glowPaint.setShader(new LinearGradient(
                    0, glowTop, 0, lh,
                    new int[]{Color.TRANSPARENT, glowColor},
                    new float[]{0f, 1f},
                    Shader.TileMode.CLAMP
            ));
            canvas.drawRect(0, glowTop, lw, lh, glowPaint);

            Paint sparkPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            int sparkCount = 24;
            for (int i = 0; i < sparkCount; i++) {
                float seed = (i * 137.5f + sceneIndex * 53.1f) % 100f;
                float life = ((progress * (1.15f + (i % 4) * 0.28f)) + (seed / 100f)) % 1.0f;
                float px = ((seed / 100f) * lw + (float) Math.sin(life * 8f + i) * 28f + lw) % lw;
                float py = lh - life * (lh * 0.88f);
                float radius = 2.0f + (i % 4) * 1.3f + beatKick * 1.4f;
                int alpha = Math.max(0, Math.min(255, (int) (Math.sin(life * Math.PI) * 215f)));
                if (isFire) {
                    sparkPaint.setColor(i % 3 == 0 ? Color.argb(alpha, 253, 224, 71) : Color.argb(alpha, 251, 146, 60));
                } else {
                    sparkPaint.setColor(i % 2 == 0 ? Color.argb(alpha, 56, 189, 248) : Color.argb(alpha, 245, 158, 11));
                }
                canvas.drawCircle(px, py, radius, sparkPaint);
            }

            // Anamorphic light sweep on scene entry
            if (progress < 0.45f) {
                float sweepX = (progress / 0.45f) * (lw + 300f) - 150f;
                int sweepMid = isFire ? Color.argb(38, 251, 191, 36) : Color.argb(38, 56, 189, 248);
                Paint sweepPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
                sweepPaint.setShader(new LinearGradient(
                        sweepX - 90f, 0, sweepX + 90f, lh,
                        new int[]{Color.TRANSPARENT, sweepMid, Color.TRANSPARENT},
                        new float[]{0f, 0.5f, 1f},
                        Shader.TileMode.CLAMP
                ));
                canvas.drawRect(0, 0, lw, lh, sweepPaint);
            }
        }

        // Top gold accent bar + RS RIYA PRO badge
        Paint accentPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        accentPaint.setColor(vfxStyle == VFX_NEON ? Color.parseColor("#38BDF8") : Color.parseColor("#F59E0B"));
        canvas.drawRect(0, 0, lw, 10, accentPaint);

        int badgeLeft = portrait ? 40 : 56;
        Paint badgeBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        badgeBg.setColor(Color.parseColor("#B0090D16"));
        canvas.drawRoundRect(badgeLeft, 28, badgeLeft + 178, 64, 18, 18, badgeBg);

        Paint badgeStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        badgeStroke.setStyle(Paint.Style.STROKE);
        badgeStroke.setStrokeWidth(2f);
        badgeStroke.setColor(Color.parseColor("#F59E0B"));
        canvas.drawRoundRect(badgeLeft, 28, badgeLeft + 178, 64, 18, 18, badgeStroke);

        TextPaint badgeText = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        badgeText.setColor(Color.parseColor("#FBBF24"));
        badgeText.setTextSize(17f);
        badgeText.setFakeBoldText(true);
        canvas.drawText("RS RIYA · PRO", badgeLeft + 22, 52, badgeText);

        int pad = portrait ? 42 : 64;

        if (!fullPhotoOnly || !hasPhoto) {
            float cardLeft = pad + shakeX * 0.35f;
            float cardRight = lw - pad + shakeX * 0.35f;
            int cardTop = (int) ((hasPhoto
                    ? (portrait ? (int) (lh * 0.58f) : (int) (lh * 0.50f))
                    : (portrait ? 150 : 96)) + shakeY * 0.35f);
            int cardBottom = (int) (lh - (portrait ? 136 : 98) + shakeY * 0.35f);

            Paint cardPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            cardPaint.setColor(hasPhoto ? Color.parseColor("#CC090D16") : Color.parseColor("#131B2E"));
            canvas.drawRoundRect(cardLeft, cardTop, cardRight, cardBottom, 24, 24, cardPaint);

            Paint cardBorder = new Paint(Paint.ANTI_ALIAS_FLAG);
            cardBorder.setStyle(Paint.Style.STROKE);
            cardBorder.setStrokeWidth(2.5f);
            cardBorder.setColor(vfxStyle == VFX_NEON ? Color.parseColor("#8838BDF8") : Color.parseColor("#88F59E0B"));
            canvas.drawRoundRect(cardLeft, cardTop, cardRight, cardBottom, 24, 24, cardBorder);

            TextPaint labelPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
            labelPaint.setColor(Color.parseColor("#FBBF24"));
            labelPaint.setTextSize(portrait ? 22f : 19f);
            labelPaint.setFakeBoldText(true);
            canvas.drawText(scene.label, cardLeft + 32, cardTop + 46, labelPaint);

            TextPaint titlePaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
            titlePaint.setColor(Color.parseColor("#F8FAFC"));
            titlePaint.setTextSize(hasPhoto ? (portrait ? 31f : 30f) : (portrait ? 38f : 40f));
            titlePaint.setFakeBoldText(true);

            int contentW = lw - (pad * 2) - 64;
            StaticLayout titleLayout = StaticLayout.Builder
                    .obtain(scene.heading, 0, scene.heading.length(), titlePaint, contentW)
                    .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                    .setLineSpacing(4f, 1.15f)
                    .build();

            canvas.save();
            canvas.translate(cardLeft + 32, cardTop + 72);
            titleLayout.draw(canvas);
            canvas.restore();

            TextPaint bodyPaint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
            bodyPaint.setColor(Color.parseColor("#E2E8F0"));
            bodyPaint.setTextSize(hasPhoto ? (portrait ? 24f : 22f) : (portrait ? 29f : 27f));

            StaticLayout bodyLayout = StaticLayout.Builder
                    .obtain(scene.caption, 0, scene.caption.length(), bodyPaint, contentW)
                    .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                    .setLineSpacing(5f, 1.18f)
                    .build();

            canvas.save();
            canvas.translate(cardLeft + 32, cardTop + 86 + titleLayout.getHeight() + 12);
            bodyLayout.draw(canvas);
            canvas.restore();
        }

        // Cut flash overlay at scene entry
        if (cutFlash > 0.01f) {
            Paint flashPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            int alpha = Math.max(0, Math.min(255, (int) (cutFlash * 75f)));
            flashPaint.setColor(vfxStyle == VFX_FIRE ? Color.argb(alpha, 253, 224, 71) : Color.argb(alpha, 255, 255, 255));
            canvas.drawRect(0, 0, lw, lh, flashPaint);
        }

        int barY = lh - (portrait ? 82 : 56);
        Paint barBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        barBg.setColor(Color.parseColor("#334155"));
        canvas.drawRoundRect(pad, barY, lw - pad, barY + 10, 5, 5, barBg);

        float frac = (sceneIndex + progress) / (float) totalScenes;
        canvas.drawRoundRect(pad, barY, pad + Math.max(16f, (lw - pad * 2) * frac), barY + 10, 5, 5, accentPaint);
        canvas.restore();
    }
}
`,
    },
  ];
}
