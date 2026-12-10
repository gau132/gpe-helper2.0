import React from 'react';
import {
  render, screen, fireEvent, waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import ProblemSnapshots from './index';

const SNAPSHOT = {
  content: '<div id="problemtext"><h2>10038: Disk Tree</h2><img src="/question_snapshots/assets/a.png" alt="fig"></div>',
  code: '#include <iostream>\nint main() {}',
};

const mockFetch = (impl) => {
  global.fetch = jest.fn(impl);
};
const ok = (json) => Promise.resolve({ ok: true, json: () => Promise.resolve(json) });
const notFound = () => Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) });

const renderModal = (onStatus = jest.fn()) => render(
  <MemoryRouter>
    <ProblemSnapshots modalData={{ visible: true, id: '10038' }} handleStatusCallback={onStatus} />
  </MemoryRouter>,
);

const renderPage = (id = '10038') => render(
  <MemoryRouter initialEntries={[`/problems/${id}`]}>
    <Switch>
      <Route path="/problems/:id"><ProblemSnapshots /></Route>
      <Route path="/problems"><div>DATABASE PAGE</div></Route>
    </Switch>
  </MemoryRouter>,
);

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  delete global.fetch;
});

test('C-SNP-01 fetches the snapshot JSON for the problem id', async () => {
  mockFetch(() => ok(SNAPSHOT));
  renderModal();
  await screen.findByText('10038: Disk Tree');
  expect(global.fetch).toHaveBeenCalledWith('/question_snapshots/contents/10038.json');
});

test('C-SNP-02 shows a loading state before data arrives', async () => {
  let resolve;
  mockFetch(() => new Promise((r) => { resolve = r; }));
  renderModal();
  expect(screen.getByText('Fetching problem specification...')).toBeInTheDocument();
  resolve({ ok: true, json: () => Promise.resolve(SNAPSHOT) });
  await screen.findByText('10038: Disk Tree');
});

test('C-SNP-03 renders the problem HTML and the solution code', async () => {
  mockFetch(() => ok(SNAPSHOT));
  renderModal();
  await screen.findByText('10038: Disk Tree');
  expect(screen.getByText(/int main\(\) \{\}/)).toBeInTheDocument();
  expect(screen.getByAltText('fig')).toHaveAttribute('src', '/question_snapshots/assets/a.png');
});

test('C-SNP-04 shows a placeholder when there is no solution code', async () => {
  mockFetch(() => ok({ content: SNAPSHOT.content }));
  renderModal();
  await screen.findByText('10038: Disk Tree');
  expect(screen.getByText(/currently being finalized/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '複製程式碼' })).toBeNull();
});

test('C-SNP-05 shows an error when the snapshot does not exist', async () => {
  mockFetch(() => notFound());
  renderModal();
  expect(await screen.findByText('Retrieval Error')).toBeInTheDocument();
});

test('C-SNP-06 shows an error when the network fails', async () => {
  mockFetch(() => Promise.reject(new Error('offline')));
  renderModal();
  expect(await screen.findByText('Retrieval Error')).toBeInTheDocument();
});

test('C-SNP-07 copy button writes the code to the clipboard', async () => {
  mockFetch(() => ok(SNAPSHOT));
  const writeText = jest.fn(() => Promise.resolve());
  Object.assign(navigator, { clipboard: { writeText } });
  jest.spyOn(window, 'alert').mockImplementation(() => {});
  renderModal();
  fireEvent.click(await screen.findByRole('button', { name: '複製程式碼' }));
  expect(writeText).toHaveBeenCalledWith(SNAPSHOT.code);
});

test('C-SNP-08 modal close calls back with false', async () => {
  mockFetch(() => ok(SNAPSHOT));
  const onStatus = jest.fn();
  renderModal(onStatus);
  await screen.findByText('10038: Disk Tree');
  fireEvent.click(document.querySelector('.premium-modal > i.close'));
  expect(onStatus).toHaveBeenCalledWith(false);
});

test('C-SNP-09 modal title shows the problem id', async () => {
  mockFetch(() => ok(SNAPSHOT));
  renderModal();
  expect(screen.getByText(/PROBLEM 10038 DATA SNAPSHOT/)).toBeInTheDocument();
  await screen.findByText('10038: Disk Tree');
});

test('C-SNP-10 standalone page reads the id from the URL', async () => {
  mockFetch(() => ok(SNAPSHOT));
  renderPage('10606');
  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith('/question_snapshots/contents/10606.json'));
  expect(screen.getByText(/ID:\s*10606/)).toBeInTheDocument();
});

test('C-SNP-11 standalone back button returns to the problem list', async () => {
  mockFetch(() => ok(SNAPSHOT));
  renderPage();
  await screen.findByText('10038: Disk Tree');
  fireEvent.click(screen.getByRole('button', { name: /BACK TO DATABASE/ }));
  expect(screen.getByText('DATABASE PAGE')).toBeInTheDocument();
});
