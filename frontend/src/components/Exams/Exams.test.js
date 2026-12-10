import React from 'react';
import {
  render, screen, fireEvent, within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Exams from './index';

jest.mock('../ProblemSnapshots', () => function MockSnapshot({ modalData }) {
  return <div data-testid="snapshot-modal">{`snapshot:${modalData.id}`}</div>;
});

const p = (pid, AcceptRate, onsite, access, category = []) => ({
  pid, name: `${pid}: P${pid}`, subs: 100, ACs: AcceptRate, AcceptRate, onsite, access, category,
});

const EXAMS = {
  1000: { examTime: '2020-01-01', examName: 'Old Exam', problems: [p('1', 10, 1, 50)] },
  2000: {
    examTime: '2021-05-12',
    examName: 'New Exam',
    problems: [p('21', 20, 5, 100, ['DP']), p('22', 40, 2, 300), p('23', 30, 9, 200)],
  },
};

const setup = (data = EXAMS) => render(
  <MemoryRouter>
    <Exams ExamData={data} />
  </MemoryRouter>,
);

const openNames = (container) => Array.from(container.querySelectorAll('.content.active .problem-name')).map((a) => a.textContent);

test('C-EXM-01 lists exams newest first', () => {
  setup();
  const names = Array.from(document.querySelectorAll('.exam-name')).map((e) => e.textContent);
  expect(names).toEqual(['New Exam', 'Old Exam']);
});

test('C-EXM-02 the newest exam is open by default, showing its problems', () => {
  const { container } = setup();
  expect(openNames(container)).toEqual(['21: P21', '22: P22', '23: P23']);
});

test('C-EXM-03 clicking another exam opens it and closes the first', () => {
  const { container } = setup();
  fireEvent.click(screen.getByText('Old Exam'));
  expect(openNames(container)).toEqual(['1: P1']);
});

test('C-EXM-04 clicking the open exam collapses it', () => {
  const { container } = setup();
  fireEvent.click(screen.getByText('New Exam'));
  expect(openNames(container)).toEqual([]);
});

test('C-EXM-05 problem table sorts by AC rate, onsite and access', () => {
  const { container } = setup();
  const table = container.querySelector('.content.active table');
  fireEvent.click(within(table).getByText('AC RATE'));
  expect(openNames(container)).toEqual(['22: P22', '23: P23', '21: P21']);
  fireEvent.click(within(table).getByText('AC RATE'));
  expect(openNames(container)).toEqual(['21: P21', '23: P23', '22: P22']);
  fireEvent.click(within(table).getByText('ONSITE'));
  expect(openNames(container)).toEqual(['23: P23', '21: P21', '22: P22']);
  fireEvent.click(within(table).getByText('ACCESS'));
  expect(openNames(container)).toEqual(['22: P22', '23: P23', '21: P21']);
});

test('C-EXM-06 shows AC/submission counts and categories', () => {
  setup();
  expect(screen.getByText('DP')).toBeInTheDocument();
  expect(screen.getAllByText('20/100').length).toBeGreaterThan(0);
});

test('C-EXM-07 clicking a problem opens its snapshot modal', () => {
  setup();
  fireEvent.click(screen.getByText('22: P22'));
  expect(screen.getByTestId('snapshot-modal')).toHaveTextContent('snapshot:22');
});

test('C-EXM-08 null data renders the page without exams', () => {
  setup(null);
  expect(screen.getByText('歷屆考試回顧')).toBeInTheDocument();
  expect(document.querySelectorAll('.exam-name')).toHaveLength(0);
});
