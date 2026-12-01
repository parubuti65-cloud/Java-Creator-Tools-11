import type { AndroidProjectFile } from './gradleFiles';

export function getJavaUiFiles(): AndroidProjectFile[] {
  return [
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/MainActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.os.LocaleListCompat;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.model.HistoryEntry;
import com.creatorstudio.telugu.model.ToolType;
import com.creatorstudio.telugu.storage.LocalHistoryManager;
import com.google.android.material.button.MaterialButton;

public class MainActivity extends AppCompatActivity {

    private LocalHistoryManager historyManager;
    private TextView tvHistoryCount;
    private MaterialButton btnOpenLatest;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        historyManager = new LocalHistoryManager(this);
        tvHistoryCount = findViewById(R.id.tvHistoryCount);
        btnOpenLatest = findViewById(R.id.btnOpenLatest);

        MaterialButton btnLangToggle = findViewById(R.id.btnLangToggle);
        btnLangToggle.setOnClickListener(v -> {
            boolean nextTelugu = !historyManager.isTeluguUiEnabled();
            historyManager.setTeluguUiEnabled(nextTelugu);
            LocaleListCompat appLocale = LocaleListCompat.forLanguageTags(nextTelugu ? "te" : "en");
            AppCompatDelegate.setApplicationLocales(appLocale);
        });

        findViewById(R.id.cardToolScript).setOnClickListener(v -> openTool(ToolType.AI_SCRIPT_WRITER));
        findViewById(R.id.cardToolSeo).setOnClickListener(v -> openTool(ToolType.SEO_TITLE_GENERATOR));
        findViewById(R.id.cardToolShorts).setOnClickListener(v -> openTool(ToolType.SHORTS_PLANNER));
        findViewById(R.id.cardToolAudit).setOnClickListener(v -> openTool(ToolType.CHANNEL_AUDIT));
        findViewById(R.id.cardToolComment).setOnClickListener(v -> openTool(ToolType.COMMENT_ASSISTANT));
        findViewById(R.id.cardToolHistory).setOnClickListener(v ->
                startActivity(new Intent(this, HistoryBackupActivity.class)));

        findViewById(R.id.btnOpenSkills).setOnClickListener(v ->
                startActivity(new Intent(this, SkillsDirectoryActivity.class)));

        findViewById(R.id.btnOpenBackup).setOnClickListener(v ->
                startActivity(new Intent(this, HistoryBackupActivity.class)));

        btnOpenLatest.setOnClickListener(v ->
                startActivity(new Intent(this, HistoryBackupActivity.class)));

        findViewById(R.id.btnOpenHelp).setOnClickListener(v ->
                startActivity(new Intent(this, HelpGuideActivity.class)));

        findViewById(R.id.cardToolPromptVideo).setOnClickListener(v ->
                startActivity(new Intent(this, PromptVideoActivity.class)));

        findViewById(R.id.cardToolMediaAnalyzer).setOnClickListener(v ->
                startActivity(new Intent(this, MediaAnalyzerActivity.class)));
    }

    @Override
    protected void onResume() {
        super.onResume();
        int count = historyManager.getAllEntries().size();
        tvHistoryCount.setText(getString(R.string.history_status_fmt, count));
        HistoryEntry latest = historyManager.getLatestEntry();
        if (latest != null) {
            btnOpenLatest.setVisibility(View.VISIBLE);
            btnOpenLatest.setText(getString(R.string.open_latest_fmt, latest.getTopic()));
        } else {
            btnOpenLatest.setVisibility(View.GONE);
        }
    }

    private void openTool(ToolType type) {
        Intent intent = new Intent(this, ToolWorkspaceActivity.class);
        intent.putExtra(ToolWorkspaceActivity.EXTRA_TOOL_ID, type.getId());
        startActivity(intent);
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/ToolWorkspaceActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.export.PdfExportHelper;
import com.creatorstudio.telugu.export.ShareHelper;
import com.creatorstudio.telugu.model.CreatorLanguage;
import com.creatorstudio.telugu.model.CreatorSkill;
import com.creatorstudio.telugu.model.ToolType;
import com.creatorstudio.telugu.skills.SkillRegistry;
import com.creatorstudio.telugu.storage.LocalHistoryManager;
import com.creatorstudio.telugu.tools.ChannelAuditTool;
import com.creatorstudio.telugu.tools.CommentAssistantTool;
import com.creatorstudio.telugu.tools.ScriptWriterTool;
import com.creatorstudio.telugu.tools.SeoTitleGeneratorTool;
import com.creatorstudio.telugu.tools.ShortsPlannerTool;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.chip.ChipGroup;
import com.google.android.material.textfield.TextInputEditText;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

public class ToolWorkspaceActivity extends AppCompatActivity {

    public static final String EXTRA_TOOL_ID = "extra_tool_id";

    private ToolType currentTool;
    private CreatorLanguage selectedLanguage = CreatorLanguage.BILINGUAL_TE_EN;
    private final boolean[] selectedSkillFlags = new boolean[SkillRegistry.getAllSkills().size()];
    private LocalHistoryManager historyManager;

    private TextInputEditText etPrimaryInput;
    private TextInputEditText etSecondaryInput;
    private TextInputEditText etExtraNotes;
    private LinearLayout layoutAuditMetrics;
    private EditText etSubs, etAvgViews, etCtr, etRetention, etUploads;
    private TextView tvSelectedSkillsSummary;
    private TextView tvOutputContent;

    private String latestOutput = "";

    private final ActivityResultLauncher<String> savePdfLauncher =
            registerForActivityResult(new ActivityResultContracts.CreateDocument("application/pdf"), uri -> {
                if (uri != null) {
                    writePdfToUri(uri);
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_tool_workspace);

        historyManager = new LocalHistoryManager(this);
        String toolId = getIntent().getStringExtra(EXTRA_TOOL_ID);
        currentTool = ToolType.fromId(toolId != null ? toolId : "script_writer");

        MaterialToolbar toolbar = findViewById(R.id.toolbarWorkspace);
        toolbar.setTitle(currentTool.getTitleEn());
        toolbar.setNavigationOnClickListener(v -> finish());

        TextView tvTitle = findViewById(R.id.tvWorkspaceTitle);
        TextView tvSubtitle = findViewById(R.id.tvWorkspaceSubtitle);
        tvTitle.setText(currentTool.getTitleEn() + " · " + currentTool.getTitleTe());
        tvSubtitle.setText("Runs locally in Java & saves automatically to SharedPreferences");

        etPrimaryInput = findViewById(R.id.etPrimaryInput);
        etSecondaryInput = findViewById(R.id.etSecondaryInput);
        etExtraNotes = findViewById(R.id.etExtraNotes);
        layoutAuditMetrics = findViewById(R.id.layoutAuditMetrics);
        etSubs = findViewById(R.id.etSubs);
        etAvgViews = findViewById(R.id.etAvgViews);
        etCtr = findViewById(R.id.etCtr);
        etRetention = findViewById(R.id.etRetention);
        etUploads = findViewById(R.id.etUploads);
        tvSelectedSkillsSummary = findViewById(R.id.tvSelectedSkillsSummary);
        tvOutputContent = findViewById(R.id.tvOutputContent);

        if (currentTool == ToolType.CHANNEL_AUDIT) {
            layoutAuditMetrics.setVisibility(View.VISIBLE);
        }

        if (selectedSkillFlags.length >= 3) {
            selectedSkillFlags[0] = true;
            selectedSkillFlags[2] = true;
        }
        updateSkillsSummary();

        ChipGroup chipGroupLang = findViewById(R.id.chipGroupLang);
        chipGroupLang.setOnCheckedStateChangeListener((group, checkedIds) -> {
            if (checkedIds.contains(R.id.chipLangTelugu)) {
                selectedLanguage = CreatorLanguage.TELUGU;
            } else if (checkedIds.contains(R.id.chipLangEnglish)) {
                selectedLanguage = CreatorLanguage.ENGLISH;
            } else {
                selectedLanguage = CreatorLanguage.BILINGUAL_TE_EN;
            }
        });

        findViewById(R.id.btnLoadSample).setOnClickListener(v -> loadSamplePreset());
        findViewById(R.id.btnPickSkills).setOnClickListener(v -> showSkillPickerDialog());
        findViewById(R.id.btnGenerateOutput).setOnClickListener(v -> runCurrentTool());

        findViewById(R.id.btnCopyOutput).setOnClickListener(v -> {
            if (latestOutput.isEmpty()) return;
            ShareHelper.copyToClipboard(this, currentTool.getTitleEn(), latestOutput);
            Toast.makeText(this, "Copied to clipboard", Toast.LENGTH_SHORT).show();
        });

        findViewById(R.id.btnShareOutput).setOnClickListener(v -> {
            if (latestOutput.isEmpty()) return;
            ShareHelper.shareText(this, currentTool.getTitleEn(), latestOutput);
        });

        findViewById(R.id.btnSavePdf).setOnClickListener(v -> {
            if (latestOutput.isEmpty()) {
                Toast.makeText(this, "Generate output first", Toast.LENGTH_SHORT).show();
                return;
            }
            savePdfLauncher.launch(currentTool.getId() + "_" + System.currentTimeMillis() + ".pdf");
        });

        findViewById(R.id.btnExportPdf).setOnClickListener(v -> exportCurrentOutputAsPdf());
    }

    private void loadSamplePreset() {
        switch (currentTool) {
            case AI_SCRIPT_WRITER:
                etPrimaryInput.setText("Code On The Go లో Android App Build చేయడం ఎలా?");
                etSecondaryInput.setText("8 Minutes");
                etExtraNotes.setText("Explain Java, XML Layouts, and PDF Export step-by-step.");
                break;
            case SEO_TITLE_GENERATOR:
                etPrimaryInput.setText("Android Java Creator Tools Telugu");
                etSecondaryInput.setText("code on the go android java");
                etExtraNotes.setText("Focus on mobile developers building APKs on phone.");
                break;
            case SHORTS_PLANNER:
                etPrimaryInput.setText("3 Mistakes Killing YouTube Retention");
                etSecondaryInput.setText("45 Seconds");
                etExtraNotes.setText("Include a loop hook back to the 0-second line.");
                break;
            case CHANNEL_AUDIT:
                etPrimaryInput.setText("Telugu Tech & Coding");
                etSecondaryInput.setText("Tutorials");
                etSubs.setText("14500");
                etAvgViews.setText("2900");
                etCtr.setText("4.3");
                etRetention.setText("36.5");
                etUploads.setText("8");
                etExtraNotes.setText("Viewers drop after 45s intro.");
                break;
            case COMMENT_ASSISTANT:
                etPrimaryInput.setText("Bro ee zip file phone lo ela build cheyali?");
                etSecondaryInput.setText("Code On The Go Java Tutorial");
                etExtraNotes.setText("Warm bilingual mentor tone.");
                break;
            default:
                break;
        }
        Toast.makeText(this, "Sample preset loaded", Toast.LENGTH_SHORT).show();
    }

    private void showSkillPickerDialog() {
        List<CreatorSkill> all = SkillRegistry.getAllSkills();
        String[] labels = new String[all.size()];
        for (int i = 0; i < all.size(); i++) {
            labels[i] = all.get(i).getIndex() + ". " + all.get(i).getNameEn();
        }
        new AlertDialog.Builder(this)
                .setTitle("Select Creator Skills (11)")
                .setMultiChoiceItems(labels, selectedSkillFlags, (dialog, which, isChecked) ->
                        selectedSkillFlags[which] = isChecked)
                .setPositiveButton("Apply", (d, w) -> updateSkillsSummary())
                .setNegativeButton("Cancel", null)
                .show();
    }

    private List<CreatorSkill> getSelectedSkills() {
        List<CreatorSkill> all = SkillRegistry.getAllSkills();
        List<CreatorSkill> chosen = new ArrayList<>();
        for (int i = 0; i < all.size(); i++) {
            if (selectedSkillFlags[i]) {
                chosen.add(all.get(i));
            }
        }
        return chosen;
    }

    private void updateSkillsSummary() {
        List<CreatorSkill> chosen = getSelectedSkills();
        if (chosen.isEmpty()) {
            tvSelectedSkillsSummary.setText("Skills: None selected");
            return;
        }
        StringBuilder sb = new StringBuilder("Skills (" + chosen.size() + "): ");
        for (int i = 0; i < chosen.size(); i++) {
            if (i > 0) sb.append(", ");
            sb.append(chosen.get(i).getNameEn());
        }
        tvSelectedSkillsSummary.setText(sb.toString());
    }

    private void runCurrentTool() {
        String primary = etPrimaryInput.getText() != null ? etPrimaryInput.getText().toString() : "";
        String secondary = etSecondaryInput.getText() != null ? etSecondaryInput.getText().toString() : "";
        String notes = etExtraNotes.getText() != null ? etExtraNotes.getText().toString() : "";
        List<CreatorSkill> skills = getSelectedSkills();

        switch (currentTool) {
            case AI_SCRIPT_WRITER:
                latestOutput = new ScriptWriterTool().generateScript(primary, secondary, notes, selectedLanguage, skills);
                break;
            case SEO_TITLE_GENERATOR:
                latestOutput = new SeoTitleGeneratorTool().generateSeoPack(primary, secondary, notes, selectedLanguage, skills);
                break;
            case SHORTS_PLANNER:
                latestOutput = new ShortsPlannerTool().buildStoryboard(primary, secondary, notes, selectedLanguage, skills);
                break;
            case CHANNEL_AUDIT:
                int subs = parseIntSafe(etSubs.getText().toString(), 5000);
                int views = parseIntSafe(etAvgViews.getText().toString(), 1200);
                double ctr = parseDoubleSafe(etCtr.getText().toString(), 4.5);
                double ret = parseDoubleSafe(etRetention.getText().toString(), 38.0);
                int uploads = parseIntSafe(etUploads.getText().toString(), 6);
                latestOutput = new ChannelAuditTool().runAudit(
                        primary.isEmpty() ? secondary : primary,
                        subs, views, ctr, ret, uploads, notes, selectedLanguage, skills
                );
                break;
            case COMMENT_ASSISTANT:
                latestOutput = new CommentAssistantTool().craftReplies(primary, secondary, notes, selectedLanguage, skills);
                break;
            default:
                latestOutput = "";
        }

        tvOutputContent.setText(latestOutput);
        String topicLabel = primary.trim().isEmpty() ? currentTool.getTitleEn() : primary.trim();
        historyManager.addEntry(
                currentTool.getId(),
                currentTool.getTitleEn(),
                selectedLanguage.getCode(),
                topicLabel,
                latestOutput
        );
        Toast.makeText(this, "Saved to SharedPreferences", Toast.LENGTH_SHORT).show();
    }

    private void writePdfToUri(Uri uri) {
        try (OutputStream out = getContentResolver().openOutputStream(uri)) {
            if (out != null) {
                PdfExportHelper.writePdfToStream(
                        out,
                        currentTool.getTitleEn() + " — " + currentTool.getTitleTe(),
                        latestOutput
                );
                Toast.makeText(this, "PDF saved to device", Toast.LENGTH_SHORT).show();
            }
        } catch (IOException e) {
            Toast.makeText(this, "Save PDF failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private void exportCurrentOutputAsPdf() {
        if (latestOutput.isEmpty()) {
            Toast.makeText(this, "Generate output first", Toast.LENGTH_SHORT).show();
            return;
        }
        try {
            File pdf = PdfExportHelper.exportTextToPdf(
                    this,
                    currentTool.getId(),
                    currentTool.getTitleEn() + " — " + currentTool.getTitleTe(),
                    latestOutput
            );
            ShareHelper.sharePdfFile(this, pdf, currentTool.getTitleEn() + " PDF");
        } catch (IOException e) {
            Toast.makeText(this, "PDF export failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private int parseIntSafe(String raw, int fallback) {
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private double parseDoubleSafe(String raw, double fallback) {
        try {
            return Double.parseDouble(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/SkillsDirectoryActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.EditText;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.model.CreatorSkill;
import com.creatorstudio.telugu.skills.SkillRegistry;
import com.google.android.material.appbar.MaterialToolbar;
import java.util.ArrayList;
import java.util.List;

public class SkillsDirectoryActivity extends AppCompatActivity {

    private SkillAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_skills_directory);

        MaterialToolbar toolbar = findViewById(R.id.toolbarSkills);
        toolbar.setNavigationOnClickListener(v -> finish());

        RecyclerView recycler = findViewById(R.id.recyclerSkills);
        recycler.setLayoutManager(new LinearLayoutManager(this));
        adapter = new SkillAdapter(SkillRegistry.getAllSkills());
        recycler.setAdapter(adapter);

        EditText etSearch = findViewById(R.id.etSearchSkills);
        etSearch.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                filterSkills(s.toString());
            }
            @Override public void afterTextChanged(Editable s) {}
        });
    }

    private void filterSkills(String query) {
        String q = query.trim().toLowerCase();
        if (q.isEmpty()) {
            adapter.updateItems(SkillRegistry.getAllSkills());
            return;
        }
        List<CreatorSkill> filtered = new ArrayList<>();
        for (CreatorSkill skill : SkillRegistry.getAllSkills()) {
            if (skill.getNameEn().toLowerCase().contains(q)
                    || skill.getNameTe().toLowerCase().contains(q)
                    || skill.getCategory().toLowerCase().contains(q)
                    || skill.getPythonRef().toLowerCase().contains(q)) {
                filtered.add(skill);
            }
        }
        adapter.updateItems(filtered);
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/SkillAdapter.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.model.CreatorSkill;
import java.util.ArrayList;
import java.util.List;

public class SkillAdapter extends RecyclerView.Adapter<SkillAdapter.SkillViewHolder> {

    private final List<CreatorSkill> items;

    public SkillAdapter(List<CreatorSkill> initialItems) {
        this.items = new ArrayList<>(initialItems);
    }

    public void updateItems(List<CreatorSkill> updated) {
        items.clear();
        items.addAll(updated);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public SkillViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_skill_card, parent, false);
        return new SkillViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull SkillViewHolder holder, int position) {
        CreatorSkill skill = items.get(position);
        holder.tvIndex.setText("Skill " + skill.getIndex());
        holder.tvCategory.setText("· " + skill.getCategory());
        holder.tvTitle.setText(skill.getNameEn() + " / " + skill.getNameTe());
        holder.tvDesc.setText(skill.getDescriptionEn() + "\n" + skill.getDescriptionTe());
        holder.tvMigration.setText(skill.getPythonRef() + " -> SkillRegistry.java");
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class SkillViewHolder extends RecyclerView.ViewHolder {
        final TextView tvIndex, tvCategory, tvTitle, tvDesc, tvMigration;

        SkillViewHolder(@NonNull View itemView) {
            super(itemView);
            tvIndex = itemView.findViewById(R.id.tvSkillIndex);
            tvCategory = itemView.findViewById(R.id.tvSkillCategory);
            tvTitle = itemView.findViewById(R.id.tvSkillTitle);
            tvDesc = itemView.findViewById(R.id.tvSkillDescription);
            tvMigration = itemView.findViewById(R.id.tvSkillMigration);
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/HistoryBackupActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.export.PdfExportHelper;
import com.creatorstudio.telugu.export.ShareHelper;
import com.creatorstudio.telugu.model.HistoryEntry;
import com.creatorstudio.telugu.storage.LocalHistoryManager;
import com.creatorstudio.telugu.tools.HistoryBackupTool;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.button.MaterialButton;
import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONException;

public class HistoryBackupActivity extends AppCompatActivity {

    private LocalHistoryManager historyManager;
    private HistoryBackupTool backupTool;
    private HistoryAdapter adapter;
    private TextView tvStats;
    private MaterialButton btnFilterFavorites;
    private EditText etSearch;
    private boolean showStarredOnly = false;

    private final ActivityResultLauncher<String> createBackupLauncher =
            registerForActivityResult(new ActivityResultContracts.CreateDocument("application/json"), uri -> {
                if (uri != null) {
                    writeBackupToUri(uri);
                }
            });

    private final ActivityResultLauncher<String[]> openBackupLauncher =
            registerForActivityResult(new ActivityResultContracts.OpenDocument(), uri -> {
                if (uri != null) {
                    restoreBackupFromUri(uri);
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_history_backup);

        historyManager = new LocalHistoryManager(this);
        backupTool = new HistoryBackupTool(historyManager);

        MaterialToolbar toolbar = findViewById(R.id.toolbarHistory);
        toolbar.setNavigationOnClickListener(v -> finish());

        tvStats = findViewById(R.id.tvHistoryStats);
        btnFilterFavorites = findViewById(R.id.btnFilterFavorites);
        etSearch = findViewById(R.id.etSearchHistory);

        RecyclerView recycler = findViewById(R.id.recyclerHistory);
        recycler.setLayoutManager(new LinearLayoutManager(this));

        adapter = new HistoryAdapter(new HistoryAdapter.Listener() {
            @Override
            public void onStar(HistoryEntry entry) {
                historyManager.toggleFavorite(entry.getId());
                refreshList(etSearch.getText().toString());
            }

            @Override
            public void onShare(HistoryEntry entry) {
                ShareHelper.shareText(HistoryBackupActivity.this, entry.getTopic(), entry.getOutput());
            }

            @Override
            public void onPdf(HistoryEntry entry) {
                try {
                    File pdf = PdfExportHelper.exportTextToPdf(
                            HistoryBackupActivity.this,
                            entry.getToolId(),
                            entry.getToolTitle() + " — " + entry.getTopic(),
                            entry.getOutput()
                    );
                    ShareHelper.sharePdfFile(HistoryBackupActivity.this, pdf, entry.getTopic());
                } catch (IOException e) {
                    Toast.makeText(HistoryBackupActivity.this, "PDF error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onDelete(HistoryEntry entry) {
                historyManager.deleteEntry(entry.getId());
                refreshList(etSearch.getText().toString());
            }
        });
        recycler.setAdapter(adapter);

        btnFilterFavorites.setOnClickListener(v -> {
            showStarredOnly = !showStarredOnly;
            btnFilterFavorites.setText(showStarredOnly
                    ? R.string.favorites_filter_starred
                    : R.string.favorites_filter_all);
            refreshList(etSearch.getText().toString());
        });

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                refreshList(s.toString());
            }
            @Override public void afterTextChanged(Editable s) {}
        });

        findViewById(R.id.btnExportBackupJson).setOnClickListener(v ->
                createBackupLauncher.launch("creator_studio_backup_" + System.currentTimeMillis() + ".json"));

        findViewById(R.id.btnImportBackupJson).setOnClickListener(v ->
                openBackupLauncher.launch(new String[]{"application/json", "text/plain"}));

        findViewById(R.id.btnClearHistory).setOnClickListener(v ->
                new AlertDialog.Builder(this)
                        .setTitle("Clear Local History?")
                        .setMessage("This removes all saved SharedPreferences entries unless backed up.")
                        .setPositiveButton("Clear", (d, w) -> {
                            historyManager.clearAll();
                            refreshList("");
                        })
                        .setNegativeButton("Cancel", null)
                        .show());

        refreshList("");
    }

    private void refreshList(String query) {
        List<HistoryEntry> all = backupTool.listHistory();
        String q = query.trim().toLowerCase();
        List<HistoryEntry> filtered = new ArrayList<>();
        for (HistoryEntry entry : all) {
            if (showStarredOnly && !entry.isFavorite()) {
                continue;
            }
            if (q.isEmpty()
                    || entry.getTopic().toLowerCase().contains(q)
                    || entry.getToolTitle().toLowerCase().contains(q)
                    || entry.getOutput().toLowerCase().contains(q)) {
                filtered.add(entry);
            }
        }
        adapter.updateItems(filtered);
        tvStats.setText(filtered.size() + " / " + all.size() + " saved items");
    }

    private void writeBackupToUri(Uri uri) {
        try {
            String json = backupTool.createJsonBackup();
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out != null) {
                    out.write(json.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "JSON Backup exported successfully", Toast.LENGTH_SHORT).show();
                }
            }
        } catch (JSONException | IOException e) {
            Toast.makeText(this, "Backup failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private void restoreBackupFromUri(Uri uri) {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) return;
            BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
            int restored = backupTool.restoreJsonBackup(sb.toString(), true);
            refreshList(etSearch.getText().toString());
            Toast.makeText(this, "Restored " + restored + " entries", Toast.LENGTH_SHORT).show();
        } catch (JSONException | IOException e) {
            Toast.makeText(this, "Restore failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/HistoryAdapter.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.model.HistoryEntry;
import com.google.android.material.button.MaterialButton;
import java.util.ArrayList;
import java.util.List;

public class HistoryAdapter extends RecyclerView.Adapter<HistoryAdapter.HistoryViewHolder> {

    public interface Listener {
        void onStar(HistoryEntry entry);
        void onShare(HistoryEntry entry);
        void onPdf(HistoryEntry entry);
        void onDelete(HistoryEntry entry);
    }

    private final List<HistoryEntry> items = new ArrayList<>();
    private final Listener listener;

    public HistoryAdapter(Listener listener) {
        this.listener = listener;
    }

    public void updateItems(List<HistoryEntry> updated) {
        items.clear();
        items.addAll(updated);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public HistoryViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_history_entry, parent, false);
        return new HistoryViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull HistoryViewHolder holder, int position) {
        HistoryEntry entry = items.get(position);
        holder.tvTool.setText(entry.getToolTitle() + " · " + entry.getLanguageCode().toUpperCase());
        holder.tvDate.setText(entry.getCreatedAt());
        holder.tvTopic.setText(entry.getTopic());
        holder.tvPreview.setText(entry.getOutput());

        holder.btnStar.setText(entry.isFavorite() ? "★ Starred" : "☆ Star");
        holder.btnStar.setOnClickListener(v -> listener.onStar(entry));
        holder.btnShare.setOnClickListener(v -> listener.onShare(entry));
        holder.btnPdf.setOnClickListener(v -> listener.onPdf(entry));
        holder.btnDelete.setOnClickListener(v -> listener.onDelete(entry));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class HistoryViewHolder extends RecyclerView.ViewHolder {
        final TextView tvTool, tvDate, tvTopic, tvPreview;
        final MaterialButton btnStar, btnShare, btnPdf, btnDelete;

        HistoryViewHolder(@NonNull View itemView) {
            super(itemView);
            tvTool = itemView.findViewById(R.id.tvEntryTool);
            tvDate = itemView.findViewById(R.id.tvEntryDate);
            tvTopic = itemView.findViewById(R.id.tvEntryTopic);
            tvPreview = itemView.findViewById(R.id.tvEntryPreview);
            btnStar = itemView.findViewById(R.id.btnEntryStar);
            btnShare = itemView.findViewById(R.id.btnEntryShare);
            btnPdf = itemView.findViewById(R.id.btnEntryPdf);
            btnDelete = itemView.findViewById(R.id.btnEntryDelete);
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/HelpGuideActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.export.ShareHelper;
import com.google.android.material.appbar.MaterialToolbar;

public class HelpGuideActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_help_guide);

        MaterialToolbar toolbar = findViewById(R.id.toolbarHelp);
        toolbar.setNavigationOnClickListener(v -> finish());

        ImageView ivWorkflow = findViewById(R.id.ivHelpWorkflow);
        int drawableId = getResources().getIdentifier("help_apk_workflow", "drawable", getPackageName());
        if (drawableId != 0) {
            ivWorkflow.setImageResource(drawableId);
            ivWorkflow.setVisibility(View.VISIBLE);
        }

        String guideText = buildGuideText();
        TextView tvHelp = findViewById(R.id.tvHelpContent);
        tvHelp.setText(guideText);

        findViewById(R.id.btnCopyHelp).setOnClickListener(v -> {
            ShareHelper.copyToClipboard(this, "CreatorJava Studio Help", guideText);
            Toast.makeText(this, "Help guide copied", Toast.LENGTH_SHORT).show();
        });

        findViewById(R.id.btnShareHelp).setOnClickListener(v ->
                ShareHelper.shareText(this, "CreatorJava Studio — APK Help Guide", guideText));
    }

    private String buildGuideText() {
        return "CreatorJava Studio APK — యూజర్ గైడ్ (Help Guide)\n"
                + "================================================\n\n"
                + "1. భాష మార్చడం (Language Switch):\n"
                + "• హోమ్ స్క్రీన్ పైభాగంలో 'తెలుగు / EN' బటన్ నొక్కి యాప్ భాష మార్చవచ్చు.\n"
                + "• ప్రతి టూల్‌లో Telugu + English / తెలుగు / English ఆప్షన్లు ఉంటాయి.\n\n"
                + "2. 6 టూల్స్ ఎలా వాడాలి (How to Use the 6 Tools):\n"
                + "• 01 AI Script Writer: Topic, Duration రాసి 'Load Sample' లేదా 'Generate Output' నొక్కండి. Hook, Beats, CTA వస్తాయి.\n"
                + "• 02 SEO & Title Generator: Topic + Keyword ఇస్తే అధిక CTR టైటిల్స్, కీవర్డ్స్ & చాప్టర్ టైమ్‌స్టాంప్స్ తయారవుతాయి.\n"
                + "• 03 Shorts Planner: 60s వీడియో ఐడియా ఇస్తే 9:16 స్టోరీబోర్డ్ మరియు Loop Ending వస్తుంది.\n"
                + "• 04 Channel Audit: Subscribers, Views, CTR %, Retention % ఎంటర్ చేస్తే 0-100 Health Score & 14-day ప్లాన్ ఇస్తుంది.\n"
                + "• 05 Comment Assistant: వ్యూయర్ కామెంట్ పేస్ట్ చేస్తే Telugu, Tenglish, English రిప్లైలు & Pinned Poll వస్తాయి.\n"
                + "• 06 Local History & Backup: ప్రతి రిజల్ట్ ఆటోమేటిక్‌గా SharedPreferences లో సేవ్ అవుతుంది.\n\n"
                + "3. 11 Creator Skills:\n"
                + "• టూల్ లోపల 'Select Skills' నొక్కి కావాల్సిన స్కిల్స్ ఎంచుకోవచ్చు.\n"
                + "• హోమ్ స్క్రీన్‌లో 'Explore 11 Creator Skills' ద్వారా అన్ని స్కిల్స్ చూడవచ్చు.\n\n"
                + "4. Copy, Share, Save PDF & Share PDF:\n"
                + "• Copy: క్లిప్‌బోర్డ్‌లోకి కాపీ చేస్తుంది.\n"
                + "• Share: WhatsApp / Telegram / Notes లో షేర్ చేస్తుంది.\n"
                + "• Save PDF: ఫోన్ Downloads ఫోల్డర్‌లో A4 PDF సేవ్ చేస్తుంది.\n"
                + "• Share PDF: PDF ఫైల్‌ను నేరుగా షేర్ చేస్తుంది.\n\n"
                + "5. Star, Backup JSON & Restore:\n"
                + "• ముఖ్యమైన ఎంట్రీలను '☆ Star' నొక్కి సేవ్ చేసుకోండి ('All / Starred' ఫిల్టర్).\n"
                + "• 'Backup JSON' నొక్కి డేటా బ్యాకప్ చేయండి; కొత్త ఫోన్‌లో 'Restore' ద్వారా తిరిగి తెచ్చుకోండి.\n";
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/PromptVideoActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.MediaController;
import android.widget.TextView;
import android.widget.Toast;
import android.widget.VideoView;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.export.PromptVideoEncoder;
import com.creatorstudio.telugu.export.ShareHelper;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;
import com.google.android.material.textfield.TextInputEditText;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

public class PromptVideoActivity extends AppCompatActivity {

    private TextInputEditText etPrompt;
    private TextView tvStatus;
    private TextView tvPhotoStatus;
    private TextView tvAudioStatus;
    private MaterialButton btnGenerate;
    private MaterialButton btnClearPhotos;
    private MaterialButton btnClearAudio;
    private LinearLayout layoutPhotoThumbs;
    private View cardVideoPreview;
    private VideoView vvPreviewMp4;
    private ImageView[] thumbViews;

    private boolean portraitShorts = true;
    private boolean teluguMode = true;
    private boolean fullPhotoOnly = false;
    private boolean fullHd1080p = true;
    private int totalDurationSeconds = 12;
    private int soundMode = PromptVideoEncoder.SOUND_BEAT;
    private int vfxStyle = PromptVideoEncoder.VFX_FIRE;
    private final List<File> cachedPhotoFiles = new ArrayList<>();
    private File cachedAudioFile = null;
    private File lastGeneratedMp4 = null;

    private final ActivityResultLauncher<String> pickPhotosLauncher =
            registerForActivityResult(new ActivityResultContracts.GetMultipleContents(), uris -> {
                if (uris != null && !uris.isEmpty()) {
                    cachePickedPhotos(uris);
                }
            });

    private final ActivityResultLauncher<String> pickAudioLauncher =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null) {
                    cachePickedAudio(uri);
                }
            });

    private final ActivityResultLauncher<String> saveMp4Launcher =
            registerForActivityResult(new ActivityResultContracts.CreateDocument("video/mp4"), uri -> {
                if (uri != null && lastGeneratedMp4 != null && lastGeneratedMp4.exists()) {
                    copyFileToUri(lastGeneratedMp4, uri);
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_prompt_video);

        MaterialToolbar toolbar = findViewById(R.id.toolbarPromptVideo);
        toolbar.setNavigationOnClickListener(v -> finish());

        etPrompt = findViewById(R.id.etVideoPrompt);
        tvStatus = findViewById(R.id.tvVideoStatus);
        tvPhotoStatus = findViewById(R.id.tvPhotoStatus);
        tvAudioStatus = findViewById(R.id.tvAudioStatus);
        btnGenerate = findViewById(R.id.btnGenerateMp4);
        btnClearPhotos = findViewById(R.id.btnClearPhotos);
        btnClearAudio = findViewById(R.id.btnClearAudio);
        layoutPhotoThumbs = findViewById(R.id.layoutPhotoThumbs);
        cardVideoPreview = findViewById(R.id.cardVideoPreview);
        vvPreviewMp4 = findViewById(R.id.vvPreviewMp4);
        thumbViews = new ImageView[]{
                findViewById(R.id.ivPhotoThumb1),
                findViewById(R.id.ivPhotoThumb2),
                findViewById(R.id.ivPhotoThumb3),
                findViewById(R.id.ivPhotoThumb4)
        };

        MediaController mediaController = new MediaController(this);
        mediaController.setAnchorView(vvPreviewMp4);
        vvPreviewMp4.setMediaController(mediaController);

        ChipGroup ratioGroup = findViewById(R.id.chipGroupVideoRatio);
        ratioGroup.setOnCheckedStateChangeListener((g, ids) ->
                portraitShorts = !ids.contains(R.id.chipRatioYoutube));

        ChipGroup langGroup = findViewById(R.id.chipGroupVideoLang);
        langGroup.setOnCheckedStateChangeListener((g, ids) ->
                teluguMode = !ids.contains(R.id.chipVideoEnglish));

        ChipGroup soundGroup = findViewById(R.id.chipGroupVideoSound);
        soundGroup.setOnCheckedStateChangeListener((g, ids) -> {
            if (ids.contains(R.id.chipSoundBeat)) {
                soundMode = PromptVideoEncoder.SOUND_BEAT;
            } else if (ids.contains(R.id.chipSoundVoice)) {
                soundMode = PromptVideoEncoder.SOUND_VOICE_AND_MUSIC;
            } else if (ids.contains(R.id.chipSoundCustom)) {
                soundMode = PromptVideoEncoder.SOUND_CUSTOM;
            } else if (ids.contains(R.id.chipSoundSilent)) {
                soundMode = PromptVideoEncoder.SOUND_SILENT;
            } else {
                soundMode = PromptVideoEncoder.SOUND_CHIME;
            }
        });

        ChipGroup vfxGroup = findViewById(R.id.chipGroupVideoVfx);
        vfxGroup.setOnCheckedStateChangeListener((g, ids) -> {
            if (ids.contains(R.id.chipVfxNeon)) {
                vfxStyle = PromptVideoEncoder.VFX_NEON;
            } else if (ids.contains(R.id.chipVfxClean)) {
                vfxStyle = PromptVideoEncoder.VFX_CLEAN;
            } else {
                vfxStyle = PromptVideoEncoder.VFX_FIRE;
            }
        });

        ChipGroup layoutGroup = findViewById(R.id.chipGroupPhotoLayout);
        layoutGroup.setOnCheckedStateChangeListener((g, ids) ->
                fullPhotoOnly = ids.contains(R.id.chipLayoutFullPhoto));

        ChipGroup qualityGroup = findViewById(R.id.chipGroupVideoQuality);
        qualityGroup.setOnCheckedStateChangeListener((g, ids) ->
                fullHd1080p = !ids.contains(R.id.chipQuality720p));

        ChipGroup durationGroup = findViewById(R.id.chipGroupVideoDuration);
        durationGroup.setOnCheckedStateChangeListener((g, ids) -> {
            if (ids.contains(R.id.chipDuration20s)) {
                totalDurationSeconds = 20;
            } else if (ids.contains(R.id.chipDuration30s)) {
                totalDurationSeconds = 30;
            } else if (ids.contains(R.id.chipDuration60s)) {
                totalDurationSeconds = 60;
            } else {
                totalDurationSeconds = 12;
            }
        });

        findViewById(R.id.btnPickPhotos).setOnClickListener(v ->
                pickPhotosLauncher.launch("image/*"));

        btnClearPhotos.setOnClickListener(v -> {
            cachedPhotoFiles.clear();
            updatePhotoStatusUi();
        });

        findViewById(R.id.btnPickAudio).setOnClickListener(v ->
                pickAudioLauncher.launch("audio/*"));

        btnClearAudio.setOnClickListener(v -> {
            cachedAudioFile = null;
            updateAudioStatusUi();
            if (soundMode == PromptVideoEncoder.SOUND_CUSTOM) {
                Chip beatChip = findViewById(R.id.chipSoundBeat);
                beatChip.setChecked(true);
            }
        });

        findViewById(R.id.btnReplayMp4).setOnClickListener(v -> {
            if (lastGeneratedMp4 != null && lastGeneratedMp4.exists()) {
                vvPreviewMp4.seekTo(0);
                vvPreviewMp4.start();
            }
        });

        findViewById(R.id.btnVideoSample).setOnClickListener(v -> {
            etPrompt.setText("ఫోన్‌లోనే Android App Build చేయడం ఎలా? ముందుగా ZIP extract చేయండి. Code On The Go లో Run నొక్కి APK ఇన్‌స్టాల్ చేయండి.");
            Toast.makeText(this, "Sample prompt loaded", Toast.LENGTH_SHORT).show();
        });

        btnGenerate.setOnClickListener(v -> generateOfflineMp4());

        findViewById(R.id.btnSaveMp4).setOnClickListener(v -> {
            if (lastGeneratedMp4 == null || !lastGeneratedMp4.exists()) {
                Toast.makeText(this, "Generate MP4 video first", Toast.LENGTH_SHORT).show();
                return;
            }
            saveMp4Launcher.launch("rs_riya_video_" + System.currentTimeMillis() + ".mp4");
        });

        findViewById(R.id.btnShareMp4).setOnClickListener(v -> {
            if (lastGeneratedMp4 == null || !lastGeneratedMp4.exists()) {
                Toast.makeText(this, "Generate MP4 video first", Toast.LENGTH_SHORT).show();
                return;
            }
            ShareHelper.shareVideoFile(this, lastGeneratedMp4, "RS RIYA Video");
        });

        String prefillPrompt = getIntent().getStringExtra("extra_prompt");
        if (prefillPrompt != null && !prefillPrompt.trim().isEmpty()) {
            etPrompt.setText(prefillPrompt.trim());
        }

        updatePhotoStatusUi();
        updateAudioStatusUi();
    }

    @Override
    protected void onDestroy() {
        try {
            if (vvPreviewMp4 != null) vvPreviewMp4.stopPlayback();
        } catch (Exception ignored) {}
        super.onDestroy();
    }

    private void cachePickedPhotos(List<Uri> uris) {
        tvPhotoStatus.setText("Loading uploaded photos...");
        new Thread(() -> {
            File dir = new File(getCacheDir(), "picked_photos");
            if (!dir.exists()) dir.mkdirs();

            List<File> saved = new ArrayList<>();
            int limit = Math.min(4, uris.size());
            for (int i = 0; i < limit; i++) {
                Bitmap bmp = PromptVideoEncoder.loadScaledBitmap(this, uris.get(i), 2160);
                if (bmp != null) {
                    File out = new File(dir, "photo_" + System.currentTimeMillis() + "_" + i + ".jpg");
                    try (FileOutputStream fos = new FileOutputStream(out)) {
                        bmp.compress(Bitmap.CompressFormat.JPEG, 98, fos);
                        saved.add(out);
                    } catch (IOException ignored) {
                    } finally {
                        bmp.recycle();
                    }
                }
            }

            runOnUiThread(() -> {
                cachedPhotoFiles.clear();
                cachedPhotoFiles.addAll(saved);
                updatePhotoStatusUi();
                Toast.makeText(this, saved.size() + " photo(s) uploaded!", Toast.LENGTH_SHORT).show();
            });
        }).start();
    }

    private void updatePhotoStatusUi() {
        if (cachedPhotoFiles.isEmpty()) {
            tvPhotoStatus.setText("No photos uploaded yet (Tap button above to pick 1-4 photos)");
            btnClearPhotos.setVisibility(View.GONE);
            layoutPhotoThumbs.setVisibility(View.GONE);
            for (ImageView iv : thumbViews) {
                iv.setImageDrawable(null);
            }
            return;
        }

        tvPhotoStatus.setText(cachedPhotoFiles.size() + " photo(s) uploaded · Ready for Photo-to-Video MP4");
        btnClearPhotos.setVisibility(View.VISIBLE);
        layoutPhotoThumbs.setVisibility(View.VISIBLE);

        for (int i = 0; i < thumbViews.length; i++) {
            if (i < cachedPhotoFiles.size()) {
                thumbViews[i].setVisibility(View.VISIBLE);
                Bitmap thumb = PromptVideoEncoder.loadScaledBitmap(this, Uri.fromFile(cachedPhotoFiles.get(i)), 240);
                thumbViews[i].setImageBitmap(thumb);
            } else {
                thumbViews[i].setVisibility(View.INVISIBLE);
                thumbViews[i].setImageDrawable(null);
            }
        }
    }

    private void cachePickedAudio(Uri uri) {
        tvAudioStatus.setText("Loading custom MP3 / audio...");
        new Thread(() -> {
            File dir = new File(getCacheDir(), "picked_audio");
            if (!dir.exists()) dir.mkdirs();
            File out = new File(dir, "custom_bgm_" + System.currentTimeMillis() + ".audio");
            boolean ok = false;
            try (InputStream in = getContentResolver().openInputStream(uri);
                 FileOutputStream fos = new FileOutputStream(out)) {
                if (in != null) {
                    byte[] buf = new byte[8192];
                    int len;
                    while ((len = in.read(buf)) > 0) {
                        fos.write(buf, 0, len);
                    }
                    ok = true;
                }
            } catch (IOException ignored) {
            }

            final boolean success = ok;
            runOnUiThread(() -> {
                if (success) {
                    cachedAudioFile = out;
                    soundMode = PromptVideoEncoder.SOUND_CUSTOM;
                    Chip customChip = findViewById(R.id.chipSoundCustom);
                    customChip.setChecked(true);
                    updateAudioStatusUi();
                    Toast.makeText(this, "Custom MP3 song attached!", Toast.LENGTH_SHORT).show();
                } else {
                    tvAudioStatus.setText("Could not load audio file — try an MP3 or M4A song.");
                }
            });
        }).start();
    }

    private void updateAudioStatusUi() {
        if (cachedAudioFile == null || !cachedAudioFile.exists()) {
            tvAudioStatus.setText("Optional: Upload your own MP3 / BGM song from phone");
            btnClearAudio.setVisibility(View.GONE);
            return;
        }
        tvAudioStatus.setText("Custom Song Ready (" + (cachedAudioFile.length() / 1024) + " KB)");
        btnClearAudio.setVisibility(View.VISIBLE);
    }

    private void generateOfflineMp4() {
        String prompt = etPrompt.getText() != null ? etPrompt.getText().toString() : "";
        List<PromptVideoEncoder.Scene> scenes = PromptVideoEncoder.buildScenesFromPrompt(prompt, teluguMode);
        List<File> filesCopy = new ArrayList<>(cachedPhotoFiles);
        File audioCopy = cachedAudioFile;

        btnGenerate.setEnabled(false);
        try {
            vvPreviewMp4.stopPlayback();
        } catch (Exception ignored) {}
        cardVideoPreview.setVisibility(View.GONE);

        String modeLabel = filesCopy.isEmpty() ? "Text Scenes" : (filesCopy.size() + " Photos" + (fullPhotoOnly ? " (Full VFX)" : " + Text"));
        String qualLabel = fullHd1080p ? "1080p Full HD" : "720p HD";
        int durationSec = totalDurationSeconds;
        tvStatus.setText("Encoding " + durationSec + "s · " + modeLabel + " (" + (portraitShorts ? "9:16" : "16:9") + " · " + qualLabel + " · 30fps)...\n0%");

        new Thread(() -> {
            List<Bitmap> loadedBitmaps = new ArrayList<>();
            try {
                for (File f : filesCopy) {
                    Bitmap bmp = BitmapFactory.decodeFile(f.getAbsolutePath());
                    if (bmp != null) loadedBitmaps.add(bmp);
                }

                File mp4 = PromptVideoEncoder.renderPromptVideoWithDuration(
                        this,
                        scenes,
                        loadedBitmaps,
                        portraitShorts,
                        durationSec,
                        soundMode,
                        teluguMode,
                        vfxStyle,
                        fullPhotoOnly,
                        audioCopy,
                        fullHd1080p,
                        (pct, currentFrame, totalFrames) -> runOnUiThread(() ->
                                tvStatus.setText("Encoding " + durationSec + "s · " + qualLabel + " · 30fps...\n" + pct + "% (" + currentFrame + "/" + totalFrames + " frames)"))
                );

                runOnUiThread(() -> {
                    lastGeneratedMp4 = mp4;
                    btnGenerate.setEnabled(true);
                    StringBuilder summary = new StringBuilder();
                    summary.append("RS RIYA MP4 Ready (")
                            .append(mp4.length() / 1024).append(" KB · ").append(durationSec).append("s · ").append(qualLabel).append(" · 30fps · ")
                            .append(loadedBitmaps.isEmpty() ? "Text" : (loadedBitmaps.size() + " Photos"))
                            .append(soundMode == PromptVideoEncoder.SOUND_SILENT ? " · Silent" : " · With Audio")
                            .append(")\n\n");
                    for (PromptVideoEncoder.Scene s : scenes) {
                        summary.append(s.label).append(": ").append(s.heading).append("\n");
                    }
                    tvStatus.setText(summary.toString());

                    cardVideoPreview.setVisibility(View.VISIBLE);
                    vvPreviewMp4.setVideoURI(Uri.fromFile(mp4));
                    vvPreviewMp4.setOnPreparedListener(mp -> {
                        mp.setLooping(true);
                        mp.start();
                    });
                    vvPreviewMp4.start();

                    Toast.makeText(this, "MP4 ready — playing preview!", Toast.LENGTH_SHORT).show();
                });
            } catch (Exception e) {
                runOnUiThread(() -> {
                    btnGenerate.setEnabled(true);
                    tvStatus.setText("Video encoding error on this device: " + e.getMessage());
                });
            } finally {
                for (Bitmap b : loadedBitmaps) {
                    if (b != null && !b.isRecycled()) b.recycle();
                }
            }
        }).start();
    }

    private void copyFileToUri(File source, Uri targetUri) {
        try (InputStream in = new FileInputStream(source);
             OutputStream out = getContentResolver().openOutputStream(targetUri)) {
            if (out == null) return;
            byte[] buf = new byte[8192];
            int len;
            while ((len = in.read(buf)) > 0) {
                out.write(buf, 0, len);
            }
            Toast.makeText(this, "MP4 saved to device!", Toast.LENGTH_SHORT).show();
        } catch (IOException e) {
            Toast.makeText(this, "Save MP4 failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/creatorstudio/telugu/ui/MediaAnalyzerActivity.java',
      language: 'java',
      content: String.raw`package com.creatorstudio.telugu.ui;

import android.content.Intent;
import android.graphics.Bitmap;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import com.creatorstudio.telugu.R;
import com.creatorstudio.telugu.export.PromptVideoEncoder;
import com.creatorstudio.telugu.export.ShareHelper;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.chip.ChipGroup;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.label.ImageLabel;
import com.google.mlkit.vision.label.ImageLabeler;
import com.google.mlkit.vision.label.ImageLabeling;
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

public class MediaAnalyzerActivity extends AppCompatActivity {

    private TextView tvStatus;
    private TextView tvResult;
    private View cardFrames;
    private ImageView ivPhotoPreview;
    private LinearLayout layoutVideoFrames;
    private ImageView ivFrame1, ivFrame2, ivFrame3;
    private MaterialButton btnPickPhoto, btnPickVideo;

    private boolean teluguMode = true;
    private String latestReport = "";
    private String suggestedVideoPrompt = "";
    private ImageLabeler labeler;

    private final ActivityResultLauncher<String> pickPhotoLauncher =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null) {
                    analyzePhotoUri(uri);
                }
            });

    private final ActivityResultLauncher<String> pickVideoLauncher =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null) {
                    analyzeVideoUri(uri);
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_media_analyzer);

        MaterialToolbar toolbar = findViewById(R.id.toolbarMediaAnalyzer);
        toolbar.setNavigationOnClickListener(v -> finish());

        tvStatus = findViewById(R.id.tvAnalyzeStatus);
        tvResult = findViewById(R.id.tvAnalyzeResult);
        cardFrames = findViewById(R.id.cardAnalyzeFrames);
        ivPhotoPreview = findViewById(R.id.ivAnalyzePhotoPreview);
        layoutVideoFrames = findViewById(R.id.layoutAnalyzeVideoFrames);
        ivFrame1 = findViewById(R.id.ivAnalyzeFrame1);
        ivFrame2 = findViewById(R.id.ivAnalyzeFrame2);
        ivFrame3 = findViewById(R.id.ivAnalyzeFrame3);
        btnPickPhoto = findViewById(R.id.btnAnalyzePickPhoto);
        btnPickVideo = findViewById(R.id.btnAnalyzePickVideo);

        labeler = ImageLabeling.getClient(
                new ImageLabelerOptions.Builder().setConfidenceThreshold(0.55f).build());

        ChipGroup langGroup = findViewById(R.id.chipGroupAnalyzeLang);
        langGroup.setOnCheckedStateChangeListener((g, ids) ->
                teluguMode = !ids.contains(R.id.chipAnalyzeEnglish));

        btnPickPhoto.setOnClickListener(v -> pickPhotoLauncher.launch("image/*"));
        btnPickVideo.setOnClickListener(v -> pickVideoLauncher.launch("video/*"));

        findViewById(R.id.btnAnalyzeCopy).setOnClickListener(v -> {
            if (latestReport.isEmpty()) {
                Toast.makeText(this, "Analyze a photo or video first", Toast.LENGTH_SHORT).show();
                return;
            }
            ShareHelper.copyToClipboard(this, "RS RIYA Media Analysis", latestReport);
            Toast.makeText(this, "Analysis copied", Toast.LENGTH_SHORT).show();
        });

        findViewById(R.id.btnAnalyzeShare).setOnClickListener(v -> {
            if (latestReport.isEmpty()) {
                Toast.makeText(this, "Analyze a photo or video first", Toast.LENGTH_SHORT).show();
                return;
            }
            ShareHelper.shareText(this, "RS RIYA — Photo & Video Analysis", latestReport);
        });

        findViewById(R.id.btnAnalyzeToVideo).setOnClickListener(v -> {
            Intent intent = new Intent(this, PromptVideoActivity.class);
            if (!suggestedVideoPrompt.isEmpty()) {
                intent.putExtra("extra_prompt", suggestedVideoPrompt);
            }
            startActivity(intent);
        });
    }

    @Override
    protected void onDestroy() {
        try {
            if (labeler != null) labeler.close();
        } catch (Exception ignored) {}
        super.onDestroy();
    }

    private void setBusy(boolean busy, String statusMsg) {
        btnPickPhoto.setEnabled(!busy);
        btnPickVideo.setEnabled(!busy);
        tvStatus.setText(statusMsg);
    }

    private void analyzePhotoUri(Uri uri) {
        setBusy(true, teluguMode ? "ML Kit ద్వారా ఫోటో పరిశీలిస్తోంది..." : "Analyzing photo on-device via ML Kit...");
        new Thread(() -> {
            Bitmap bmp = PromptVideoEncoder.loadScaledBitmap(this, uri, 1080);
            if (bmp == null) {
                runOnUiThread(() -> setBusy(false, "Could not load selected photo."));
                return;
            }
            List<ImageLabel> labels = runMlKitBlocking(bmp);
            String lighting = estimateLighting(bmp, teluguMode);
            int w = bmp.getWidth();
            int h = bmp.getHeight();
            String report = buildPhotoReport(labels, lighting, w, h);

            runOnUiThread(() -> {
                cardFrames.setVisibility(View.VISIBLE);
                ivPhotoPreview.setVisibility(View.VISIBLE);
                layoutVideoFrames.setVisibility(View.GONE);
                ivPhotoPreview.setImageBitmap(bmp);
                latestReport = report;
                tvResult.setText(report);
                setBusy(false, teluguMode
                        ? "Photo Analysis పూర్తయింది (100% ఆఫ్‌లైన్ ML Kit)"
                        : "Photo Analysis Complete (100% On-Device ML Kit)");
            });
        }).start();
    }

    private void analyzeVideoUri(Uri uri) {
        setBusy(true, teluguMode
                ? "వీడియో నుండి 3 నమూనా ఫ్రేమ్‌లను పరిశీలిస్తోంది..."
                : "Inspecting 3 sample frames via ML Kit...");

        new Thread(() -> {
            MediaMetadataRetriever retriever = new MediaMetadataRetriever();
            List<Bitmap> frames = new ArrayList<>();
            long durationMs = 0L;
            int vw = 0;
            int vh = 0;
            try {
                retriever.setDataSource(this, uri);
                String durStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
                String wStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH);
                String hStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT);
                if (durStr != null) durationMs = Long.parseLong(durStr);
                if (wStr != null) vw = Integer.parseInt(wStr);
                if (hStr != null) vh = Integer.parseInt(hStr);

                long safeDurUs = Math.max(1_000_000L, durationMs * 1000L);
                long[] sampleTimesUs = new long[]{
                        (long) (safeDurUs * 0.15),
                        (long) (safeDurUs * 0.50),
                        (long) (safeDurUs * 0.85)
                };

                for (long tUs : sampleTimesUs) {
                    Bitmap frame = retriever.getFrameAtTime(tUs, MediaMetadataRetriever.OPTION_CLOSEST_SYNC);
                    if (frame != null) {
                        frames.add(frame);
                    }
                }
            } catch (Exception ignored) {
            } finally {
                try {
                    retriever.release();
                } catch (Exception ignored) {}
            }

            if (frames.isEmpty()) {
                runOnUiThread(() -> setBusy(false, "Could not extract sample frames from this video."));
                return;
            }

            Map<String, Float> aggregated = new LinkedHashMap<>();
            List<String> perFrameNotes = new ArrayList<>();
            for (int i = 0; i < frames.size(); i++) {
                Bitmap fBmp = frames.get(i);
                List<ImageLabel> labels = runMlKitBlocking(fBmp);
                StringBuilder frameLabels = new StringBuilder();
                int count = Math.min(3, labels.size());
                for (int j = 0; j < count; j++) {
                    ImageLabel lbl = labels.get(j);
                    if (j > 0) frameLabels.append(", ");
                    frameLabels.append(lbl.getText()).append(" (").append(Math.round(lbl.getConfidence() * 100)).append("%)");
                    Float prev = aggregated.get(lbl.getText());
                    if (prev == null || lbl.getConfidence() > prev) {
                        aggregated.put(lbl.getText(), lbl.getConfidence());
                    }
                }
                String light = estimateLighting(fBmp, teluguMode);
                perFrameNotes.add((teluguMode ? "ఫ్రేమ్ #" : "Frame #") + (i + 1) + ": "
                        + (frameLabels.length() > 0 ? frameLabels.toString() : "General scene")
                        + " · " + light);
            }

            String report = buildVideoReport(aggregated, perFrameNotes, durationMs, vw, vh);

            runOnUiThread(() -> {
                cardFrames.setVisibility(View.VISIBLE);
                ivPhotoPreview.setVisibility(View.GONE);
                layoutVideoFrames.setVisibility(View.VISIBLE);
                ivFrame1.setImageBitmap(frames.size() > 0 ? frames.get(0) : null);
                ivFrame2.setImageBitmap(frames.size() > 1 ? frames.get(1) : null);
                ivFrame3.setImageBitmap(frames.size() > 2 ? frames.get(2) : null);
                latestReport = report;
                tvResult.setText(report);
                setBusy(false, teluguMode
                        ? "Video Analysis పూర్తయింది (3 ఫ్రేమ్‌లు · ఆఫ్‌లైన్ ML Kit)"
                        : "Video Analysis Complete (3 Sample Frames · On-Device ML Kit)");
            });
        }).start();
    }

    private List<ImageLabel> runMlKitBlocking(Bitmap bmp) {
        final List<ImageLabel> result = new ArrayList<>();
        final CountDownLatch latch = new CountDownLatch(1);
        try {
            InputImage image = InputImage.fromBitmap(bmp, 0);
            labeler.process(image)
                    .addOnSuccessListener(labels -> {
                        if (labels != null) result.addAll(labels);
                        latch.countDown();
                    })
                    .addOnFailureListener(e -> latch.countDown());
            latch.await(6, TimeUnit.SECONDS);
        } catch (Exception ignored) {}
        return result;
    }

    private String estimateLighting(Bitmap bmp, boolean te) {
        int stepX = Math.max(1, bmp.getWidth() / 24);
        int stepY = Math.max(1, bmp.getHeight() / 24);
        long lumaSum = 0;
        int samples = 0;
        for (int y = 0; y < bmp.getHeight(); y += stepY) {
            for (int x = 0; x < bmp.getWidth(); x += stepX) {
                int p = bmp.getPixel(x, y);
                int r = (p >> 16) & 0xFF;
                int g = (p >> 8) & 0xFF;
                int b = p & 0xFF;
                lumaSum += (long) (0.299 * r + 0.587 * g + 0.114 * b);
                samples++;
            }
        }
        int bright = (int) ((lumaSum / Math.max(1, samples)) * 100 / 255);
        if (bright < 34) return te ? "డార్క్/సినిమాటిక్ (" + bright + "%)" : "Low-Light/Cinematic (" + bright + "%)";
        if (bright > 70) return te ? "బ్రైట్ డేలైట్ (" + bright + "%)" : "Bright Daylight (" + bright + "%)";
        return te ? "సమతుల్య లైటింగ్ (" + bright + "%)" : "Balanced Lighting (" + bright + "%)";
    }

    private String buildPhotoReport(List<ImageLabel> labels, String lighting, int w, int h) {
        List<String> topTags = new ArrayList<>();
        StringBuilder detected = new StringBuilder();
        int limit = Math.min(6, labels.size());
        for (int i = 0; i < limit; i++) {
            ImageLabel lbl = labels.get(i);
            topTags.add(lbl.getText());
            detected.append("  • ").append(lbl.getText())
                    .append(" (").append(Math.round(lbl.getConfidence() * 100)).append("%)\n");
        }
        String joined = topTags.isEmpty() ? "Creative Scene" : String.join(", ", topTags);
        suggestedVideoPrompt = teluguMode
                ? "ఈ ఫోటోలో " + joined + " ఉన్నాయి. మొదటి 3 సెకన్లలో ఆకట్టుకునే హుక్ మరియు ఆకర్షణీయమైన వివరాలతో షార్ట్ వీడియో చూడండి."
                : "Featuring " + joined + ". Start with a strong 3-second hook and crisp visual highlights.";

        StringBuilder sb = new StringBuilder();
        if (teluguMode) {
            sb.append("ఫోటో విశ్లేషణ (On-Device ML Kit)\n");
            sb.append("================================\n");
            sb.append("• రిజల్యూషన్: ").append(w).append(" x ").append(h).append("\n");
            sb.append("• లైటింగ్: ").append(lighting).append("\n\n");
            sb.append("గుర్తించిన అంశాలు (Detected Objects):\n");
            sb.append(detected.length() > 0 ? detected.toString() : "  • స్పష్టమైన ఆబ్జెక్ట్ ట్యాగ్స్ కనిపించలేదు.\n");
            sb.append("\nసూచించిన వీడియో ప్రాంప్ట్:\n").append(suggestedVideoPrompt).append("\n");
            sb.append("\nసూచించిన ట్యాగ్స్: #TeluguCreator #RSRiya #").append(topTags.isEmpty() ? "Shorts" : topTags.get(0).replaceAll("\\s+", ""));
        } else {
            sb.append("PHOTO ANALYSIS (ON-DEVICE ML KIT)\n");
            sb.append("================================\n");
            sb.append("• Resolution: ").append(w).append(" x ").append(h).append("\n");
            sb.append("• Lighting: ").append(lighting).append("\n\n");
            sb.append("Detected Objects & Themes:\n");
            sb.append(detected.length() > 0 ? detected.toString() : "  • No high-confidence objects matched.\n");
            sb.append("\nSuggested Video Prompt:\n").append(suggestedVideoPrompt).append("\n");
        }
        return sb.toString();
    }

    private String buildVideoReport(Map<String, Float> aggregated, List<String> perFrameNotes, long durationMs, int w, int h) {
        List<String> topTags = new ArrayList<>();
        for (String key : aggregated.keySet()) {
            topTags.add(key);
            if (topTags.size() >= 5) break;
        }
        String joined = topTags.isEmpty() ? "Dynamic Video Story" : String.join(", ", topTags);
        String durFormatted = String.format(Locale.US, "%.1fs", durationMs / 1000.0);

        suggestedVideoPrompt = teluguMode
                ? durFormatted + " వీడియోలోని ముఖ్య అంశాలు: " + joined + ". బలమైన 3-సెకన్ల హుక్ మరియు ఫాస్ట్ కట్స్ తో అద్భుతమైన షార్ట్ తయారు చేయండి."
                : "Video highlights (" + durFormatted + "): " + joined + ". Open with a bold 3-second hook and beat-synced cuts.";

        StringBuilder sb = new StringBuilder();
        if (teluguMode) {
            sb.append("వీడియో విశ్లేషణ (3 నమూనా ఫ్రేమ్‌లు · ML Kit)\n");
            sb.append("===========================================\n");
            sb.append("• నిడివి: ").append(durFormatted).append(" | సైజ్: ").append(w).append(" x ").append(h).append("\n");
            sb.append("• ప్రధాన అంశాలు: ").append(joined).append("\n\n");
            for (String note : perFrameNotes) {
                sb.append("• ").append(note).append("\n");
            }
            sb.append("\nసూచించిన వీడియో ప్రాంప్ట్:\n").append(suggestedVideoPrompt).append("\n\n");
            sb.append("ముఖ్య గమనిక: వీడియోలో మాట్లాడే మాటల పూర్తి Transcript మాత్రం ఇంకా లేదు. దానికి ప్రత్యేక Speech Recognition అవసరం.");
        } else {
            sb.append("VIDEO ANALYSIS (3 SAMPLE FRAMES · ML KIT)\n");
            sb.append("=========================================\n");
            sb.append("• Duration: ").append(durFormatted).append(" | Size: ").append(w).append(" x ").append(h).append("\n");
            sb.append("• Top Themes: ").append(joined).append("\n\n");
            for (String note : perFrameNotes) {
                sb.append("• ").append(note).append("\n");
            }
            sb.append("\nSuggested Video Prompt:\n").append(suggestedVideoPrompt).append("\n\n");
            sb.append("Note: Full spoken-word audio transcript is not included yet (requires dedicated Speech Recognition).");
        }
        return sb.toString();
    }
}
`,
    },
  ];
}

