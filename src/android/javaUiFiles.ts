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
  ];
}
