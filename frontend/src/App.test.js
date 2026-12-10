import React from 'react';
import {
  render, screen, fireEvent, waitFor, within,
} from '@testing-library/react';
import ReactGA from 'react-ga';
import App from './App';
import { FAVORITE_KEY } from './utils/problems';

jest.mock('react-ga', () => ({ initialize: jest.fn(), pageview: jest.fn() }));

const PROBLEMS = [
  {
    pid: '100', name: '100: Alpha', subs: 10, ACs: 3, AcceptRate: 30, onsite: 5, access: 1, rating: 2, favorite: 0, category: ['DP'],
  },
  {
    pid: '200', name: '200: Beta', subs: 10, ACs: 1, AcceptRate: 10, onsite: 9, access: 1, rating: 3, favorite: 0, category: [],
  },
];
const EXAMS = {
  2000: {
    examTime: '2021-05-12', examName: 'May Exam', problems: [PROBLEMS[0]],
  },
};

const respond = (json) => Promise.resolve({ ok: true, json: () => Promise.resolve(json) });

const mockFetch = ({ fail = false } = {}) => {
  global.fetch = jest.fn((url) => {
    if (fail) return Promise.reject(new Error('offline'));
    if (url.endsWith('/exams.json')) return respond(EXAMS);
    if (url.endsWith('/problems.json')) return respond(PROBLEMS);
    if (url.includes('/question_snapshots/')) return respond({ content: '<h2>Snapshot body</h2>', code: 'x' });
    return Promise.reject(new Error(`unexpected ${url}`));
  });
};

const visit = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeEach(() => {
  localStorage.clear();
  mockFetch();
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  delete global.fetch;
});

test('A-APP-01 home page renders hero and both entry points', async () => {
  visit('/');
  expect(screen.getByText(/Master Your/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /立即探索題目/ })).toHaveAttribute('href', '/problems');
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
});

test('A-APP-02 loads exams.json and problems.json once on start', async () => {
  visit('/');
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  expect(global.fetch).toHaveBeenCalledWith('/exams.json');
  expect(global.fetch).toHaveBeenCalledWith('/problems.json');
});

test('A-APP-03 /problems shows the fetched problems', async () => {
  visit('/problems');
  expect(await screen.findByText('100: Alpha')).toBeInTheDocument();
  expect(screen.getByText('200: Beta')).toBeInTheDocument();
});

test('A-APP-04 saved favorites are marked when the data loads', async () => {
  localStorage.setItem(FAVORITE_KEY, JSON.stringify(['200']));
  visit('/problems');
  expect(await screen.findByRole('button', { name: '取消收藏 200: Beta' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '收藏 100: Alpha' })).toBeInTheDocument();
});

test('A-APP-05 corrupted favorites in storage do not break loading', async () => {
  localStorage.setItem(FAVORITE_KEY, 'not json');
  visit('/problems');
  expect(await screen.findByText('100: Alpha')).toBeInTheDocument();
});

test('A-APP-06 /exams shows the fetched exams', async () => {
  visit('/exams');
  expect(await screen.findByText('May Exam')).toBeInTheDocument();
});

test('A-APP-07 /problems/:id renders the standalone snapshot page', async () => {
  visit('/problems/100');
  expect(await screen.findByText('Snapshot body')).toBeInTheDocument();
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(3));
  // Loading exams/problems must not remount the page and fetch the snapshot again.
  const snapshotCalls = global.fetch.mock.calls.filter(([u]) => u.includes('/question_snapshots/'));
  expect(snapshotCalls).toEqual([['/question_snapshots/contents/100.json']]);
  expect(screen.getByText('Snapshot body')).toBeInTheDocument();
});

test('A-APP-08 unknown paths show the 404 page', async () => {
  visit('/nope');
  expect(screen.getByText('404 Not Found')).toBeInTheDocument();
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
});

test('A-APP-09 header links navigate between pages', async () => {
  visit('/');
  const nav = document.querySelector('.custom-menu');
  fireEvent.click(within(nav).getByText('考試回顧'));
  expect(await screen.findByText('May Exam')).toBeInTheDocument();
  fireEvent.click(within(nav).getByText('題目一覽'));
  expect(await screen.findByText('100: Alpha')).toBeInTheDocument();
  fireEvent.click(within(nav).getByText('GPE PLATFORM'));
  expect(screen.getByText(/Master Your/)).toBeInTheDocument();
});

test('A-APP-10 header external links open in a new tab', async () => {
  visit('/');
  const github = screen.getByText('GitHub').closest('a');
  expect(github).toHaveAttribute('href', 'https://github.com/gau132/gpe-helper2.0');
  expect(github).toHaveAttribute('target', '_blank');
  expect(screen.getByText('官方評測系統').closest('a')).toHaveAttribute('href', 'https://gpe3.acm-icpc.tw/');
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
});

test('A-APP-11 a failed fetch is logged and the list keeps its loading state', async () => {
  mockFetch({ fail: true });
  visit('/problems');
  await waitFor(() => expect(console.log).toHaveBeenCalledWith('Fetch Data Error!'));
  expect(screen.getByText('正在載入題目資料...')).toBeInTheDocument();
});

test('A-APP-12 Google Analytics records the page view', async () => {
  visit('/exams');
  expect(ReactGA.initialize).toHaveBeenCalledWith('UA-143810313-2');
  expect(ReactGA.pageview).toHaveBeenCalledWith('/exams');
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
});

test('A-APP-13 scroll-to-top button appears after scrolling and scrolls up', async () => {
  window.scroll = jest.fn();
  visit('/');
  const top = screen.getByRole('button', { name: 'Top' });
  expect(window.getComputedStyle(top).opacity).toBe('0');

  window.pageYOffset = 500;
  fireEvent.scroll(window);
  await waitFor(() => expect(window.getComputedStyle(screen.getByRole('button', { name: 'Top' })).opacity).toBe('1'));

  fireEvent.click(screen.getByRole('button', { name: 'Top' }));
  expect(window.scroll).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  window.pageYOffset = 0;
});

test('A-APP-14 home feature cards link to the right places', async () => {
  visit('/');
  expect(screen.getByText('全題目一覽').closest('a')).toHaveAttribute('href', '/problems');
  expect(screen.getByText('歷屆考試回顧').closest('a')).toHaveAttribute('href', '/exams');
  expect(screen.getByText('官方評測連結').closest('a')).toHaveAttribute('href', 'https://gpe3.acm-icpc.tw/');
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
});
