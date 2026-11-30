import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  CREATOR_SKILLS,
  type CreatorSkillSpec,
  type ToolId,
  type UiLocale,
} from '../data/creatorArchitecture';

interface SkillsDirectoryProps {
  locale: UiLocale;
  selectedSkillIds: string[];
  onToggleSkill: (skillId: string) => void;
  onApplySkillToTool: (skill: CreatorSkillSpec, targetTool: ToolId) => void;
}

const CATEGORIES = ['All', 'Scripting', 'Discovery', 'Shorts', 'Growth', 'Community'] as const;

export function SkillsDirectory({
  locale,
  selectedSkillIds,
  onToggleSkill,
  onApplySkillToTool,
}: SkillsDirectoryProps) {
  const [categoryFilter, setCategoryFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CREATOR_SKILLS.filter((skill) => {
      const matchesCat = categoryFilter === 'All' || skill.category === categoryFilter;
      const matchesSearch =
        !q ||
        skill.nameEn.toLowerCase().includes(q) ||
        skill.nameTe.toLowerCase().includes(q) ||
        skill.pythonModule.toLowerCase().includes(q) ||
        skill.descriptionEn.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [categoryFilter, searchQuery]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {locale === 'te'
              ? '11 క్రియేటర్ స్కిల్స్ — Python నుండి Javaకు మార్పు'
              : '11 Creator Skills — Python to Java Migration'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            {locale === 'te'
              ? 'అసలు ప్రాజెక్ట్‌లోని 11 స్కిల్స్ అన్నీ SkillRegistry.java లోకి మార్చబడ్డాయి. ఇక్కడ ఏ స్కిల్‌నైనా ఎంచుకొని టూల్స్‌లో నేరుగా వాడవచ్చు.'
              : 'All 11 creator skills from the Python workflow are implemented in SkillRegistry.java. Toggle any skill to inject its strategy into the live tools.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === 'te' ? 'స్కిల్స్ వెతకండి...' : 'Search 11 skills...'}
              className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg w-full sm:w-64 focus:outline-none focus:border-blue-700"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit overflow-x-auto max-w-full">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredSkills.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            {locale === 'te' ? 'సరిపోయే స్కిల్స్ కనిపించలేదు' : 'No matching skills found'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'te' ? 'సెర్చ్ పదాన్ని లేదా కేటగిరీని మార్చండి.' : 'Try clearing the search query or switching categories.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSkills.map((skill) => {
            const isSelected = selectedSkillIds.includes(skill.id);
            const targetTool = skill.defaultTools[0] || 'script_writer';

            return (
              <article
                key={skill.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between transition-colors ${
                  isSelected ? 'border-blue-700 bg-blue-50/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="tabular-nums font-medium text-slate-700">
                      Skill {skill.index} · {skill.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 truncate max-w-[170px]">
                      {skill.pythonModule}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold text-slate-900">
                    {locale === 'te' ? skill.nameTe : skill.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {locale === 'te' ? skill.nameEn : skill.nameTe}
                  </p>

                  <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                    {locale === 'te' ? skill.descriptionTe : skill.descriptionEn}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleSkill(skill.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-800 text-white border-blue-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {isSelected
                      ? locale === 'te'
                        ? 'ఎంచుకోబడింది'
                        : 'Selected'
                      : locale === 'te'
                        ? 'స్కిల్ జోడించు'
                        : 'Select Skill'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onApplySkillToTool(skill, targetTool)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:text-blue-950 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{locale === 'te' ? 'టూల్‌లో వాడు' : 'Use in Tool'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
