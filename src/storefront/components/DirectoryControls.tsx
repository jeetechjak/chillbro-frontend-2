import Icon from "../../components/common/Icon";

export type DirectorySort = "az" | "za" | "newest";
export type DirectoryView = "grid" | "list";

interface DirectoryControlsProps {
  sort: DirectorySort;
  view: DirectoryView;
  onSortChange: (sort: DirectorySort) => void;
  onViewChange: (view: DirectoryView) => void;
}

export default function DirectoryControls({ sort, view, onSortChange, onViewChange }: DirectoryControlsProps) {
  return <div className="directory-controls" aria-label="Directory display controls">
    <label>Sort by <select value={sort} onChange={(event) => onSortChange(event.target.value as DirectorySort)}><option value="az">A–Z</option><option value="za">Z–A</option><option value="newest">New to old</option></select></label>
    <div className="directory-controls__views" aria-label="Choose layout">
      <button type="button" className={view === "grid" ? "is-active" : ""} onClick={() => onViewChange("grid")} aria-label="Grid view" aria-pressed={view === "grid"}><Icon name="fa-solid fa-table-cells" /></button>
      <button type="button" className={view === "list" ? "is-active" : ""} onClick={() => onViewChange("list")} aria-label="List view" aria-pressed={view === "list"}><Icon name="fa-solid fa-list" /></button>
    </div>
  </div>;
}
