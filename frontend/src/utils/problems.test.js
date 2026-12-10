import {
  FAVORITE_KEY,
  sortProblems,
  nextSort,
  getAllCategories,
  filterProblems,
  toggleTag,
  readFavorites,
  toggleFavoriteId,
  toggleFavorite,
  markFavorites,
  initProblemsState,
  problemsReducer,
  sortExamKeys,
  rewriteAssetPaths,
} from './problems';

const P = [
  {
    pid: '100', name: '100: Alpha Tree', AcceptRate: 30, onsite: 5, rating: 2, favorite: 0, category: ['DP', 'Graph'],
  },
  {
    pid: '200', name: '200: beta string', AcceptRate: 10, onsite: 9, rating: 3, favorite: 0, category: ['String'],
  },
  {
    pid: '300', name: '300: Gamma', AcceptRate: 50, onsite: 1, rating: 1, favorite: 0, category: ['DP'],
  },
  {
    pid: '400', name: '400: Delta Tree', AcceptRate: 10, onsite: 3, rating: 2, favorite: 0, category: [],
  },
];
const pids = (list) => list.map((p) => p.pid);

describe('sortProblems', () => {
  test('U-SORT-01 no column returns the same list untouched', () => {
    expect(sortProblems(P, null, null)).toBe(P);
  });

  test('U-SORT-02 descending puts the largest value first', () => {
    expect(pids(sortProblems(P, 'AcceptRate', 'descending'))).toEqual(['300', '100', '400', '200']);
  });

  test('U-SORT-03 ascending puts the smallest value first, ties keep input order', () => {
    expect(pids(sortProblems(P, 'AcceptRate', 'ascending'))).toEqual(['200', '400', '100', '300']);
  });

  test('U-SORT-04 does not mutate the input array', () => {
    const copy = P.slice();
    sortProblems(P, 'onsite', 'descending');
    expect(P).toEqual(copy);
  });
});

describe('nextSort', () => {
  const base = { column: null, direction: null, data: P };

  test('U-SORT-05 first click on a column sorts descending', () => {
    const s = nextSort(base, 'onsite');
    expect(s.column).toBe('onsite');
    expect(s.direction).toBe('descending');
    expect(pids(s.data)).toEqual(['200', '100', '400', '300']);
  });

  test('U-SORT-06 second click on the same column flips to ascending', () => {
    const s = nextSort(nextSort(base, 'onsite'), 'onsite');
    expect(s.direction).toBe('ascending');
    expect(pids(s.data)).toEqual(['300', '400', '100', '200']);
  });

  test('U-SORT-07 third click flips back to descending', () => {
    const s = nextSort(nextSort(nextSort(base, 'onsite'), 'onsite'), 'onsite');
    expect(s.direction).toBe('descending');
    expect(pids(s.data)).toEqual(['200', '100', '400', '300']);
  });

  test('U-SORT-08 switching to another column starts descending again', () => {
    const s = nextSort(nextSort(nextSort(base, 'onsite'), 'onsite'), 'rating');
    expect(s.column).toBe('rating');
    expect(s.direction).toBe('descending');
    expect(s.data[0].pid).toBe('200');
  });
});

describe('getAllCategories', () => {
  test('U-CAT-01 unique, sorted, empty categories ignored', () => {
    expect(getAllCategories(P)).toEqual(['DP', 'Graph', 'String']);
  });

  test('U-CAT-02 null / missing category is safe', () => {
    expect(getAllCategories(null)).toEqual([]);
    expect(getAllCategories([{ pid: '1', name: 'x' }])).toEqual([]);
  });
});

describe('filterProblems', () => {
  test('U-FIL-01 empty text and no tags returns everything', () => {
    expect(pids(filterProblems(P))).toEqual(['100', '200', '300', '400']);
  });

  test('U-FIL-02 text match is a case-insensitive substring of the name', () => {
    expect(pids(filterProblems(P, 'TREE'))).toEqual(['100', '400']);
    expect(pids(filterProblems(P, 'beta'))).toEqual(['200']);
  });

  test('U-FIL-03 text can match the problem id inside the name', () => {
    expect(pids(filterProblems(P, '300'))).toEqual(['300']);
  });

  test('U-FIL-04 no match returns an empty list', () => {
    expect(filterProblems(P, 'zzz')).toEqual([]);
  });

  test('U-FIL-05 OR mode keeps problems having any selected tag', () => {
    expect(pids(filterProblems(P, '', ['Graph', 'String'], 'OR'))).toEqual(['100', '200']);
  });

  test('U-FIL-06 AND mode keeps problems having every selected tag', () => {
    expect(pids(filterProblems(P, '', ['DP', 'Graph'], 'AND'))).toEqual(['100']);
    expect(pids(filterProblems(P, '', ['DP'], 'AND'))).toEqual(['100', '300']);
  });

  test('U-FIL-07 text and tags combine', () => {
    expect(pids(filterProblems(P, 'gamma', ['DP'], 'OR'))).toEqual(['300']);
    expect(filterProblems(P, 'beta', ['DP'], 'OR')).toEqual([]);
  });

  test('U-FIL-08 problems without categories never match a tag filter', () => {
    expect(pids(filterProblems(P, 'delta', ['DP'], 'OR'))).toEqual([]);
  });
});

describe('toggleTag', () => {
  test('U-TAG-01 adds a missing tag at the end, removes an existing one', () => {
    expect(toggleTag(['A'], 'B')).toEqual(['A', 'B']);
    expect(toggleTag(['A', 'B'], 'A')).toEqual(['B']);
  });
});

describe('favorites storage', () => {
  beforeEach(() => localStorage.clear());

  test('U-FAV-01 nothing stored reads as []', () => {
    expect(readFavorites()).toEqual([]);
  });

  test('U-FAV-02 corrupted JSON or a non-array reads as [] instead of throwing', () => {
    localStorage.setItem(FAVORITE_KEY, '{broken');
    expect(readFavorites()).toEqual([]);
    localStorage.setItem(FAVORITE_KEY, '{"a":1}');
    expect(readFavorites()).toEqual([]);
  });

  test('U-FAV-03 toggleFavoriteId adds then removes', () => {
    expect(toggleFavoriteId([], '1')).toEqual(['1']);
    expect(toggleFavoriteId(['1', '2'], '1')).toEqual(['2']);
  });

  test('U-FAV-04 toggleFavorite persists to localStorage', () => {
    toggleFavorite('100');
    toggleFavorite('200');
    expect(JSON.parse(localStorage.getItem(FAVORITE_KEY))).toEqual(['100', '200']);
    toggleFavorite('100');
    expect(JSON.parse(localStorage.getItem(FAVORITE_KEY))).toEqual(['200']);
  });

  test('U-FAV-05 markFavorites flags saved pids without mutating input', () => {
    const marked = markFavorites(P, ['200', 'unknown']);
    expect(marked.find((p) => p.pid === '200').favorite).toBe(1);
    expect(marked.filter((p) => p.favorite).length).toBe(1);
    expect(P[1].favorite).toBe(0);
  });
});

describe('problemsReducer', () => {
  test('U-RED-01 init handles a missing list', () => {
    expect(initProblemsState(undefined).data).toEqual([]);
  });

  test('U-RED-02 filter keeps the active sort', () => {
    let s = initProblemsState(P);
    s = problemsReducer(s, { type: 'CHANGE_SORT', column: 'AcceptRate' });
    s = problemsReducer(s, {
      type: 'CHANGE_FILTER', text: '', tags: ['DP'], mode: 'OR',
    });
    expect(s.column).toBe('AcceptRate');
    expect(pids(s.data)).toEqual(['300', '100']);
  });

  test('U-RED-03 clearing the filter restores the full list, still sorted', () => {
    let s = initProblemsState(P);
    s = problemsReducer(s, { type: 'CHANGE_SORT', column: 'onsite' });
    s = problemsReducer(s, {
      type: 'CHANGE_FILTER', text: 'tree', tags: [], mode: 'OR',
    });
    s = problemsReducer(s, {
      type: 'CHANGE_FILTER', text: '', tags: [], mode: 'OR',
    });
    expect(pids(s.data)).toEqual(['200', '100', '400', '300']);
  });

  test('U-RED-04 a favorite toggled before filtering survives the filter', () => {
    let s = initProblemsState(P);
    s = problemsReducer(s, { type: 'TOGGLE_FAVORITE', pid: '300' });
    s = problemsReducer(s, {
      type: 'CHANGE_FILTER', text: 'gamma', tags: [], mode: 'OR',
    });
    expect(s.data[0].favorite).toBe(1);
  });

  test('U-RED-05 toggling twice clears the favorite', () => {
    let s = initProblemsState(P);
    s = problemsReducer(s, { type: 'TOGGLE_FAVORITE', pid: '300' });
    s = problemsReducer(s, { type: 'TOGGLE_FAVORITE', pid: '300' });
    expect(s.data.find((p) => p.pid === '300').favorite).toBe(0);
  });

  test('U-RED-06 unknown action throws', () => {
    expect(() => problemsReducer(initProblemsState(P), { type: 'NOPE' })).toThrow();
  });
});

describe('sortExamKeys', () => {
  test('U-EXM-01 newest (largest numeric key) first', () => {
    expect(sortExamKeys({ 9: {}, 10455: {}, 10445: {} })).toEqual(['10455', '10445', '9']);
  });

  test('U-EXM-02 null data returns []', () => {
    expect(sortExamKeys(null)).toEqual([]);
  });
});

describe('rewriteAssetPaths', () => {
  test('U-SNP-01 prefixes every root-relative src with PUBLIC_URL', () => {
    const html = '<img src="/question_snapshots/a.png"><img src="/b.gif">';
    expect(rewriteAssetPaths(html, '/gpe-helper2.0'))
      .toBe('<img src="/gpe-helper2.0/question_snapshots/a.png"><img src="/gpe-helper2.0/b.gif">');
  });

  test('U-SNP-02 absolute URLs and relative paths are left alone', () => {
    const html = '<img src="https://x.com/a.png"><img src="b.png">';
    expect(rewriteAssetPaths(html, '/base')).toBe(html);
  });

  test('U-SNP-03 empty PUBLIC_URL keeps paths unchanged; empty html is safe', () => {
    expect(rewriteAssetPaths('<img src="/a.png">', '')).toBe('<img src="/a.png">');
    expect(rewriteAssetPaths(undefined, '/x')).toBe('');
  });
});
