import React from 'react';
import {
  render, screen, fireEvent, within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Problems from './index';
import { FAVORITE_KEY } from '../../utils/problems';

jest.mock('../ProblemSnapshots', () => function MockSnapshot({ modalData, handleStatusCallback }) {
  return (
    <div data-testid="snapshot-modal">
      {`snapshot:${modalData.id}`}
      <button type="button" onClick={() => handleStatusCallback(false)}>close</button>
    </div>
  );
});

const DATA = [
  {
    pid: '100', name: '100: Alpha Tree', subs: 10, ACs: 3, AcceptRate: 30, onsite: 5, rating: 2, favorite: 0, category: ['DP', 'Graph'],
  },
  {
    pid: '200', name: '200: Beta String', subs: 10, ACs: 1, AcceptRate: 10, onsite: 9, rating: 3, favorite: 0, category: ['String'],
  },
  {
    pid: '300', name: '300: Gamma', subs: 10, ACs: 5, AcceptRate: 50, onsite: 1, rating: 1, favorite: 1, category: ['DP'],
  },
];

const setup = (data = DATA) => render(
  <MemoryRouter>
    <Problems ProblemData={data} />
  </MemoryRouter>,
);

const rowNames = (container) => Array.from(container.querySelectorAll('.problem-link')).map((a) => a.textContent);
const search = (text) => fireEvent.change(screen.getByPlaceholderText(/搜尋題目/), { target: { value: text } });
const tagButton = (name) => within(document.querySelector('.tags-selector')).getByRole('button', { name });

beforeEach(() => localStorage.clear());

test('C-PRB-01 shows a loading message while data is null', () => {
  setup(null);
  expect(screen.getByText('正在載入題目資料...')).toBeInTheDocument();
});

test('C-PRB-02 renders one row per problem with its stats', () => {
  const { container } = setup();
  expect(rowNames(container)).toEqual(['100: Alpha Tree', '200: Beta String', '300: Gamma']);
  expect(screen.getByText('3/10')).toBeInTheDocument();
});

test('C-PRB-03 lists every category once in the tag selector', () => {
  setup();
  const tags = within(document.querySelector('.tags-selector')).getAllByRole('button').map((b) => b.textContent);
  expect(tags).toEqual(['DP', 'Graph', 'String']);
});

test('C-PRB-04 search filters rows case-insensitively', () => {
  const { container } = setup();
  search('gAmMa');
  expect(rowNames(container)).toEqual(['300: Gamma']);
  search('');
  expect(rowNames(container)).toHaveLength(3);
});

test('C-PRB-05 tag filter in OR mode, then AND mode', () => {
  const { container } = setup();
  fireEvent.click(tagButton('DP'));
  fireEvent.click(tagButton('String'));
  expect(rowNames(container)).toEqual(['100: Alpha Tree', '200: Beta String', '300: Gamma']);
  expect(screen.getByText('(包含任一標籤)')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'AND' }));
  expect(rowNames(container)).toEqual([]);
  expect(screen.getByText('(包含所有標籤)')).toBeInTheDocument();

  fireEvent.click(tagButton('String'));
  expect(rowNames(container)).toEqual(['100: Alpha Tree', '300: Gamma']);
});

test('C-PRB-06 clicking a tag inside a row toggles that tag filter', () => {
  const { container } = setup();
  const row = container.querySelectorAll('.problem-row')[1];
  fireEvent.click(within(row).getByRole('button', { name: 'String' }));
  expect(rowNames(container)).toEqual(['200: Beta String']);
});

test('C-PRB-07 "清除所有" appears only with selected tags and resets the tag filter', () => {
  const { container } = setup();
  expect(screen.queryByText('清除所有')).toBeNull();
  fireEvent.click(tagButton('Graph'));
  expect(rowNames(container)).toEqual(['100: Alpha Tree']);
  fireEvent.click(screen.getByText('清除所有'));
  expect(rowNames(container)).toHaveLength(3);
  expect(screen.queryByText('清除所有')).toBeNull();
});

test('C-PRB-08 clearing tags keeps the search text', () => {
  const { container } = setup();
  search('beta');
  fireEvent.click(tagButton('DP'));
  expect(rowNames(container)).toEqual([]);
  fireEvent.click(screen.getByText('清除所有'));
  expect(rowNames(container)).toEqual(['200: Beta String']);
});

test('C-PRB-09 header click sorts descending, second click ascending', () => {
  const { container } = setup();
  fireEvent.click(screen.getByText('AC RATE'));
  expect(rowNames(container)).toEqual(['300: Gamma', '100: Alpha Tree', '200: Beta String']);
  fireEvent.click(screen.getByText('AC RATE'));
  expect(rowNames(container)).toEqual(['200: Beta String', '100: Alpha Tree', '300: Gamma']);
  fireEvent.click(screen.getByText('ONSITE'));
  expect(rowNames(container)).toEqual(['200: Beta String', '100: Alpha Tree', '300: Gamma']);
});

test('C-PRB-10 sort order is kept after filtering', () => {
  const { container } = setup();
  fireEvent.click(screen.getByText('AC RATE'));
  fireEvent.click(tagButton('DP'));
  expect(rowNames(container)).toEqual(['300: Gamma', '100: Alpha Tree']);
});

test('C-PRB-11 favorite button toggles the heart and saves to localStorage', () => {
  setup();
  const btn = screen.getByRole('button', { name: '收藏 100: Alpha Tree' });
  fireEvent.click(btn);
  expect(screen.getByRole('button', { name: '取消收藏 100: Alpha Tree' })).toHaveAttribute('aria-pressed', 'true');
  expect(JSON.parse(localStorage.getItem(FAVORITE_KEY))).toEqual(['100']);

  fireEvent.click(screen.getByRole('button', { name: '取消收藏 100: Alpha Tree' }));
  expect(JSON.parse(localStorage.getItem(FAVORITE_KEY))).toEqual([]);
});

test('C-PRB-12 a favorite set in this session survives a later search', () => {
  setup();
  fireEvent.click(screen.getByRole('button', { name: '收藏 200: Beta String' }));
  search('beta');
  expect(screen.getByRole('button', { name: '取消收藏 200: Beta String' })).toBeInTheDocument();
});

test('C-PRB-13 favorite loaded from data shows as active', () => {
  setup();
  expect(screen.getByRole('button', { name: '取消收藏 300: Gamma' })).toHaveAttribute('aria-pressed', 'true');
});

test('C-PRB-14 clicking a name opens the snapshot modal instead of navigating', () => {
  setup();
  expect(screen.queryByTestId('snapshot-modal')).toBeNull();
  fireEvent.click(screen.getByText('200: Beta String'));
  expect(screen.getByTestId('snapshot-modal')).toHaveTextContent('snapshot:200');
  fireEvent.click(screen.getByText('close'));
  expect(screen.queryByTestId('snapshot-modal')).toBeNull();
});

test('C-PRB-15 name links point at the standalone snapshot page', () => {
  setup();
  expect(screen.getByText('100: Alpha Tree').closest('a')).toHaveAttribute('href', '/problems/100');
});
