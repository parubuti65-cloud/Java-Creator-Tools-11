import type { AndroidProjectFile } from './gradleFiles';

export function getJavaToolFiles(): AndroidProjectFile[] {
  return [
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/tools/ScriptWriterTool.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.tools;

import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.List;

/**
 * Java alternative to Python tools/script_writer.py
 */
public class ScriptWriterTool {

    public String generateScript(
            String topic,
            String nicheOrDuration,
            String notes,
            CreatorLanguage language,
            List<CreatorSkill> activeSkills
    ) {
        String safeTopic = topic.trim().isEmpty() ? "YouTube Growth Strategy" : topic.trim();
        String duration = nicheOrDuration.trim().isEmpty() ? "8 Minutes" : nicheOrDuration.trim();
        String extra = notes.trim().isEmpty() ? "Practical step-by-step breakdown" : notes.trim();

        StringBuilder sb = new StringBuilder();
        sb.append("AI SCRIPT WRITER (").append(language.getDisplayName()).append(")\n");
        sb.append("Topic: ").append(safeTopic).append(" | Target: ").append(duration).append("\n\n");

        if (language == CreatorLanguage.TELUGU || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("1. HOOK (0:00 - 0:15) [తెలుగు]:\n");
            sb.append("[CAMERA: Tight A-Roll] మీరు \"").append(safeTopic).append("\" గురించి ప్రయత్నించి వ్యూస్ రాక ఆగిపోతున్నారా? ఈ వీడియోలో అసలు సీక్రెట్ మరియు పూర్తి స్టెప్-బై-స్టెప్ ప్లాన్ చూద్దాం!\n\n");
        }
        if (language == CreatorLanguage.ENGLISH || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("1. HOOK (0:00 - 0:15) [English]:\n");
            sb.append("[B-ROLL: Quick Result Preview] Most creators struggle with \"").append(safeTopic).append("\" because they miss one core structure. Here is the exact ").append(duration).append(" blueprint.\n\n");
        }

        sb.append("2. INTRO & OPEN LOOP (0:15 - 0:45):\n");
        if (language == CreatorLanguage.TELUGU) {
            sb.append("- ఈ వీడియో చివర్లో మీరు వెంటనే వాడగలిగే 3 ప్రాక్టికల్ టిప్స్ ఉన్నాయి.\n");
            sb.append("- ఫోకస్: ").append(extra).append("\n\n");
        } else {
            sb.append("- Promise: By the end of this breakdown, you will have a repeatable checklist for ").append(safeTopic).append(".\n");
            sb.append("- Focus Note: ").append(extra).append("\n\n");
        }

        sb.append("3. CORE TEACHING BEATS & VISUAL CUES:\n");
        sb.append("- Beat A (0:45 - 2:30) [SCREEN RECORDING]: Problem Framing — identify the #1 mistake viewers make.\n");
        sb.append("- Beat B (2:30 - 5:30) [B-ROLL INTERRUPT every 45s]: Live Walkthrough — demonstrate each step clearly.\n");
        sb.append("- Beat C (5:30 - 7:15) [SIDE-BY-SIDE PROOF]: Compare before vs. after result with real numbers.\n\n");

        sb.append("4. RETENTION BRIDGE & CTA:\n");
        if (language == CreatorLanguage.TELUGU || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("- \"ఇందులో మీకు ఏ స్టెప్ బాగా నచ్చిందో కామెంట్ చేయండి — తెలుగులో మరిన్ని టూల్స్ కోసం సబ్‌స్క్రైబ్ చేయండి!\"\n");
        } else {
            sb.append("- \"Comment which step you are testing first, and subscribe for the next breakdown!\"\n");
        }

        appendSkillFooter(sb, activeSkills);

        String draft = sb.toString();
        int wordCount = draft.trim().split("\\s+").length;
        int estMinutes = Math.max(1, Math.round(wordCount / 130.0f));
        return draft + "\nSTATS: ~" + wordCount + " words · Est. spoken read: ~" + estMinutes + " min (outline)\n";
    }

    private void appendSkillFooter(StringBuilder sb, List<CreatorSkill> skills) {
        if (skills == null || skills.isEmpty()) return;
        sb.append("\nAPPLIED CREATOR SKILLS:\n");
        for (CreatorSkill s : skills) {
            sb.append("• ").append(s.getIndex()).append(". ").append(s.getNameEn())
              .append(" — ").append(s.getDirective()).append("\n");
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/tools/SeoTitleGeneratorTool.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.tools;

import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.List;

/**
 * Java alternative to Python tools/seo_title_generator.py
 */
public class SeoTitleGeneratorTool {

    public String generateSeoPack(
            String topic,
            String keyword,
            String notes,
            CreatorLanguage language,
            List<CreatorSkill> activeSkills
    ) {
        String safeTopic = topic.trim().isEmpty() ? "Android Java App Building" : topic.trim();
        String safeKey = keyword.trim().isEmpty() ? safeTopic : keyword.trim();

        String t1 = safeTopic + " పూర్తి గైడ్ (Step by Step Telugu)";
        String t2 = "ఒక్క రూపాయి లేకుండా " + safeTopic + " ఇలా చేయండి!";
        String t3 = "How to Master " + safeTopic + " (2026 Guide)";
        String t4 = "Stop Doing " + safeTopic + " Wrong — Fix It Fast";
        String t5 = safeTopic + ": Complete Beginner to Pro Workflow";

        StringBuilder sb = new StringBuilder();
        sb.append("SEO & CTR TITLE PACK (").append(language.getDisplayName()).append(")\n");
        sb.append("Primary Keyword: ").append(safeKey).append("\n\n");

        sb.append("1. HIGH-CTR TITLES (with char count):\n");
        if (language == CreatorLanguage.TELUGU || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("• ").append(t1).append(" [").append(t1.length()).append(" chars]\n");
            sb.append("• ").append(t2).append(" [").append(t2.length()).append(" chars]\n");
        }
        sb.append("• ").append(t3).append(" [").append(t3.length()).append(" chars]\n");
        sb.append("• ").append(t4).append(" [").append(t4.length()).append(" chars]\n");
        sb.append("• ").append(t5).append(" [").append(t5.length()).append(" chars]\n\n");

        sb.append("2. THUMBNAIL TEXT IDEAS (<= 3 WORDS):\n");
        sb.append("• \"FULL GUIDE\" / \"పూర్తి గైడ్\"\n");
        sb.append("• \"ZERO MISTAKES\" / \"ఇలా చేయండి\"\n\n");

        sb.append("3. BILINGUAL KEYWORD CLUSTER:\n");
        sb.append(safeKey.toLowerCase()).append(", ")
          .append(safeKey.toLowerCase()).append(" telugu, ")
          .append(safeKey.toLowerCase()).append(" ela cheyali, ")
          .append(safeTopic.toLowerCase()).append(" tutorial 2026, ")
          .append("telugu creator tips\n\n");

        sb.append("4. CHAPTER TIMESTAMPS SCAFFOLD:\n");
        sb.append("00:00 Hook & Overview\n");
        sb.append("00:45 Core Mistake Explained\n");
        sb.append("02:15 Step-by-Step Walkthrough\n");
        sb.append("06:00 Pro Checklist & Next Steps\n\n");

        sb.append("5. DESCRIPTION HOOK:\n");
        if (language == CreatorLanguage.TELUGU || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("ఈ వీడియోలో ").append(safeTopic).append(" గురించి పూర్తి వివరాలు తెలుగు + ఇంగ్లీష్‌లో తెలుసుకోండి.\n");
        }
        sb.append("Learn ").append(safeTopic).append(" with practical examples, timestamps, and downloadable notes.\n");
        sb.append("Hashtags: #TeluguTech #YouTubeGrowth #CreatorGuide\n");
        if (!notes.trim().isEmpty()) {
            sb.append("Context: ").append(notes.trim()).append("\n");
        }

        if (activeSkills != null && !activeSkills.isEmpty()) {
            sb.append("\nAPPLIED SKILLS: ").append(activeSkills.size()).append(" active");
        }
        return sb.toString();
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/tools/ShortsPlannerTool.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.tools;

import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.List;

/**
 * Java alternative to Python tools/shorts_planner.py
 */
public class ShortsPlannerTool {

    public String buildStoryboard(
            String idea,
            String durationOrStyle,
            String notes,
            CreatorLanguage language,
            List<CreatorSkill> activeSkills
    ) {
        String safeIdea = idea.trim().isEmpty() ? "3 YouTube Growth Mistakes" : idea.trim();
        String target = durationOrStyle.trim().isEmpty() ? "45 Seconds" : durationOrStyle.trim();

        StringBuilder sb = new StringBuilder();
        sb.append("SHORTS 9:16 STORYBOARD (").append(target).append(")\n");
        sb.append("Language: ").append(language.getDisplayName()).append(" | Tempo: 115-125 BPM\n\n");

        sb.append("[0:00 - 0:03] VISUAL + SPOKEN HOOK:\n");
        if (language == CreatorLanguage.TELUGU || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("Spoken: \"").append(safeIdea).append(" — ఈ ఒక్క తప్పు వల్ల మీ వీడియో ఆగిపోతోంది!\"\n");
            sb.append("On-Screen Caption: STOP THIS MISTAKE / ఈ తప్పు ఆపండి\n\n");
        } else {
            sb.append("Spoken: \"This single mistake in ").append(safeIdea).append(" is costing you 80% of your reach.\"\n");
            sb.append("On-Screen Caption: FIX THIS FAST\n\n");
        }

        sb.append("[0:03 - 0:18] RAPID PROOF & DEMO:\n");
        sb.append("Visual: Tight screen recording + 1.2x zoom cut every 2 seconds.\n");
        sb.append("Caption Burst: STEP 1 -> STEP 2 -> RESULT\n\n");

        sb.append("[0:18 - 0:38] CORE VALUE SHIFT:\n");
        sb.append("Action: Show the fast fix. ").append(notes.trim().isEmpty() ? "Highlight the key takeaway clearly." : notes.trim()).append("\n\n");

        sb.append("[0:38 - END] SEAMLESS LOOP ENDING:\n");
        sb.append("Line: \"...అందుకే ప్రతిసారి గుర్తుంచుకోండి —\" (Loops directly back to 0:00 Hook!)\n\n");

        sb.append("SAFE-ZONE & PINNED COMMENT:\n");
        sb.append("• Keep captions inside center 65% vertical safe zone (above UI icons).\n");
        sb.append("• Pin Question: \"Part 2 కావాలా? Comment YES!\"\n");
        sb.append("• Hashtags: #shorts #teluguyoutubers #creatorguide #youtubeindia\n");
        if (activeSkills != null && !activeSkills.isEmpty()) {
            sb.append("Skills Active: ").append(activeSkills.size()).append("\n");
        }
        return sb.toString();
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/tools/ChannelAuditTool.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.tools;

import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.List;
import java.util.Locale;

/**
 * Java alternative to Python tools/channel_audit.py
 */
public class ChannelAuditTool {

    public String runAudit(
            String niche,
            int subscribers,
            int avgViews,
            double ctrPercent,
            double retentionPercent,
            int uploadsPerMonth,
            String notes,
            CreatorLanguage language,
            List<CreatorSkill> activeSkills
    ) {
        double viewSubRatio = subscribers > 0 ? ((double) avgViews / subscribers) * 100.0 : 0.0;

        int ctrScore = (int) Math.min(35, Math.round((ctrPercent / 7.5) * 35.0));
        int retScore = (int) Math.min(35, Math.round((retentionPercent / 50.0) * 35.0));
        int cadScore = (int) Math.min(15, Math.round((uploadsPerMonth / 8.0) * 15.0));
        int velScore = (int) Math.min(15, Math.round((viewSubRatio / 25.0) * 15.0));
        int healthScore = Math.max(10, Math.min(100, ctrScore + retScore + cadScore + velScore));

        String ctrStatus = ctrPercent >= 6.0 ? "STRONG" : (ctrPercent >= 4.0 ? "AVERAGE" : "NEEDS PACKAGING FIX");
        String retStatus = retentionPercent >= 45.0 ? "STRONG" : (retentionPercent >= 32.0 ? "AVERAGE" : "NEEDS PACING FIX");
        String cadenceStatus = uploadsPerMonth >= 8 ? "HIGH CONSISTENCY" : (uploadsPerMonth >= 4 ? "STEADY" : "LOW CADENCE");
        String sponsorReady = (subscribers >= 10000 && avgViews >= 2000) ? "READY FOR BRAND PITCHES" : "BUILD CORE REACH FIRST";

        StringBuilder sb = new StringBuilder();
        sb.append("CHANNEL AUDIT REPORT (").append(language.getDisplayName()).append(")\n");
        sb.append("Niche: ").append(niche.trim().isEmpty() ? "General Creator" : niche.trim()).append("\n");
        sb.append("Overall Health Score: ").append(healthScore).append(" / 100 | Sponsorship: ").append(sponsorReady).append("\n\n");

        sb.append("DIAGNOSTIC METRICS:\n");
        sb.append(String.format(Locale.US, "• Subscribers: %d | Avg Views: %d (Ratio: %.1f%%)\n", subscribers, avgViews, viewSubRatio));
        sb.append(String.format(Locale.US, "• CTR: %.1f%% -> %s\n", ctrPercent, ctrStatus));
        sb.append(String.format(Locale.US, "• Retention: %.1f%% -> %s\n", retentionPercent, retStatus));
        sb.append(String.format(Locale.US, "• Monthly Uploads: %d -> %s\n\n", uploadsPerMonth, cadenceStatus));

        sb.append("14-DAY ACTION PLAN:\n");
        if (ctrPercent < 5.0) {
            sb.append("1. Packaging Sprint: Redesign thumbnails for last 5 videos using 3-element contrast & <3 words.\n");
        } else {
            sb.append("1. Packaging: Keep current thumbnail contrast; A/B test curiosity titles.\n");
        }
        if (retentionPercent < 40.0) {
            sb.append("2. Hook & Pacing: Cut intro greetings; jump directly into payoff within 12 seconds.\n");
        } else {
            sb.append("2. Pacing: Maintain 45s pattern interrupts and add end-screen binge bridges.\n");
        }
        sb.append("3. Cadence: Publish 2 long-form + 3 Shorts linked via Related Video.\n");

        if (language == CreatorLanguage.TELUGU || language == CreatorLanguage.BILINGUAL_TE_EN) {
            sb.append("\nతెలుగు సలహా:\n");
            sb.append("CTR 5% కంటే తక్కువ ఉంటే థంబ్‌నెయిల్ మరియు టైటిల్ ముందుగా మార్చండి. రిటెన్షన్ 40% కంటే తక్కువ ఉంటే మొదటి 15 సెకన్ల హుక్‌ను బలంగా రాయండి.\n");
        }
        if (!notes.trim().isEmpty()) {
            sb.append("\nCreator Note: ").append(notes.trim()).append("\n");
        }
        if (activeSkills != null && !activeSkills.isEmpty()) {
            sb.append("Skills Applied: ").append(activeSkills.size()).append("\n");
        }
        return sb.toString();
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/tools/CommentAssistantTool.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.tools;

import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.List;

/**
 * Java alternative to Python tools/comment_assistant.py
 */
public class CommentAssistantTool {

    public String craftReplies(
            String commentText,
            String videoContext,
            String notes,
            CreatorLanguage language,
            List<CreatorSkill> activeSkills
    ) {
        String safeComment = commentText.trim().isEmpty() ? "Bro super video, next part epudu?" : commentText.trim();
        String context = videoContext.trim().isEmpty() ? "Creator Tutorial" : videoContext.trim();
        String lower = safeComment.toLowerCase();

        String intent = (lower.contains("?") || lower.contains("how") || lower.contains("ela") || lower.contains("epudu"))
                ? "QUESTION / HIGH INTENT"
                : (lower.contains("bad") || lower.contains("error") || lower.contains("not working")
                    ? "TROUBLESHOOTING / FEEDBACK"
                    : "APPRECIATION / COMMUNITY");

        StringBuilder sb = new StringBuilder();
        sb.append("COMMENT ASSISTANT (").append(language.getDisplayName()).append(")\n");
        sb.append("Detected Intent: ").append(intent).append("\n");
        sb.append("Video: ").append(context).append("\n\n");

        sb.append("1. WARM TELUGU REPLY:\n");
        sb.append("\"థాంక్యూ సో మచ్ బ్రో! మీ సపోర్ట్ చాలా విలువైనది. దీనికి సంబంధించిన తదుపరి పార్ట్ త్వరలోనే అప్‌లోడ్ చేస్తాను — మీరు ఏ టాపిక్ ముందు కావాలనుకుంటున్నారు?\"\n\n");

        sb.append("2. TENGLISH FRIENDLY REPLY:\n");
        sb.append("\"Thank you bro! Ee topic paina next detailed walkthrough plan chestunnam. Meeku inka em doubts unnayo comment cheyandi!\"\n\n");

        sb.append("3. SHORT & PUNCHY ENGLISH REPLY:\n");
        sb.append("\"Glad this helped on ").append(context).append("! Testing Part 2 right now — what step should we cover next?\"\n\n");

        sb.append("4. PINNED COMMENT CTA + POLL IDEA:\n");
        sb.append("Pinned: \"మీకు ఈ వీడియోలో ఏ టూల్ బాగా ఉపయోగపడిందో కామెంట్ చేయండి! (Comment your favorite tool below)\"\n");
        sb.append("Community Poll: \"Next Tutorial: A) Android Java  B) Shorts Editing  C) SEO Pack\"\n\n");

        sb.append("5. NEXT SHORT IDEA:\n");
        sb.append("Answer \"").append(safeComment).append("\" directly as a 45-second Q&A Short.\n");
        if (!notes.trim().isEmpty()) {
            sb.append("Tone Note: ").append(notes.trim()).append("\n");
        }
        if (activeSkills != null && !activeSkills.isEmpty()) {
            sb.append("Applied Skills: ").append(activeSkills.size()).append("\n");
        }
        return sb.toString();
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/tools/HistoryBackupTool.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.tools;

import com.creatorstudio.telugu.model.HistoryEntry;
import com.creatorstudio.telugu.storage.BackupRestoreManager;
import com.creatorstudio.telugu.storage.LocalHistoryManager;
import java.util.List;
import org.json.JSONException;

/**
 * Java alternative to Python tools/history_backup.py
 */
public class HistoryBackupTool {

    private final LocalHistoryManager historyManager;
    private final BackupRestoreManager backupRestoreManager;

    public HistoryBackupTool(LocalHistoryManager historyManager) {
        this.historyManager = historyManager;
        this.backupRestoreManager = new BackupRestoreManager(historyManager);
    }

    public List<HistoryEntry> listHistory() {
        return historyManager.getAllEntries();
    }

    public String createJsonBackup() throws JSONException {
        return backupRestoreManager.exportBackupJson();
    }

    public int restoreJsonBackup(String json, boolean merge) throws JSONException {
        return backupRestoreManager.restoreFromJson(json, merge);
    }
}
`,
    },
  ];
}
