import { getJavaCoreFiles } from '../android/javaCoreFiles';
import { getJavaToolFiles } from '../android/javaToolFiles';
import type { AndroidProjectFile } from '../android/gradleFiles';

export interface DesktopProjectFile {
  path: string;
  language: 'java' | 'gradle' | 'bat' | 'markdown';
  content: string;
}

const SHARED_PURE_JAVA_PATHS = new Set([
  'app/src/main/java/com/creatorstudio/telugu/model/CreatorLanguage.java',
  'app/src/main/java/com/creatorstudio/telugu/model/ToolType.java',
  'app/src/main/java/com/creatorstudio/telugu/model/CreatorSkill.java',
  'app/src/main/java/com/creatorstudio/telugu/model/HistoryEntry.java',
  'app/src/main/java/com/creatorstudio/telugu/skills/SkillRegistry.java',
  'app/src/main/java/com/creatorstudio/telugu/tools/ScriptWriterTool.java',
  'app/src/main/java/com/creatorstudio/telugu/tools/SeoTitleGeneratorTool.java',
  'app/src/main/java/com/creatorstudio/telugu/tools/ShortsPlannerTool.java',
  'app/src/main/java/com/creatorstudio/telugu/tools/ChannelAuditTool.java',
  'app/src/main/java/com/creatorstudio/telugu/tools/CommentAssistantTool.java',
]);

function adaptAndroidPureJavaToDesktop(file: AndroidProjectFile): DesktopProjectFile {
  const desktopPath = file.path.replace(/^app\/src\/main\/java\//, 'src/main/java/');
  let content = file.content;
  if (file.path.endsWith('HistoryEntry.java')) {
    // Replace org.json dependency in HistoryEntry with zero-dependency JsonCodec map conversion
    content = String.raw`package com.creatorstudio.telugu.model;

import java.util.LinkedHashMap;
import java.util.Map;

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

    public Map<String, Object> toMap() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", id);
        map.put("toolId", toolId);
        map.put("toolTitle", toolTitle);
        map.put("languageCode", languageCode);
        map.put("topic", topic);
        map.put("output", output);
        map.put("createdAt", createdAt);
        map.put("favorite", favorite);
        return map;
    }

    public static HistoryEntry fromMap(Map<String, Object> map) {
        return new HistoryEntry(
                str(map.get("id"), String.valueOf(System.currentTimeMillis())),
                str(map.get("toolId"), "script_writer"),
                str(map.get("toolTitle"), "Creator Tool"),
                str(map.get("languageCode"), "bilingual"),
                str(map.get("topic"), "Untitled"),
                str(map.get("output"), ""),
                str(map.get("createdAt"), ""),
                Boolean.TRUE.equals(map.get("favorite"))
        );
    }

    private static String str(Object val, String fallback) {
        return val instanceof String ? (String) val : fallback;
    }
}
`;
  }
  return {
    path: desktopPath,
    language: 'java',
    content,
  };
}

export function getWin11DesktopFiles(): DesktopProjectFile[] {
  const sharedPureJava = [...getJavaCoreFiles(), ...getJavaToolFiles()]
    .filter((f) => SHARED_PURE_JAVA_PATHS.has(f.path))
    .map(adaptAndroidPureJavaToDesktop);

  const desktopSpecificFiles: DesktopProjectFile[] = [
    {
      path: 'src/main/java/com/creatorstudio/desktop/JsonCodec.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.desktop;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Zero-dependency UTF-8 JSON parser and serializer for Windows 11 Desktop standalone builds.
 */
public final class JsonCodec {

    private final String src;
    private int pos;

    private JsonCodec(String src) {
        this.src = src;
        this.pos = 0;
    }

    public static Object parse(String json) {
        if (json == null || json.trim().isEmpty()) {
            throw new IllegalArgumentException("Empty JSON input");
        }
        JsonCodec parser = new JsonCodec(json);
        Object value = parser.readValue();
        parser.skipWhitespace();
        if (parser.pos < parser.src.length()) {
            throw new IllegalArgumentException("Unexpected trailing character at index " + parser.pos);
        }
        return value;
    }

    public static String stringify(Object value) {
        StringBuilder sb = new StringBuilder();
        writeValue(sb, value, 0);
        return sb.toString();
    }

    private Object readValue() {
        skipWhitespace();
        if (pos >= src.length()) {
            throw new IllegalArgumentException("Unexpected end of JSON");
        }
        char ch = src.charAt(pos);
        if (ch == '{') return readObject();
        if (ch == '[') return readArray();
        if (ch == '"') return readString();
        if (ch == 't' || ch == 'f') return readBoolean();
        if (ch == 'n') return readNull();
        if (ch == '-' || (ch >= '0' && ch <= '9')) return readNumber();
        throw new IllegalArgumentException("Unexpected char '" + ch + "' at index " + pos);
    }

    private Map<String, Object> readObject() {
        Map<String, Object> map = new LinkedHashMap<>();
        pos++; // '{'
        skipWhitespace();
        if (pos < src.length() && src.charAt(pos) == '}') {
            pos++;
            return map;
        }
        while (true) {
            skipWhitespace();
            String key = readString();
            skipWhitespace();
            expect(':');
            Object val = readValue();
            map.put(key, val);
            skipWhitespace();
            if (pos >= src.length()) throw new IllegalArgumentException("Unclosed JSON object");
            char next = src.charAt(pos++);
            if (next == '}') break;
            if (next != ',') throw new IllegalArgumentException("Expected ',' or '}' at index " + (pos - 1));
        }
        return map;
    }

    private List<Object> readArray() {
        List<Object> list = new ArrayList<>();
        pos++; // '['
        skipWhitespace();
        if (pos < src.length() && src.charAt(pos) == ']') {
            pos++;
            return list;
        }
        while (true) {
            list.add(readValue());
            skipWhitespace();
            if (pos >= src.length()) throw new IllegalArgumentException("Unclosed JSON array");
            char next = src.charAt(pos++);
            if (next == ']') break;
            if (next != ',') throw new IllegalArgumentException("Expected ',' or ']' at index " + (pos - 1));
        }
        return list;
    }

    private String readString() {
        expect('"');
        StringBuilder sb = new StringBuilder();
        while (pos < src.length()) {
            char ch = src.charAt(pos++);
            if (ch == '"') return sb.toString();
            if (ch == '\\') {
                if (pos >= src.length()) throw new IllegalArgumentException("Incomplete escape");
                char esc = src.charAt(pos++);
                switch (esc) {
                    case '"': sb.append('"'); break;
                    case '\\': sb.append('\\'); break;
                    case '/': sb.append('/'); break;
                    case 'b': sb.append('\b'); break;
                    case 'f': sb.append('\f'); break;
                    case 'n': sb.append('\n'); break;
                    case 'r': sb.append('\r'); break;
                    case 't': sb.append('\t'); break;
                    case 'u':
                        if (pos + 4 > src.length()) throw new IllegalArgumentException("Bad unicode escape");
                        String hex = src.substring(pos, pos + 4);
                        sb.append((char) Integer.parseInt(hex, 16));
                        pos += 4;
                        break;
                    default:
                        sb.append(esc);
                }
            } else {
                sb.append(ch);
            }
        }
        throw new IllegalArgumentException("Unterminated string literal");
    }

    private Boolean readBoolean() {
        if (src.startsWith("true", pos)) {
            pos += 4;
            return Boolean.TRUE;
        }
        if (src.startsWith("false", pos)) {
            pos += 5;
            return Boolean.FALSE;
        }
        throw new IllegalArgumentException("Invalid boolean at index " + pos);
    }

    private Object readNull() {
        if (src.startsWith("null", pos)) {
            pos += 4;
            return null;
        }
        throw new IllegalArgumentException("Invalid null at index " + pos);
    }

    private Number readNumber() {
        int start = pos;
        if (src.charAt(pos) == '-') pos++;
        while (pos < src.length() && Character.isDigit(src.charAt(pos))) pos++;
        boolean isFloat = false;
        if (pos < src.length() && src.charAt(pos) == '.') {
            isFloat = true;
            pos++;
            while (pos < src.length() && Character.isDigit(src.charAt(pos))) pos++;
        }
        if (pos < src.length() && (src.charAt(pos) == 'e' || src.charAt(pos) == 'E')) {
            isFloat = true;
            pos++;
            if (pos < src.length() && (src.charAt(pos) == '+' || src.charAt(pos) == '-')) pos++;
            while (pos < src.length() && Character.isDigit(src.charAt(pos))) pos++;
        }
        String raw = src.substring(start, pos);
        return isFloat ? Double.parseDouble(raw) : Long.parseLong(raw);
    }

    private void expect(char expected) {
        if (pos >= src.length() || src.charAt(pos) != expected) {
            throw new IllegalArgumentException("Expected '" + expected + "' at index " + pos);
        }
        pos++;
    }

    private void skipWhitespace() {
        while (pos < src.length() && Character.isWhitespace(src.charAt(pos))) {
            pos++;
        }
    }

    @SuppressWarnings("unchecked")
    private static void writeValue(StringBuilder sb, Object value, int indent) {
        if (value == null) {
            sb.append("null");
        } else if (value instanceof Boolean || value instanceof Number) {
            sb.append(value);
        } else if (value instanceof String) {
            writeEscapedString(sb, (String) value);
        } else if (value instanceof Map<?, ?>) {
            Map<String, Object> map = (Map<String, Object>) value;
            if (map.isEmpty()) {
                sb.append("{}");
                return;
            }
            sb.append("{\n");
            int idx = 0;
            for (Map.Entry<String, Object> entry : map.entrySet()) {
                appendIndent(sb, indent + 2);
                writeEscapedString(sb, entry.getKey());
                sb.append(": ");
                writeValue(sb, entry.getValue(), indent + 2);
                if (++idx < map.size()) sb.append(",");
                sb.append("\n");
            }
            appendIndent(sb, indent);
            sb.append("}");
        } else if (value instanceof List<?>) {
            List<?> list = (List<?>) value;
            if (list.isEmpty()) {
                sb.append("[]");
                return;
            }
            sb.append("[\n");
            for (int i = 0; i < list.size(); i++) {
                appendIndent(sb, indent + 2);
                writeValue(sb, list.get(i), indent + 2);
                if (i + 1 < list.size()) sb.append(",");
                sb.append("\n");
            }
            appendIndent(sb, indent);
            sb.append("]");
        } else {
            writeEscapedString(sb, String.valueOf(value));
        }
    }

    private static void writeEscapedString(StringBuilder sb, String text) {
        sb.append('"');
        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);
            switch (ch) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\b': sb.append("\\b"); break;
                case '\f': sb.append("\\f"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (ch < 0x20) {
                        sb.append(String.format("\\u%04x", (int) ch));
                    } else {
                        sb.append(ch);
                    }
            }
        }
        sb.append('"');
    }

    private static void appendIndent(StringBuilder sb, int count) {
        for (int i = 0; i < count; i++) sb.append(' ');
    }
}
`,
    },
    {
      path: 'src/main/java/com/creatorstudio/desktop/DesktopHistoryManager.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.desktop;

import com.creatorstudio.telugu.model.HistoryEntry;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Windows 11 desktop persistence backed by UTF-8 JSON in %USERPROFILE%\.creatorstudio_java\history.json.
 */
public class DesktopHistoryManager {

    private final Path storageFile;
    private boolean teluguUiEnabled = false;

    public DesktopHistoryManager() {
        Path dir = Paths.get(System.getProperty("user.home"), ".creatorstudio_java");
        this.storageFile = dir.resolve("history.json");
    }

    public boolean isTeluguUiEnabled() {
        loadPreferencesState();
        return teluguUiEnabled;
    }

    public void setTeluguUiEnabled(boolean enabled) {
        this.teluguUiEnabled = enabled;
        saveAllEntries(getAllEntries());
    }

    @SuppressWarnings("unchecked")
    private void loadPreferencesState() {
        if (!Files.exists(storageFile)) return;
        try {
            String raw = Files.readString(storageFile, StandardCharsets.UTF_8);
            Object parsed = JsonCodec.parse(raw);
            if (parsed instanceof Map<?, ?>) {
                Map<String, Object> root = (Map<String, Object>) parsed;
                this.teluguUiEnabled = Boolean.TRUE.equals(root.get("teluguUiEnabled"));
            }
        } catch (Exception ignored) {
        }
    }

    @SuppressWarnings("unchecked")
    public List<HistoryEntry> getAllEntries() {
        List<HistoryEntry> entries = new ArrayList<>();
        if (!Files.exists(storageFile)) return entries;
        try {
            String raw = Files.readString(storageFile, StandardCharsets.UTF_8);
            Object parsed = JsonCodec.parse(raw);
            if (parsed instanceof Map<?, ?>) {
                Map<String, Object> root = (Map<String, Object>) parsed;
                this.teluguUiEnabled = Boolean.TRUE.equals(root.get("teluguUiEnabled"));
                Object listObj = root.get("entries");
                if (listObj instanceof List<?>) {
                    for (Object item : (List<?>) listObj) {
                        if (item instanceof Map<?, ?>) {
                            entries.add(HistoryEntry.fromMap((Map<String, Object>) item));
                        }
                    }
                }
            }
        } catch (Exception ignored) {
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

    public void toggleFavorite(String entryId) {
        List<HistoryEntry> current = getAllEntries();
        List<HistoryEntry> updated = new ArrayList<>();
        for (HistoryEntry item : current) {
            updated.add(item.getId().equals(entryId) ? item.withFavorite(!item.isFavorite()) : item);
        }
        saveAllEntries(updated);
    }

    public void deleteEntry(String entryId) {
        List<HistoryEntry> current = getAllEntries();
        List<HistoryEntry> filtered = new ArrayList<>();
        for (HistoryEntry item : current) {
            if (!item.getId().equals(entryId)) filtered.add(item);
        }
        saveAllEntries(filtered);
    }

    public void clearAll() {
        saveAllEntries(new ArrayList<>());
    }

    public void saveAllEntries(List<HistoryEntry> entries) {
        try {
            Files.createDirectories(storageFile.getParent());
            Map<String, Object> root = new LinkedHashMap<>();
            root.put("app", "CreatorJavaStudioDesktop");
            root.put("schemaVersion", 1);
            root.put("teluguUiEnabled", teluguUiEnabled);
            List<Map<String, Object>> serialized = new ArrayList<>();
            for (HistoryEntry entry : entries) {
                serialized.add(entry.toMap());
            }
            root.put("entries", serialized);
            Files.writeString(storageFile, JsonCodec.stringify(root), StandardCharsets.UTF_8);
        } catch (IOException ignored) {
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/creatorstudio/desktop/DesktopBackupManager.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.desktop;

import com.creatorstudio.telugu.model.HistoryEntry;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class DesktopBackupManager {

    private final DesktopHistoryManager historyManager;

    public DesktopBackupManager(DesktopHistoryManager historyManager) {
        this.historyManager = historyManager;
    }

    public String exportBackupJson() {
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("app", "CreatorJavaStudio");
        root.put("schemaVersion", 1);
        root.put("exportedAt", System.currentTimeMillis());
        root.put("teluguUiEnabled", historyManager.isTeluguUiEnabled());
        List<Map<String, Object>> items = new ArrayList<>();
        for (HistoryEntry entry : historyManager.getAllEntries()) {
            items.add(entry.toMap());
        }
        root.put("entries", items);
        return JsonCodec.stringify(root);
    }

    @SuppressWarnings("unchecked")
    public int restoreFromJson(String jsonText, boolean mergeWithExisting) {
        Object parsed = JsonCodec.parse(jsonText);
        if (!(parsed instanceof Map<?, ?>)) {
            throw new IllegalArgumentException("Invalid backup format: expected JSON object");
        }
        Map<String, Object> root = (Map<String, Object>) parsed;
        Object entriesObj = root.get("entries");
        if (!(entriesObj instanceof List<?>)) {
            throw new IllegalArgumentException("Invalid backup format: missing entries array");
        }
        List<HistoryEntry> imported = new ArrayList<>();
        for (Object item : (List<?>) entriesObj) {
            if (item instanceof Map<?, ?>) {
                imported.add(HistoryEntry.fromMap((Map<String, Object>) item));
            }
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
                if (!exists) combined.add(existing);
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
      path: 'src/main/java/com/creatorstudio/desktop/DesktopPrintExportHelper.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.desktop;

import java.awt.Component;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.Toolkit;
import java.awt.datatransfer.StringSelection;
import java.awt.print.PageFormat;
import java.awt.print.Printable;
import java.awt.print.PrinterException;
import java.awt.print.PrinterJob;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import javax.swing.JFileChooser;
import javax.swing.JOptionPane;
import javax.swing.filechooser.FileNameExtensionFilter;

/**
 * Windows 11 Clipboard, TXT/JSON Export, and Microsoft Print to PDF helper.
 */
public final class DesktopPrintExportHelper {

    private DesktopPrintExportHelper() {}

    public static void copyToClipboard(String text) {
        Toolkit.getDefaultToolkit().getSystemClipboard().setContents(new StringSelection(text), null);
    }

    public static void printOrSavePdf(Component parent, String title, String body) {
        PrinterJob job = PrinterJob.getPrinterJob();
        job.setJobName(title);
        Font bodyFont = new Font("Nirmala UI", Font.PLAIN, 10);
        Font titleFont = new Font("Nirmala UI", Font.BOLD, 14);

        job.setPrintable((Graphics graphics, PageFormat pageFormat, int pageIndex) -> {
            Graphics2D g2d = (Graphics2D) graphics;
            g2d.setFont(bodyFont);
            FontMetrics fm = g2d.getFontMetrics();
            int printableWidth = (int) pageFormat.getImageableWidth();
            int printableHeight = (int) pageFormat.getImageableHeight();
            int lineHeight = fm.getHeight() + 3;

            List<String> wrappedLines = wrapLines(body, fm, printableWidth);
            int headerOffset = 34;
            int linesPerFirstPage = Math.max(1, (printableHeight - headerOffset - 20) / lineHeight);
            int linesPerLaterPage = Math.max(1, (printableHeight - 20) / lineHeight);

            int startLine = pageIndex == 0
                    ? 0
                    : linesPerFirstPage + (pageIndex - 1) * linesPerLaterPage;
            if (startLine >= wrappedLines.size() && pageIndex > 0) {
                return Printable.NO_SUCH_PAGE;
            }

            g2d.translate(pageFormat.getImageableX(), pageFormat.getImageableY());
            int y = 16;
            if (pageIndex == 0) {
                g2d.setFont(titleFont);
                g2d.drawString(title, 0, y);
                y += 12;
                g2d.drawLine(0, y, printableWidth, y);
                y += 16;
                g2d.setFont(bodyFont);
            }

            int limit = pageIndex == 0 ? linesPerFirstPage : linesPerLaterPage;
            for (int i = 0; i < limit && (startLine + i) < wrappedLines.size(); i++) {
                g2d.drawString(wrappedLines.get(startLine + i), 0, y);
                y += lineHeight;
            }
            return Printable.PAGE_EXISTS;
        });

        if (job.printDialog()) {
            try {
                job.print();
            } catch (PrinterException ex) {
                JOptionPane.showMessageDialog(parent, "Print/PDF failed: " + ex.getMessage());
            }
        }
    }

    public static void saveTextFile(Component parent, String suggestedName, String ext, String content) {
        JFileChooser chooser = new JFileChooser();
        chooser.setSelectedFile(new File(suggestedName + "." + ext));
        chooser.setFileFilter(new FileNameExtensionFilter(ext.toUpperCase() + " files", ext));
        if (chooser.showSaveDialog(parent) == JFileChooser.APPROVE_OPTION) {
            File target = chooser.getSelectedFile();
            if (!target.getName().toLowerCase().endsWith("." + ext.toLowerCase())) {
                target = new File(target.getParentFile(), target.getName() + "." + ext);
            }
            try {
                Files.writeString(target.toPath(), content, StandardCharsets.UTF_8);
                JOptionPane.showMessageDialog(parent, "Saved: " + target.getName());
            } catch (IOException ex) {
                JOptionPane.showMessageDialog(parent, "Save failed: " + ex.getMessage());
            }
        }
    }

    private static List<String> wrapLines(String text, FontMetrics fm, int maxWidth) {
        List<String> lines = new ArrayList<>();
        String[] paragraphs = (text == null ? "" : text).split("\\r?\\n", -1);
        for (String para : paragraphs) {
            if (para.isEmpty()) {
                lines.add("");
                continue;
            }
            StringBuilder current = new StringBuilder();
            for (String word : para.split(" ")) {
                String candidate = current.length() == 0 ? word : current + " " + word;
                if (fm.stringWidth(candidate) <= maxWidth) {
                    current = new StringBuilder(candidate);
                } else {
                    if (current.length() > 0) lines.add(current.toString());
                    current = new StringBuilder(word);
                }
            }
            if (current.length() > 0) lines.add(current.toString());
        }
        return lines;
    }
}
`,
    },
    {
      path: 'src/main/java/com/creatorstudio/desktop/CreatorStudioDesktopApp.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.desktop;

import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import com.creatorstudio.telugu.model.HistoryEntry;
import com.creatorstudio.telugu.model.ToolType;
import com.creatorstudio.telugu.skills.SkillRegistry;
import com.creatorstudio.telugu.tools.ChannelAuditTool;
import com.creatorstudio.telugu.tools.CommentAssistantTool;
import com.creatorstudio.telugu.tools.ScriptWriterTool;
import com.creatorstudio.telugu.tools.SeoTitleGeneratorTool;
import com.creatorstudio.telugu.tools.ShortsPlannerTool;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridLayout;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import javax.swing.BorderFactory;
import javax.swing.BoxLayout;
import javax.swing.ButtonGroup;
import javax.swing.DefaultListCellRenderer;
import javax.swing.DefaultListModel;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JComboBox;
import javax.swing.JFileChooser;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JList;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JRadioButton;
import javax.swing.JScrollPane;
import javax.swing.JSplitPane;
import javax.swing.JTabbedPane;
import javax.swing.JTextArea;
import javax.swing.JTextField;
import javax.swing.ListSelectionModel;
import javax.swing.SwingUtilities;
import javax.swing.UIManager;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;

/**
 * Windows 11 64-bit Desktop Application Entry Point (Swing + Nirmala UI Telugu Unicode).
 */
public class CreatorStudioDesktopApp extends JFrame {

    private static final Font UI_FONT = new Font("Nirmala UI", Font.PLAIN, 13);
    private static final Font TITLE_FONT = new Font("Nirmala UI", Font.BOLD, 18);

    private final DesktopHistoryManager historyManager = new DesktopHistoryManager();
    private final DesktopBackupManager backupManager = new DesktopBackupManager(historyManager);
    private final List<CreatorSkill> allSkills = SkillRegistry.getAllSkills();
    private final boolean[] selectedSkills = new boolean[allSkills.size()];

    private final JComboBox<ToolType> comboTool = new JComboBox<>(new ToolType[]{
            ToolType.AI_SCRIPT_WRITER,
            ToolType.SEO_TITLE_GENERATOR,
            ToolType.SHORTS_PLANNER,
            ToolType.CHANNEL_AUDIT,
            ToolType.COMMENT_ASSISTANT
    });
    private final JTextField tfPrimary = new JTextField();
    private final JTextField tfSecondary = new JTextField();
    private final JTextArea taNotes = new JTextArea(3, 20);
    private final JTextField tfSubs = new JTextField("12000");
    private final JTextField tfAvgViews = new JTextField("2400");
    private final JTextField tfCtr = new JTextField("5.2");
    private final JTextField tfRetention = new JTextField("41.0");
    private final JTextField tfUploads = new JTextField("8");
    private final JPanel panelAuditMetrics = new JPanel(new GridLayout(5, 2, 8, 6));
    private final JLabel lblSkillsSummary = new JLabel();
    private final JTextArea taOutput = new JTextArea();

    private CreatorLanguage outputLang = CreatorLanguage.BILINGUAL_TE_EN;
    private String latestOutput = "";

    private final DefaultListModel<String> historyListModel = new DefaultListModel<>();
    private final JList<String> listHistory = new JList<>(historyListModel);
    private final JTextArea taHistoryDetail = new JTextArea();
    private final JTextField tfHistorySearch = new JTextField();
    private boolean starredOnly = false;
    private List<HistoryEntry> displayedHistory = new ArrayList<>();

    public CreatorStudioDesktopApp() {
        super("CreatorJava Studio — Windows 11 64-bit (Telugu + English)");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setMinimumSize(new Dimension(1120, 740));
        setLocationRelativeTo(null);

        if (selectedSkills.length >= 3) {
            selectedSkills[0] = true;
            selectedSkills[2] = true;
        }

        setLayout(new BorderLayout());
        add(buildHeader(), BorderLayout.NORTH);

        JTabbedPane tabs = new JTabbedPane();
        tabs.setFont(UI_FONT);
        tabs.addTab("6 Java Creator Tools", buildToolsPanel());
        tabs.addTab("11 Creator Skills", buildSkillsPanel());
        tabs.addTab("Local History & JSON Backup", buildHistoryPanel());
        add(tabs, BorderLayout.CENTER);

        updateSkillsLabel();
        loadSamplePreset();
        refreshHistoryList();
    }

    private JPanel buildHeader() {
        JPanel header = new JPanel(new BorderLayout());
        header.setBackground(Color.WHITE);
        header.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createMatteBorder(0, 0, 1, 0, new Color(226, 232, 240)),
                BorderFactory.createEmptyBorder(12, 18, 12, 18)
        ));

        JLabel title = new JLabel("CreatorJava Studio · 6 Tools & 11 Skills (Telugu + English)");
        title.setFont(TITLE_FONT);
        header.add(title, BorderLayout.WEST);

        JLabel badge = new JLabel("Windows 11 x64 Desktop Edition");
        badge.setFont(UI_FONT);
        badge.setForeground(new Color(71, 85, 105));
        header.add(badge, BorderLayout.EAST);
        return header;
    }

    private JPanel buildToolsPanel() {
        JPanel root = new JPanel(new BorderLayout(12, 12));
        root.setBorder(BorderFactory.createEmptyBorder(14, 14, 14, 14));

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setPreferredSize(new Dimension(430, 0));

        comboTool.setFont(UI_FONT);
        comboTool.setRenderer(new DefaultListCellRenderer() {
            @Override
            public Component getListCellRendererComponent(JList<?> list, Object value, int index, boolean isSelected, boolean cellHasFocus) {
                super.getListCellRendererComponent(list, value, index, isSelected, cellHasFocus);
                if (value instanceof ToolType) {
                    ToolType t = (ToolType) value;
                    setText(t.getTitleEn() + "  ·  " + t.getTitleTe());
                }
                return this;
            }
        });
        comboTool.addActionListener(e -> {
            ToolType selected = (ToolType) comboTool.getSelectedItem();
            panelAuditMetrics.setVisible(selected == ToolType.CHANNEL_AUDIT);
            form.revalidate();
        });
        form.add(labeled("Select Tool:", comboTool));

        JPanel langPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 2));
        JRadioButton rbBilingual = new JRadioButton("Telugu + English", true);
        JRadioButton rbTe = new JRadioButton("తెలుగు");
        JRadioButton rbEn = new JRadioButton("English");
        rbBilingual.setFont(UI_FONT);
        rbTe.setFont(UI_FONT);
        rbEn.setFont(UI_FONT);
        ButtonGroup bg = new ButtonGroup();
        bg.add(rbBilingual);
        bg.add(rbTe);
        bg.add(rbEn);
        rbBilingual.addActionListener(e -> outputLang = CreatorLanguage.BILINGUAL_TE_EN);
        rbTe.addActionListener(e -> outputLang = CreatorLanguage.TELUGU);
        rbEn.addActionListener(e -> outputLang = CreatorLanguage.ENGLISH);
        langPanel.add(rbBilingual);
        langPanel.add(rbTe);
        langPanel.add(rbEn);
        form.add(labeled("Output Language:", langPanel));

        tfPrimary.setFont(UI_FONT);
        tfSecondary.setFont(UI_FONT);
        taNotes.setFont(UI_FONT);
        taNotes.setLineWrap(true);
        taNotes.setWrapStyleWord(true);
        form.add(labeled("Topic / Video Title / Comment:", tfPrimary));
        form.add(labeled("Niche / Keyword / Duration:", tfSecondary));

        panelAuditMetrics.setBorder(BorderFactory.createTitledBorder("Channel Audit Metrics"));
        panelAuditMetrics.add(new JLabel("Subscribers:")); panelAuditMetrics.add(tfSubs);
        panelAuditMetrics.add(new JLabel("Avg Views:")); panelAuditMetrics.add(tfAvgViews);
        panelAuditMetrics.add(new JLabel("CTR %:")); panelAuditMetrics.add(tfCtr);
        panelAuditMetrics.add(new JLabel("Retention %:")); panelAuditMetrics.add(tfRetention);
        panelAuditMetrics.add(new JLabel("Uploads / Month:")); panelAuditMetrics.add(tfUploads);
        panelAuditMetrics.setVisible(false);
        form.add(panelAuditMetrics);

        form.add(labeled("Additional Notes:", new JScrollPane(taNotes)));

        lblSkillsSummary.setFont(new Font("Nirmala UI", Font.PLAIN, 12));
        form.add(lblSkillsSummary);

        JPanel actions = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 8));
        JButton btnSample = new JButton("Load Sample");
        JButton btnSkills = new JButton("Select Skills (11)");
        JButton btnRun = new JButton("Generate Output");
        btnRun.setBackground(new Color(30, 64, 175));
        btnRun.setForeground(Color.WHITE);
        btnSample.addActionListener(e -> loadSamplePreset());
        btnSkills.addActionListener(e -> showSkillsDialog());
        btnRun.addActionListener(e -> runSelectedTool());
        actions.add(btnSample);
        actions.add(btnSkills);
        actions.add(btnRun);
        form.add(actions);

        JPanel outputPanel = new JPanel(new BorderLayout(8, 8));
        taOutput.setFont(new Font("Nirmala UI", Font.PLAIN, 14));
        taOutput.setLineWrap(true);
        taOutput.setWrapStyleWord(true);
        taOutput.setEditable(false);
        taOutput.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        outputPanel.add(new JScrollPane(taOutput), BorderLayout.CENTER);

        JPanel exportBar = new JPanel(new FlowLayout(FlowLayout.RIGHT, 8, 4));
        JButton btnCopy = new JButton("Copy");
        JButton btnPrintPdf = new JButton("Print / Save PDF");
        JButton btnSaveTxt = new JButton("Save .TXT");
        btnCopy.addActionListener(e -> {
            if (!latestOutput.isEmpty()) {
                DesktopPrintExportHelper.copyToClipboard(latestOutput);
                JOptionPane.showMessageDialog(this, "Copied to Windows clipboard.");
            }
        });
        btnPrintPdf.addActionListener(e -> {
            if (!latestOutput.isEmpty()) {
                ToolType tool = (ToolType) comboTool.getSelectedItem();
                DesktopPrintExportHelper.printOrSavePdf(this, tool != null ? tool.getTitleEn() : "Creator Studio", latestOutput);
            }
        });
        btnSaveTxt.addActionListener(e -> {
            if (!latestOutput.isEmpty()) {
                DesktopPrintExportHelper.saveTextFile(this, "creator_output", "txt", latestOutput);
            }
        });
        exportBar.add(btnCopy);
        exportBar.add(btnSaveTxt);
        exportBar.add(btnPrintPdf);
        outputPanel.add(exportBar, BorderLayout.SOUTH);

        JSplitPane split = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT, new JScrollPane(form), outputPanel);
        split.setDividerLocation(450);
        root.add(split, BorderLayout.CENTER);
        return root;
    }

    private JPanel buildSkillsPanel() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(14, 14, 14, 14));

        JTextField tfFilter = new JTextField();
        tfFilter.setFont(UI_FONT);
        JTextArea taSkillsView = new JTextArea();
        taSkillsView.setFont(UI_FONT);
        taSkillsView.setEditable(false);
        taSkillsView.setLineWrap(true);
        taSkillsView.setWrapStyleWord(true);

        Runnable render = () -> {
            String q = tfFilter.getText().trim().toLowerCase();
            StringBuilder sb = new StringBuilder();
            for (CreatorSkill s : allSkills) {
                if (q.isEmpty() || s.getNameEn().toLowerCase().contains(q)
                        || s.getNameTe().toLowerCase().contains(q)
                        || s.getCategory().toLowerCase().contains(q)) {
                    sb.append(s.getIndex()).append(". ").append(s.getNameEn())
                      .append(" / ").append(s.getNameTe()).append(" [").append(s.getCategory()).append("]\n")
                      .append("   ").append(s.getDescriptionEn()).append("\n")
                      .append("   ").append(s.getDescriptionTe()).append("\n")
                      .append("   Python: ").append(s.getPythonRef()).append(" -> Java: SkillRegistry.java\n\n");
                }
            }
            taSkillsView.setText(sb.toString());
            taSkillsView.setCaretPosition(0);
        };

        tfFilter.getDocument().addDocumentListener(new DocumentListener() {
            public void insertUpdate(DocumentEvent e) { render.run(); }
            public void removeUpdate(DocumentEvent e) { render.run(); }
            public void changedUpdate(DocumentEvent e) { render.run(); }
        });
        render.run();

        panel.add(labeled("Filter 11 Creator Skills (English / Telugu / Category):", tfFilter), BorderLayout.NORTH);
        panel.add(new JScrollPane(taSkillsView), BorderLayout.CENTER);
        return panel;
    }

    private JPanel buildHistoryPanel() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(14, 14, 14, 14));

        JPanel topBar = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 4));
        tfHistorySearch.setColumns(26);
        tfHistorySearch.setFont(UI_FONT);
        tfHistorySearch.getDocument().addDocumentListener(new DocumentListener() {
            public void insertUpdate(DocumentEvent e) { refreshHistoryList(); }
            public void removeUpdate(DocumentEvent e) { refreshHistoryList(); }
            public void changedUpdate(DocumentEvent e) { refreshHistoryList(); }
        });
        JButton btnFilterStar = new JButton("All / Starred");
        btnFilterStar.addActionListener(e -> {
            starredOnly = !starredOnly;
            btnFilterStar.setText(starredOnly ? "Showing: Starred" : "Showing: All");
            refreshHistoryList();
        });
        JButton btnBackup = new JButton("Backup JSON");
        btnBackup.addActionListener(e ->
                DesktopPrintExportHelper.saveTextFile(this, "creator_studio_backup", "json", backupManager.exportBackupJson()));
        JButton btnRestore = new JButton("Restore JSON");
        btnRestore.addActionListener(e -> restoreJsonFromFile());
        JButton btnClear = new JButton("Clear All");
        btnClear.addActionListener(e -> {
            historyManager.clearAll();
            refreshHistoryList();
        });
        topBar.add(new JLabel("Search:"));
        topBar.add(tfHistorySearch);
        topBar.add(btnFilterStar);
        topBar.add(btnBackup);
        topBar.add(btnRestore);
        topBar.add(btnClear);
        panel.add(topBar, BorderLayout.NORTH);

        listHistory.setFont(UI_FONT);
        listHistory.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        listHistory.addListSelectionListener(e -> {
            int idx = listHistory.getSelectedIndex();
            if (idx >= 0 && idx < displayedHistory.size()) {
                taHistoryDetail.setText(displayedHistory.get(idx).getOutput());
                taHistoryDetail.setCaretPosition(0);
            }
        });

        taHistoryDetail.setFont(UI_FONT);
        taHistoryDetail.setEditable(false);
        taHistoryDetail.setLineWrap(true);
        taHistoryDetail.setWrapStyleWord(true);

        JPanel detailPanel = new JPanel(new BorderLayout(8, 8));
        detailPanel.add(new JScrollPane(taHistoryDetail), BorderLayout.CENTER);
        JPanel itemActions = new JPanel(new FlowLayout(FlowLayout.RIGHT, 8, 4));
        JButton btnStar = new JButton("Toggle Star");
        JButton btnPdf = new JButton("Print / Save PDF");
        JButton btnDel = new JButton("Delete");
        btnStar.addActionListener(e -> {
            int idx = listHistory.getSelectedIndex();
            if (idx >= 0 && idx < displayedHistory.size()) {
                historyManager.toggleFavorite(displayedHistory.get(idx).getId());
                refreshHistoryList();
            }
        });
        btnPdf.addActionListener(e -> {
            int idx = listHistory.getSelectedIndex();
            if (idx >= 0 && idx < displayedHistory.size()) {
                HistoryEntry item = displayedHistory.get(idx);
                DesktopPrintExportHelper.printOrSavePdf(this, item.getToolTitle() + " - " + item.getTopic(), item.getOutput());
            }
        });
        btnDel.addActionListener(e -> {
            int idx = listHistory.getSelectedIndex();
            if (idx >= 0 && idx < displayedHistory.size()) {
                historyManager.deleteEntry(displayedHistory.get(idx).getId());
                taHistoryDetail.setText("");
                refreshHistoryList();
            }
        });
        itemActions.add(btnStar);
        itemActions.add(btnPdf);
        itemActions.add(btnDel);
        detailPanel.add(itemActions, BorderLayout.SOUTH);

        JSplitPane split = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT, new JScrollPane(listHistory), detailPanel);
        split.setDividerLocation(360);
        panel.add(split, BorderLayout.CENTER);
        return panel;
    }

    private void loadSamplePreset() {
        ToolType tool = (ToolType) comboTool.getSelectedItem();
        if (tool == null) return;
        switch (tool) {
            case AI_SCRIPT_WRITER:
                tfPrimary.setText("Windows 11 లో Java Creator App ఎలా వాడాలి?");
                tfSecondary.setText("8 Minutes");
                taNotes.setText("Explain Telugu + English script beats and Microsoft Print to PDF.");
                break;
            case SEO_TITLE_GENERATOR:
                tfPrimary.setText("YouTube SEO & CTR Telugu Guide");
                tfSecondary.setText("youtube seo telugu 2026");
                taNotes.setText("Bilingual metadata for Andhra & Telangana creators.");
                break;
            case SHORTS_PLANNER:
                tfPrimary.setText("3 Mistakes Killing YouTube Retention");
                tfSecondary.setText("45 Seconds");
                taNotes.setText("Add loop ending back to 0-second hook.");
                break;
            case CHANNEL_AUDIT:
                tfPrimary.setText("Telugu Tech & Coding");
                tfSecondary.setText("Tutorials");
                taNotes.setText("Viewers drop after 45s intro.");
                break;
            case COMMENT_ASSISTANT:
                tfPrimary.setText("Bro ee zip file Windows 11 lo ela run cheyali?");
                tfSecondary.setText("CreatorJava Desktop Tutorial");
                taNotes.setText("Warm bilingual mentor tone.");
                break;
            default:
                break;
        }
    }

    private void showSkillsDialog() {
        JPanel box = new JPanel();
        box.setLayout(new BoxLayout(box, BoxLayout.Y_AXIS));
        List<JCheckBox> boxes = new ArrayList<>();
        for (int i = 0; i < allSkills.size(); i++) {
            CreatorSkill s = allSkills.get(i);
            JCheckBox cb = new JCheckBox(s.getIndex() + ". " + s.getNameEn() + " / " + s.getNameTe(), selectedSkills[i]);
            cb.setFont(UI_FONT);
            boxes.add(cb);
            box.add(cb);
        }
        int res = JOptionPane.showConfirmDialog(this, new JScrollPane(box), "Select Creator Skills (11)", JOptionPane.OK_CANCEL_OPTION);
        if (res == JOptionPane.OK_OPTION) {
            for (int i = 0; i < boxes.size(); i++) selectedSkills[i] = boxes.get(i).isSelected();
            updateSkillsLabel();
        }
    }

    private void updateSkillsLabel() {
        List<String> names = new ArrayList<>();
        for (int i = 0; i < allSkills.size(); i++) {
            if (selectedSkills[i]) names.add(allSkills.get(i).getNameEn());
        }
        lblSkillsSummary.setText("Active Skills (" + names.size() + "): " + (names.isEmpty() ? "None" : String.join(", ", names)));
    }

    private List<CreatorSkill> getSelectedSkills() {
        List<CreatorSkill> chosen = new ArrayList<>();
        for (int i = 0; i < allSkills.size(); i++) {
            if (selectedSkills[i]) chosen.add(allSkills.get(i));
        }
        return chosen;
    }

    private void runSelectedTool() {
        ToolType tool = (ToolType) comboTool.getSelectedItem();
        if (tool == null) return;
        String p = tfPrimary.getText();
        String s = tfSecondary.getText();
        String n = taNotes.getText();
        List<CreatorSkill> skills = getSelectedSkills();

        switch (tool) {
            case AI_SCRIPT_WRITER:
                latestOutput = new ScriptWriterTool().generateScript(p, s, n, outputLang, skills);
                break;
            case SEO_TITLE_GENERATOR:
                latestOutput = new SeoTitleGeneratorTool().generateSeoPack(p, s, n, outputLang, skills);
                break;
            case SHORTS_PLANNER:
                latestOutput = new ShortsPlannerTool().buildStoryboard(p, s, n, outputLang, skills);
                break;
            case CHANNEL_AUDIT:
                latestOutput = new ChannelAuditTool().runAudit(
                        p.isEmpty() ? s : p,
                        parseIntSafe(tfSubs.getText(), 12000),
                        parseIntSafe(tfAvgViews.getText(), 2400),
                        parseDoubleSafe(tfCtr.getText(), 5.2),
                        parseDoubleSafe(tfRetention.getText(), 41.0),
                        parseIntSafe(tfUploads.getText(), 8),
                        n, outputLang, skills
                );
                break;
            case COMMENT_ASSISTANT:
                latestOutput = new CommentAssistantTool().craftReplies(p, s, n, outputLang, skills);
                break;
            default:
                latestOutput = "";
        }

        taOutput.setText(latestOutput);
        taOutput.setCaretPosition(0);
        historyManager.addEntry(tool.getId(), tool.getTitleEn(), outputLang.getCode(), p.trim().isEmpty() ? tool.getTitleEn() : p.trim(), latestOutput);
        refreshHistoryList();
    }

    private void refreshHistoryList() {
        String q = tfHistorySearch.getText().trim().toLowerCase();
        List<HistoryEntry> all = historyManager.getAllEntries();
        displayedHistory.clear();
        historyListModel.clear();
        for (HistoryEntry item : all) {
            if (starredOnly && !item.isFavorite()) continue;
            if (q.isEmpty() || item.getTopic().toLowerCase().contains(q) || item.getOutput().toLowerCase().contains(q)) {
                displayedHistory.add(item);
                String star = item.isFavorite() ? "★ " : "";
                historyListModel.addElement(star + item.getToolTitle() + " · " + item.getTopic() + " (" + item.getCreatedAt() + ")");
            }
        }
    }

    private void restoreJsonFromFile() {
        JFileChooser chooser = new JFileChooser();
        if (chooser.showOpenDialog(this) == JFileChooser.APPROVE_OPTION) {
            File file = chooser.getSelectedFile();
            try {
                String json = Files.readString(file.toPath(), StandardCharsets.UTF_8);
                int count = backupManager.restoreFromJson(json, true);
                refreshHistoryList();
                JOptionPane.showMessageDialog(this, "Restored " + count + " entries.");
            } catch (Exception ex) {
                JOptionPane.showMessageDialog(this, "Restore failed: " + ex.getMessage());
            }
        }
    }

    private JPanel labeled(String text, java.awt.Component comp) {
        JPanel p = new JPanel(new BorderLayout(4, 4));
        p.setBorder(BorderFactory.createEmptyBorder(4, 0, 6, 0));
        JLabel l = new JLabel(text);
        l.setFont(UI_FONT);
        p.add(l, BorderLayout.NORTH);
        p.add(comp, BorderLayout.CENTER);
        return p;
    }

    private int parseIntSafe(String raw, int fallback) {
        try { return Integer.parseInt(raw.trim()); } catch (Exception e) { return fallback; }
    }

    private double parseDoubleSafe(String raw, double fallback) {
        try { return Double.parseDouble(raw.trim()); } catch (Exception e) { return fallback; }
    }

    public static void main(String[] args) {
        System.setProperty("file.encoding", "UTF-8");
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
            } catch (Exception ignored) {
            }
            new CreatorStudioDesktopApp().setVisible(true);
        });
    }
}
`,
    },
    {
      path: 'build-win11-x64-exe.bat',
      language: 'bat',
      content: `@echo off
setlocal enabledelayedexpansion
echo ============================================================
echo CreatorJava Studio - Windows 11 64-bit .exe Builder (JDK 17+)
echo ============================================================

where javac >nul 2>nul
if errorlevel 1 (
    echo [ERROR] JDK 17 or newer not found in PATH.
    echo Download Eclipse Temurin JDK 21 x64: https://adoptium.net/
    pause
    exit /b 1
)

where jpackage >nul 2>nul
if errorlevel 1 (
    echo [ERROR] jpackage tool not found. Please install JDK 17+ ^(not JRE^).
    pause
    exit /b 1
)

if exist build rmdir /s /q build
if exist dist-win11-x64 rmdir /s /q dist-win11-x64
mkdir build\classes
mkdir build\libs

dir /s /B src\main\java\*.java > build\sources.txt
echo Compiling Java sources ^(UTF-8, Java 17^)...
javac -encoding UTF-8 --release 17 -d build\classes @build\sources.txt
if errorlevel 1 (
    echo [ERROR] Compilation failed.
    pause
    exit /b 1
)

echo Packaging CreatorJavaStudio.jar...
jar cfe build\libs\CreatorJavaStudio.jar com.creatorstudio.desktop.CreatorStudioDesktopApp -C build\classes .
if errorlevel 1 (
    echo [ERROR] JAR creation failed.
    pause
    exit /b 1
)

echo Building native Windows 11 64-bit .exe ^(app-image, no WiX needed^)...
jpackage ^
  --type app-image ^
  --name CreatorJavaStudio ^
  --app-version 1.0.0 ^
  --vendor "CreatorJava Studio" ^
  --input build\libs ^
  --main-jar CreatorJavaStudio.jar ^
  --main-class com.creatorstudio.desktop.CreatorStudioDesktopApp ^
  --dest dist-win11-x64

if errorlevel 1 (
    echo [ERROR] jpackage failed.
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Windows 11 64-bit EXE created at:
echo   dist-win11-x64\CreatorJavaStudio\CreatorJavaStudio.exe
echo.
pause
`,
    },
    {
      path: 'build-win11-installer-exe.bat',
      language: 'bat',
      content: `@echo off
setlocal
call build-win11-x64-exe.bat
if errorlevel 1 exit /b 1

echo Building Windows 11 64-bit Setup Installer (.exe - requires WiX Toolset 3.x)...
jpackage ^
  --type exe ^
  --name CreatorJavaStudio ^
  --app-version 1.0.0 ^
  --vendor "CreatorJava Studio" ^
  --input build\libs ^
  --main-jar CreatorJavaStudio.jar ^
  --main-class com.creatorstudio.desktop.CreatorStudioDesktopApp ^
  --win-dir-chooser ^
  --win-menu ^
  --win-shortcut ^
  --dest dist-win11-installer

if errorlevel 1 (
    echo [INFO] Installer .exe skipped (install WiX Toolset 3+ if you want a Setup.exe).
    echo Use the portable EXE inside dist-win11-x64\CreatorJavaStudio\CreatorJavaStudio.exe!
    pause
    exit /b 1
)

echo [SUCCESS] Setup Installer EXE created inside dist-win11-installer\
pause
`,
    },
    {
      path: 'run-win11.bat',
      language: 'bat',
      content: `@echo off
if not exist build\classes mkdir build\classes
dir /s /B src\main\java\*.java > build\sources.txt
javac -encoding UTF-8 --release 17 -d build\classes @build\sources.txt
if errorlevel 1 (
    pause
    exit /b 1
)
start "" javaw -Dfile.encoding=UTF-8 -cp build\classes com.creatorstudio.desktop.CreatorStudioDesktopApp
`,
    },
    {
      path: 'build.gradle',
      language: 'gradle',
      content: `plugins {
    id 'java'
    id 'application'
}

group = 'com.creatorstudio'
version = '1.0.0'

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(17)
    }
}

tasks.withType(JavaCompile).configureEach {
    options.encoding = 'UTF-8'
}

application {
    mainClass = 'com.creatorstudio.desktop.CreatorStudioDesktopApp'
}
`,
    },
    {
      path: 'settings.gradle',
      language: 'gradle',
      content: `rootProject.name = 'CreatorStudioWin11'
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      content: `# CreatorJava Studio — Windows 11 64-bit (.exe Builder)

Zero-dependency Java 17 Swing Desktop edition of all **6 Creator Tools** & **11 Creator Skills** with full Telugu (\`Nirmala UI\`) + English support, UTF-8 JSON history in \`%USERPROFILE%\\.creatorstudio_java\\history.json\`, JSON Backup/Restore, and **Microsoft Print to PDF**.

## Option 1: Build Native Windows 11 64-bit .EXE (1-Click)
1. Install **JDK 17 or JDK 21 (x64)** from Adoptium (\`https://adoptium.net/\`).
2. Extract \`CreatorStudioDesktop-Win11-x64.zip\` on your Windows 11 PC.
3. Double-click **\`build-win11-x64-exe.bat\`**.
4. It compiles everything and creates a standalone 64-bit Windows executable at:
   \`dist-win11-x64\\CreatorJavaStudio\\CreatorJavaStudio.exe\`

## Option 2: Run Immediately (No Installer Needed)
- Double-click **\`run-win11.bat\`** to launch the desktop window immediately.

## Option 3: Single Setup Installer (.exe)
- Install WiX Toolset 3.x and run **\`build-win11-installer-exe.bat\`** to produce \`CreatorJavaStudio-1.0.0.exe\`.
`,
    },
    {
      path: 'HELP.md',
      language: 'markdown',
      content: `# CreatorJava Studio — Windows 11 & APK Help Guide (తెలుగు + English)

## Windows 11 64-bit App ఎలా వాడాలి?
1. \`build-win11-x64-exe.bat\` డబుల్-క్లిక్ చేసి \`CreatorJavaStudio.exe\` తయారు చేయండి (లేదా \`run-win11.bat\` తో వెంటనే ఓపెన్ చేయండి).
2. **6 Java Creator Tools** ట్యాబ్‌లో టూల్ ఎంచుకొని **Load Sample** -> **Generate Output** నొక్కండి.
3. **Copy**, **Save .TXT**, లేదా **Print / Save PDF** (Microsoft Print to PDF) ఉపయోగించి సేవ్ చేయండి.
4. **Local History & JSON Backup** ట్యాబ్‌లో Star, Backup JSON, మరియు Restore JSON వాడవచ్చు (Android APK బ్యాకప్‌తో 100% compatible).
`,
    },
  ];

  return [...desktopSpecificFiles, ...sharedPureJava];
}
