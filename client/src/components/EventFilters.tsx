import React, { useState } from 'react';
import {
  Search,
  Calendar,
  CalendarDays,
  History,
  Sparkles,
  X,
  Bookmark,
  Building2,
  MapPin,
  Tag,
  FilterX,
  LayoutList,
  Compass,
  EyeOff,
  Plus,
  Globe,
} from 'lucide-react';

export type DateFilterType = 'upcoming' | 'all' | 'past' | 'weekend' | 'week' | 'month' | 'saved';
export type ViewMode = 'list' | 'calendar' | 'neighborhoods';

interface EventFiltersProps {
  filter: DateFilterType;
  onFilterChange: (filter: DateFilterType) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  search: string;
  onSearchChange: (search: string) => void;
  selectedPlatform: string;
  onPlatformChange: (platform: string) => void;
  platforms: string[];
  selectedOrganization: string;
  onOrganizationChange: (org: string) => void;
  organizations: string[];
  orgGroups: string[];
  selectedNeighborhood: string;
  onNeighborhoodChange: (hood: string) => void;
  neighborhoods: string[];
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  excludedOrgs: string[];
  excludedSites: string[];
  onAddExcludedOrg: (org: string) => void;
  onRemoveExcludedOrg: (org: string) => void;
  onAddExcludedSite: (site: string) => void;
  onRemoveExcludedSite: (site: string) => void;
  onClearExclusions: () => void;
  savedCount: number;
  total: number;
  onClearFilters: () => void;
}

export const EventFilters: React.FC<EventFiltersProps> = ({
  filter,
  onFilterChange,
  viewMode,
  onViewModeChange,
  search,
  onSearchChange,
  selectedPlatform,
  onPlatformChange,
  platforms,
  selectedOrganization,
  onOrganizationChange,
  organizations,
  orgGroups,
  selectedNeighborhood,
  onNeighborhoodChange,
  neighborhoods,
  selectedCategory,
  onCategoryChange,
  excludedOrgs,
  excludedSites,
  onAddExcludedOrg,
  onRemoveExcludedOrg,
  onAddExcludedSite,
  onRemoveExcludedSite,
  onClearExclusions,
  savedCount,
  onClearFilters,
}) => {
  const [showExcludePanel, setShowExcludePanel] = useState(false);
  const [excludeSiteInput, setExcludeSiteInput] = useState('');
  const [excludeOrgSelect, setExcludeOrgSelect] = useState('');

  const tabs: Array<{ id: DateFilterType; label: string; icon: any; count?: number }> = [
    { id: 'upcoming', label: 'All Upcoming', icon: Calendar },
    { id: 'weekend', label: 'This Weekend', icon: Sparkles },
    { id: 'week', label: 'Next 7 Days', icon: Calendar },
    { id: 'month', label: 'This Month', icon: Calendar },
    { id: 'saved', label: 'My Saved', icon: Bookmark, count: savedCount },
    { id: 'past', label: 'Past Events', icon: History },
  ];

  const totalExclusions = excludedOrgs.length + excludedSites.length;

  const hasActiveFilters =
    search !== '' ||
    selectedPlatform !== 'ALL' ||
    selectedOrganization !== 'ALL' ||
    selectedNeighborhood !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    filter !== 'upcoming';

  const handleAddSiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = excludeSiteInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];
    if (cleaned) {
      onAddExcludedSite(cleaned);
      setExcludeSiteInput('');
    }
  };

  return (
    <div className="space-y-3">
      {/* 1. Top Bar: View Mode Switcher + Date Range Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        {/* Date Range Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 border border-slate-200/80 rounded-xl overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onFilterChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${tab.id === 'saved' && savedCount > 0 ? 'text-emerald-600' : ''}`} />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold ml-0.5">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* View Mode Toggle (Event Feed vs Monthly Calendar vs Neighborhoods Guide) */}
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 border border-slate-200/80 rounded-xl self-start lg:self-auto flex-shrink-0 overflow-x-auto max-w-full">
          <button
            onClick={() => onViewModeChange('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" />
            <span>Event Feed</span>
          </button>
          <button
            onClick={() => onViewModeChange('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
              viewMode === 'calendar'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Monthly Calendar</span>
          </button>
          <button
            onClick={() => onViewModeChange('neighborhoods')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
              viewMode === 'neighborhoods'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Neighborhoods Guide</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Dropdowns Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search title, host, topic..."
            className="w-full pl-8 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-xs transition"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Organization Filter Dropdown */}
        <div className="relative">
          <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectedOrganization}
            onChange={(e) => onOrganizationChange(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-xs cursor-pointer truncate"
          >
            <option value="ALL">All Organizations</option>
            {orgGroups.length > 0 && (
              <optgroup label="Major Organizations">
                {orgGroups.map((g) => (
                  <option key={`group-${g}`} value={g}>
                    {g} (All)
                  </option>
                ))}
              </optgroup>
            )}
            {organizations.length > 0 && (
              <optgroup label="Specific Chapters & Houses">
                {organizations.map((org) => (
                  <option key={`org-${org}`} value={org}>
                    {org}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        {/* Neighborhood Filter Dropdown */}
        <div className="relative">
          <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectedNeighborhood}
            onChange={(e) => onNeighborhoodChange(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-xs cursor-pointer truncate"
          >
            <option value="ALL">All Neighborhoods</option>
            {neighborhoods.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        {/* Platform Dropdown + Exclude / Reset Controls */}
        <div className="relative flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedPlatform}
              onChange={(e) => onPlatformChange(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-xs cursor-pointer truncate"
            >
              <option value="ALL">All Platforms</option>
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowExcludePanel((prev) => !prev)}
            className={`flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold border transition shadow-xs ${
              showExcludePanel || totalExclusions > 0
                ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Exclude specific organizations or websites"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Exclude</span>
            {totalExclusions > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-600 text-white font-extrabold">
                {totalExclusions}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition border border-slate-200 shadow-xs"
              title="Reset all filters"
            >
              <FilterX className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Active Shabbat Filter Indicator (when toggled via Shabbat banner) */}
      {selectedCategory !== 'ALL' && (
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold">
            <span>Filtered by: {selectedCategory}</span>
            <button
              type="button"
              onClick={() => onCategoryChange('ALL')}
              className="hover:text-amber-700"
              title="Clear category filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        </div>
      )}

      {/* 4. Exclude Organizations or Websites Panel + Active Chips */}
      {(showExcludePanel || totalExclusions > 0) && (
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
          {showExcludePanel && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Exclude Organization Picker */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Exclude an Organization</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={excludeOrgSelect}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        onAddExcludedOrg(val);
                        setExcludeOrgSelect('');
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400"
                  >
                    <option value="">Choose organization to hide...</option>
                    {orgGroups.length > 0 && (
                      <optgroup label="Organization Groups">
                        {orgGroups.map((g) => (
                          <option key={`ex-grp-${g}`} value={g} disabled={excludedOrgs.includes(g)}>
                            {g}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {organizations.length > 0 && (
                      <optgroup label="Specific Chapters & Synagogues">
                        {organizations.map((o) => (
                          <option key={`ex-org-${o}`} value={o} disabled={excludedOrgs.includes(o)}>
                            {o}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              </div>

              {/* Exclude Website Domain Input */}
              <form onSubmit={handleAddSiteSubmit} className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-rose-500" />
                  <span>Exclude a Website / Domain</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={excludeSiteInput}
                    onChange={(e) => setExcludeSiteInput(e.target.value)}
                    placeholder="e.g. shulcloud.com, eventbrite.com, mishkanchicago.org"
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400"
                  />
                  <button
                    type="submit"
                    disabled={!excludeSiteInput.trim()}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Active Exclusion Chips */}
          {totalExclusions > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-bold text-slate-500 mr-1">Hidden:</span>
              {excludedOrgs.map((org) => (
                <span
                  key={`chip-org-${org}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200"
                >
                  <Building2 className="w-3 h-3 text-rose-600" />
                  <span>{org}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveExcludedOrg(org)}
                    className="hover:text-rose-950 ml-0.5"
                    title={`Un-exclude ${org}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {excludedSites.map((site) => (
                <span
                  key={`chip-site-${site}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200"
                >
                  <Globe className="w-3 h-3 text-rose-600" />
                  <span>{site}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveExcludedSite(site)}
                    className="hover:text-rose-950 ml-0.5"
                    title={`Un-exclude ${site}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={onClearExclusions}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
