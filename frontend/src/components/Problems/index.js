import React, { useReducer, useCallback, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

import {
  Container,
  Header,
  Table,
  Rating,
  Message,
  Input,
  Icon,
} from 'semantic-ui-react';
import _ from 'lodash';
import ProblemSnapshots from '../ProblemSnapshots';

const problemReducer = (state, action) => {
  switch (action.type) {
    case 'CHANGE_SORT':
      if (state.column === action.column) {
        return {
          ...state,
          data: state.data.slice().reverse(),
          direction:
            state.direction === 'ascending' ? 'descending' : 'ascending',
        };
      }

      return {
        ...state,
        column: action.column,
        data: _.sortBy(state.data, [action.column]).reverse(),
        direction: 'descending',
      };
    case 'CHANGE_FILTER':
      return {
        ...state,
        data: action.data,
      };
    case 'ADD_FAVORITE': {
      return {
        ...state,
        data: state.data.map((item, i) => (i === action.index
          ? { ...item, favorite: item.favorite ? 0 : 1 }
          : item)),
      };
    }
    default:
      throw new Error();
  }
};

function Problems({ className, ProblemData }) {
  const [state, dispatch] = useReducer(problemReducer, {
    column: null,
    data: ProblemData || [],
    direction: null,
    filter: '',
  });

  const [selectedTags, setSelectedTags] = useState([]);
  const [searchMode, setSearchMode] = useState('OR'); // 'OR' or 'AND'

  const allCategories = _.uniq(_.flatten((ProblemData || []).map((p) => p.category))).sort();

  const applyFilters = useCallback((filterText, tags, mode) => {
    let filtered = (ProblemData || []).filter(
      (p) => p.name.toLowerCase().includes(filterText.toLowerCase()),
    );

    if (tags.length > 0) {
      filtered = filtered.filter((p) => {
        if (mode === 'OR') {
          return tags.some((t) => p.category.includes(t));
        }
        return tags.every((t) => p.category.includes(t));
      });
    }

    dispatch({
      type: 'CHANGE_FILTER',
      data: filtered,
    });
  }, [ProblemData]);

  const handleFilter = (e) => {
    const filterValue = e.target.value;
    state.filter = filterValue;
    applyFilters(filterValue, selectedTags, searchMode);
  };

  const toggleTag = (tag) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    setSelectedTags(newTags);
    applyFilters(state.filter || '', newTags, searchMode);
  };

  const toggleMode = () => {
    const newMode = searchMode === 'OR' ? 'AND' : 'OR';
    setSearchMode(newMode);
    applyFilters(state.filter || '', selectedTags, newMode);
  };

  const [modalSnapshotData, setModal] = useState({
    visible: false,
    id: null,
    name: '',
  });

  function handleModalStatusCallback(status) {
    setModal({
      visible: status,
      id: null,
      name: '',
    });
  }

  function addFavorite(pid) {
    const pidData = JSON.parse(localStorage.getItem('gpe-favorite'));
    let pidList = pidData || [];

    if (pidList.includes(pid)) {
      pidList = pidList.filter((value) => value !== pid);
    } else {
      pidList.push(pid);
    }
    localStorage.setItem('gpe-favorite', JSON.stringify(pidList));
  }

  if (!ProblemData) {
    return (
      <Container style={{ marginTop: '7em' }}>
        <Message icon>
          <Icon name="circle notched" loading />
          <Message.Content>
            <Message.Header>正在載入題目資料...</Message.Header>
          </Message.Content>
        </Message>
      </Container>
    );
  }

  return (
    <div className={className}>
      <div className="problems-header">
        <Container>
          <div className="header-flex">
            <div>
              <div className="breadcrumb">HOME / DATABASE</div>
              <Header as="h1" inverted className="main-title">
                題目資源庫
              </Header>
            </div>
            <div className="search-box">
              <Input
                icon="search"
                iconPosition="left"
                placeholder="搜尋題目名稱或關鍵字..."
                onChange={handleFilter}
                className="custom-input"
              />
            </div>
          </div>
        </Container>
      </div>

      <Container className="table-container">
        <div className="filter-controls">
          <div className="search-mode-toggle">
            <span className="mode-label">篩選模式:</span>
            <div className="mode-switch" role="group" aria-label="Filter mode">
              <button
                type="button"
                className={`mode-btn ${searchMode === 'OR' ? 'is-active' : ''}`}
                onClick={() => searchMode !== 'OR' && toggleMode()}
              >
                OR
              </button>
              <span className="mode-sep" aria-hidden="true">/</span>
              <button
                type="button"
                className={`mode-btn ${searchMode === 'AND' ? 'is-active' : ''}`}
                onClick={() => searchMode !== 'AND' && toggleMode()}
              >
                AND
              </button>
            </div>
            <span className="mode-desc">
              {searchMode === 'OR' ? '(包含任一標籤)' : '(包含所有標籤)'}
            </span>
          </div>
          <div className="tags-selector">
            {allCategories.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`selector-tag ${selectedTags.includes(tag) ? 'active' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
            {selectedTags.length > 0 && (
              <button
                type="button"
                className="clear-tags"
                onClick={() => {
                  setSelectedTags([]);
                  applyFilters(state.filter || '', [], searchMode);
                }}
              >
                清除所有
              </button>
            )}
          </div>
        </div>

        <div className="info-bar">
          <div className="info-item">
            <Icon name="info circle" color="blue" />
            <span>點擊欄位標題可進行排序</span>
          </div>
          <div className="info-item">
            <Icon name="code" color="green" />
            <span>所有題目皆已補完 C++ 解答</span>
          </div>
        </div>

        <Table padded unstackable className="modern-table fixed-layout">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell
                width={8}
                sorted={state.column === 'pid' ? state.direction : null}
                onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'pid' })}
              >
                PROBLEM NAME
              </Table.HeaderCell>
              <Table.HeaderCell
                width={2}
                textAlign="center"
                sorted={state.column === 'rating' ? state.direction : null}
                onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'rating' })}
              >
                RATING
              </Table.HeaderCell>
              <Table.HeaderCell
                width={2}
                textAlign="right"
                sorted={state.column === 'AcceptRate' ? state.direction : null}
                onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'AcceptRate' })}
              >
                AC RATE
              </Table.HeaderCell>
              <Table.HeaderCell
                width={2}
                textAlign="right"
                sorted={state.column === 'onsite' ? state.direction : null}
                onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'onsite' })}
              >
                ONSITE
              </Table.HeaderCell>
              <Table.HeaderCell
                width={2}
                textAlign="center"
              >
                FAVORITE
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {state.data.map((problem, i) => (
              <Table.Row key={problem.pid} className="problem-row">
                <Table.Cell>
                  <div className="problem-cell-content">
                    <Link
                      to={`/problems/${problem.pid}`}
                      className="problem-link"
                      onClick={(e) => {
                        e.preventDefault();
                        setModal({ visible: true, id: problem.pid, name: problem.name });
                      }}
                    >
                      {problem.name}
                    </Link>
                    <div className="tags-container">
                      {problem.category.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`mini-tag-btn ${selectedTags.includes(cat) ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTag(cat);
                          }}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </Table.Cell>
                <Table.Cell textAlign="center">
                  <Rating rating={problem.rating} maxRating={3} disabled className="custom-rating" />
                </Table.Cell>
                <Table.Cell textAlign="right">
                  <div className="ac-rate-box">
                    <span className="rate-val">
                      {problem.AcceptRate}
                      %
                    </span>
                    <span className="rate-sub">
                      {problem.ACs}
                      /
                      {problem.subs}
                    </span>
                  </div>
                </Table.Cell>
                <Table.Cell textAlign="right">
                  <span className="onsite-count">{problem.onsite}</span>
                </Table.Cell>
                <Table.Cell textAlign="center">
                  <button
                    type="button"
                    className={`fav-btn ${problem.favorite ? 'active' : ''}`}
                    onClick={() => {
                      addFavorite(problem.pid);
                      dispatch({ type: 'ADD_FAVORITE', index: i });
                    }}
                  >
                    <Icon name={problem.favorite ? 'heart' : 'heart outline'} />
                  </button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>

      {modalSnapshotData.visible && (
        <ProblemSnapshots
          modalData={modalSnapshotData}
          handleStatusCallback={(s) => { handleModalStatusCallback(s); }}
        />
      )}
    </div>
  );
}

export default styled(Problems)`
  background: var(--bg-canvas);
  min-height: 100vh;

  .problems-header {
    background: linear-gradient(180deg, var(--bg-studio-top) 0%, var(--bg-canvas) 100%);
    border-bottom: 1px solid var(--line-hairline);
    padding: calc(var(--header-height) + 44px) 0 36px;
    margin-bottom: 28px;
  }

  .header-flex {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 24px;
  }

  .breadcrumb {
    font-family: var(--font-mono);
    color: var(--ink-muted);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.08em;
    margin-bottom: 8px;
  }

  .main-title {
    font-family: var(--font-display) !important;
    font-size: clamp(2rem, 4vw, 3rem) !important;
    font-weight: 700 !important;
    color: var(--ink-primary) !important;
    margin: 0 !important;
    letter-spacing: -0.02em;
  }

  .custom-input input {
    background: var(--bg-white) !important;
    border: 1px solid var(--line-strong) !important;
    color: var(--ink-primary) !important;
    border-radius: 2px !important;
    width: 300px !important;
    font-family: var(--font-mono) !important;
    font-size: 12px !important;
  }

  .custom-input input:focus {
    border-color: var(--accent) !important;
  }

  .custom-input i.icon {
    color: var(--ink-muted) !important;
  }

  .table-container {
    padding-bottom: 88px;
  }

  .filter-controls {
    background: var(--bg-surface);
    padding: 20px 24px;
    border: 1px solid var(--line-hairline);
    border-radius: 0;
    box-shadow: none;
    margin-bottom: 24px;
  }

  .search-mode-toggle {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--line-hairline);
    padding-bottom: 14px;
  }

  .mode-label {
    font-family: var(--font-mono);
    font-weight: 500;
    font-size: 11px;
    color: var(--ink-muted);
    letter-spacing: 0.08em;
  }

  .mode-desc {
    font-size: 12px;
    color: var(--ink-secondary);
    font-weight: 500;
  }

  .mode-switch {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .mode-btn {
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 3px 2px;
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 500;
    color: var(--ink-muted);
    cursor: pointer;
    transition: color 140ms ease, border-color 140ms ease;
  }

  .mode-btn:hover {
    color: var(--ink-primary);
  }

  .mode-btn.is-active {
    color: var(--ink-primary);
    border-bottom-color: var(--accent);
    font-weight: 600;
  }

  .mode-sep {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--line-strong);
  }

  .tags-selector {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .selector-tag {
    padding: 5px 11px;
    border-radius: 2px;
    border: 1px solid var(--line-hairline);
    background: var(--bg-white);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    color: var(--ink-secondary);
    cursor: pointer;
    transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
  }

  .selector-tag:hover {
    border-color: var(--accent);
    color: var(--ink-primary);
  }

  .selector-tag.active {
    background: var(--accent);
    color: #f2f4f6;
    border-color: var(--accent);
  }

  .clear-tags {
    background: transparent;
    border: none;
    color: #8f4f47;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    padding: 0 8px;
    text-decoration: underline;
  }

  .info-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    margin-bottom: 14px;
  }

  .info-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--ink-muted);
  }

  .modern-table {
    border: 1px solid var(--line-hairline) !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    background: var(--bg-white) !important;
  }

  .fixed-layout {
    table-layout: fixed !important;
  }

  .modern-table thead th {
    background: var(--bg-surface) !important;
    color: var(--ink-muted) !important;
    font-family: var(--font-mono) !important;
    font-size: 11px !important;
    font-weight: 500 !important;
    letter-spacing: 0.06em !important;
    padding: 14px 16px !important;
    border-bottom: 1px solid var(--line-hairline) !important;
  }

  .problem-row:hover {
    background: var(--bg-surface) !important;
  }

  .problem-cell-content {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .problem-link {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-primary);
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .problem-link:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .mini-tag-btn {
    padding: 2px 7px;
    border-radius: 2px;
    border: 1px solid var(--line-hairline);
    background: var(--bg-surface);
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 500;
    color: var(--ink-secondary);
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
  }

  .mini-tag-btn:hover {
    border-color: var(--accent);
    color: var(--ink-primary);
  }

  .mini-tag-btn.active {
    background: var(--accent);
    color: #f2f4f6;
    border-color: var(--accent);
  }

  .ac-rate-box {
    display: flex;
    flex-direction: column;
    font-variant-numeric: tabular-nums;
  }

  .rate-val {
    font-family: var(--font-mono);
    font-weight: 600;
    font-size: 13px;
    color: var(--ink-primary);
  }

  .rate-sub {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--ink-muted);
  }

  .onsite-count {
    font-family: var(--font-mono);
    font-weight: 600;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }

  .fav-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    color: rgba(15, 17, 20, 0.22);
    padding: 6px;
  }

  .fav-btn:hover {
    color: #8f4f47;
  }

  .fav-btn.active {
    color: #8f4f47;
  }

  .custom-rating i {
    font-size: 0.8rem !important;
  }

  @media only screen and (max-width: 768px) {
    .header-flex { flex-direction: column; align-items: flex-start; gap: 16px; }
    .custom-input input { width: 100% !important; }
    .problem-cell-content { flex-direction: column; align-items: flex-start; gap: 5px; }
  }
`;
