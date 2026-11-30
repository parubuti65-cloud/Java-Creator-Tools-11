export interface AndroidProjectFile {
  path: string;
  language: 'java' | 'xml' | 'gradle' | 'properties' | 'markdown' | 'pro';
  content: string;
}

export function getGradleAndResourceFiles(): AndroidProjectFile[] {
  return [
    {
      path: 'settings.gradle',
      language: 'gradle',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "CreatorStudioJava"
include ':app'
`,
    },
    {
      path: 'build.gradle',
      language: 'gradle',
      content: `plugins {
    id 'com.android.application' version '9.3.1' apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
org.gradle.caching=false
org.gradle.configuration-cache=false
android.useAndroidX=true
android.nonTransitiveRClass=true
android.builtInKotlin=false
`,
    },
    {
      path: 'gradle/wrapper/gradle-wrapper.properties',
      language: 'properties',
      content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-9.6.1-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
    },
    {
      path: 'app/build.gradle',
      language: 'gradle',
      content: `plugins {
    id 'com.android.application'
}

android {
    namespace 'com.creatorstudio.telugu'
    compileSdk 35

    defaultConfig {
        applicationId "com.creatorstudio.telugu"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}

tasks.withType(JavaCompile).configureEach {
    options.encoding = 'UTF-8'
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.7.0'
    implementation 'com.google.android.material:material:1.12.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    implementation 'androidx.recyclerview:recyclerview:1.3.2'
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'pro',
      content: `# Keep creator models for JSON serialization
-keep class com.creatorstudio.telugu.model.** { *; }
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.CreatorStudio">

        <activity
            android:name=".ui.MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".ui.ToolWorkspaceActivity"
            android:exported="false"
            android:windowSoftInputMode="adjustResize" />

        <activity
            android:name=".ui.SkillsDirectoryActivity"
            android:exported="false" />

        <activity
            android:name=".ui.HistoryBackupActivity"
            android:exported="false" />

        <activity
            android:name=".ui.HelpGuideActivity"
            android:exported="false" />

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/xml/file_paths.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<paths>
    <cache-path name="pdf_exports" path="exports/" />
    <files-path name="backup_exports" path="backups/" />
</paths>
`,
    },
    {
      path: 'app/src/main/res/values/colors.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="surface_bg">#F8FAFC</color>
    <color name="surface_card">#FFFFFF</color>
    <color name="surface_border">#E2E8F0</color>
    <color name="ink_primary">#0F172A</color>
    <color name="ink_secondary">#475569</color>
    <color name="accent_cobalt">#1E40AF</color>
    <color name="accent_cobalt_soft">#EFF6FF</color>
    <color name="status_success">#15803D</color>
    <color name="status_danger">#B91C1C</color>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.CreatorStudio" parent="Theme.Material3.Light.NoActionBar">
        <item name="colorPrimary">@color/accent_cobalt</item>
        <item name="colorOnPrimary">#FFFFFF</item>
        <item name="android:windowBackground">@color/surface_bg</item>
        <item name="android:statusBarColor">@color/ink_primary</item>
    </style>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">CreatorJava Studio</string>
    <string name="app_subtitle">6 Java Creator Tools &amp; 11 Skills (Telugu + English)</string>
    <string name="toggle_language">తెలుగు / EN</string>
    <string name="tool_script_title">AI Script Writer</string>
    <string name="tool_script_desc">Hook, Intro, Beats &amp; CTA in Telugu + English</string>
    <string name="tool_seo_title">SEO &amp; Title Generator</string>
    <string name="tool_seo_desc">CTR titles, bilingual keywords &amp; tags</string>
    <string name="tool_shorts_title">Shorts Planner</string>
    <string name="tool_shorts_desc">60s storyboard, loop hook &amp; captions</string>
    <string name="tool_audit_title">Channel Audit</string>
    <string name="tool_audit_desc">CTR, retention math &amp; 14-day plan</string>
    <string name="tool_comment_title">Comment Assistant</string>
    <string name="tool_comment_desc">Warm replies, pinned CTA &amp; video ideas</string>
    <string name="tool_history_title">Local History &amp; Backup</string>
    <string name="tool_history_desc">SharedPreferences log &amp; JSON restore</string>
    <string name="open_skills_btn">Explore 11 Creator Skills</string>
    <string name="open_backup_btn">Backup &amp; Restore JSON</string>
    <string name="generate_btn">Generate Output</string>
    <string name="pick_skills_btn">Select Skills</string>
    <string name="copy_btn">Copy</string>
    <string name="share_btn">Share</string>
    <string name="pdf_btn">Share PDF</string>
    <string name="save_pdf_btn">Save PDF</string>
    <string name="load_sample_btn">Load Sample</string>
    <string name="history_status_fmt">%1$d saved entries in SharedPreferences · 11 Skills Ready</string>
    <string name="open_latest_fmt">Open Latest: %1$s</string>
    <string name="favorites_filter_all">All</string>
    <string name="favorites_filter_starred">Starred</string>
    <string name="open_help_btn">Help: How to Use APK (తెలుగు + EN)</string>
    <string name="help_guide_title">APK Help Guide</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values-te/strings.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">CreatorJava Studio</string>
    <string name="app_subtitle">6 జావా క్రియేటర్ టూల్స్ &amp; 11 స్కిల్స్ (తెలుగు + ఇంగ్లీష్)</string>
    <string name="toggle_language">EN / తెలుగు</string>
    <string name="tool_script_title">AI స్క్రిప్ట్ రైటర్</string>
    <string name="tool_script_desc">తెలుగు + ఇంగ్లీష్ హుక్, స్టోరీ బీట్స్ &amp; CTA</string>
    <string name="tool_seo_title">SEO &amp; టైటిల్ జనరేటర్</string>
    <string name="tool_seo_desc">CTR టైటిల్స్, కీవర్డ్స్ &amp; ట్యాగ్స్</string>
    <string name="tool_shorts_title">షార్ట్స్ ప్లానర్</string>
    <string name="tool_shorts_desc">60s స్టోరీబోర్డ్, లూప్ హుక్ &amp; క్యాప్షన్స్</string>
    <string name="tool_audit_title">ఛానల్ ఆడిట్</string>
    <string name="tool_audit_desc">CTR, రిటెన్షన్ లెక్కలు &amp; 14 రోజుల ప్లాన్</string>
    <string name="tool_comment_title">కామెంట్ అసిస్టెంట్</string>
    <string name="tool_comment_desc">తెలుగు/ఇంగ్లీష్ రిప్లైలు &amp; పిన్డ్ CTA</string>
    <string name="tool_history_title">లోకల్ హిస్టరీ &amp; బ్యాకప్</string>
    <string name="tool_history_desc">SharedPreferences &amp; JSON రీస్టోర్</string>
    <string name="open_skills_btn">11 క్రియేటర్ స్కిల్స్ చూడండి</string>
    <string name="open_backup_btn">JSON బ్యాకప్ &amp; రీస్టోర్</string>
    <string name="generate_btn">అవుట్‌పుట్ తయారు చేయండి</string>
    <string name="pick_skills_btn">స్కిల్స్ ఎంచుకోండి</string>
    <string name="copy_btn">కాపీ</string>
    <string name="share_btn">షేర్</string>
    <string name="pdf_btn">PDF షేర్</string>
    <string name="save_pdf_btn">PDF సేవ్</string>
    <string name="load_sample_btn">శాంపిల్ నింపండి</string>
    <string name="history_status_fmt">SharedPreferencesలో %1$d సేవ్ చేసినవి · 11 స్కిల్స్ సిద్ధం</string>
    <string name="open_latest_fmt">చివరి ఫలితం: %1$s</string>
    <string name="favorites_filter_all">అన్నీ</string>
    <string name="favorites_filter_starred">స్టార్ చేసినవి</string>
    <string name="open_help_btn">హెల్ప్: APK ఎలా వాడాలి?</string>
    <string name="help_guide_title">APK యూజర్ గైడ్ (హెల్ప్)</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_main.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg"
    android:fitsSystemWindows="true">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingBottom="12dp">

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:orientation="vertical">

                <TextView
                    android:id="@+id/tvAppTitle"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/app_name"
                    android:textColor="@color/ink_primary"
                    android:textSize="24sp"
                    android:textStyle="bold" />

                <TextView
                    android:id="@+id/tvAppSubtitle"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/app_subtitle"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnLangToggle"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="@string/toggle_language"
                android:textSize="12sp" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvHistoryCount"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="10dp"
            android:text="0 saved items in SharedPreferences"
            android:textColor="@color/ink_secondary"
            android:textSize="13sp" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnOpenLatest"
            style="@style/Widget.Material3.Button.TonalButton"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="14dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:visibility="gone" />

        <!-- Tool 1 -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardToolScript"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="@color/surface_card"
            app:cardCornerRadius="12dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/surface_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/tool_script_title"
                    android:textColor="@color/ink_primary"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/tool_script_desc"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Tool 2 -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardToolSeo"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="@color/surface_card"
            app:cardCornerRadius="12dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/surface_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/tool_seo_title"
                    android:textColor="@color/ink_primary"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/tool_seo_desc"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Tool 3 -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardToolShorts"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="@color/surface_card"
            app:cardCornerRadius="12dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/surface_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/tool_shorts_title"
                    android:textColor="@color/ink_primary"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/tool_shorts_desc"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Tool 4 -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardToolAudit"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="@color/surface_card"
            app:cardCornerRadius="12dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/surface_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/tool_audit_title"
                    android:textColor="@color/ink_primary"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/tool_audit_desc"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Tool 5 -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardToolComment"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="@color/surface_card"
            app:cardCornerRadius="12dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/surface_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/tool_comment_title"
                    android:textColor="@color/ink_primary"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/tool_comment_desc"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Tool 6 -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardToolHistory"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="18dp"
            app:cardBackgroundColor="@color/surface_card"
            app:cardCornerRadius="12dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/surface_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/tool_history_title"
                    android:textColor="@color/ink_primary"
                    android:textSize="16sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:text="@string/tool_history_desc"
                    android:textColor="@color/ink_secondary"
                    android:textSize="13sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnOpenSkills"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="10dp"
            android:text="@string/open_skills_btn" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnOpenBackup"
            style="@style/Widget.Material3.Button.OutlinedButton"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="10dp"
            android:text="@string/open_backup_btn" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnOpenHelp"
            style="@style/Widget.Material3.Button.TextButton"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="@string/open_help_btn" />

    </LinearLayout>
</ScrollView>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_tool_workspace.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg"
    android:fitsSystemWindows="true"
    android:orientation="vertical">

    <com.google.android.material.appbar.MaterialToolbar
        android:id="@+id/toolbarWorkspace"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize"
        android:background="@color/surface_card"
        app:navigationIcon="?attr/homeAsUpIndicator"
        app:titleTextColor="@color/ink_primary" />

    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="match_parent">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:padding="16dp">

            <TextView
                android:id="@+id/tvWorkspaceTitle"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:textColor="@color/ink_primary"
                android:textSize="20sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvWorkspaceSubtitle"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:layout_marginBottom="12dp"
                android:textColor="@color/ink_secondary"
                android:textSize="13sp" />

            <com.google.android.material.chip.ChipGroup
                android:id="@+id/chipGroupLang"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="12dp"
                app:singleSelection="true">

                <com.google.android.material.chip.Chip
                    android:id="@+id/chipLangBilingual"
                    style="@style/Widget.Material3.Chip.Filter"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:checked="true"
                    android:text="Telugu + English" />

                <com.google.android.material.chip.Chip
                    android:id="@+id/chipLangTelugu"
                    style="@style/Widget.Material3.Chip.Filter"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="తెలుగు" />

                <com.google.android.material.chip.Chip
                    android:id="@+id/chipLangEnglish"
                    style="@style/Widget.Material3.Chip.Filter"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="English" />
            </com.google.android.material.chip.ChipGroup>

            <com.google.android.material.textfield.TextInputLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="10dp"
                android:hint="Topic / Video Title / Comment">

                <com.google.android.material.textfield.TextInputEditText
                    android:id="@+id/etPrimaryInput"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content" />
            </com.google.android.material.textfield.TextInputLayout>

            <com.google.android.material.textfield.TextInputLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="10dp"
                android:hint="Niche / Target Keyword / Duration">

                <com.google.android.material.textfield.TextInputEditText
                    android:id="@+id/etSecondaryInput"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content" />
            </com.google.android.material.textfield.TextInputLayout>

            <LinearLayout
                android:id="@+id/layoutAuditMetrics"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:visibility="gone">

                <EditText
                    android:id="@+id/etSubs"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:hint="Subscribers (e.g. 12000)"
                    android:inputType="number" />

                <EditText
                    android:id="@+id/etAvgViews"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:hint="Average Views per Video (e.g. 2400)"
                    android:inputType="number" />

                <EditText
                    android:id="@+id/etCtr"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:hint="CTR % (e.g. 5.2)"
                    android:inputType="numberDecimal" />

                <EditText
                    android:id="@+id/etRetention"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:hint="Avg Retention % (e.g. 41.0)"
                    android:inputType="numberDecimal" />

                <EditText
                    android:id="@+id/etUploads"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:hint="Uploads per Month (e.g. 8)"
                    android:inputType="number" />
            </LinearLayout>

            <com.google.android.material.textfield.TextInputLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="12dp"
                android:hint="Additional Notes / Context">

                <com.google.android.material.textfield.TextInputEditText
                    android:id="@+id/etExtraNotes"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:minLines="2" />
            </com.google.android.material.textfield.TextInputLayout>

            <TextView
                android:id="@+id/tvSelectedSkillsSummary"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="8dp"
                android:text="Skills: 3-Second Hook, Telugu-English Code-Mixing"
                android:textColor="@color/ink_secondary"
                android:textSize="12sp" />

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="8dp"
                android:orientation="horizontal">

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnLoadSample"
                    style="@style/Widget.Material3.Button.OutlinedButton"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_marginEnd="8dp"
                    android:layout_weight="1"
                    android:text="@string/load_sample_btn" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnPickSkills"
                    style="@style/Widget.Material3.Button.OutlinedButton"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="@string/pick_skills_btn" />
            </LinearLayout>

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnGenerateOutput"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginBottom="16dp"
                android:text="@string/generate_btn" />

            <com.google.android.material.card.MaterialCardView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                app:cardBackgroundColor="@color/surface_card"
                app:cardCornerRadius="12dp"
                app:cardElevation="0dp"
                app:strokeColor="@color/surface_border"
                app:strokeWidth="1dp">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:id="@+id/tvOutputContent"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:lineSpacingMultiplier="1.35"
                        android:text="Generated output will appear here and save automatically to SharedPreferences."
                        android:textColor="@color/ink_primary"
                        android:textIsSelectable="true"
                        android:textSize="14sp" />

                    <HorizontalScrollView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="14dp"
                        android:scrollbars="none">

                        <LinearLayout
                            android:layout_width="wrap_content"
                            android:layout_height="wrap_content"
                            android:orientation="horizontal">

                            <com.google.android.material.button.MaterialButton
                                android:id="@+id/btnCopyOutput"
                                style="@style/Widget.Material3.Button.TextButton"
                                android:layout_width="wrap_content"
                                android:layout_height="wrap_content"
                                android:text="@string/copy_btn" />

                            <com.google.android.material.button.MaterialButton
                                android:id="@+id/btnShareOutput"
                                style="@style/Widget.Material3.Button.TextButton"
                                android:layout_width="wrap_content"
                                android:layout_height="wrap_content"
                                android:text="@string/share_btn" />

                            <com.google.android.material.button.MaterialButton
                                android:id="@+id/btnSavePdf"
                                style="@style/Widget.Material3.Button.TextButton"
                                android:layout_width="wrap_content"
                                android:layout_height="wrap_content"
                                android:text="@string/save_pdf_btn" />

                            <com.google.android.material.button.MaterialButton
                                android:id="@+id/btnExportPdf"
                                style="@style/Widget.Material3.Button.TextButton"
                                android:layout_width="wrap_content"
                                android:layout_height="wrap_content"
                                android:text="@string/pdf_btn" />
                        </LinearLayout>
                    </HorizontalScrollView>
                </LinearLayout>
            </com.google.android.material.card.MaterialCardView>
        </LinearLayout>
    </ScrollView>
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_skills_directory.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg"
    android:fitsSystemWindows="true"
    android:orientation="vertical">

    <com.google.android.material.appbar.MaterialToolbar
        android:id="@+id/toolbarSkills"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize"
        android:background="@color/surface_card"
        app:navigationIcon="?attr/homeAsUpIndicator"
        app:title="11 Creator Skills (Java)"
        app:titleTextColor="@color/ink_primary" />

    <EditText
        android:id="@+id/etSearchSkills"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_margin="14dp"
        android:background="@color/surface_card"
        android:hint="Search 11 skills (Telugu / English / Python ref)..."
        android:padding="12dp"
        android:textSize="14sp" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/recyclerSkills"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:paddingHorizontal="14dp" />
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/item_skill_card.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<com.google.android.material.card.MaterialCardView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="10dp"
    app:cardBackgroundColor="@color/surface_card"
    app:cardCornerRadius="10dp"
    app:cardElevation="0dp"
    app:strokeColor="@color/surface_border"
    app:strokeWidth="1dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="14dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvSkillIndex"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:textColor="@color/accent_cobalt"
                android:textSize="12sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvSkillCategory"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="8dp"
                android:textColor="@color/ink_secondary"
                android:textSize="12sp" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvSkillTitle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:textColor="@color/ink_primary"
            android:textSize="15sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvSkillDescription"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:textColor="@color/ink_secondary"
            android:textSize="13sp" />

        <TextView
            android:id="@+id/tvSkillMigration"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:fontFamily="monospace"
            android:textColor="@color/accent_cobalt"
            android:textSize="11sp" />
    </LinearLayout>
</com.google.android.material.card.MaterialCardView>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_history_backup.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg"
    android:fitsSystemWindows="true"
    android:orientation="vertical">

    <com.google.android.material.appbar.MaterialToolbar
        android:id="@+id/toolbarHistory"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize"
        android:background="@color/surface_card"
        app:navigationIcon="?attr/homeAsUpIndicator"
        app:title="@string/tool_history_title"
        app:titleTextColor="@color/ink_primary" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="14dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="8dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvHistoryStats"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:textColor="@color/ink_secondary"
                android:textSize="13sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnFilterFavorites"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="@string/favorites_filter_all"
                android:textSize="12sp" />
        </LinearLayout>

        <EditText
            android:id="@+id/etSearchHistory"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="10dp"
            android:background="@color/surface_card"
            android:hint="Filter saved outputs..."
            android:padding="10dp"
            android:textSize="14sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnExportBackupJson"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:text="Backup JSON"
                android:textSize="12sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnImportBackupJson"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:text="Restore"
                android:textSize="12sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnClearHistory"
                style="@style/Widget.Material3.Button.TextButton"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Clear"
                android:textColor="@color/status_danger"
                android:textSize="12sp" />
        </LinearLayout>
    </LinearLayout>

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/recyclerHistory"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:paddingHorizontal="14dp" />
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/item_history_entry.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<com.google.android.material.card.MaterialCardView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="10dp"
    app:cardBackgroundColor="@color/surface_card"
    app:cardCornerRadius="10dp"
    app:cardElevation="0dp"
    app:strokeColor="@color/surface_border"
    app:strokeWidth="1dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="14dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvEntryTool"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:textColor="@color/accent_cobalt"
                android:textSize="12sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvEntryDate"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:textColor="@color/ink_secondary"
                android:textSize="11sp" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvEntryTopic"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:textColor="@color/ink_primary"
            android:textSize="15sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvEntryPreview"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:ellipsize="end"
            android:maxLines="3"
            android:textColor="@color/ink_secondary"
            android:textSize="13sp" />

        <HorizontalScrollView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:scrollbars="none">

            <LinearLayout
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:orientation="horizontal">

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnEntryStar"
                    style="@style/Widget.Material3.Button.TextButton"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="☆ Star"
                    android:textSize="12sp" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnEntryShare"
                    style="@style/Widget.Material3.Button.TextButton"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/share_btn"
                    android:textSize="12sp" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnEntryPdf"
                    style="@style/Widget.Material3.Button.TextButton"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/pdf_btn"
                    android:textSize="12sp" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnEntryDelete"
                    style="@style/Widget.Material3.Button.TextButton"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="Delete"
                    android:textColor="@color/status_danger"
                    android:textSize="12sp" />
            </LinearLayout>
        </HorizontalScrollView>
    </LinearLayout>
</com.google.android.material.card.MaterialCardView>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_help_guide.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg"
    android:fitsSystemWindows="true"
    android:orientation="vertical">

    <com.google.android.material.appbar.MaterialToolbar
        android:id="@+id/toolbarHelp"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize"
        android:background="@color/surface_card"
        app:navigationIcon="?attr/homeAsUpIndicator"
        app:title="@string/help_guide_title"
        app:titleTextColor="@color/ink_primary" />

    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:padding="16dp">

            <com.google.android.material.card.MaterialCardView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                app:cardBackgroundColor="@color/surface_card"
                app:cardCornerRadius="12dp"
                app:cardElevation="0dp"
                app:strokeColor="@color/surface_border"
                app:strokeWidth="1dp">

                <TextView
                    android:id="@+id/tvHelpContent"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:lineSpacingMultiplier="1.38"
                    android:padding="16dp"
                    android:textColor="@color/ink_primary"
                    android:textIsSelectable="true"
                    android:textSize="14sp" />
            </com.google.android.material.card.MaterialCardView>

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="14dp"
                android:orientation="horizontal">

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnCopyHelp"
                    style="@style/Widget.Material3.Button.OutlinedButton"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_marginEnd="8dp"
                    android:layout_weight="1"
                    android:text="@string/copy_btn" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnShareHelp"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:text="@string/share_btn" />
            </LinearLayout>
        </LinearLayout>
    </ScrollView>
</LinearLayout>
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      content: `# CreatorJava Studio — Code On The Go (Android Java + XML + Gradle)

Complete Java migration of 6 Python Creator Tools and 11 Creator Skills with Telugu + English support, SharedPreferences Local History, JSON Backup & Restore, Android \`PdfDocument\` export, and \`FileProvider\` Share Intents.

> Read **\`HELP.md\`** (or tap **Help: How to Use APK** inside the app) for a complete Telugu + English user guide.

## Build in Code On The Go
1. Download and extract \`CreatorStudioJava-CodeOnTheGo.zip\` into a **new empty folder** on your Android device storage (avoid overwriting an older \`build/\` or \`.gradle/\` cache).
2. Open **Code On The Go** -> **Open Existing Project** -> select the extracted \`CreatorStudioJava\` folder.
3. Let Gradle sync (\`Gradle 9.6.1\`, \`AGP 9.3.1\`, \`compileSdk 35\`, \`minSdk 24\`, Java 17). If updating an older folder, run **Clean** first.
4. Tap **Run / Build APK** to install directly on your phone.

## 6 Python Tools -> Java Alternatives
1. \`script_writer.py\` -> \`tools/ScriptWriterTool.java\`
2. \`seo_title_generator.py\` -> \`tools/SeoTitleGeneratorTool.java\`
3. \`shorts_planner.py\` -> \`tools/ShortsPlannerTool.java\`
4. \`channel_audit.py\` -> \`tools/ChannelAuditTool.java\`
5. \`comment_assistant.py\` -> \`tools/CommentAssistantTool.java\`
6. \`history_backup.py\` -> \`tools/HistoryBackupTool.java\` + \`storage/LocalHistoryManager.java\` + \`storage/BackupRestoreManager.java\`

## 11 Creator Skills -> \`skills/SkillRegistry.java\`
All 11 skills are registered in \`SkillRegistry.getAllSkills()\` with bilingual Telugu & English descriptions and directives.
`,
    },
    {
      path: 'HELP.md',
      language: 'markdown',
      content: `# CreatorJava Studio APK — యూజర్ గైడ్ (Help Guide)

## 1. APK ఇన్‌స్టాల్ & భాష
- Code On The Goలో బిల్డ్ చేసి ఫోన్‌లో **Install** చేయండి.
- హోమ్ స్క్రీన్ పైభాగంలో **తెలుగు / EN** బటన్‌తో భాష మార్చండి.

## 2. 6 టూల్స్ ఎలా వాడాలి?
1. **AI Script Writer**: Topic + Duration ఇచ్చి **Load Sample** లేదా **Generate Output** నొక్కండి. Hook, Beats, CTA వస్తాయి.
2. **SEO & Title Generator**: Topic + Keyword ఇస్తే అధిక CTR టైటిల్స్, కీవర్డ్స్, మరియు చాప్టర్ టైమ్‌స్టాంప్స్ వస్తాయి.
3. **Shorts Planner**: 60s లోపు వీడియో ఐడియా ఇస్తే 9:16 స్టోరీబోర్డ్ + Loop Ending తయారవుతుంది.
4. **Channel Audit**: Subscribers, Views, CTR %, Retention % ఎంటర్ చేస్తే Health Score (0-100) + 14 రోజుల ప్లాన్ వస్తుంది.
5. **Comment Assistant**: వ్యూయర్ కామెంట్ పేస్ట్ చేస్తే Telugu, Tenglish, English రిప్లైలు + Pinned Poll వస్తాయి.
6. **Local History & Backup**: ప్రతి అవుట్‌పుట్ ఆటోమేటిక్‌గా SharedPreferences లో సేవ్ అవుతుంది. **Star**, **Backup JSON**, **Restore** వాడవచ్చు.

## 3. Copy, Share, Save PDF & Share PDF
- **Copy**: క్లిప్‌బోర్డ్‌లోకి కాపీ చేసి ఎక్కడైనా పేస్ట్ చేయండి.
- **Share**: WhatsApp / Telegram / Notes లో షేర్ చేయండి.
- **Save PDF**: మీ ఫోన్ \`Downloads\` ఫోల్డర్‌లో A4 PDF సేవ్ చేయండి.
- **Share PDF**: తయారైన PDF ఫైల్‌ను నేరుగా షేర్ చేయండి.
`,
    },
  ];
}
