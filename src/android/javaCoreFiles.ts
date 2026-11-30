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
}
`,
    },
  ];
}
