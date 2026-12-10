import _ from 'lodash';

export const FAVORITE_KEY = 'gpe-favorite';

/* ---------- Sorting ---------- */

// Sorts by `column`. "descending" puts the largest value first.
// lodash.sortBy is stable, so equal values keep their relative order.
export function sortProblems(data, column, direction) {
  if (!column) return data;
  const asc = _.sortBy(data, [column]);
  return direction === 'descending' ? asc.reverse() : asc;
}

// Clicking a header: a new column starts descending, the same column flips.
export function nextSort(state, column) {
  if (state.column === column) {
    return {
      column,
      data: state.data.slice().reverse(),
      direction: state.direction === 'ascending' ? 'descending' : 'ascending',
    };
  }
  return {
    column,
    data: sortProblems(state.data, column, 'descending'),
    direction: 'descending',
  };
}

/* ---------- Filtering ---------- */

export function getAllCategories(problems) {
  return _.uniq(_.flatten((problems || []).map((p) => p.category || []))).sort();
}

// text: case-insensitive substring of the problem name.
// tags + mode: 'OR' keeps problems having any tag, 'AND' keeps problems having all.
export function filterProblems(problems, text = '', tags = [], mode = 'OR') {
  const needle = text.toLowerCase();
  let filtered = (problems || []).filter((p) => p.name.toLowerCase().includes(needle));

  if (tags.length > 0) {
    filtered = filtered.filter((p) => {
      const cats = p.category || [];
      return mode === 'AND'
        ? tags.every((t) => cats.includes(t))
        : tags.some((t) => cats.includes(t));
    });
  }
  return filtered;
}

export function toggleTag(tags, tag) {
  return tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag];
}

/* ---------- Favorites (localStorage) ---------- */

export function readFavorites(storage = window.localStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(FAVORITE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export function toggleFavoriteId(list, pid) {
  return list.includes(pid) ? list.filter((v) => v !== pid) : [...list, pid];
}

// Persists the toggle and returns the new list.
export function toggleFavorite(pid, storage = window.localStorage) {
  const next = toggleFavoriteId(readFavorites(storage), pid);
  storage.setItem(FAVORITE_KEY, JSON.stringify(next));
  return next;
}

// Returns copies of problems with favorite = 1 for saved pids.
export function markFavorites(problems, pidList) {
  const set = new Set(pidList);
  return problems.map((p) => (set.has(p.pid) ? { ...p, favorite: 1 } : p));
}

/* ---------- Problems page reducer ---------- */

export function initProblemsState(problems) {
  const all = problems || [];
  return {
    all,
    data: all,
    column: null,
    direction: null,
  };
}

export function problemsReducer(state, action) {
  switch (action.type) {
    case 'CHANGE_SORT':
      return { ...state, ...nextSort(state, action.column) };
    case 'CHANGE_FILTER': {
      // Keep the current sort when the filter changes.
      const filtered = filterProblems(state.all, action.text, action.tags, action.mode);
      return { ...state, data: sortProblems(filtered, state.column, state.direction) };
    }
    case 'TOGGLE_FAVORITE': {
      const flip = (p) => (p.pid === action.pid ? { ...p, favorite: p.favorite ? 0 : 1 } : p);
      return { ...state, all: state.all.map(flip), data: state.data.map(flip) };
    }
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

/* ---------- Exams ---------- */

// Newest exam first (keys are numeric strings).
export function sortExamKeys(examData) {
  return Object.keys(examData || {}).sort((a, b) => b - a);
}

/* ---------- Snapshots ---------- */

// Snapshot HTML uses root-relative image paths; prefix them with PUBLIC_URL.
export function rewriteAssetPaths(html, publicUrl = '') {
  return (html || '').replace(/src="\//g, `src="${publicUrl}/`);
}
