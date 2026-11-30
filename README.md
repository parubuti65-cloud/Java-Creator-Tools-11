# CreatorJava Studio (తెలుగు + English)

A complete **Telugu + English YouTube Creator Toolkit** built in **Java 17** across **Android (Code On The Go)**, **Windows 11 64-bit Desktop (`.exe` builder)**, and a live **React + Express + Gemini AI** web studio.

Replaces **6 Python Creator Tools** and **11 Creator Skills** with pure Java implementations featuring **SharedPreferences / UTF-8 JSON local history**, **JSON Backup & Restore**, **PDF export**, and **native Share support**.

> **New to the app? Read [HELP.md](HELP.md)** for a complete step-by-step **Telugu + English** guide on how to install and use the APK (6 tools, 11 skills, Save/Share PDF, and JSON Backup & Restore).

---

## 6 Tools (Python to Java Alternatives)

| # | Tool (English & తెలుగు) | Python Source | Java Class | Capabilities |
|---|-------------------------|---------------|------------|--------------|
| 01 | **AI Script Writer** (`AI స్క్రిప్ట్ రైటర్`) | `tools/script_writer.py` | `ScriptWriterTool.java` | Telugu / English / Tenglish hooks, retention beats, visual cues, word count & CTA |
| 02 | **SEO & Title Generator** (`SEO & టైటిల్ జనరేటర్`) | `tools/seo_title_generator.py` | `SeoTitleGeneratorTool.java` | High-CTR titles with char count, thumbnail copy, bilingual tags, chapter timestamps |
| 03 | **Shorts Planner** (`షార్ట్స్ ప్లానర్`) | `tools/shorts_planner.py` | `ShortsPlannerTool.java` | 9:16 storyboard, BPM tempo, mobile safe-zone captions, seamless loop ending |
| 04 | **Channel Audit** (`ఛానల్ ఆడిట్`) | `tools/channel_audit.py` | `ChannelAuditTool.java` | 0–100 Health Score, CTR & retention math, sponsorship readiness, 14-day plan |
| 05 | **Comment Assistant** (`కామెంట్ అసిస్టెంట్`) | `tools/comment_assistant.py` | `CommentAssistantTool.java` | Intent detection, Telugu/Tenglish/English replies, pinned comment poll & Q&A Short idea |
| 06 | **Local History & Backup** (`లోకల్ హిస్టరీ & బ్యాకప్`) | `tools/history_backup.py` | `HistoryBackupTool.java` | Favorites/star filter, `SharedPreferences` / JSON archive, lossless Backup & Restore |

---

## 11 Creator Skills (`SkillRegistry.java`)

1. **3-Second Hook Architecture** (`3-సెకన్ల హుక్ నిర్మాణం`) — `skills/hook_architecture.py`
2. **Retention Beat Pacing** (`రిటెన్షన్ బీట్ పేసింగ్`) — `skills/retention_pacing.py`
3. **Telugu-English Code-Mixing** (`తెలుగు-ఇంగ్లీష్ సహజ శైలి`) — `skills/bilingual_tenglish.py`
4. **CTR Title Psychology** (`CTR టైటిల్ సైకాలజీ`) — `skills/ctr_psychology.py`
5. **Bilingual Keyword Clustering** (`ద్విభాషా కీవర్డ్ క్లస్టరింగ్`) — `skills/keyword_clustering.py`
6. **Thumbnail Contrast Brief** (`థంబ్‌నెయిల్ కాంట్రాస్ట్ బ్రీఫ్`) — `skills/thumbnail_brief.py`
7. **60s Seamless Loop Scripting** (`60s సీమ్‌లెస్ లూప్ స్క్రిప్టింగ్`) — `skills/shorts_loop.py`
8. **Vertical Caption Rhythm** (`వర్టికల్ క్యాప్షన్ రిథమ్`) — `skills/caption_rhythm.py`
9. **CTR & Retention Diagnostics** (`CTR & రిటెన్షన్ డయాగ్నస్టిక్స్`) — `skills/channel_diagnostics.py`
10. **Comment-to-Community Loop** (`కామెంట్-టు-కమ్యూనిటీ లూప్`) — `skills/comment_conversion.py`
11. **Local Archive & JSON Portability** (`లోకల్ ఆర్కైవ్ & JSON బ్యాకప్`) — `skills/archive_portability.py`

---

## 1. Build Android APK in Code On The Go

1. Open the **Android & Win11** tab in the web app and click **Download Code On The Go ZIP** (`CreatorStudioJava-CodeOnTheGo.zip`).
2. Extract `CreatorStudioJava` into a **new empty folder** on your Android device storage.
3. Open **Code On The Go** -> **Open Existing Project** -> select `CreatorStudioJava`.
4. Wait for Gradle sync (`Gradle 9.6.1`, `AGP 9.3.1`, `compileSdk 35`, `minSdk 24`, Java 17) and tap **Run** to build and install the APK.

### Android Key Features
- **UI & Resources**: Material 3 XML Layouts (`activity_main.xml`, `activity_tool_workspace.xml`, `activity_skills_directory.xml`, `activity_history_backup.xml`), English + Telugu (`values-te/strings.xml`) language toggle.
- **Persistence**: `LocalHistoryManager.java` (`SharedPreferences`) and `BackupRestoreManager.java` (JSON export/restore).
- **PDF & Share**: Multi-page Unicode A4 export via `PdfExportHelper.java` (`PdfDocument` + `StaticLayout`) and `ShareHelper.java` (`Intent.ACTION_SEND` + `FileProvider`).

---

## 2. Build Windows 11 64-bit `.exe`

1. Switch to **Windows 11 64-bit (.exe Builder)** in the **Android & Win11** tab and click **Download Win 11 x64 (.exe Builder) ZIP** (`CreatorStudioDesktop-Win11-x64.zip`).
2. Extract on a Windows 11 64-bit PC with **JDK 17 or JDK 21 (x64)** installed.
3. Double-click **`build-win11-x64-exe.bat`** to compile and package a standalone 64-bit executable:
   `dist-win11-x64\CreatorJavaStudio\CreatorJavaStudio.exe`
4. Or double-click **`run-win11.bat`** to run immediately with `javaw`.

### Windows 11 Key Features
- Zero external JAR dependencies (pure JDK 17 Swing + `Nirmala UI` Telugu font rendering).
- UTF-8 local history & JSON backup in `%USERPROFILE%\.creatorstudio_java\history.json`.
- **Microsoft Print to PDF** support via `DesktopPrintExportHelper.java` and `.txt` export.

---

## 3. Run the Web Studio Locally

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY in .env
npm run dev
```

Open `http://localhost:3000` in your browser.
